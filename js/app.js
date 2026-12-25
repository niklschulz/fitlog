import { db, seedBuiltinExercises } from './db.js';
import { realignSegmentedIndicators } from './utils.js';
import { startSync } from './syncController.js';
import * as workout from './views/workout.js';
import * as statistics from './views/statistics.js';
import * as profile from './views/profile.js';

const views = { workout, statistics, profile };

const viewContainer = document.getElementById('view-container');
const navButtons = document.querySelectorAll('.nav-btn');
const bottomNav = document.getElementById('bottom-nav');
const navIndicator = document.getElementById('nav-indicator');

let currentViewName = null;

// Gleitender Glas-Indikator hinter dem aktiven Tab (s. css/styles.css,
// #nav-indicator, und design-system.md "Liquid Glass"-Iteration). Position
// wird immer per getBoundingClientRect() der Ziel-Schaltfläche gemessen
// statt aus Index * Breite berechnet - robust gegenüber dem tatsächlichen
// Gap/Padding der Nav, statt eine gleichmäßige Aufteilung anzunehmen.
function indicatorTargetFor(btn) {
  const navRect = bottomNav.getBoundingClientRect();
  const btnRect = btn.getBoundingClientRect();
  return { left: btnRect.left - navRect.left, width: btnRect.width };
}

// Dauer/Kurve anhand einer echten Liquid-Glass-Bildschirmaufnahme (Referenz-
// App) frame-genau vermessen: Der komplette Übergang (erste sichtbare
// Bewegung bis vollständiges Einrasten) dauert dort nur ca. 100-130ms -
// spürbar knackiger als ursprünglich angenommen.
const NAV_INDICATOR_DURATION_MS = 170;

function moveNavIndicator(btn, { animate, onSettled }) {
  const target = indicatorTargetFor(btn);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!animate || reduceMotion) {
    navIndicator.style.left = `${target.left}px`;
    navIndicator.style.width = `${target.width}px`;
    onSettled?.();
    return;
  }

  const current = {
    left: parseFloat(navIndicator.style.left) || target.left,
    width: parseFloat(navIndicator.style.width) || target.width,
  };
  // Ziel-Position sofort als "echten" Stil setzen - die folgende
  // Web-Animations-API-Animation läuft standardmäßig mit `fill: 'none'`,
  // das Element fällt nach Animationsende also automatisch auf genau
  // diesen bereits gesetzten Zielwert zurück, ohne ihn separat fixieren
  // zu müssen.
  navIndicator.style.left = `${target.left}px`;
  navIndicator.style.width = `${target.width}px`;

  // "Morphen" statt reinem Verschieben (s. Recherche zu Apples Liquid
  // Glass: Material expandiert/schrumpft beim Übergang, statt sich nur zu
  // bewegen): Der Indikator zieht sich kurz breiter, bis er beide
  // Positionen überspannt, und schnappt dann auf die Zielbreite zurück -
  // ein einfacher, reiner CSS/WAAPI-Effekt ohne Animationsbibliothek.
  const stretchLeft = Math.min(current.left, target.left);
  const stretchWidth = Math.abs(target.left - current.left) + Math.max(current.width, target.width);

  navIndicator.animate(
    [
      { left: `${current.left}px`, width: `${current.width}px` },
      { left: `${stretchLeft}px`, width: `${stretchWidth}px`, offset: 0.55 },
      { left: `${target.left}px`, width: `${target.width}px` },
    ],
    { duration: NAV_INDICATOR_DURATION_MS, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
  );

  // Farbwechsel bewusst NICHT erst am Animationsende, sondern schon zur
  // Hälfte der Laufzeit (deckt sich mit dem Stretch-Höhepunkt bei 55%, s.
  // oben): Eine frame-genaue Auswertung derselben Bildschirmaufnahme zeigt,
  // dass in Echt kein Zustand existiert, in dem beide Tabs vollständig grün
  // sind - der Farbwechsel dort ist ein kurzer, anteiliger, an die Glasform
  // geklebter Wisch (< 1/5 der Animationsdauer). Ein per Clip-Maske exakt
  // nachgebauter Wisch wäre für diese sehr kurze Sichtbarkeit unverhältnismäßig
  // aufwendig - stattdessen ein früherer, harter Umschaltpunkt, der den in der
  // ersten Umsetzung als störend empfundenen ausgedehnten Doppel-Grün-Zustand
  // vermeidet, ohne die volle Maskierung nachzubauen.
  setTimeout(() => onSettled?.(), NAV_INDICATOR_DURATION_MS * 0.5);
}

function showView(name) {
  // Optionaler Aufräum-Hook: Views ohne eigenen globalen Zustand (Locks,
  // Timeouts, Listener außerhalb ihres eigenen Containers) brauchen kein
  // unmount() zu exportieren - nur workout.js tut das aktuell (Kalender-
  // Sheet-Body-Lock).
  if (currentViewName && currentViewName !== name) {
    views[currentViewName].unmount?.();
  }
  const isInitialRender = currentViewName === null;
  const previousActiveBtn = document.querySelector('.nav-btn.active');
  currentViewName = name;

  // Scrollposition erst zurücksetzen, wenn der neue Tab gezeichnet ist (render()
  // zeichnet nach DB-Abfragen asynchron): Direkt beim Klick würde der alte Tab
  // sichtbar nach oben scrollen, bevor der neue erscheint (Flackern).
  const rendered = views[name].render(viewContainer);
  const activeBtn = Array.from(navButtons).find((btn) => btn.dataset.view === name);

  if (activeBtn) {
    // Neuer Tab wird sofort grün eingefärbt, der alte verliert seine Farbe
    // erst zur Hälfte der Indikator-Animation (onSettled-Callback unten),
    // nicht schon synchron beim Klick - vermeidet den harten Sprung, wirkt
    // aber bewusst NICHT den vollen Doppel-Grün-Zeitraum, der sich als
    // störend herausgestellt hat (s. moveNavIndicator() für die Begründung
    // des früheren Umschaltpunkts).
    activeBtn.classList.add('active');
    moveNavIndicator(activeBtn, {
      animate: !isInitialRender,
      onSettled: () => {
        if (previousActiveBtn && previousActiveBtn !== activeBtn) {
          previousActiveBtn.classList.remove('active');
        }
      },
    });
  }
  Promise.resolve(rendered)
    .catch(() => {})
    .then(() => {
      if (currentViewName === name) viewContainer.scrollTop = 0;
    });
}

navButtons.forEach((btn) => {
  btn.addEventListener('click', () => showView(btn.dataset.view));
});

// Fenstergröße kann sich ändern (z. B. Bildschirmdrehung) - Indikatoren (Nav
// und Segmented Controls) ohne Animation neu ausrichten, kein "Nachziehen" bei
// einer reinen Layout-Anpassung.
window.addEventListener('resize', () => {
  const activeBtn = document.querySelector('.nav-btn.active');
  if (activeBtn) moveNavIndicator(activeBtn, { animate: false });
  realignSegmentedIndicators();
});

// Browser bitten, die lokalen Daten (IndexedDB, einzige Datenquelle) nicht von
// sich aus zu löschen, etwa bei Speicherknappheit. Nur eine Anfrage: Ob sie
// gewährt wird, entscheidet der Browser. Gegen manuelles Löschen der
// Website-Daten oder Geräteverlust hilft sie nicht (dafür der Export im
// Profil-Tab). Bei jedem Start, solange noch nicht gewährt.
async function requestPersistentStorage() {
  try {
    if (!navigator.storage?.persist || (await navigator.storage.persisted())) return;
    await navigator.storage.persist();
  } catch (err) {
    console.warn('Fitlog: Dauerhafter Speicher konnte nicht angefragt werden', err);
  }
}

requestPersistentStorage();

// Rest des früheren Profils mit Token (ADR 0053): wird nicht mehr gebraucht.
localStorage.removeItem('fitlog:profile');

db.open()
  // Standard-Übungen (s. ADR 0021) müssen vor dem ersten Rendern vorhanden
  // sein, damit die Übungs-Liste nicht erst kurz unvollständig aufblitzt.
  .then(() => seedBuiltinExercises())
  .then(() => showView('workout'))
  .then(() => startSync({ refresh: () => views[currentViewName].refresh?.() }))
  .catch((err) => {
    console.error('Fitlog: IndexedDB konnte nicht geöffnet werden', err);
    viewContainer.innerHTML = `
      <div class="flex flex-col items-center justify-center h-full text-center gap-2 py-16">
        <p class="text-red-400 font-semibold">Datenbank konnte nicht geöffnet werden.</p>
        <p class="text-muted text-body">${err.message ?? err}</p>
      </div>
    `;
  });

if ('serviceWorker' in navigator) {
  // Ohne Verbindung scheitert die Update-Prüfung - im Offline-Betrieb normal,
  // der nächste Start bzw. das nächste Sichtbarwerden prüft erneut.
  const checkForUpdate = (registration) => registration?.update().catch(() => {});

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then((registration) => {
        // iOS-Standalone-PWAs prüfen von sich aus viel seltener auf Updates
        // als ein normaler Safari-Tab – bei jedem Start explizit erzwingen.
        checkForUpdate(registration);
      })
      .catch((err) => {
        console.error('Fitlog: Service Worker Registrierung fehlgeschlagen', err);
      });
  });

  // Wird der Tab/die App wieder sichtbar (z. B. aus dem Hintergrund geholt),
  // ebenfalls auf ein Update prüfen. Ein zwischenzeitlich per
  // controllerchange zurückgestellter Reload (s. u.) wird hier bewusst NICHT
  // nachgeholt - genau in dem Moment, in dem die App gerade wieder in den
  // Vordergrund kommt, ist sie für den Nutzer wieder aktiv sichtbar, ein
  // Reload wäre also ebenso störend wie im Vordergrund selbst. Er wird erst
  // beim nächsten Wechsel in den Hintergrund nachgeholt (s. unten).
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      navigator.serviceWorker.getRegistration().then(checkForUpdate);
    } else if (pendingReloadAfterUpdate) {
      reloadNow();
    }
  });

  // Sobald ein neuer Service Worker aktiv wird (dank skipWaiting +
  // clients.claim in sw.js passiert das automatisch), einmalig neu laden,
  // damit die neue Version sofort sichtbar ist statt erst beim übernächsten
  // App-Start. Nicht bedingungslos: Ist die App gerade sichtbar/aktiv in
  // Benutzung (z. B. ein offenes Sheet, ein halb ausgefülltes Formular),
  // würde ein sofortiger Reload das kommentarlos verwerfen - das äußerte
  // sich als Bug, bei dem sich z. B. das "Profil verknüpfen"-Sheet
  // scheinbar zufällig von selbst schloss und zurück zum Start-Tab sprang.
  // Ist die App gerade unsichtbar (im Hintergrund), stört ein Reload
  // dagegen nicht - dann sofort ausführen, sonst zurückstellen, bis sie das
  // nächste Mal in den Hintergrund wandert (s. visibilitychange oben).
  let refreshingAfterUpdate = false;
  let pendingReloadAfterUpdate = false;

  function reloadNow() {
    if (refreshingAfterUpdate) return;
    refreshingAfterUpdate = true;
    window.location.reload();
  }

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (document.visibilityState === 'hidden') {
      reloadNow();
    } else {
      pendingReloadAfterUpdate = true;
    }
  });
}

// Komponenten-Muster als gemeinsame Klassen-Konstanten (s. design-system.md,
// "Komponenten-Muster"): Ohne Build-Schritt gibt es kein Tailwind-`@apply`,
// über das mehrere Utility-Klassen unter einem eigenen CSS-Klassennamen
// gebündelt werden könnten (ADR 0002) - eine exportierte String-Konstante,
// die Views in ihre Template-Strings interpolieren, ist der Weg ohne
// Build-Schritt, der denselben Zweck erfüllt: eine einzige Stelle pro
// Muster statt an jeder Verwendung von Hand kopierter Klassen-Ketten.
import { formatNumber } from './numbers.js';

export const BTN_PRIMARY = 'bg-accent text-base font-semibold rounded-btn';

// Form-Input (s. design-system.md, "Input"): Hintergrund bewusst nicht Teil
// der Konstante - bg-base ist der Standardfall (Input innerhalb einer
// bg-surface-Karte), das Umbenennen-Formular im Routine-Editor weicht
// bewusst auf bg-surface ab (kein Karten-Hintergrund dort, s. "Offene
// Punkte"), jede Stelle setzt die Hintergrundfarbe deshalb selbst davor.
export const INPUT = 'rounded-btn px-3 py-3 text-ink min-h-[44px]';

export const BTN_SECONDARY = 'bg-raised text-ink font-semibold rounded-btn';

export const DESTRUCTIVE_LINK = 'text-red-400 text-body';

export const CARD = 'bg-surface rounded-card p-4';

// Kompakte Listenzeile (s. design-system.md, "Listenzeile") - die größere
// Karten-Variante (rounded-card) hat aktuell nur einen Anwendungsfall
// (Übungs-Roster im Workout-Tab) und lohnt deshalb noch keine eigene
// Konstante.
export const LIST_ROW = 'bg-surface rounded-btn px-4 py-3';

export const TEXTLINK_ACTION = 'text-accent text-body font-medium';

// Notiz-Icon (Quadrat mit Stift, "square.and.pencil"-Form) - geteilt zwischen
// dem Notiz-Button auf der Detailseite und der Notiz-Anzeige (s.
// ADR 0035).
export function renderNoteIcon(sizeClass = 'w-5 h-5') {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="${sizeClass}" aria-hidden="true">
    <path d="M10.5 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-3.5" />
    <g transform="translate(-1.8 .4)">
      <path d="M9.4 16.4l.6-2.9 5.9-5.9 2.3 2.3-5.9 5.9z" fill="currentColor" stroke-width="1" />
      <rect x="-1.9" y="-1.1" width="3.8" height="2.2" rx=".6" transform="translate(18.7 6.1) rotate(45)" fill="currentColor" stroke="none" />
    </g>
  </svg>`;
}

// Scheiben-Icon (Hantelscheibe, Umriss wie die übrigen Icons) für den
// Scheiben-Rechner-Button auf der Detailseite (s. ADR 0044): zwei Ringe
// und ein Loch in der Mitte.
export function renderPlateIcon(sizeClass = 'w-5 h-5') {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="${sizeClass}" aria-hidden="true">
    <circle cx="12" cy="12" r="10.8" />
    <circle cx="12" cy="12" r="7.9" />
    <circle cx="12" cy="12" r="1.3" />
  </svg>`;
}

// Nur lesbare Notiz-Anzeige (Icon + Text) am unteren Ende einer Roster-/
// Verlauf-Karte (`clamp: true`, auf 3 Zeilen gekürzt) bzw. unter den
// Satz-Zeilen der Detailseite (`clamp: false`, vollständig). Ohne Notiz
// leerer String - Aufrufer können sie unbedingt interpolieren.
export function renderNote(note, { clamp = true, extraClasses = '' } = {}) {
  if (!note) return '';
  return `
    <div class="note-display flex items-start gap-2 text-muted ${extraClasses}">
      <span class="flex-shrink-0 mt-px">${renderNoteIcon('w-4 h-4')}</span>
      <p class="text-body min-w-0 whitespace-pre-line break-words ${clamp ? 'line-clamp-3' : ''}">${escapeHtml(note)}</p>
    </div>
  `;
}

// Liquid-Glass-Navigationsgefühl (Übungs-Detailseite im Workout-Tab): Ein "Reingehen" (neue, tiefere
// Ebene öffnen, z. B. Übung antippen) bekommt Skalierung+Fade, ein
// "Zurückgehen" ein Slide-nach-unten+Fade - Richtung wird kurz vor dem
// Übergang als Attribut auf <html> gesetzt, die eigentlichen Keyframes
// stehen in css/styles.css (::view-transition-old/-new(root)). Fällt ohne
// Attribut-Zuordnung nichts auf, deshalb hier explizit setzen statt sich
// auf einen Default zu verlassen.
//
// Kein Build-Schritt/Framework nötig (ADR 0001/0002) - die View Transitions
// API ist eine native Browser-API (Safari ab 18.2, Fitlog setzt iOS 18 als
// Mindestversion voraus), kein zusätzliches Bundle. Ohne Unterstützung oder
// bei aktiviertem "Bewegung reduzieren" läuft renderFn() einfach direkt,
// ohne jeden Übergang - kein Bruch, nur kein Effekt (s. auch die
// @media(prefers-reduced-motion)-Regel in styles.css für den Fall, dass die
// Browser-Unterstützung zwar da ist, aber keine Animation gewünscht ist).
//
// `direction: 'none'` rendert immer ohne Übergang - für die Wisch-Zurück-Geste
// (js/swipeBack.js), die ihre eigene Animation mitbringt.
export function withViewTransition(renderFn, direction = 'forward') {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || direction === 'none' || !document.startViewTransition) {
    renderFn();
    return;
  }
  document.documentElement.setAttribute('data-transition-direction', direction);
  const transition = document.startViewTransition(renderFn);
  transition.finished.finally(() => {
    document.documentElement.removeAttribute('data-transition-direction');
  });
}

// Escaped & < > " ' - Anführungszeichen mit, weil Werte auch in Attributen
// landen (`value="${escapeHtml(x)}"`, `data-id="..."`). Reine String-
// Ersetzung ohne DOM, damit in Node testbar (tests/escapeHtml.test.js).
// Nicht-Strings (Zahlen aus einem Import) werden zu Text umgewandelt.
const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
}

// Popup des Muskelgruppen-Filters im Übungs-Sheet (Workout- und Statistik-Tab
// teilen sich Markup und Optionen): bildschirmfüllender Backdrop zum Schließen
// plus Dropdown-Popup unter dem Filter-Button. `bg-popup` ist deckend, weil das
// Popup über der scrollenden Übungsliste liegt (s. tailwind.config.js). Das
// Wiring (Backdrop-/`.pick-muscle-filter-option-btn`-Klicks) bleibt Sache der
// aufrufenden View.
export function renderMuscleFilterPopup(muscleGroups, selectedId, closing) {
  const optionsHtml = [{ id: '', name: 'Alle Muskelgruppen' }, ...muscleGroups]
    .map(
      (m) => `
        <li>
          <button data-muscle="${m.id}" class="pick-muscle-filter-option-btn tap-feedback w-full text-left rounded-btn px-3 py-2 min-h-[44px] text-ink text-body flex items-center justify-between">
            <span>${escapeHtml(m.name)}</span>
            ${(m.id === '' ? selectedId === null : selectedId === m.id) ? '<span class="text-accent">✓</span>' : ''}
          </button>
        </li>
      `
    )
    .join('');

  return `
    <div id="exercise-sheet-muscle-filter-backdrop" class="fixed inset-0 z-30"></div>
    <div class="routine-picker-popup ${closing ? 'closing' : ''} absolute left-0 right-0 top-[calc(100%+8px)] z-40 bg-popup rounded-card p-3 flex flex-col gap-2 shadow-lg shadow-black/40">
      <ul class="flex flex-col gap-0">
        ${optionsHtml}
      </ul>
    </div>
  `;
}

// Eine Zeile einer "verbundenen" Satz-Liste: Nummern-Kreis + vertikale
// Verbindungslinie zum nächsten Kreis (leer beim letzten Eintrag) links,
// beliebiger Inhalt (Gewicht/Reps o. Ä.) rechts. Wiederverwendet zwischen
// der Roster-Zeile im Workout-Tab, dem Tages-Reiter und dem Verlauf-Reiter
// der Übungs-Detailseite (s. design-system.md, Siebzehnte Iteration).
//
// `highlighted` zeichnet ein randloses, bildschirmbreites Hervorhebungs-Band
// hinter Kreis und Inhalt (Neunzehnte bis Zweiundzwanzigste Iteration).
// Bewusst als `position: absolute`-Element umgesetzt statt als
// Hintergrundfarbe auf der Zeile selbst: Der Inhalts-Bereich hat unten
// zusätzlichen Platz (`pb-4`) für die Verbindungslinie zum nächsten Kreis -
// eine Hintergrundfarbe direkt auf der Zeile würde diesen Platz mit
// einfärben. Der Inhalt steckt deshalb in einer `h-6`-Box (exakt so hoch
// wie der Nummern-Kreis daneben) statt einfach nur der Textzeile selbst zu
// folgen - Text und Kreis sind dadurch beide exakt 24px hoch und um
// denselben Mittelpunkt zentriert (vorher lag der Text, da niedriger als
// der Kreis, beim Antippen sichtbar nicht mittig zum Kreis). Weil dieser
// Mittelpunkt jetzt stimmt, lässt sich das Band per `-top-2 bottom-2`
// symmetrisch (8px) über diese 24px-Box hinaus vergrößern, ohne die
// Zentrierung zu verlieren - anders als in der Einundzwanzigsten
// Iteration, wo derselbe Zuschlag auf einer noch falsch sitzenden
// Text-Box zu einem sichtbaren Versatz führte. Da das Band völlig aus dem
// Layout-Fluss herausgenommen ist, verändert Ein-/Ausblenden nie die
// Zeilenhöhe - kein "Springen" benachbarter Zeilen beim Auswählen.
// `-inset-x-4` gleicht das seitliche Container-Padding aus, damit das Band
// bis an den Bildschirmrand reicht; `-z-10` hält es hinter Kreis/Linie/Text
// (die als normale, nicht positionierte Flex-Kinder sonst dahinter
// verschwinden würden).
export function renderSetTimelineRow(number, contentHtml, { isLast = false, circleClasses = 'bg-base text-muted', liClasses = '', liAttrs = '', highlighted = false } = {}) {
  // `pb-4` reserviert Platz für die Verbindungslinie zum nächsten Kreis -
  // bei der letzten Zeile gibt es keine, das Reservieren erzeugte dort
  // unnötigen Leerraum (sichtbar z. B. als zu großer Abstand zwischen
  // letzter Zeile und Karten-Unterkante, wenn die Liste in einer Karte
  // steckt, s. design-system.md Fünfzigste Iteration). Nur bei
  // Nicht-letzten Zeilen gesetzt.
  //
  // Das Hervorhebungs-Band muss diesen Wegfall mitziehen, um weiterhin
  // exakt auf den 24px-Kreis zentriert zu bleiben (s. Zweiundzwanzigste/
  // Dreiundzwanzigste Iteration für die ursprüngliche Herleitung von
  // `-top-2 bottom-2`): Ohne `pb-4` ist die Zeile nur noch 24px hoch statt
  // 40px - `bottom-2` (8px *innerhalb* der Zeile) würde das Band dann nach
  // oben verschieben. Bei der letzten Zeile deshalb stattdessen `-bottom-2`
  // (8px *außerhalb*), symmetrisch zu `-top-2` auf der anderen Seite.
  const bandBottomClass = isLast ? '-bottom-2' : 'bottom-2';
  return `
    <li ${liAttrs} class="relative flex gap-3 ${liClasses}">
      ${highlighted ? `<div class="absolute -inset-x-4 -top-2 ${bandBottomClass} bg-raised -z-10"></div>` : ''}
      <div class="flex flex-col items-center flex-shrink-0">
        <span class="w-6 h-6 rounded-full flex items-center justify-center text-label flex-shrink-0 ${circleClasses}">${number}</span>
        ${!isLast ? '<div class="w-0.5 flex-1 bg-white/10 mt-1"></div>' : ''}
      </div>
      <div class="flex-1 ${isLast ? '' : 'pb-4'}">
        <div class="h-6 flex items-center gap-6 text-body">${contentHtml}</div>
      </div>
    </li>
  `;
}

// Gewicht/Reps-Wertepaar einer Satz-Zeile, spaltenbündig über mehrere
// Zeilen hinweg - sowohl die Zahl als auch die Einheit dahinter. Jede Zahl
// steckt in einer eigenen, fest breiten Box (`inline-block ... text-right`)
// statt ihrer natürlichen Textbreite zu folgen und ist darin rechtsbündig -
// die Einheit folgt direkt danach und landet dadurch automatisch an
// derselben Kante wie in jeder anderen Zeile, unabhängig davon, wie viele
// Stellen der jeweilige Wert hat (z. B. "5" vs. "999.5"). Die Boxen sind
// bewusst breiter als die längsten realistisch vorkommenden Werte
// ("999.5" kg, "999" Reps) statt genau passend - eine Zahl, die ihre Box
// überfüllt, überragt sie sichtbar auf der falschen Seite und zerstört
// damit den festen Abstand zur Einheit (s. Sechsundzwanzigste Iteration).
// Einheit in `text-muted`, damit die Zahl selbst optisch leichter zu
// erfassen ist (dasselbe Muted-Token wie sonst im Design-System für
// sekundäre Beschriftungen, z. B. "text-label text-muted").
// Wiederverwendet zwischen Roster-Zeile (Workout-Tab) und
// Übungs-Detailseite (Tages-/Verlauf-Reiter), s. design-system.md
// Vierundzwanzigste bis Sechsundzwanzigste Iteration.
// Segmented Control (s. design-system.md, "Segmented Control") - Reiter-Zeile
// mit gleich breiten Pillen-Segmenten, inaktive text-muted, kein Border.
// Ursprünglich nur auf der Übungs-Detailseite (Tag/Verlauf/Statistik), jetzt
// auch im Statistik-Tab (Übersicht/Übungen) - deshalb hier extrahiert statt
// an beiden Stellen dupliziert. `tabs` ist eine Liste aus {key, label},
// `activeKey` der Key des aktuell aktiven Segments. Erzeugt nur das Markup;
// das Wiring (Klick auf `.segmented-tab`, `data-tab`-Attribut auslesen)
// bleibt Sache der aufrufenden View, da jede View eigenen State und eigene
// paint()-Logik hat - ebenso der Aufruf von positionSegmentedIndicator()
// nach jedem Rendern (s. dort).
//
// Das aktive Segment wird NICHT mehr per bg-highlight-Klasse am Button
// selbst markiert, sondern über ein eigenes, absolut positioniertes
// `.segmented-control-indicator`-Element darunter (`z-10` an den Buttons
// hebt deren Text darüber) - analog zum gleitenden Glas-Indikator der
// Bottom-Nav (`#nav-indicator`, s. app.js), damit derselbe Slide-Effekt
// beim Reiter-Wechsel möglich ist. `top-0 bottom-0` lässt den Indikator bis
// an den Rand der Karte reichen (kein Padding mehr am Container, s. weiter
// oben in dieser Datei/CHANGELOG).
export function renderSegmentedControl(tabs, activeKey) {
  return `
    <div class="segmented-control relative bg-surface rounded-card flex gap-1">
      <div class="segmented-control-indicator absolute top-0 bottom-0 rounded-card bg-highlight" aria-hidden="true"></div>
      ${tabs
        .map(
          (t) => `
        <button data-tab="${t.key}" ${activeKey === t.key ? 'data-active="true"' : ''} type="button" class="segmented-tab tap-feedback relative z-10 flex-1 py-2 min-h-[36px] text-label ${activeKey === t.key ? 'text-ink' : 'text-muted'}">${escapeHtml(t.label)}</button>
      `
        )
        .join('')}
    </div>
  `;
}

// Position/Slide-Animation des Segmented-Control-Indikators - dasselbe
// Grundmuster wie moveNavIndicator() (s. app.js): Zielposition immer per
// getBoundingClientRect() des aktiven Segments messen (robust gegenüber
// unterschiedlich breiten Labels), "morphen" statt reinem Verschieben
// (Indikator zieht sich kurz über beide Positionen, schnappt dann auf die
// Zielbreite). Anders als bei der Bottom-Nav bleibt hier kein DOM-Element
// über einen Tab-Wechsel hinweg erhalten (jede View macht ein volles
// paint(), s. dort) - `fromRect` (per measureSegmentedIndicatorRect() VOR
// dem paint() gemessen) liefert deshalb den Startzustand von außen, statt
// ihn vom vorherigen Frame des Indikators selbst abzulesen. Ohne `fromRect`
// (erstes Rendern) wird nur direkt positioniert, keine Animation.
const SEGMENTED_INDICATOR_DURATION_MS = 170;

// Zeitraum-Auswahl 3M / 1J / Max - EINE Quelle für das Volumen-Chart der
// Statistik-Übersicht und die Statistik der Übungs-Seite. Kompakt, in einen
// schmalen Wrapper gesteckt (`w-36`); der Wrapper trägt eine eigene `id`, weil
// measure-/positionSegmentedIndicator() jeweils nur die ERSTE
// `.segmented-control` im übergebenen Container finden (s. statistics.js).
export const RANGE_TABS = [
  { key: '3m', label: '3M' },
  { key: '1j', label: '1J' },
  { key: 'max', label: 'Max' },
];

export function renderRangeControl(id, activeKey, tabs = RANGE_TABS, widthClass = 'w-36') {
  return `<div id="${id}" class="${widthClass} shrink-0">${renderSegmentedControl(tabs, activeKey)}</div>`;
}

// Indikator einer `.segmented-control` ohne Animation unter das aktive Segment
// setzen. Unsichtbare Controls (Breite 0) bleiben unverändert.
function placeSegmentedIndicator(wrapper) {
  const indicator = wrapper?.querySelector('.segmented-control-indicator');
  const activeBtn = wrapper?.querySelector('.segmented-tab[data-active="true"]');
  if (!indicator || !activeBtn) return;
  const wrapperRect = wrapper.getBoundingClientRect();
  if (wrapperRect.width === 0) return;
  const btnRect = activeBtn.getBoundingClientRect();
  indicator.style.left = `${btnRect.left - wrapperRect.left}px`;
  indicator.style.width = `${btnRect.width}px`;
}

// Alle sichtbaren Segmented Controls neu ausrichten, z. B. nach einer
// Größenänderung des Fensters (s. app.js): Position und Breite stehen als
// Pixelwerte am Element und wandern nicht von selbst mit.
export function realignSegmentedIndicators() {
  document.querySelectorAll('.segmented-control').forEach(placeSegmentedIndicator);
}

export function measureSegmentedIndicatorRect(container) {
  const wrapper = container.querySelector('.segmented-control');
  const indicator = wrapper?.querySelector('.segmented-control-indicator');
  if (!wrapper || !indicator) return null;
  const wrapperRect = wrapper.getBoundingClientRect();
  const indicatorRect = indicator.getBoundingClientRect();
  return { left: indicatorRect.left - wrapperRect.left, width: indicatorRect.width };
}

// `container` fehlt regelmäßig absichtlich (z. B. #volume-range-control im
// Statistik-Tab existiert nur, solange der Übersicht-Reiter aktiv ist, s.
// statistics.js) - ohne diese Absicherung würde `container.querySelector(...)`
// bei `null` eine Exception werfen und den Rest der aufrufenden async
// paint()-Funktion abbrechen, bevor sie z. B. wireEvents() erreicht (Nutzer-
// Bugreport: Zurückwechseln zu "Übersicht" nach "Übungen" tat nichts mehr,
// weil die neu gerenderten Buttons dadurch nie ihre Klick-Handler bekamen).
export function positionSegmentedIndicator(container, { fromRect = null } = {}) {
  if (!container) return;

  // Eine Ebene Verzögerung per requestAnimationFrame: Tailwind Play CDN
  // generiert das Stylesheet für neu im DOM auftauchende Klassenkombinationen
  // asynchronous (MutationObserver-Callback, läuft NACH dem synchron
  // ausgeführten Skript, das gerade erst per innerHTML gerendert hat). Wird
  // sofort (noch im selben Tick) gemessen, kann getBoundingClientRect() auf
  // ungestylte/teilgestylte Elemente treffen (z. B. `flex-1` noch nicht
  // angewendet) - das Ergebnis ist eine korrekt gemessene, aber falsche
  // Breite/Position (Nutzer-Bugreport: Indikator beim ersten Rendern nicht
  // bündig mit dem aktiven Segment, teils nur halb so breit wie der Button).
  // rAF verschiebt die Messung auf den nächsten Frame, nachdem der Browser
  // zwischenzeitlich aufgelaufene Mikrotasks (inkl. Tailwinds Stylesheet-
  // Update) abgearbeitet hat.
  // Zusätzlich sofort setzen (Tailwind ist vorkompiliert, die Messung ist
  // daher schon synchron korrekt): Sonst fehlt dem Indikator bis zum nächsten
  // Frame Position und Breite, und ein in dieser Lücke geklontes Abbild der
  // Seite (Zurückwischen, js/swipeBack.js) zeigt die Hinterlegung nicht.
  const place = () => placeSegmentedIndicator(container.querySelector('.segmented-control'));
  place();

  requestAnimationFrame(() => {
    const wrapper = container.querySelector('.segmented-control');
    const indicator = wrapper?.querySelector('.segmented-control-indicator');
    const activeBtn = wrapper?.querySelector('.segmented-tab[data-active="true"]');
    if (!wrapper || !indicator || !activeBtn) return;

    const wrapperRect = wrapper.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    const target = { left: btnRect.left - wrapperRect.left, width: btnRect.width };
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!fromRect || reduceMotion) {
      indicator.style.left = `${target.left}px`;
      indicator.style.width = `${target.width}px`;
      return;
    }

    indicator.style.left = `${target.left}px`;
    indicator.style.width = `${target.width}px`;

    const stretchLeft = Math.min(fromRect.left, target.left);
    const stretchWidth = Math.abs(target.left - fromRect.left) + Math.max(fromRect.width, target.width);

    indicator.animate(
      [
        { left: `${fromRect.left}px`, width: `${fromRect.width}px` },
        { left: `${stretchLeft}px`, width: `${stretchWidth}px`, offset: 0.55 },
        { left: `${target.left}px`, width: `${target.width}px` },
      ],
      { duration: SEGMENTED_INDICATOR_DURATION_MS, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  });
}

export function renderSetValues(weight, reps) {
  return `
    <span class="inline-flex items-baseline gap-1">
      <span class="inline-block w-16 text-right">${formatNumber(weight)}</span><span class="text-muted">kg</span>
    </span>
    <span class="inline-flex items-baseline gap-1">
      <span class="inline-block w-8 text-right">${formatNumber(reps)}</span><span class="text-muted">Reps</span>
    </span>
  `;
}

// PR-Badge rechts in einer Satz-Zeile (s. ADR 0025, design-system.md
// "PR-Badge"): runder Icon-Container + Label. Wird von den Aufrufern an
// renderSetValues() angehängt (`ml-auto` schiebt es an den rechten Rand der
// `h-6`-Inhaltsbox von renderSetTimelineRow()). Container bewusst 24px statt
// der ursprünglich angedachten 20px-Icons - die Satz-Zeile ist exakt 24px
// hoch (s. dort), ein größerer Kreis würde die Zeile aufziehen. Hintergrund
// `bg-white/[0.08]` statt eines festen Grautons, damit der Kreis sowohl auf
// `bg-surface`-Karten (Roster, Verlauf) als auch direkt auf dem
// Seiten-Hintergrund (Tages-Reiter der Detailseite) sichtbar bleibt. Label
// unter 360px Viewport-Breite ausgeblendet, das Icon bleibt. `extraClasses`
// für Abweichungen je Kontext, z. B. zusätzlicher Abstand nach rechts im
// Tages-Reiter der Detailseite (dort ohne umgebende Karte, s. Aufrufer).
const PR_BADGES = {
  weight: {
    label: 'Gewicht',
    ariaLabel: 'Neuer Gewichtsrekord',
    icon: `<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" aria-hidden="true"><path d="M9 9V7.5a3 3 0 0 1 6 0V9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M6.8 9h10.4a1 1 0 0 1 .97.76l2.3 9.6A1.3 1.3 0 0 1 19.2 21H4.8a1.3 1.3 0 0 1-1.27-1.64l2.3-9.6A1 1 0 0 1 6.8 9Z" fill="currentColor"/></svg>`,
  },
  reps: {
    label: 'Reps',
    ariaLabel: 'Neuer Wiederholungsrekord',
    icon: `<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 10A8 8 0 0 0 5 7.5"/><path d="M4.5 3.5v4.5H9"/><path d="M4.5 14A8 8 0 0 0 19 16.5"/><path d="M19.5 20.5V16H15"/></svg>`,
  },
};

// Nur das Icon eines PR-Typs ('weight' | 'reps') - dieselben Formen wie die
// PR-Badges, auch für die Bestwerte-Tabelle der Statistik-Übungs-Seite.
// `sizeClass` ersetzt die Standardgröße des Badges (`w-3.5 h-3.5`).
// `outline: true` = Linien-Variante im Stil der übrigen Icons dieser Tabelle
// (Stärke 1.75, Gewicht ohne Füllung) statt der kräftigen Badge-Variante.
export function renderPRIcon(type, { sizeClass = 'w-3.5 h-3.5', outline = false } = {}) {
  if (!outline) return (PR_BADGES[type]?.icon ?? '').replace('w-3.5 h-3.5', sizeClass);
  const attrs = `viewBox="0 0 24 24" class="${sizeClass}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  if (type === 'weight') {
    return `<svg ${attrs}><path d="M9 9V7.5a3 3 0 0 1 6 0V9"/><path d="M6.8 9h10.4a1 1 0 0 1 .97.76l2.3 9.6A1.3 1.3 0 0 1 19.2 21H4.8a1.3 1.3 0 0 1-1.27-1.64l2.3-9.6A1 1 0 0 1 6.8 9Z"/></svg>`;
  }
  if (type === 'reps') {
    return `<svg ${attrs}><path d="M19.5 10A8 8 0 0 0 5 7.5"/><path d="M4.5 3.5v4.5H9"/><path d="M4.5 14A8 8 0 0 0 19 16.5"/><path d="M19.5 20.5V16H15"/></svg>`;
  }
  return '';
}

export function renderPRBadge(type, { extraClasses = '' } = {}) {
  const badge = PR_BADGES[type];
  if (!badge) return '';
  return `
    <span class="ml-auto flex items-center gap-2 ${extraClasses}" role="img" aria-label="${badge.ariaLabel}">
      <span class="w-6 h-6 rounded-full bg-white/[0.08] text-accent flex items-center justify-center flex-shrink-0">${badge.icon}</span>
      <span class="hidden min-[360px]:inline text-label text-muted uppercase tracking-wide" aria-hidden="true">${badge.label}</span>
    </span>
  `;
}

// Morphender Chevron/X-Icon für Dropdown-Pillen (Routine-Auswahl, Muskelfilter).
export function renderDropdownIcon(open, closing) {
  const stateClass = closing ? 'is-closing' : open ? 'is-open' : '';
  return `
    <span class="dropdown-chevron-icon ${stateClass} flex-shrink-0" aria-hidden="true">
      <span class="bar bar-a"></span>
      <span class="bar bar-b"></span>
    </span>
  `;
}

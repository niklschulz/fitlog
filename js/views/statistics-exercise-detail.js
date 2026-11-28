// Übungs-Seite im Statistik-Tab (Tipp auf eine Übung im Reiter "Übungen").
// Eigenständiges Sub-View-Modul wie workout-exercise-detail.js (gleiches
// render()/paint()/wireEvents()-Muster, Kopfzeile mit Zurück-Pfeil, Reiter als
// Segmented Control), aber übungsbezogen statt auf einen Tages-Eintrag
// bezogen: Reiter "Statistik", "Verlauf" und "Info". Statistik nutzt das
// gemeinsame Panel (js/exerciseStatsPanel.js, auch im Reiter "Statistik" der
// Workout-Übungsseite), Verlauf dieselbe Darstellung wie die Workout-
// Übungsseite (renderExerciseHistory), Info denselben Inhalt wie das
// Übungs-Detail-Sheet (renderExerciseInfo).
// statistics.js übergibt nur die Übungs-ID und einen onBack-Callback.
import { db, getExerciseSetHistory, getPRsForExercises } from '../db.js';
import { escapeHtml, renderSegmentedControl, positionSegmentedIndicator, measureSegmentedIndicatorRect } from '../utils.js';
import { createStatsPanel } from '../exerciseStatsPanel.js';
import { renderExerciseHistory } from './workout-exercise-detail.js';
import { wireSwipeBack, unwireSwipeBack, triggerBack } from '../swipeBack.js';
import { renderExerciseInfo } from '../exerciseInfo.js';

let currentContainer = null;
let onBack = null;
const state = {
  exerciseId: null,
  activeTab: 'stats', // 'stats' | 'history' | 'info'
};

// Zeitraum, Größe und Punkt-Auswahl stecken im Panel; sie bleiben beim
// Reiter-Wechsel erhalten und starten bei jedem Öffnen neu (reset()).
const statsPanel = createStatsPanel();

// Wie renderEpoch in workout-exercise-detail.js: verhindert, dass ein noch
// laufender paint() nach Zurück-Tap oder Tab-Wechsel einen fremden Container
// überschreibt.
let renderEpoch = 0;

// `container`/`refreshUnder`: s. workout-exercise-detail.js render().
export async function render(container, { exerciseId, onBack: onBackCallback, refreshUnder = null }) {
  renderEpoch++;
  currentContainer = container;
  onBack = onBackCallback;
  // Wisch vom linken Rand = Zurück-Pfeil (s. js/swipeBack.js).
  wireSwipeBack({ container, onBack: (opts) => onBack(opts), refreshUnder });
  state.exerciseId = exerciseId;
  state.activeTab = 'stats';
  statsPanel.reset();
  await paint();
}

export function unmount() {
  renderEpoch++;
  unwireSwipeBack();
}

// Zwei Segmented Controls auf der Seite (Reiter + Zeitraum), jede in einem
// eigenen Wrapper (`#stat-detail-tabs`/`#stat-range-control`), s. statistics.js.
async function paint({ tabsFromRect = null, rangeFromRect = null } = {}) {
  const myEpoch = renderEpoch;
  const exercise = await db.exercises.get(state.exerciseId);
  if (myEpoch !== renderEpoch) return;
  if (!exercise) {
    // Übung wurde zwischenzeitlich gelöscht - zurück zur Liste
    onBack();
    return;
  }

  let tabHtml = '';
  if (state.activeTab === 'history') {
    const [history, prs] = await Promise.all([getExerciseSetHistory(exercise.id), getPRsForExercises([exercise.id])]);
    tabHtml = renderExerciseHistory(history, prs);
  } else if (state.activeTab === 'info') {
    tabHtml = renderExerciseInfo(exercise);
  } else {
    const history = await getExerciseSetHistory(exercise.id);
    tabHtml = statsPanel.renderHtml(history);
  }
  if (myEpoch !== renderEpoch) return;

  currentContainer.innerHTML = `
    <div class="py-4 flex flex-col gap-4">
      <div class="grid grid-cols-[44px_1fr_44px] items-center gap-3">
        <button id="stat-detail-back-btn" type="button" class="icon-btn-glass tap-feedback text-ink justify-self-start" aria-label="Zurück">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <h1 class="text-card-title text-center truncate">${escapeHtml(exercise.name)}</h1>
      </div>
      <div id="stat-detail-tabs">
        ${renderSegmentedControl(
          [
            { key: 'stats', label: 'Statistik' },
            { key: 'history', label: 'Verlauf' },
            { key: 'info', label: 'Info' },
          ],
          state.activeTab
        )}
      </div>
      ${tabHtml}
    </div>
  `;
  positionSegmentedIndicator(currentContainer.querySelector('#stat-detail-tabs'), { fromRect: tabsFromRect });
  if (state.activeTab === 'stats') statsPanel.position(currentContainer, { rangeFromRect });
  wireEvents();
}

function wireEvents() {
  statsPanel.wire(currentContainer, (opts) => paint(opts));
  currentContainer.querySelector('#stat-detail-back-btn')?.addEventListener('click', () => triggerBack(() => onBack()));
  currentContainer.querySelectorAll('#stat-detail-tabs .segmented-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.activeTab === btn.dataset.tab) return;
      const fromRect = measureSegmentedIndicatorRect(currentContainer.querySelector('#stat-detail-tabs'));
      state.activeTab = btn.dataset.tab;
      paint({ tabsFromRect: fromRect });
    });
  });
}

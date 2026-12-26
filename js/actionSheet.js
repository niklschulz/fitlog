import { lockBodyScroll, unlockBodyScroll, SHEET_CLOSE_ANIMATION_MS } from './sheet.js';
import { escapeHtml } from './utils.js';

// Eigene Rückfrage als deckendes Blatt von unten (ADR 0059): Symbol, Frage,
// optional eine Erklärung, darunter Aktion und "Abbrechen". Ersetzt
// `alert()`/`confirm()`, wo ein nativer Systemdialog nicht ausreicht (eigene
// Beschriftung, rote Aktion).
// Liefert ein Promise: `true` = Aktion gewählt, `false` = Abbrechen bzw.
// Tipp auf den Hintergrund.
//
// `tone`: 'danger' (rot, Standard) oder 'primary' (grün, nichts geht
// verloren). `icon`: Schlüssel aus ICONS.
//
// Hängt sich an `document.body` statt an einen View-Container: Das Sheet liegt
// über allen anderen Sheets (z-70, über der angehobenen Bottom-Nav, z-55) und
// darf von keinem paint() einer View weggeräumt werden, während es offen ist.
const ICONS = {
  trash: '<path d="M4 7h16M10 4h4M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  link: '<path d="M7 18a4.5 4.5 0 0 1-.6-8.96 6 6 0 0 1 11.6 1.5A3.75 3.75 0 0 1 17.25 18z"/><path d="M9 12.5l2 2 3.5-3.5"/>',
  import: '<path d="M12 4v11M8 11l4 4 4-4M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>',
};

const TONES = {
  danger: { icon: 'text-red-400', button: 'bg-red-400/[0.18] text-red-400' },
  primary: { icon: 'text-accent', button: 'bg-accent text-base' },
};

export function showActionSheet({ message, detail = '', actionLabel, cancelLabel = 'Abbrechen', tone = 'danger', icon = 'trash' }) {
  return new Promise((resolve) => {
    lockBodyScroll();
    const root = document.createElement('div');
    root.id = 'action-sheet-root';
    const button = 'tap-feedback w-full min-h-[50px] px-4 rounded-btn text-body font-semibold';
    root.innerHTML = `
      <div class="action-sheet-backdrop bottom-sheet-backdrop fixed inset-0 z-[70] bg-black/50"></div>
      <div class="action-sheet fixed left-0 right-0 bottom-0 z-[71] bg-surface rounded-t-sheet px-4 pt-6 pb-[calc(env(safe-area-inset-bottom)+16px)] flex flex-col items-center gap-3 text-center" role="dialog" aria-modal="true">
        <span class="w-14 h-14 rounded-full bg-white/[0.08] ${TONES[tone].icon} flex items-center justify-center flex-shrink-0">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="w-6 h-6" aria-hidden="true">${ICONS[icon]}</svg>
        </span>
        <p class="text-card-title">${escapeHtml(message)}</p>
        ${detail ? `<p class="text-body text-muted">${escapeHtml(detail)}</p>` : ''}
        <div class="w-full flex flex-col gap-2 mt-3">
          <button type="button" class="action-sheet-action ${button} ${TONES[tone].button}">${escapeHtml(actionLabel)}</button>
          <button type="button" class="action-sheet-cancel ${button} bg-white/[0.08] text-ink">${escapeHtml(cancelLabel)}</button>
        </div>
      </div>
    `;
    document.body.appendChild(root);

    let done = false;
    const finish = (result) => {
      if (done) return;
      done = true;
      root.querySelector('.action-sheet-backdrop').classList.add('closing');
      root.querySelector('.action-sheet').classList.add('closing');
      setTimeout(() => {
        root.remove();
        unlockBodyScroll();
        resolve(result);
      }, SHEET_CLOSE_ANIMATION_MS);
    };
    root.querySelector('.action-sheet-backdrop').addEventListener('click', () => finish(false));
    root.querySelector('.action-sheet-cancel').addEventListener('click', () => finish(false));
    root.querySelector('.action-sheet-action').addEventListener('click', () => finish(true));
  });
}

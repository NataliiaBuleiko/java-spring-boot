import { palettes, validInitials } from './palettes.js';
import { cardSVG } from './card.js';

const $ = id => document.getElementById(id);
const storageKey = 'keystone.card-studio.draft.v1';
const state = { palette: 'navy', initials: 'FA', view: 'front', step: 0 };
let storageAvailable = true;
let toastTimer;

function readDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(storageKey));
    if (!draft) return null;
    if (!palettes.some(p => p.id === draft.palette) || typeof draft.initials !== 'string' ||
      !validInitials(draft.initials) || !Number.isFinite(draft.savedAt) ||
      draft.savedAt > Date.now() || Date.now() - draft.savedAt > 30 * 86400000) {
      localStorage.removeItem(storageKey);
      return null;
    }
    return draft;
  } catch { return null; }
}
let storedDraft = readDraft();
const currentPalette = () => palettes.find(p => p.id === state.palette);
function notify(message) {
  clearTimeout(toastTimer);
  $('toast').textContent = message;
  $('toast').classList.add('visible');
  toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 3600);
}
function updateSavedStatus() {
  $('saved-dot').hidden = !storedDraft;
  const matches = storedDraft?.palette === state.palette && storedDraft?.initials === state.initials;
  $('save-status').textContent = state.step === 2 ? 'Your demo design is confirmed.' : matches ?
    storageAvailable ? 'Draft saved on this device.' : 'Draft saved for this session only.' : 'Your card. Your personal touch.';
}
function renderPalettes() {
  $('palettes').innerHTML = palettes.map(p => `<button class="palette" data-palette="${p.id}" aria-label="${p.name} palette" aria-pressed="${p.id === state.palette}"><span class="palette-art" aria-hidden="true">${cardSVG(p, '', false, true)}</span><span class="palette-name">${p.name}</span><svg class="icon check" aria-hidden="true"><use href="#check"/></svg></button>`).join('');
}
function renderCard() {
  const p = currentPalette();
  $('card-preview').innerHTML = cardSVG(p, state.initials, state.view === 'back');
  $('card-preview').setAttribute('aria-label', `${p.name} Beaconstone Vantage card, ${state.view}, ${state.initials ? 'initials ' + state.initials : 'no initials'}`);
  $('card-preview').classList.toggle('is-back', state.view === 'back');
  $('design-title').textContent = `${p.name} / The contour collection`;
  $('review-palette').textContent = p.name;
  $('review-initials').textContent = state.initials || 'No initials';
  $('view-front').setAttribute('aria-pressed', String(state.view === 'front'));
  $('view-back').setAttribute('aria-pressed', String(state.view === 'back'));
  document.querySelectorAll('[data-palette]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.palette === state.palette));
  });
  updateSavedStatus();
}
function syncInput() {
  $('initials').value = state.initials;
  validateInput();
}
function validateInput() {
  const value = $('initials').value.toUpperCase();
  $('initials').value = value;
  const valid = validInitials(value);
  $('counter').textContent = `${value.length} / 3`;
  $('initials').setAttribute('aria-invalid', String(!valid));
  $('initials-hint').classList.toggle('error', !valid);
  $('initials-hint').textContent = valid ? 'Up to 3 letters (A–Z). Leave blank for a clean finish.' : 'Use up to 3 letters, A–Z, without spaces or symbols.';
  $('save-draft').disabled = $('review-button').disabled = !valid;
  if (valid) { state.initials = value; renderCard(); }
}
function changeStep(step) {
  state.step = step;
  ['design', 'review', 'success'].forEach((name, i) => {
    $(name + '-panel').hidden = $(name + '-actions').hidden = i !== step;
  });
  document.querySelectorAll('.steps li:not(.step-line)').forEach((el, i) => {
    el.classList.toggle('active', i === step);
    el.classList.toggle('done', i < step);
    if (i === step) el.setAttribute('aria-current', 'step');
    else el.removeAttribute('aria-current');
    el.querySelector('span').textContent = i < step ? '✓' : `0${i + 1}`;
  });
  const headings = [['Your card. ', 'Your signature.'], ['Every detail. ', 'Elevated.'], ['A new perspective. ', 'Yours.']];
  const accent = document.createElement('span');
  accent.textContent = headings[step][1];
  $('page-title').replaceChildren(headings[step][0], accent);
  $('preview-status').textContent = ['Live preview', 'Your final design', 'Design confirmed'][step];
  $('approval').checked = false;
  $('confirm-design').disabled = true;
  state.view = 'front';
  renderCard();
  $('page-title').focus({ preventScroll: true });
}
$('palettes').addEventListener('click', event => {
  const button = event.target.closest('[data-palette]');
  if (!button) return;
  state.palette = button.dataset.palette;
  renderCard();
});
$('initials').addEventListener('input', validateInput);
['front', 'back'].forEach(view => $(`view-${view}`).addEventListener('click', () => {
  state.view = view;
  renderCard();
}));
$('save-draft').addEventListener('click', () => {
  if (!validInitials($('initials').value)) return;
  storedDraft = { palette: state.palette, initials: state.initials, savedAt: Date.now() };
  try { localStorage.setItem(storageKey, JSON.stringify(storedDraft)); storageAvailable = true; }
  catch { storageAvailable = false; }
  updateSavedStatus();
  notify(storageAvailable ? 'Your design is saved. Pick it up here for the next 30 days.' : 'Saved for this session. Browser storage is unavailable.');
});
$('review-button').addEventListener('click', () => {
  if (!validInitials($('initials').value)) return;
  changeStep(1);
  $('approval').focus();
});
$('edit-design').addEventListener('click', () => { changeStep(0); $('review-button').focus(); });
$('approval').addEventListener('change', () => { $('confirm-design').disabled = !$('approval').checked; });
$('confirm-design').addEventListener('click', () => {
  if (!$('approval').checked || state.step !== 1) return;
  $('reference').textContent = `KS–2026–${Math.floor(100000 + Math.random() * 900000)}`;
  changeStep(2);
  notify('Design confirmed. Your demo artwork is ready.');
});
$('new-design').addEventListener('click', () => changeStep(0));
$('download-design').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([cardSVG(currentPalette(), state.initials)], { type: 'image/svg+xml;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `beaconstone-vantage-${state.palette}.svg`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notify('Your card artwork has been downloaded.');
});
document.querySelectorAll('[data-dialog]').forEach(button => {
  button.addEventListener('click', () => $(button.dataset.dialog).showModal());
});
document.querySelectorAll('[data-close]').forEach(button => {
  button.addEventListener('click', () => button.closest('dialog').close());
});
document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
}));
$('saved-open').addEventListener('click', () => {
  if (storedDraft && Date.now() - storedDraft.savedAt > 30 * 86400000) {
    storedDraft = null;
    try { localStorage.removeItem(storageKey); } catch { /* Storage may be disabled. */ }
  }
  const container = $('saved-content');
  container.replaceChildren();
  if (!storedDraft) {
    const text = document.createElement('p');
    text.textContent = 'Your next great design starts here. Choose a palette and select Save draft to keep it for later.';
    container.append(text);
  } else {
    const draft = { ...storedDraft };
    const p = palettes.find(palette => palette.id === draft.palette);
    const card = document.createElement('div');
    card.className = 'draft-card';
    card.setAttribute('aria-hidden', 'true');
    card.innerHTML = cardSVG(p, draft.initials);
    const description = document.createElement('p');
    description.textContent = `${p.name} · ${draft.initials || 'No initials'} · Saved ${new Date(draft.savedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
    const button = document.createElement('button');
    button.className = 'button primary';
    button.textContent = 'Continue this design';
    button.addEventListener('click', () => {
      state.palette = draft.palette;
      state.initials = draft.initials;
      syncInput();
      $('saved-dialog').close();
      changeStep(0);
      notify('Your saved design is back on the canvas.');
    });
    container.append(card, description, button);
  }
  updateSavedStatus();
  $('saved-dialog').showModal();
});
$('reset-demo').addEventListener('click', () => {
  storedDraft = null;
  try { localStorage.removeItem(storageKey); } catch { /* Still reset the session. */ }
  state.palette = 'navy';
  state.initials = 'FA';
  syncInput();
  $('reset-dialog').close();
  changeStep(0);
  notify('A fresh canvas. Ready for your next demo.');
});
if (storedDraft) {
  state.palette = storedDraft.palette;
  state.initials = storedDraft.initials;
}
renderPalettes();
syncInput();
renderCard();

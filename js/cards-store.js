// Erst nach bestätigtem Schreibvorgang die sichtbaren Listen ersetzen.
import { get, set } from './db.js';

let custom = [];
let hidden = new Set();
let pending = Promise.resolve();

export async function loadCardStore() {
  const [c, h] = await Promise.all([get('customCards', []), get('hiddenCards', [])]);
  custom = Array.isArray(c) ? c : [];
  hidden = new Set(Array.isArray(h) ? h : []);
}

function enqueue(change) {
  const task = pending.then(change);
  pending = task.catch(() => {}); // Folgende Änderungen auch nach einem Fehler zulassen.
  return task;
}

const key = (gameId, cardId) => `${gameId}/${cardId}`;
export const isHidden = (gameId, cardId) => hidden.has(key(gameId, cardId));
export const hiddenCount = () => hidden.size;

function changeHidden(change) {
  return enqueue(async () => {
    const next = new Set(hidden);
    change(next);
    await set('hiddenCards', [...next]);
    hidden = next;
  });
}
export const hideCard = (game, card) => changeHidden(next => next.add(key(game, card)));
export const unhideCard = (game, card) => changeHidden(next => next.delete(key(game, card)));
export const clearHidden = () => changeHidden(next => next.clear());

export const getCustom = (gameId) => gameId ? custom.filter(c => c.game === gameId) : custom;

export function addCustom({ game, list, cat, text }) {
  return enqueue(async () => {
    const card = { id: 'c-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), game, list, cat, text: text.trim() };
    const next = [...custom, card];
    await set('customCards', next);
    custom = next;
    return card;
  });
}

export function removeCustom(id) {
  return enqueue(async () => {
    const next = custom.filter(c => c.id !== id);
    await set('customCards', next);
    custom = next;
  });
}

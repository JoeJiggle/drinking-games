import test from 'node:test';
import assert from 'node:assert/strict';
import { initDb, get, sessionOnly } from '../js/db.js';
import { addPlayer, clearPlayers, getPlayers, setTemporary } from '../js/players.js';
import { addCustom, getCustom, removeCustom, hideCard, unhideCard, hiddenCount } from '../js/cards-store.js';

test('Sitzung ohne IndexedDB trennt die normale Liste von temporären Namen', async () => {
  await initDb();
  assert.ok(sessionOnly());
  addPlayer('Anna & Bob', 'm');
  setTemporary(true);
  assert.deepEqual(getPlayers(), []);
  addPlayer('Gast', 'f');
  assert.equal((await get('players'))[0].name, 'Anna & Bob');
  await clearPlayers();
  setTemporary(false);
  assert.equal(getPlayers()[0].name, 'Anna & Bob');
  await clearPlayers();
  assert.deepEqual(await get('players'), []);
});

test('Direkt aufeinanderfolgende Kartenänderungen bleiben erhalten', async () => {
  await initDb();
  const [a, b] = await Promise.all(['A', 'B'].map(text =>
    addCustom({ game: 'never', list: 'cards', cat: 'mild', text })));
  assert.deepEqual(await get('customCards'), [a, b]);
  await removeCustom(a.id);
  assert.deepEqual(getCustom(), [b]);
  await Promise.all([hideCard('never', b.id), unhideCard('never', b.id)]);
  assert.equal(hiddenCount(), 0);
  assert.deepEqual(await get('hiddenCards'), []);
});

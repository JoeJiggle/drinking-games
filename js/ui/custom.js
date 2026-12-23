// Eigene Karten schreiben und löschen
import { t, pick } from '../i18n.js';
import { go, render } from '../router.js';
import { getGames, getGame } from '../games/registry.js';
import { getCustom, addCustom, removeCustom } from '../cards-store.js';
import { checkCustomText, MAX_TEXT } from '../core/custom.js';
import { esc, icons } from './dom.js';
import { shell } from './shell.js';
import { showToast } from './toast.js';
import { visibleCategories } from './setup.js';

const form = { game: null, list: null, cat: null, text: '' }; // bleibt beim Neuzeichnen erhalten

const editableGames = () => getGames().filter((g) => g.status === 'active' && g.meta.custom?.length);

function seg(name, items, current) {
  return `
    <div class="seg" role="group" style="grid-template-columns:repeat(${items.length > 3 ? 2 : items.length},1fr)">
      ${items.map((i) => `<button data-${name}="${i.value}" aria-pressed="${i.value === current}">${esc(i.label)}</button>`).join('')}
    </div>`;
}

export function customView(root) {
  const games = editableGames();
  if (!games.some((g) => g.id === form.game)) form.game = games[0].id;
  const game = getGame(form.game);
  const lists = game.meta.custom;
  if (!lists.some((l) => l.list === form.list)) form.list = lists[0].list;
  const def = lists.find((l) => l.list === form.list);
  const cats = visibleCategories(game);
  if (!cats.some((c) => c.id === form.cat)) form.cat = cats[0].id;

  const mine = getCustom(game.id);
  const listLabel = (list) => pick(lists.find((l) => l.list === list)?.label);
  const catOf = (id) => (game.meta.categories || []).find((c) => c.id === id);

  shell(root, {
    title: t('custom.title'),
    gear: false,
    onBack: () => go('settings'),
    body: `
      <p class="lead">${esc(t('custom.lead'))}</p>

      <h2 class="section">${esc(t('custom.new'))}</h2>
      <div class="group form">
        ${games.length > 1 ? `<label class="field-label">${esc(t('custom.game'))}</label>${seg('game', games.map((g) => ({ value: g.id, label: pick(g.meta.name) })), form.game)}` : ''}
        ${lists.length > 1 ? `<label class="field-label">${esc(t('custom.type'))}</label>${seg('list', lists.map((l) => ({ value: l.list, label: pick(l.label) })), form.list)}` : ''}
        <label class="field-label">${esc(t('custom.category'))}</label>
        ${seg('cat', cats.map((c) => ({ value: c.id, label: `${c.icon} ${pick(c.name)}` })), form.cat)}
        <label class="field-label" for="ctext">${esc(t('custom.text'))}</label>
        <textarea id="ctext" rows="3" maxlength="${MAX_TEXT}" placeholder="${esc(t('custom.placeholder'))}">${esc(form.text)}</textarea>
        <p class="hint">${esc(pick(def.hint))}</p>
        <p class="add-msg" id="cmsg" role="status"></p>
        <button class="btn-primary" id="cadd" style="--c:${game.meta.color};--c2:${game.meta.color2}">${esc(t('custom.add'))}</button>
      </div>

      <h2 class="section">${esc(t('custom.list'))} · ${esc(pick(game.meta.name))}</h2>
      <ul class="plist">
        ${
          mine.length
            ? mine
                .map((c) => {
                  const cat = catOf(c.cat);
                  return `
              <li class="prow ccard">
                <div class="ccard-body">
                  <span class="ccard-meta">${esc(listLabel(c.list))} · ${cat ? `${cat.icon} ${esc(pick(cat.name))}` : esc(c.cat)}</span>
                  <span class="ccard-text"></span>
                </div>
                <button class="del" data-del="${esc(c.id)}" aria-label="${esc(t('custom.delete'))}">${icons.close}</button>
              </li>`;
                })
                .join('')
            : `<li class="empty">${esc(t('custom.empty'))}</li>`
        }
      </ul>`,
  });

  root.querySelectorAll('.ccard-text').forEach((el, i) => { el.textContent = mine[i].text; });
  const text = document.getElementById('ctext');
  text.addEventListener('input', () => {
    form.text = text.value;
  });
  const pickSeg = (name, key) =>
    root.querySelectorAll(`[data-${name}]`).forEach((b) =>
      b.addEventListener('click', () => {
        form[key] = b.dataset[name];
        render();
      }),
    );
  pickSeg('game', 'game');
  pickSeg('list', 'list');
  pickSeg('cat', 'cat');

  document.getElementById('cadd').addEventListener('click', async (event) => {
    const error = checkCustomText(form.text, def.maxPlayers ?? 0);
    if (error) {
      document.getElementById('cmsg').textContent = t(`custom.err.${error}`);
      return;
    }
    const button = event.currentTarget;
    button.disabled = true;
    const draft = form.text;
    try { await addCustom({ game: game.id, list: form.list, cat: form.cat, text: draft }); }
    catch { return; }
    finally { button.disabled = false; }
    if (draft !== form.text) return;
    form.text = '';
    showToast({ id: 'custom', text: t('custom.added'), duration: 2000 });
    render();
  });

  root.querySelectorAll('[data-del]').forEach((b) =>
    b.addEventListener('click', async () => {
      if (!window.confirm(t('custom.deleteConfirm'))) return;
      try { await removeCustom(b.dataset.del); } catch { return; }
      render();
    }),
  );
}

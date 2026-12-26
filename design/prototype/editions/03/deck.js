import {places, cat, setBy, inCat, inSet, search, listFrom, distinct, hrefFor, texts, pubFor, clip} from '../../assets/core.js';
import {lib, been, list, objects, parseRef, pinpoint, lines} from '../../final/state.js';
import {candidates, getQuery, cleanSort, popFilters} from '../../final/library.js';
import {excerpt} from '../../final/reader.js';

export const firstTheme = 'den-dlya-sebya';
export const options = [
  ['fresh', 'Ещё не бывали', 'Footprints', p => !been(p)],
  ['map', 'Есть карта', 'MapPin', p => !!p.mapsUrl],
  ['text', 'Есть текст Тани', 'BookOpen', p => p.publicationIds.some(id => texts[id])]
];
export const isFilm = r => ['home', 'ideas'].includes(r.page);
export const themeOf = key => setBy[key] || cat[key];
export function sourceOf(r) {
  const q = getQuery(r);
  const f = popFilters(r.params).join(',');
  const sort = cleanSort(r.params);
  return {
    theme: ['category','collection'].includes(r.page) ? r.id : 'all',
    ...(r.page !== 'search' ? {board: '1'} : {}),
    ...(f ? {f} : {}), ...(sort ? {sort} : {}), ...(q ? {q} : {})
  };
}
const validTopics = input => distinct(String(input || '').split(',').filter(themeOf)).slice(0, 3);
export function recipe(r) {
  const val = k => r.params.get(k) || '';
  const keys = validTopics(val('theme') || val('issue'));
  const own = ['saved', 'plan'].includes(val('from')) ? val('from') : '';
  const personal = list(val('list'));
  const shared = listFrom(val('pool'));
  const q = val('q').trim().slice(0, 96);
  const custom = own || personal || shared.length || q || val('theme') === 'all';
  if (!keys.length && !custom && r.page !== 'mix' && r.page !== 'ideas') keys.push(firstTheme);
  const board = val('board') === '1' && keys.length <= 1 && !own && !personal && !shared.length;
  const flags = Object.fromEntries(options.filter(([k]) => val(k) === '1').map(([k]) => [k, '1']));
  const seed = Number(val('seed'));
  return {
    theme: keys.join(',') || 'all', ...flags,
    ...(own ? {from: own} : personal ? {list: personal.id} : shared.length ? {pool: shared.join(',')} : {}),
    ...(board ? {board:'1',f:popFilters(r.params).join(','),sort:cleanSort(r.params)} : {}),
    ...(q ? {q} : {}),
    ...(Number.isSafeInteger(seed) && seed > 0 && seed < 1e9 ? {seed} : {})
  };
}
export const reroll = () => 1 + Math.floor(Math.random() * 999999998);
function shuffle(rows, seed) {
  if (!seed) return rows;
  const copy = rows.slice();
  for (let i = copy.length - 1; i; --i) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor(seed / 4294967296 * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
// Rotate across themes, preserving editorial order in each and deduplicating shared places.
export function blend(settings) {
  const keys = validTopics(settings.theme);
  const groups = keys.map(k => setBy[k] ? inSet(k) : inCat(k));
  const mixed = [];
  if (groups.length) {
    for (let i = 0; i < Math.max(...groups.map(g => g.length)); ++i) {
      for (const g of groups) if (g[i]) mixed.push(g[i]);
    }
  }
  const own = settings.from ? objects(lib[settings.from]) : settings.list ? objects(list(settings.list)?.slugs || []) :
    settings.pool ? objects(listFrom(settings.pool)) : null;
  const pool = groups.length ? distinct(mixed).filter(p => !own || own.includes(p)) : own || places;
  const matching = pool.filter(p => options.every(([k,,, test]) => !settings[k] || test(p)));
  const section = keys.length ? (setBy[keys[0]] ? 'collection' : 'category') : 'catalog';
  const rows = settings.board ? candidates({
    page:section, id:keys[0], params:new URLSearchParams(settings)
  }).filter(({p}) => matching.includes(p)) : search(settings.q || '', matching);
  const title = settings.q ? 'Поиск · ' + clip(settings.q, 28) :
    settings.from === 'plan' ? 'Для встречи' : settings.from === 'saved' ? 'Из закладок' :
    settings.list ? clip(list(settings.list)?.name, 33) : settings.pool ? 'Из списка' :
    keys.length > 1 ? 'Моя лента' : keys.length ? themeOf(keys[0]).title : 'Все места';
  return {keys, title, rows: shuffle(rows, settings.seed)};
}
export function deck(r) {
  const settings = recipe(r);
  const {keys, title, rows} = blend(settings);
  const fallback = Math.max(0, Math.min(rows.length - 1, Math.floor(Number(r.params.get('n'))) || 0));
  const found = rows.findIndex(x => x.p.slug === r.params.get('p'));
  const index = found < 0 ? fallback : found;
  return {settings, keys, title, rows, index, current: rows[index]};
}
export function savedMix() {
  const raw = lib.extra?.mix;
  if (!raw || typeof raw !== 'object') return;
  const theme = validTopics(raw.theme).join(',') || 'all';
  return {theme, ...Object.fromEntries(options.filter(([k]) => raw[k] === '1').map(([k]) => [k, '1']))};
}
export function comparable(settings, current) {
  return hrefFor('duel', {...settings, p: current?.slug});
}
export function pairing(r) {
  const d = deck(r);
  const rows = d.rows.slice(d.index).concat(d.rows.slice(0, d.index)).slice(0, 8);
  const moves = (r.params.get('moves') || '').replace(/[^01]/g, '').slice(0, Math.max(rows.length - 1, 0));
  const pair = rows.slice(0, 2);
  let runnerUp;
  for (let n = 0; n < moves.length; n++) {
    const lost = moves[n] === '0' ? 1 : 0;
    runnerUp = pair[lost];
    pair[lost] = rows[n + 2];
  }
  const winner = pair.find(Boolean);
  const won = rows.length && moves.length === rows.length - 1;
  return {...d, rows, moves, pair, winner, runnerUp, won};
}

// Pull only exact passages from the saved article. A direct hit or selected paragraph comes first.
const cues = {
  'telegram-270': 'Теперь дома пахнет пихтой',
  'telegram-214': 'Бассейн на высоте',
  'telegram-440': 'Я давно мечтала',
  'telegram-633': 'Открыла для себя новый ресторан',
  'telegram-838': 'Хотелось побыть вдвоём',
  'telegram-648': 'Пост для тех, кто устал',
  'telegram-809': 'Зато малиновый чай'
};
export function detail(row, settings = {}) {
  const {p, hit} = row;
  const fixed = settings.from === 'plan' ? parseRef(p, lib.planRefs[p.slug]) : null;
  const pubs = pubFor(p);
  const a = fixed?.article || hit || pubs.find(x => texts[x.id]) || pubs[0];
  const q = settings.q || '';
  const source = texts[a.id] || '';
  const start = cues[a.id] && !q ? source.indexOf(cues[a.id]) : -1;
  const line = start < 0 ? '' : source.slice(start).split(/\n|(?<=[.?!])\s+/u)[0];
  const raw = fixed?.quote || line || excerpt(a, q);
  const text = raw?.trim() || '';
  const number = fixed?.number ?? (text ? lines(a).findIndex(x => x.includes(text)) : -1);
  const ref = pinpoint(a, q, number >= 0 ? number : undefined);
  // No unverified quote, price or promotion on a recommendation cover.
  const quote = /₽|рубл|https?:|#[а-яa-z]|скидк|промокод/iu.test(text) ? '' : text;
  return {a, q, ref, quote, number, p};
}

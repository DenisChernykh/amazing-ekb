import {
  esc, btn, link, icon, label, el, sets, hrefFor, count, two, photo,
  type, clip, src, locationOf, dismissToast, place
} from '../../assets/core.js';
import {lib, selected, bookmarkCount} from '../../final/state.js';
import {
  cover, coverCrops, setArt, avatar, saveButton, goBack, empty, textLink, primary, postURL, placeURL
} from '../../final/ui.js';
import {paragraphLink, album} from '../../final/reader.js';
import {deck, detail, comparable, isFilm, savedMix} from './deck.js';

const shortNames = {'za-gorod':'За город'};
const angles = {
  sky:'50% 72%', 'sanduny-ural':'48% 50%', 'bani-sedelniki':'50% 28%',
  'grigoryevskie-sady':'50% 35%', 'privet-livan':'50% 30%', 'ogni':'49% 38%',
  'loginovo':'50% 39%', 'kulturnye-tsennosti':'50% 37%', 'pankoff-bakery':'52% 70%'
};
// A line drawing, explicitly labelled where the guide has no photograph.
export function still(cls = '') {
  return `<span class="photo r-still ${cls}" role="img" aria-label="В архиве нет фотографии">
    <svg viewBox="0 0 310 214" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.4">
      <g transform="rotate(-11 155 107)">
        <ellipse cx="153" cy="107" rx="91" ry="88"/>
        <path d="M228 108A76 76 0 1 1 79 91C103 -3 222 25 228 108Z"/>
        <path d="M31 18L32 69Q32 85 46 85Q58 85 58 69L60 18M40 19L41 65M50 18L50 65M46 85L45 194"/>
        <path d="M271 18L270 194M271 18Q249 54 253 98L270 106"/>
      </g>
      <g transform="rotate(11 153 105)" stroke-width="4.5">
        <path d="M98 104Q132 78 150 104T202 104M98 119Q132 93 150 119T202 119M103 132Q128 107 148 132T199 132M127 85C100 88 108 53 108 53Q149 55 143 85Z"/>
        <path d="M149 84C157 56 183 65 183 65Q178 92 149 84Z"/>
      </g>
      <path d="M65 185V211M53 198H78M76 173V182M72 178H81M243 16V40M230 28H256"/>
    </svg><span>Без фотографии</span>
  </span>`;
}
export const print = (p, cls = '', tiny = false) =>
  cover(p) ? photo(cover(p), '', cls, tiny, true, angles[p.slug] || coverCrops[p.slug]) : still(cls);
export const stamp = () => link('home', '<span>amazing<b>ekb</b></span>', 'spark', label('Amazing EKB · Ещё идея'));
const badge = () => `<b class="saved-count" ${bookmarkCount() ? '' : 'hidden'}>${bookmarkCount()}</b>`;
export const meter = () => `<span class="r-tally" ${lib.plan.length ? '' : 'hidden'}>${lib.plan.length}</span>`;
const quick = (where, name, title, extra = '') => link(where, icon(name, 23) + extra, 'mini quick', label(title));
const planDoor = () => quick('plan', 'UsersRound', 'Приглашение на встречу', meter());
const searchDoor = () => quick('search', 'Search', 'Поиск');
const saveDoor = () => quick('my', 'Bookmark', 'Мои места', badge());
const navData = [
  ['home', 'Идеи', 'Sparkles'], ['catalog', 'Места', 'LayoutGrid'],
  ['collections', 'Подборки', 'Layers'], ['archive', 'Обзоры', 'BookOpen'], ['my', 'Мои', 'Bookmark']
];
function navigation(current, phone = false) {
  return `<nav class="main-nav ${phone ? 'bottom' : 'r-top'}" aria-label="Основное меню">${navData.map(([key, text, i]) =>
    link(key, (phone ? icon(i, 21) : '') + '<span>' + text + '</span>' + (key === 'my' ? badge() : ''),
      '', key === current ? 'aria-current="page"' : '')).join('')}</nav>`;
}
export function chrome(r, {current, back, footer}) {
  const here = ['mix','duel','ideas'].includes(r.page) ? 'home' : current;
  const bottom = navigation(here, true);
  if (isFilm(r)) return {header:'', top:'', bottom, footer:''};
  const backBtn = r.page === 'search' ? '' : goBack(back);
  const desktop = `<div class="r-pins">${searchDoor()}${planDoor()}${link('about', avatar(), 'mini r-who', label('Гид Тани Стрельчук'))}</div>`;
  const header = `<header class="r-head">
    ${backBtn}${stamp()}${navigation(here)}${desktop}
    <div class="r-pocket">${searchDoor()}${planDoor()}</div>
  </header>`;
  return {header, top:'', bottom, footer};
}

export function toPlan(p, ref = '', short = false) {
  const active = selected(p);
  const title = (active ? 'Убрать из приглашения · ' : 'Предложить для встречи · ') + p.title;
  return btn('propose', icon(active ? 'Check' : 'Plus', 19) + (active ? 'В плане' : 'В план'),
    'r-add' + (short ? ' r-add-small' : ''), `aria-pressed="${active}" data-slug="${p.slug}" data-ref="${esc(ref)}" ${label(title)}`);
}
export const readDetail = d => d.number >= 0 ? paragraphLink(d.a, d.number) : postURL(d.a, d.q);
export const readPlace = d => placeURL(d.p, d.q ? d.a : undefined, d.q || undefined, d.q && d.number >= 0 ? d.number : undefined);
const progress = (n, len) =>
  `<div class="r-progress" role="progressbar" aria-label="Лента мест" aria-valuenow="${n + 1}" aria-valuemin="1" aria-valuemax="${len}" aria-valuetext="${n + 1} из ${len}">
    ${len <= 12 ? Array.from({length: len}, (_, i) => `<i class="${i <= n ? 'lit' : ''}"></i>`).join('') :
      `<i style="--progress:${100 * (n + 1) / len}%"></i>`}
  </div>`;
const themeName = d => d.keys.length === 1 && shortNames[d.keys[0]] && !d.settings.q ? shortNames[d.keys[0]] : d.title;
const tally = (n, len) => `<span class="r-index"><b>${two(n+1)}</b> / ${two(len)}</span>`;
function headTools(r, d) {
  const current = d.current?.p;
  const duel = d.rows.length > 1 ? link(comparable(d.settings, current), icon('ArrowLeftRight', 19) + 'Сравнить', 'r-vs', label('Сравнить по парам')) : '';
  return `<div class="r-upper">
    ${d.rows.length ? progress(d.index, d.rows.length) : ''}
    <div class="r-phone">
      ${stamp()}<div>${searchDoor()}${planDoor()}</div>
    </div>
    <div class="r-topic">
      ${r.page === 'ideas' ? goBack('collections') : ''}
      ${link(hrefFor('mix', d.settings), esc(clip(themeName(d), 29)) + icon('ChevronDown', 20), 'r-pick', label('Сменить тему · ' + d.title))}
      ${d.rows.length ? tally(d.index,d.rows.length) : ''}
      ${duel}
    </div>
  </div>`;
}
export function rail(d) {
  const own = savedMix();
  const now = d.keys.length === 1 && !d.settings.q && !d.settings.from ? d.keys[0] : '';
  const list = sets.map(s => {
    const art = setArt(s);
    const current = now === s.slug;
    return link(hrefFor('home',{theme:s.slug}),
      `<span class="r-shot">${photo(art.photo, '', '', true, true, art.pos)}</span>
      <span>${esc(shortNames[s.slug] || s.title)}<small>${count(s.placeSlugs.length)}</small></span>
      ${icon(current ? 'Check' : 'ArrowUpRight', 19)}`, 'r-mood', current ? 'aria-current="true"' : '');
  }).join('');
  const slots = lib.plan.map(s => print(place[s], '', true)).join('');
  return `<aside class="r-rail">
    <div class="r-awake">${stamp()}<div>${searchDoor()}${saveDoor()}</div></div>
    <nav class="main-nav r-jump" aria-label="Гид">
      ${link('catalog','Места')}${link('collections','Подборки')}${link('archive','Обзоры')}
    </nav>
    <section class="r-topics">
      <div class="r-turn"><h2>Сменить планы</h2>
       ${link(hrefFor('mix', d.settings), icon('SlidersHorizontal', 21), 'mini', label('Настроить ленту'))}
      </div>${list}
      <div class="r-tail">${textLink(hrefFor('mix',d.settings), own ? 'Изменить ленту' : 'Собрать ленту', 'ArrowRight')}
      ${own ? textLink(hrefFor('home',own),'Моя лента','Layers') : ''}</div>
    </section>
    ${link('plan', `<span class="r-preview">${slots || icon('UsersRound', 22)}</span>
      <span>${lib.plan.length ? 'Встреча · ' + lib.plan.length + ' из 3' : 'Позвать друзей'}</span>${icon('ArrowRight', 20)}`, 'r-intro')}
  </aside>`;
}
function copy(d) {
  const info = detail(d.current,d.settings), p = info.p;
  const category = p.categorySlugs[0];
  const back = btn('r-prev',icon('ArrowLeft',22),'r-circle',label('Предыдущая идея'));
  const next = btn('r-next',icon('RefreshCw',19)+'Ещё идея','r-next',label('Ещё идея'));
  const db = album(p);
  const text = info.quote && info.quote.length <= 111 ? '«' + info.quote + '»' : p.description;
  const quote = text !== p.description;
  const titleSize = p.title.length > 19 ? 'long' : p.title.length > 13 ? 'medium' : p.title.length > 10 ? 'normal' : 'short';
  return `<div class="r-space">
      ${!cover(p) ? still() : ''}
      ${db.length > 1 ? btn('gallery',icon('Images',18)+db.length,'r-more',`data-id="${p.slug}" data-no="0" ${label('Фотографии · ' + p.title)}`) : ''}
    </div>
    <div class="r-details">
      <div class="r-by">
        ${link('about', avatar()+'<span>Таня Стрельчук</span>', 'r-author', label('О проекте Тани Стрельчук'))}
        ${toPlan(p,info.ref,true)}${saveButton(p)}
      </div>
      <div class="r-words">
        ${link('category/' + category,esc(type(p)), 'r-cat')}
        <h1 class="${titleSize}">${link(readPlace(info),esc(p.title))}</h1>
        ${link(readDetail(info),esc(text) + (quote ? ' ' + icon('ArrowUpRight',17) : ''), 'r-line', label('К обзору Тани · ' + p.title))}
      </div>
      <div class="r-keys">${d.rows.length > 1 ? back+next : link('mix','Другая тема','r-next')}
        ${link(readPlace(info), 'О месте'+icon('ArrowUpRight',20), 'r-look')}
      </div>
    </div>`;
}
export function frame(r,d) {
  const p = d.current?.p;
  return `<section class="r-scene" aria-label="Идеи для отдыха" data-current="${p?.slug || ''}">
    <div class="r-negative" aria-hidden="true">${p && cover(p) ? print(p, 'r-exposure') : ''}</div>
    ${headTools(r,d)}
    ${p ? copy(d) : `<div class="r-no-results">${empty('Ничего не подошло','Измени условия в ленте или посмотри все места.', primary(hrefFor('mix',d.settings),'Изменить условия') + textLink('home?theme=all','Все места'),'SearchX').replace('<h2>','<h1>').replace('</h2>','</h1>')}</div>`}
    <span class="sr" role="status" aria-live="polite"></span>
  </section>`;
}
export function film(r) {
  const d = deck(r);
  return `<div class="r-cinema">${frame(r,d)}${rail(d)}</div>`;
}
export function pageTitle(r,fallback) {
  if (!isFilm(r)) return fallback;
  const p = deck(r).current?.p;
  return (p ? p.title + ' · ' : '') + 'Ещё идея · Amazing EKB';
}

// Keep the outgoing image underneath the incoming frame until the new image has decoded.
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function prime(d) {
  if (d.rows.length < 2 || navigator.connection?.saveData) return;
  const next = d.rows[(d.index + 1) % d.rows.length].p;
  const image = new Image();
  image.fetchPriority = 'low';
  const source = src(cover(next));
  if (source) image.src = source;
}
export function turn(ctx, delta) {
  const r = locationOf(), d = deck(r);
  const panel = el('.r-scene');
  if (!panel || d.rows.length < 2) return;
  const old = el('.r-exposure', panel);
  const active = document.activeElement;
  const keep = panel.contains(active) ? active?.dataset?.act : '';
  const i = (d.index + delta + d.rows.length) % d.rows.length;
  const key = hrefFor(r.page,{...d.settings,p:d.rows[i].p.slug});
  dismissToast();
  ctx.route.update(key);
  const next = locationOf(), data = deck(next);
  const t = document.createElement('template');
  t.innerHTML = frame(next, data);
  const target = el('.r-scene',t.content);
  target.dataset.sign = delta < 0 ? 'previous' : 'next';
  if (old?.tagName === 'IMG' && !reduced()) {
    const image = el('.r-exposure',target);
    if (image?.tagName === 'IMG') {
      old.className = 'photo r-ghost';
      old.removeAttribute('loading');
      el('.r-negative',target).prepend(old);
      const enter = () => {
        target.classList.add('r-ready');
        setTimeout(() => old.remove(), 460);
      };
      if (image.complete) enter();
      else image.decode().catch(() => {}).then(enter);
    }
  }
  panel.replaceWith(target);
  document.title = pageTitle(next);
  if (keep) el('[data-act="' + CSS.escape(keep) + '"]',target)?.focus({preventScroll:true});
  else if (active === document.body || !active.isConnected) el('#content')?.focus({preventScroll:true});
  watchFrame(next,ctx);
  el('[role=status]',target).textContent = data.current.p.title + ', ' + (i + 1) + ' из ' + data.rows.length;
}
export function watchFrame(r, ctx) {
  const panel = el('.r-scene'), d = deck(r);
  if (!panel || d.rows.length < 2) return;
  prime(d);
  let origin;
  const start = point => {
    if (!point || point.clientX < 22 || point.clientX > innerWidth - 18) return;
    origin = {x:point.clientX,y:point.clientY,time:performance.now()};
  };
  const reset = () => {
    origin = null;
    panel.removeAttribute('data-drag');
    panel.style.removeProperty('--drag-x');
  };
  const move = point => {
    if (!origin || !point) return;
    const dx = point.clientX - origin.x, dy = point.clientY - origin.y;
    if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) return reset();
    if (Math.abs(dx) < 8) return;
    panel.dataset.drag = '1';
    if (!reduced()) panel.style.setProperty('--drag-x', Math.max(-44, Math.min(44, dx * 0.23)) + 'px');
  };
  const stop = point => {
    if (origin && point) {
      const dx = point.clientX - origin.x, dy = point.clientY - origin.y;
      const fast = performance.now() - origin.time < 300;
      if (Math.abs(dx) > (fast ? 36 : 58) && Math.abs(dx) > Math.abs(dy) * 1.3) turn(ctx, dx < 0 ? 1 : -1);
    }
    reset();
  };
  panel.addEventListener('touchstart', e => {
    reset();
    if (e.touches.length === 1) start(e.touches[0]);
  }, {passive:true});
  panel.addEventListener('touchmove', e => e.touches.length === 1 ? move(e.touches[0]) : reset(), {passive:true});
  panel.addEventListener('touchend', e => stop(e.changedTouches[0]), {passive:true});
  panel.addEventListener('touchcancel', reset);
  panel.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button || e.target.closest('a,button')) return;
    panel.setPointerCapture(e.pointerId);
    start(e);
  });
  panel.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') move(e); });
  panel.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') stop(e); });
  panel.addEventListener('pointercancel', e => { if (e.pointerType === 'mouse') reset(); });
}

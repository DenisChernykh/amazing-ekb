import {locationOf, el} from '../../assets/core.js';
import {isFilm, deck} from './deck.js';
import {film, watchFrame, turn, chrome, pageTitle} from './reel.js';
import {mixer, duel, pickAction, pickKey} from './modes.js';
import {seasons,shelf,shelvesChanged} from './browse.js';
import {venue,story} from './story.js';
import {privateMatch,datePage,dateAction,planChanged,openMatch} from './date.js';
import {people} from './personal.js';
export {chrome, pageTitle as title};

export function screen(r, base, ctx) {
  const match = privateMatch(r);
  if (match) return match;
  if (isFilm(r)) return film(r);
  if (r.page === 'mix') return mixer(r);
  if (r.page === 'duel') return duel(r);
  if (r.page === 'collections') return seasons();
  const html = base(r);
  if (!html) return;
  const template = document.createElement('template');
  template.innerHTML = html;
  const root = template.content;
  shelf(r,root);
  people(root,r);
  if (r.page === 'plan' || r.page === 'invite') datePage(root,r);
  if (r.page === 'place') venue(root,r);
  if (r.page === 'post') story(root,r);
  return template.innerHTML;
}
export function setup() {
  const line = el('#status-line');
  if (line && 'ResizeObserver' in window) {
    new ResizeObserver(() => {
      document.documentElement.style.setProperty('--r-status',line.offsetHeight + 'px');
    }).observe(line);
  }
}
export function updated(r,ctx) {
  // A bookmark toggled in the saved film changes the whole set, including its count.
  if (ctx && isFilm(r) && r.params.get('from') === 'saved') {
    const visible = Number(el('.r-progress')?.getAttribute('aria-valuemax') || 0);
    if (visible !== deck(r).rows.length) ctx.refresh('.r-scene .marker,.r-no-results a');
    return;
  }
  shelvesChanged(r);
  planChanged(r);
}
export function mounted(r, kind, ctx) {
  if (isFilm(r)) watchFrame(r,ctx);
  openMatch(r,kind);
  updated(r);
}
export function action(act, b, ctx) {
  if (pickAction(act,b,ctx) || dateAction(act,b,ctx)) return true;
  if (act === 'r-next' || act === 'r-prev') {
    turn(ctx,act === 'r-next' ? 1 : -1);
    return true;
  }
}
export function keydown(e, ctx) {
  if (e.metaKey || e.altKey || e.ctrlKey || e.target.matches('input,textarea,select,[contenteditable]')) return;
  const r = locationOf();
  if (r.page === 'duel') return pickKey(e,ctx);
  if (isFilm(r) && ['ArrowLeft','ArrowRight'].includes(e.key)) {
    e.preventDefault();
    turn(ctx, e.key === 'ArrowLeft' ? -1 : 1);
    return true;
  }
}

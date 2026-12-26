import {
  el, esc, btn, label, icon, link, photo, place, post, owner,
  related
} from '../../assets/core.js';
import {pinpoint, selected} from '../../final/state.js';
import {mediaOf} from '../../final/reader.js';
import {getQuery} from '../../final/library.js';
import {textLink, placeURL} from '../../final/ui.js';
import {print, still, toPlan} from './reel.js';
import {viewing} from './browse.js';

export function venue(root,r) {
  const p = place[r.id], spot = el('.spot-info',root);
  if (!p || !spot) return;
  const blank = el('.blank-cover',root);
  if (blank) blank.innerHTML = still();
  const controls = el('.spot-ctas',spot), button = el('[data-act=propose]',spot);
  const map = el('a[target="_blank"]',controls);
  const line = document.createElement('div');
  line.className = 'r-plan-line';
  button.className = 'secondary';
  line.append(button);
  const plan = el('.personal-line a[href="#plan"]',spot);
  if (plan) line.append(plan);
  const compare = related(p).slice(0,3);
  const pool = [p,...compare].map(v => v.slug).join(',');
  if (map) controls.after(map);
  if (map) map.classList.add('r-map-location');
  controls.append(line);
  if (compare.length) {
    const more = el('.related-places',root);
    el('.section-head',more)?.insertAdjacentHTML('afterend',
        `<div class="r-another"><span>Вместе с «${esc(p.title)}»</span>${viewing({theme:'all',pool},compare.length + 1)}</div>`);
  }
  const by = el('.passage-by',spot);
  if (by) by.innerHTML = link('about',by.innerHTML,'r-tanya',label('О Тане Стрельчук'));
}
export function story(root,r) {
  const a = post[r.id], p = owner[r.id], page = el('.reading',root);
  if (!a || !page) return;
  const seal = el('.seal-stamp',page);
  if (seal) seal.remove();
  if (!p) return;
  const ref = pinpoint(a,getQuery(r),r.params.get('line'));
  const destination = placeURL(p,a,getQuery(r),r.params.get('line'));
  const at = el('.at-place',page);
  const gallery = mediaOf(a,p);

  // Use stills from this post only. The photo indices always open the original album order.
  const order = a.id === 'telegram-270' && gallery.length >= 7 ? [3,4,5] :
    gallery.length > 2 ? [0,Math.floor(gallery.length/2),gallery.length-1] : gallery.map((_,i) => i);
  const frame = (i,caption,desktop = false) => btn('gallery',
    photo(gallery[i],p.title,'',!desktop,!desktop,a.id === 'telegram-270' && i === 3 ? '50% 19%' : '') + caption,
    desktop ? 'r-visual r-desktop-photo' : 'r-cut',
    `data-id="${p.slug}" data-no="${i}" data-post="${a.id}" ${label('Фото из обзора · ' + (i+1) + ' из ' + gallery.length)}`);
  const cover = gallery.length ?
    frame(order[0],`<span>${icon('Images',18)} Из обзора · ${gallery.length}</span>`,true) :
    link(destination,print(p) + `<span>${esc(p.title)} ${icon('ArrowUpRight',17)}</span>`,'r-visual r-location');
  at.insertAdjacentHTML('afterbegin',cover);
  const action = document.createElement('div');
  action.className = 'r-story-actions';
  action.append(el('.marker',at));
  action.insertAdjacentHTML('beforeend',toPlan(p,ref,true));
  at.append(action);
  if (selected(p)) at.insertAdjacentHTML('beforeend',textLink('plan','Моё приглашение'));
  const head = el('.column-head',page);
  const meta = el('.meta',head);
  const jump = link(destination,esc(p.title) + icon('ArrowUpRight',16),'r-spot-name',label('К странице места · ' + p.title));
  if (meta) meta.outerHTML = `<div class="r-post-meta">${meta.outerHTML}${jump}</div>`;
  if (gallery.length) {
    const caption = `<span>${icon('Images',16)} ${gallery.length}</span>`;
    const cuts = order.map((i,n) => frame(i,n === order.length-1 ? caption : '')).join('');
    head.insertAdjacentHTML('beforeend',`<div class="r-inline-photo">${cuts}</div>`);
  }
}

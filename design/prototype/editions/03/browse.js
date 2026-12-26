import {
  photo, link, el, els, icon, label, esc, count, two, sets,
  place, search, hrefFor
} from '../../assets/core.js';
import {
  eyebrow, setArt, textLink, categoryThumb, avatar
} from '../../final/ui.js';
import {candidates, getQuery} from '../../final/library.js';
import {print} from './reel.js';
import {sourceOf} from './deck.js';

export function viewing(settings, n) {
  if (n < 2) return '';
  const play = link(hrefFor('ideas', settings), icon('Layers',18) + 'По одному', 'r-play',
    label('Листать по одному · ' + count(n)));
  const compare = link(hrefFor('duel', settings), icon('ArrowLeftRight',18) + 'Сравнить',
    'r-compare',label('Сравнить по парам · ' + count(Math.min(8,n))));
  return `<div class="r-watch">${play}${compare}</div>`;
}
function spread(s, i) {
  const a = setArt(s);
  const name = link('collection/' + s.slug,
    `<span class="r-poster">${photo(a.photo,'','',false,i < 2,a.pos)}</span>
    <span class="r-spread-tag"><span>${two(i+1)}</span>${count(s.placeSlugs.length)}</span>
    <h2>${esc(a.a)} <em>${esc(a.b)}</em> ${icon('ArrowUpRight',27)}</h2>
    <p>${esc(a.copy)}</p>`, 'r-series');
  return `<article class="r-spread">${name}${viewing({theme:s.slug},s.placeSlugs.length)}</article>`;
}
export function seasons() {
  return `<section class="r-seasons"><div class="r-foreword">
    <div>${eyebrow('По обзорам Тани')}<h1>Подборки</h1></div>
    ${textLink('mix','Смешать темы','SlidersHorizontal')}
    </div><div class="r-bill">${sets.map(spread).join('')}</div></section>`;
}
function catalog(root) {
  const holder = el('.catalog-index',root);
  if (!holder) return;
  const band = document.createElement('div');
  band.className = 'r-categories';
  for (const row of els('.category-row',holder).slice(0,6)) {
    const key = row.getAttribute('href').split('/')[1];
    const p = place[categoryThumb[key]];
    el('.tiny-pic',row).innerHTML = print(p);
    band.append(row);
  }
  holder.before(band);
}
function directory(root) {
  const region = el('.directory-intro',root);
  const cover = el('.dir-cover',root);
  if (!region || !cover) return;
  // The full-bleed cover is always credited. Its caption leads back to the photographed place.
  const aside = document.createElement('div');
  for (const child of [...region.children]) if (child !== cover) aside.append(child);
  aside.className = 'r-section-title';
  region.append(aside);
}
function archive(root) {
  const section = el('.directory-intro',root);
  if (!section) return;
  const opening = document.createElement('div');
  opening.className = 'r-archive-title';
  opening.innerHTML = link('about',avatar(),'r-face',label('О Тане Стрельчук'));
  const words = document.createElement('div');
  for (const child of els('.eyebrow,h1,p',section)) words.append(child);
  opening.append(words);
  section.prepend(opening);
}
export function shelf(r, root) {
  if (r.page === 'catalog') catalog(root);
  if (r.page === 'archive') archive(root);
  if (r.page === 'category' || r.page === 'collection') directory(root);
}
export function shelvesChanged(r) {
  const root = el('#dynamic');
  if (!root || el('.r-watch',root)) return;
  if (!el('.card-stack',root)) {
    if (r.page === 'search' && el('.clues',root) && !el('.r-clue-pic',root)) {
      const p = place['sanduny-ural'];
      el('.clues',root).insertAdjacentHTML('beforeend',link('place/'+p.slug,print(p) +
        `<span>${esc(p.title)} ${icon('ArrowUpRight',17)}</span>`,'r-clue-pic'));
    }
    return;
  }
  const n = r.page === 'search' ? search(getQuery(r)).length : candidates(r).length;
  const head = el('.refine,.hit-nav',root);
  if (head) head.insertAdjacentHTML('beforebegin',viewing(sourceOf(r),n));
}

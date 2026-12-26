import {
  el, esc, icon, link, hrefFor, listFrom, count, place
} from '../../assets/core.js';
import {lib, list} from '../../final/state.js';
import {textLink} from '../../final/ui.js';
import {print} from './reel.js';
import {savedMix, blend, themeOf, options} from './deck.js';
import {viewing} from './browse.js';

function mixLink(recipe) {
  const {keys,rows} = blend(recipe);
  const titles = keys.map(k=>themeOf(k).title);
  if (!keys.length) titles.push(...options.filter(([key])=>recipe[key]).map(([,t])=>t));
  const strip = rows.slice(0,3).map(row=>print(row.p,'',true)).join('');
  return `<section class="r-personal-mix">
    ${link(hrefFor('ideas',recipe),
      `<span class="r-preview">${strip || icon('Layers',22)}</span>
        <span><strong>Моя лента</strong> · ${count(rows.length)}<small>${esc(titles.join(' / '))}</small></span>`)}
    ${textLink(hrefFor('mix',recipe),'Изменить','SlidersHorizontal')}
  </section>`;
}
function own(root,r) {
  const note = el('.notebook',root);
  if (!note || r.id) return;
  const panel = el('.notebook-panel',note);
  const fresh = el('.first-bookmark',panel);
  const stack = el('.card-stack',panel);
  if (fresh) {
    const art = ['gussi','pankoff-bakery','ogni'].map(id=>print(place[id])).join('');
    el('.paper-cut',fresh).outerHTML = `<div class="r-tease" aria-hidden="true">${art}</div>`;
  }
  if (stack) stack.insertAdjacentHTML('beforebegin',viewing({from:'saved'},lib.saved.length));
  const recipe = savedMix();
  if (recipe) panel.insertAdjacentHTML('afterbegin',mixLink(recipe));
}
function privateList(root,r) {
  const side = el('.personal-list aside',root);
  if (!side) return;
  const own = r.page === 'list';
  const ids = own ? list(r.id).slugs : listFrom(r.id);
  if (!ids.length) return;
  const art = ids.slice(0,3).map(key=>print(place[key])).join('');
  side.insertAdjacentHTML('afterbegin',`<div class="r-list-art" aria-hidden="true">${art}</div>`);
  const selection = own ? {list:r.id} : {pool:ids.join(',')};
  el('.line-actions',side).insertAdjacentHTML('beforebegin',viewing(selection,ids.length));
}
function about(root) {
  const profile = el('.profile',root);
  if (!profile) return;
  el('.city-mark',profile)?.remove();
  const hero = el('.portrait',profile);
  hero.append(el('.profile-title',profile));
  el('.profile-copy .tools',profile).insertAdjacentHTML('beforebegin',`<div class="r-trio">
    ${['engels','sanduny-ural','ogni'].map(key=>link('place/'+key,print(place[key],'',true) +
      `<span>${esc(place[key].title)} ${icon('ArrowUpRight',15)}</span>`)).join('')}
    </div>`);
  const info = el('.about-guide .section-head',root);
  info.insertAdjacentHTML('afterend',`<div class="r-how">
    <h3>Как выбрать место?</h3>
    <p>Листай идеи по одной, кнопками или свайпом. На клавиатуре подойдут стрелки влево и вправо.
      В режиме сравнения выбирай место из пары цифрами 1 и 2. В финале можно позвать друзей.</p>
    ${textLink('mix','Выбрать темы','Layers')}
    <h3>Как договориться вдвоём?</h3>
    <p>Добавьте в план два или три места. Отмечайте понравившиеся по очереди на одном экране.
      Гид покажет совпадения. Если вы далеко друг от друга, скопируй приглашение для чата.</p>
    ${textLink('plan','Собрать приглашение','UsersRound')}</div>`);
}
export function people(root,r) {
  if (r.page === 'my') own(root,r);
  if (r.page === 'list' || r.page === 'shared') privateList(root,r);
  if (r.page === 'about') about(root);
  if (r.page === 'quiz') el('.quiz-result .city-mark',root)?.remove();
}

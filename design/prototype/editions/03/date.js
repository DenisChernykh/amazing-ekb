import {
  btn, icon, el, els, place, esc, link, label, listFrom, count, locationOf, two, toast
} from '../../assets/core.js';
import {lib, invitation, flush} from '../../final/state.js';
import {eyebrow, textLink, primary} from '../../final/ui.js';
import {patchLink} from '../../final/library.js';
import {previewPlan} from '../../final/quotations.js';
import {print} from './reel.js';

// Two linked outlines, drawn in one continuous direction.
const hearts = () => `<svg class="r-hearts" viewBox="0 0 170 120" fill="none" stroke="currentColor" stroke-width="6" aria-hidden="true">
  <path d="M59 97Q-10 59 10 28C19 14 35 12 48 22C56-8 97 2 96 29Q95 55 59 97Z"/>
  <path d="M106 114Q60 53 78 32C91 14 113 27 119 44C151 23 174 57 148 81Q132 99 106 114Z"/>
</svg>`;
const startTwo = r => link(r.page === 'plan' ? 'plan?two=1' : patchLink(r,{two:'1',pick:''}),
  hearts() + '<span>Выбрать вдвоём<small>По очереди на одном экране</small></span>' + icon('ArrowRight',21),
  'r-together');

export function datePage(root,r) {
  const cups = el('.cups',root);
  if (!cups) return;
  cups.outerHTML = hearts();
  if (r.page === 'plan') {
    const title = el('.invite-title',root);
    title.insertAdjacentHTML('afterend','<div class="r-options"></div>');
    el('p',title).textContent = 'Добавь до трёх мест. Если есть текст обзора, выбери цитату для приглашения.';
    return;
  }
  const ids = listFrom(r.id,3);
  if (ids.length > 1 && r.params.get('preview') !== '1') {
    el('.letter-title p',root).textContent = 'Выбери место и скопируй ответ в чат.';
  }
  // The same photo order is used on the cover, in the choices and in a reply.
  for (const [i, card] of els('.choice',root).entries()) {
    const slug = ids[i];
    card.dataset.place = slug;
    const head = el('a',card);
    head.classList.add('r-invite-face');
    const pic = el('.choice-art',card);
    const number = el('.choice-number',pic);
    pic.innerHTML = print(place[slug]);
    pic.append(number);
  }
  if (ids.length > 1) {
    const end = el('.letter-end',root);
    const detailed = ids.some(id => place[id].title.length > (ids.length === 3 ? 17 : 21));
    const index = ids.map((slug,i) => btn('r-jump-place',
      print(place[slug],'',true) + `<span class="r-call-name">${esc(place[slug].title)}</span>`,'r-call-place',
      `data-key="${slug}" ${el('.choice[data-place="'+slug+'"].chosen',root)?'aria-current="true"':''} ${label('К варианту ' + (i + 1) + ' · ' + place[slug].title)}`)).join('');
    el('.choices',root).insertAdjacentHTML('beforebegin',
      `<div class="r-place-index${detailed ? ' detailed' : ''}" role="group" aria-label="Варианты встречи">${index}</div>`);
    end.insertAdjacentHTML('afterbegin',startTwo(r));
  }
}
export function planChanged(r) {
  if (r.page !== 'plan') return;
  const ticket = el('.ticket'), options = el('.r-options');
  if (!ticket || !options) return;
  const ids = lib.plan, n = ids.length;
  if (!el('.r-switch',ticket) && n > 1) {
    for (let i = 1; i < n; i++) {
      const title = [ids[i-1],ids[i]].map(k=>place[k].title).join(' и ');
      el('.ticket-roll',ticket).insertAdjacentHTML('beforeend',
        btn('r-swap',icon('ArrowLeftRight',20),'r-switch mini',
          `data-at="${i}" ${label('Поменять местами · ' + title)}`));
      el('#tickets',ticket).insertAdjacentHTML('beforeend',btn('r-swap',icon('ArrowLeftRight',18) + esc(title),'paper-link r-move',`data-at="${i}" ${label('Поменять местами · ' + title)}`));
    }
  }
  const content = n > 1 ? startTwo(r) + textLink('duel?from=plan','Сравнить по парам','ArrowLeftRight') :
    textLink('mix','Искать по темам','Layers') + textLink('duel?theme=all','Выбирать по парам','ArrowLeftRight');
  if (options.dataset.length !== String(n)) {
    options.dataset.length = n;
    options.innerHTML = content;
  }
}
function swap(i,ctx,expanded) {
  const ids = lib.plan;
  if (i < 1 || !ids[i]) return;
  [ids[i-1],ids[i]] = [ids[i],ids[i-1]];
  flush();
  ctx.refresh('[data-act=r-swap][data-at="'+i+'"]');
  if (expanded) {
    el('.ticket-peek')?.click();
    el('.r-move[data-at="'+i+'"]')?.focus({preventScroll:true});
  }
  toast('Порядок изменён');
}

// Shared device. Each round lives in memory only. No choice goes into history, an invitation or local storage.
let round;
const currentRound = r => {
  const draft = r.page === 'plan';
  const ids = draft ? lib.plan.slice() : listFrom(r.id,3);
  const refs = draft ? Object.values(lib.planRefs) : Object.values(previewPlan(r).keys);
  const preview = draft || r.params.get('preview') === '1';
  const back = draft ? 'plan' : invitation(ids,refs,preview);
  return {ids,refs,preview,back,key:r.key,phase:0,likes:[[],[]]};
};
const replay = () => btn('r-again',icon('RotateCcw',17)+'Ещё раз','paper-link');
function mutual({ids,refs,preview,likes,back}) {
  const common = ids.filter(id => likes.every(picks => picks.includes(id)));
  const display = common.map(id => {
    const p = place[id];
    const answer = preview ? invitation([id],refs,true) : back + (back.includes('?')?'&':'?') + 'pick=' + id;
    return link(answer, print(p) + `<span><strong>${esc(p.title)}</strong>
      <span>${preview ? 'Позвать сюда' : 'Выбрать для ответа'} ${icon('ArrowUpRight',19)}</span></span>`,'two-match');
  }).join('');
  const all = preview && common.length > 1 ? primary(invitation(common,refs,true),'Оставить все совпадения') : '';
  return `<div class="two-result">${hearts()}
    <h1>${common.length ? 'Обоим <em>нравится!</em>' : 'Вкусы <em>разошлись</em>'}</h1>
    <p>${common.length ? (common.length === 1 ? 'Вы выбрали одно и то же место.' : 'Совпало ' + count(common.length) + '. Выберите одно из них.') :
      'В этот раз совпадений нет. Можно попробовать другие варианты.'}</p>
    ${display ? `<div class="two-grid" data-number="${common.length}">${display}</div>` : ''}
    <div class="two-tools">${all}${!common.length ? primary('mix','Найти другие места') : ''}${replay()}${textLink(back,preview?'К вариантам':'К приглашению')}</div>
  </div>`;
}
function choice(s,i) {
  const p = place[s], active = round.likes[round.phase === 2 ? 1 : 0].includes(s);
  return btn('r-like',print(p) + `<span class="two-no">${two(i+1)}</span>
    <span class="two-name"><strong>${esc(p.title)}</strong><small>${esc(p.description)}</small></span>
    <span class="two-heart">${icon('Heart',23)}</span>`, 'two-choice',
    `data-key="${s}" aria-pressed="${active}" ${label('Подходит · '+p.title)}`);
}

function privateTurn() {
  const {ids,phase,likes,back} = round;
  if (phase === 3) return mutual(round);
  if (phase === 1) return `<div class="two-pass">
    ${hearts()}${eyebrow('Первая часть готова')}<h1>Передай <em>экран</em></h1>
    <p>Твои отметки скрыты. Когда второй человек сделает свой выбор, появятся только совпадения.</p>
    ${btn('r-advance','Теперь моя очередь'+icon('ArrowRight',20),'primary')}
    ${textLink(back,'Выйти без результата','X')}
  </div>`;
  const first = phase === 0;
  const n = likes[first ? 0 : 1].length;
  return `<div class="two-heading">
    <div>${eyebrow(first ? 'Первый участник · 1 / 2' : 'Второй участник · 2 / 2')}
    <h1>Куда <em>хочется?</em></h1></div>
    <p>Отметь все места, куда хочется пойти. Появятся только совпадения. Выбор не сохраняется.</p>
    </div>
    <div class="two-grid" data-number="${ids.length}">${ids.map(choice).join('')}</div>
    <div class="two-tools">${btn('r-advance',(first ? 'Скрыть мой выбор' : 'Узнать результат') + icon('ArrowRight',19),'primary',n?'':'disabled')}
    ${btn('r-skip','Ничего не подходит','paper-link',n?'hidden':'')}
    ${n ? `<span role="status">Выбрано · ${n}</span>` : ''}</div>`;
}
export function privateMatch(r) {
  if (r.params.get('two') !== '1' || !['plan','invite'].includes(r.page)) {
    round = null;
    return;
  }
  if (round?.key !== r.key) round = currentRound(r);
  if (round.ids.length < 2) return;
  return `<section class="two-person">${privateTurn()}</section>`;
}
function toChoice(card) {
  if (!card) return;
  const nav = el('.r-place-index');
  const style = nav && getComputedStyle(nav);
  const offset = style?.position === 'sticky' ? nav.offsetHeight + (parseFloat(style.top) || 0) : 0;
  const top = card.getBoundingClientRect().top + scrollY - (offset ? offset + 7 : 22);
  el('a',card)?.focus({preventScroll:true});
  window.scrollTo({top,behavior:'instant'});
}
export function openMatch(r,kind) {
  if (kind !== 'forward' || r.page !== 'invite' || !r.params.has('pick')) return;
  const card = el('.choice.chosen');
  if (!card) return;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (card.isConnected) {
      toChoice(card);
      el('[data-act=answer]',card)?.focus({preventScroll:true});
    }
  }));
}
export function dateAction(act,b,ctx) {
  if (act === 'r-swap') {
    swap(Number(b.dataset.at),ctx,b.classList.contains('r-move'));
    return true;
  }
  if (act === 'r-jump-place') {
    toChoice(els('.choice').find(c => c.dataset.place === b.dataset.key));
    return true;
  }
  if (!round || !['r-advance','r-skip','r-again','r-like'].includes(act)) return;
  if (act === 'r-like') {
    const likes = round.likes[round.phase === 2 ? 1 : 0];
    const s = b.dataset.key;
    if (!round.ids.includes(s)) return;
    if (likes.includes(s)) likes.splice(likes.indexOf(s),1);
    else likes.push(s);
    ctx.refresh('[data-act=r-like][data-key="'+CSS.escape(s)+'"]');
    return true;
  }
  if (act === 'r-again') round = currentRound(locationOf());
  else {
    round.phase++;
    if (round.phase === 3) {
      const overlap = round.likes[0].filter(id => round.likes[1].includes(id));
      // Forget individual choices immediately once the common entries are known.
      round.likes = [overlap,overlap];
    }
  }
  ctx.refresh('#content');
  window.scrollTo({top:0,behavior:'instant'});
  return true;
}

import {
  btn, link, icon, label, el, esc, cats, catIcons, sets, photo, type, count, two, hrefFor, inCat, toast, locationOf, clip
} from '../../assets/core.js';
import {lib, invitation, selected, flush, temporary} from '../../final/state.js';
import {saveButton, textLink, primary, small, setArt, empty, eyebrow, avatar} from '../../final/ui.js';
import {recipe, blend, options, pairing, themeOf, savedMix, reroll, comparable, detail} from './deck.js';
import {print, toPlan, readDetail, readPlace} from './reel.js';

const mixParams = r => {
  const {theme, fresh, map, text} = recipe(r);
  return Object.fromEntries(Object.entries({theme,fresh,map,text}).filter(([,v])=>v));
};
const recipeKey = settings => hrefFor('mix', settings);
const attr = (key, active) => `data-key="${esc(key)}" aria-pressed="${active}"`;
const createMood = (s, chosen) => {
  const a = setArt(s), active = chosen.includes(s.slug);
  return btn('r-topic',
    `<span class="r-shot">${photo(a.photo,'','',true,true,a.pos)}</span><span>${esc(s.title)}<small>${count(s.placeSlugs.length)}</small></span><i>${icon(active ? 'Check' : 'Plus',20)}</i>`,
    'r-mood', attr(s.slug,active));
};
function sampling(rows, settings) {
  const first = rows.slice(0,3);
  return `<div class="mix-roll" data-count="${first.length}">
    ${first.map(({p}) => link(hrefFor('ideas',{...settings, p:p.slug}),print(p)+`<span>${esc(p.title)}</span>`,'mix-cut',label('Начать с «'+p.title+'»'))).join('')}
    ${!first.length ? `<div class="mix-cut blank">${icon('SearchX',28)}<p>Попробуй снять один из фильтров</p></div>` : ''}
  </div>`;
}
export function mixer(r) {
  const config = mixParams(r);
  const {keys,rows} = blend(config);
  const stored = savedMix(), same = stored && recipeKey(config) === recipeKey(stored);
  const canReset = keys.length > 0 || Object.keys(config).length > 1;
  const picked = keys.map(key => btn('r-topic',esc(themeOf(key).title) + icon('X',15), 'mix-token',attr(key,true) + ' ' + label('Убрать · ' + themeOf(key).title))).join('');
  const remember = btn('r-pin-feed',icon(same?'Check':'BookmarkPlus',19) + (same ? 'Убрать из «Мои»' : stored ? 'Обновить мою ленту' : 'Запомнить выбор'), 'paper-link', `aria-pressed="${!!same}"`);
  const run = hrefFor('ideas', config);
  const actions = `<div class="mix-launch">
    ${rows.length ? primary(run,'Смотреть · ' + rows.length) : btn('r-reset','Сбросить фильтры','primary')}
    ${rows.length > 1 ? link(comparable(config),icon('ArrowLeftRight',18)+'По парам','secondary',label('Сравнить места по парам')) : ''}
  </div>`;
  const filters = options.map(([key, title, i]) =>
    btn('r-condition', icon(i,18) + esc(title) + (config[key] ? icon('Check',17) : ''), 'tag', attr(key,!!config[key]))).join('');
  return `<div class="mix-page">
    <section class="mix-lead">
      <div class="mix-head">${eyebrow('Выбор тем')}<h1>Собери <em>ленту</em></h1>
      <p>Выбери до трёх тем. Будем чередовать их, чтобы места не повторялись.</p></div>
      ${sampling(rows,config)}
      <div class="mix-count"><span role="status">${rows.length ? count(rows.length) : 'Нет совпадений'}</span>
        ${rows.length && canReset ? remember : ''}</div>
      ${stored && !same ? textLink(recipeKey(stored),'Моя лента','Layers','mix-stored') : ''}
      ${actions}
    </section>
    <section class="mix-tracks">
      <div class="r-turn"><h2>Что в планах?</h2>
        ${canReset ? btn('r-reset','Сбросить','paper-link') : '<span class="cap">Все места</span>'}</div>
      <div class="mix-set">${sets.map(s=>createMood(s,keys)).join('')}</div>
      <div class="mix-filter">${filters}</div>
      <div class="r-turn"><h2>Другие темы</h2>${textLink('catalog','Каталог')}</div>
      <div class="mix-categories">${cats.map(c=>{
        const on = keys.includes(c.slug);
        return btn('r-topic', icon(catIcons[c.slug],18) + esc(c.title) + `<small>${inCat(c.slug).length}</small>` +
          icon(on?'Check':'Plus',17), 'mix-category',attr(c.slug,on));
      }).join('')}</div>
      ${picked ? `<div class="mix-selected">${picked}</div>` : ''}
    </section>
  </div>`;
}
function chooseMix(act, b, ctx) {
  const config = mixParams(locationOf()), {keys} = blend(config);
  const k = b.dataset.key;
  let focus = '[data-act="'+act+'"]'+(k ? '[data-key="'+CSS.escape(k)+'"]' : '');
  if (act === 'r-topic' && themeOf(k)) {
    if (keys.includes(k)) keys.splice(keys.indexOf(k),1);
    else if (keys.length < 3) keys.push(k);
    else {
      toast('Уже три темы. Убери одну, чтобы добавить ещё.', 'r-see-picks', 'Выбор');
      return;
    }
    config.theme = keys.join(',') || 'all';
  }
  if (act === 'r-see-picks') {
    el('.mix-selected button')?.focus();
    return;
  }
  if (act === 'r-condition') config[k] = config[k] ? '' : '1';
  if (act === 'r-pin-feed') {
    const old = savedMix();
    if (old && recipeKey(config) === recipeKey(old)) delete lib.extra.mix;
    else lib.extra.mix = config;
    flush();
    ctx.refresh(focus);
    toast(temporary ? 'Изменение до перезагрузки' : lib.extra.mix ? 'Настройки ленты сохранены в «Мои»' : 'Лента удалена из «Мои»');
    return;
  }
  const reset = act === 'r-reset';
  if (b.classList.contains('mix-token')) focus = '.mix-selected button,.mix-set button';
  ctx.route.update(reset ? 'mix' : recipeKey(config));
  ctx.refresh(reset ? '.mix-set button' : focus);
  if (reset) window.scrollTo({top:0,behavior:'instant'});
}

function option(row, side, d) {
  const info = detail(row,d.settings), p = info.p;
  const kept = d.moves.endsWith(String(side));
  return `<article class="bout-choice ${kept?'stays':'enters'}">
    <div class="bout-pic">${print(p)}</div>
    <button class="bout-vote" type="button" data-act="r-pick" data-side="${side}" ${label('Выбрать · '+p.title)}>
      <span class="bout-index">${two(side+1)}</span>
      <span class="bout-info">
        <span class="eyebrow">${esc(type(p))}</span>
        <strong>${esc(p.title)}</strong>
        <span class="bout-detail">${esc(p.description)}</span>
        <span class="bout-go">${icon('Heart',18)} Выбрать</span>
      </span>
    </button>
    ${link(readPlace(info),'О месте ' + icon('ArrowUpRight',19),'bout-open',label('О месте · ' + p.title))}
  </article>`;
}
const again = () => btn('r-rematch', icon('Shuffle',18)+'Другие пары', 'paper-link');
const rewind = () => btn('r-undo',icon('RotateCcw',18)+'Отменить выбор', 'paper-link');
const toMix = d => textLink(recipeKey(d.settings), 'Сменить темы', 'SlidersHorizontal');
function finalChoice(d) {
  const info = detail(d.winner,d.settings), p = info.p;
  const runnerUp = d.runnerUp;
  const other = runnerUp && runnerUp !== d.winner ? detail(runnerUp,d.settings) : null;
  const stage = invitation([p.slug],[info.ref],true);
  const both = other ? invitation([p.slug,other.p.slug],[info.ref,other.ref],true) : '';
  return `<section class="bout-result">
    <div class="bout-cover">${print(p)}
      <div>${eyebrow('Твой выбор')}<h1>${link(readPlace(info),esc(p.title))}</h1><p>${esc(p.description)}</p></div>
      ${saveButton(p)}</div>
    <div class="bout-invite">
      <h2>Пойдём <em>вместе?</em></h2>
      <p>Подготовь приглашение с обзором Тани. Кого позвать, решишь в чате.</p>
      <div class="tools">${primary(stage,'Позвать сюда','ArrowUpRight')}${toPlan(p,info.ref)}</div>
      ${selected(p) ? textLink('plan','Мой план · '+lib.plan.length,'UsersRound') : ''}
      ${info.quote ? link(readDetail(info), `<span>${avatar()}Таня Стрельчук ${icon('ArrowUpRight',17)}</span><blockquote>«${esc(clip(info.quote,150))}»</blockquote>`,'bout-quote') : textLink(readDetail(info),'К публикации Тани','BookOpen')}
      ${other ? link(both, `<span class="r-preview">${print(p,'',true)}${print(other.p,'',true)}</span><span>Оставить оба варианта<small>${esc(p.title)} и ${esc(other.p.title)}</small></span>${icon('ArrowRight',21)}`,'bout-both',label('Приглашение с двумя вариантами')) : ''}
      <div class="bout-links">${textLink(readPlace(info),'О месте','ArrowUpRight')}${d.moves ? rewind() : ''}${again()}</div>
    </div>
  </section>`;
}
export function duel(r) {
  const d = pairing(r), n = d.rows.length;
  if (!n) return `<section class="bout-blank"><h1>Что ближе?</h1>${empty('Пока нечего сравнивать','Сними один из фильтров или выбери другие темы.',primary('mix','Собрать ленту'),'Layers')}</section>`;
  if (d.won) return finalChoice(d);
  const num = d.moves.length + 1;
  return `<section class="bout">
    <div class="bout-head">
      <div>${eyebrow(clip(d.title,36))}
        <h1>Что <em>ближе?</em></h1></div>
      <p>Оставь одно место из двух. В следующей паре к нему добавится новое.</p>
      <div class="bout-position"><span>${num === n-1 ? 'Финал' : 'Пара'}</span><b>${two(num)} / ${two(n-1)}</b></div>
    </div>
    <div class="bout-canvas">${d.pair.map((row,i)=>option(row,i,d)).join('')}<span class="bout-or" aria-hidden="true">или</span></div>
    <div class="bout-links">
      ${d.moves ? rewind() : toMix(d)}
      <span class="bout-keys"><kbd>1</kbd><kbd>2</kbd> Выбрать</span>
      ${again()}
    </div>
    <span class="sr" role="status">Пара ${num} из ${n-1}. ${esc(d.pair[0].p.title)} или ${esc(d.pair[1].p.title)}</span>
  </section>`;
}
function progress(act,b,ctx) {
  const r = locationOf(), d = pairing(r);
  const next = {...d.settings,p:d.current?.p.slug};
  const side = b?.dataset.side;
  const focusOn = !b || b.matches(':focus-visible');
  let moves = d.moves;
  if (act === 'r-pick' && !d.won && d.pair[side]) moves += side;
  if (act === 'r-undo') moves = moves.slice(0,-1);
  if (act === 'r-rematch') {
    moves = '';
    next.seed = reroll();
    delete next.p;
  }
  ctx.route.update(hrefFor('duel',{...next,moves}));
  ctx.refresh();
  if (scrollY > 20) window.scrollTo({top:0,behavior:'instant'});
  if (focusOn) el('.bout-vote,.bout-invite .primary')?.focus({preventScroll:true});
  else el('#content')?.focus({preventScroll:true});
}
export function pickAction(act, b, ctx) {
  if (['r-pick','r-undo','r-rematch'].includes(act)) {
    progress(act,b,ctx);
    return true;
  }
  if (['r-topic','r-condition','r-pin-feed','r-reset','r-see-picks'].includes(act)) {
    chooseMix(act,b,ctx);
    return true;
  }
}
export function pickKey(e, ctx) {
  if (e.repeat) return;
  const index = ['1','2'].indexOf(e.key);
  const button = index >= 0 ? el('[data-side="'+index+'"]') : e.key === 'Backspace' ? el('[data-act=r-undo]') : null;
  if (!button) return;
  e.preventDefault();
  progress(button.dataset.act,button,ctx);
  return true;
}

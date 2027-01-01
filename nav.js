'use strict';
/* Bottom menu bar and the More page. */
const TABS=[['home','🐵','Home'],['dream','🔨','Build'],['add','＋','Stack It'],['plan','📅','Plan'],['more','☰','More']];
const ROOTS=['home','dream','plan','more'];
const NO_TABS=['setup','budget','add','newgoal'];
const MORE=[['savings','💰','My savings','Total, rank and milestones'],['tx','🧾','History','See, edit or delete what you saved'],['out','↩️','Take money out','Record money you used'],
  ['shop','🛍️','Shop','Spend pretend coins'],['trophies','🏆','Trophies','Your wall, medals and achievements'],['budget','🧮','My budget','How long until you reach your goal'],['settings','⚙️','Settings & backup','Goal, currency, name, sound, backup']];
const navViews={
  more:()=>`${head('More')}<main><div class="list">${MORE.map(([v,i,name,line])=>`<button class="tx" data-go="${v}"><span class="emo">${i}</span><span class="t"><b>${name}</b><span class="mute">${v==='shop'?`${line} · you have 🪙 ${num(coins())}`:line}</span></span><span class="mute">›</span></button>`).join('')}</div></main>`
};
/* Runs after each screen is drawn: one menu, no repeated Stack It buttons. */
function frame(){
  const app=$('#app'),main=app.querySelector('main'),foot=app.querySelector('footer');
  if(NO_TABS.includes(view))return;
  if(foot){
    foot.querySelectorAll('[data-go="add"]').forEach(b=>b.remove());
    if(view==='tx')main.prepend(...foot.children);else main.append(...foot.children);
    foot.remove();
  }
  if(allGoals().length>1&&['dream','plan','savings','tx','settings','result','trophies'].includes(view))main.insertAdjacentHTML('afterbegin',goalSwitcher());
  if(ROOTS.includes(view)){const back=app.querySelector('header [data-back]');if(back)back.style.visibility='hidden'}
  app.insertAdjacentHTML('beforeend',`<nav class="tabs" aria-label="Main menu">${TABS.map(([v,i,name])=>`<button data-tab="${v}"${v===view?' aria-current="page"':''}${v==='add'?' class="stack"':''}><span>${i}</span>${name}</button>`).join('')}</nav>`);
}
/* Tabs do not pile up in history, so Back from any tab goes Home. */
function tab(v){
  if(v==='add'||(view==='home'&&v!=='home'))return go(v);
  const depth=history.state?.d||0;
  if(v==='home'){if(depth)return history.go(-depth);view=v}
  else{history.replaceState({v,d:depth},'');view=v}
  render();
}

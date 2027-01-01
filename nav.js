'use strict';
/* Bottom menu bar. */
const TABS=[['home','🏠','Home'],['goals','🎯','Goals'],['add','＋','Stack It'],['shop','🎁','Rewards'],['settings','⚙️','Settings']];
const ROOTS=['home','goals','shop','trophies','settings'];
const NO_TABS=['setup','budget','add','newgoal'];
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
  if(view==='shop'||view==='trophies')main.insertAdjacentHTML('afterbegin',rewardSwitch());
  if(ROOTS.includes(view)){const back=app.querySelector('header [data-back]');if(back)back.style.visibility='hidden'}
  app.insertAdjacentHTML('beforeend',`<nav class="tabs" aria-label="Main menu">${TABS.map(([v,i,name])=>`<button data-tab="${v}"${v===view||(v==='shop'&&view==='trophies')?' aria-current="page"':''}${v==='add'?' class="stack"':''}><span>${i}</span>${name}</button>`).join('')}</nav>`);
}
/* Tabs do not pile up in history, so Back from any tab goes Home. */
function tab(v){
  if(v==='add'||(view==='home'&&v!=='home'))return go(v);
  const depth=history.state?.d||0;
  if(v==='home'){if(depth)return history.go(-depth);view=v}
  else{history.replaceState({v,d:depth},'');view=v}
  render();
}

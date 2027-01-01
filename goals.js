'use strict';
/* Several savings goals. The open goal's fields live on S, so the other screens
   work on "one goal". S.goals keeps them all; S.at says which one is open. */
const GOAL_KEYS=['label','dream','goal','by','start','base','tx','prices','custom'];
const ICONS={house:'🏠',car:'🚗',trip:'🏝️',wedding:'💍',business:'🏪',other:'🚀'};
const pack=g=>Object.fromEntries(GOAL_KEYS.map(k=>[k,g[k]]));
const allGoals=()=>S.goals.length?S.goals.map((g,i)=>i===S.at?pack(S):g):[pack(S)];
const goalName=g=>g.label||DREAMS[g.dream];
/* Run a calculation as if another goal were open. */
function across(g,fn){const keep=pack(S);Object.assign(S,g);try{return fn()}finally{Object.assign(S,keep)}}
const sumGoals=fn=>allGoals().reduce((s,g)=>s+across(g,fn),0);
function switchGoal(i){const all=allGoals();if(!all[i])return;S.goals=all;S.at=i;Object.assign(S,all[i])}
function deleteGoal(){
  const all=allGoals();if(all.length<2)return;
  all.splice(S.at,1);S.goals=all;S.at=0;Object.assign(S,all[0]);
}
function cleanGoals(d,active,cleanOne){
  const list=Array.isArray(d.goals)?d.goals:[],at=Number.isInteger(d.at)&&list[d.at]?d.at:0;
  if(list.length<2)return{goals:[],at:0};
  const goals=[];let open=0;
  list.slice(0,20).forEach((g,i)=>{
    if(i===at){open=goals.length;goals.push(pack(active))}
    else if(g&&g.goal>0&&Array.isArray(g.tx))goals.push(pack(cleanOne({...g,goals:undefined})));
  });
  return{goals,at:open};
}

const goalSwitcher=()=>`<div class="switch" role="group" aria-label="Choose a goal">${allGoals().map((g,i)=>`<button data-goal="${i}"${i===S.at?' aria-current="true"':''}>${ICONS[g.dream]} ${esc(goalName(g))}</button>`).join('')}</div>`;
function goalList(){
  const goals=allGoals(),many=goals.length>1;
  const need=sumGoals(()=>plan().need),spare=S.budget?leftOver(S.budget):0;
  return`<section class="goals"><h2>My goals</h2>${goals.map((g,i)=>across(g,()=>{const t=total(),r=Math.max(0,Math.min(1,t/S.goal)),p=plan();
    return`<button class="goal${many&&i===S.at?' on':''}" data-goal="${i}" data-index="${i}"><span class="emo">${ICONS[S.dream]}</span><span class="t"><b>${esc(goalName(g))}</b><span class="mute">${money(t)} of ${short(S.goal)} · ${p.left?`${money(p.need)} a month`:'reached 🎉'}</span><span class="meter"><i style="width:${r*100}%"></i></span></span><span class="pct">${Math.floor(r*100)}%</span></button>`})).join('')}
  ${many?`<p class="mute">Together they need ${money(need)} a month${spare>0?`, and your budget leaves ${money(spare)}`:''}.</p>`:''}
  ${plain('+ Add another goal','data-go="newgoal"')}</section>`;
}
const goalViews={
  newgoal:()=>`${head('New Goal')}<main><form id="newgoal">
    <label>What are you saving for?<select name="dream">${Object.entries(DREAMS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
    <label>Name (optional)<input name="label" maxlength="24" autocomplete="off" placeholder="Dream home, Summer trip…"></label>
    <label>How much do you need? (${esc(S.cur.trim())})<input name="goal" inputmode="numeric" required></label>
    <label>Reach it by<input name="by" type="date" required min="${today()}" value="${fresh().by}"></label>${primary('Add Goal','')}</form></main>`
};
function addGoal(f){
  const goal=Number(String(f.get('goal')).replace(/[^\d]/g,''));
  if(!(goal>0))return toast('Enter an amount above zero');
  const all=allGoals();if(all.length>=20)return toast('That is a lot of goals. Delete one first.');
  all.push({label:String(f.get('label')).trim(),dream:f.get('dream'),goal,by:f.get('by'),start:today(),base:0,tx:[],prices:{},custom:{}});
  S.goals=all;switchGoal(all.length-1);
  if(save()){back();toast('Goal added')}
}

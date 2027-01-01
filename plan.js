'use strict';
/* Budget questionnaire: what is left each month, and how long the goal takes. */
const QUESTIONS=[['income','How much do you earn a month?'],['home','Rent or home costs'],['food','Food and groceries'],['bills','Bills and subscriptions'],['transport','Transport'],['debts','Loan or card payments'],['other','Everything else']];
const PACES=[['easy','🐢','Easy',.5],['steady','🐒','Steady',.7],['fast','🚀','Fast',.9]];
const leftOver=b=>b.income-QUESTIONS.slice(1).reduce((s,[k])=>s+(b[k]||0),0);
const addMonths=n=>{const d=day(today()),to=new Date(d.getFullYear(),d.getMonth()+n,1);to.setDate(Math.min(d.getDate(),new Date(to.getFullYear(),to.getMonth()+1,0).getDate()));return to};
const duration=m=>{const y=Math.floor(m/12),r=m%12,s=(n,w)=>`${n} ${w}${n===1?'':'s'}`;return[y&&s(y,'year'),r&&s(r,'month')].filter(Boolean).join(' ')};

const planViews={
  budget:()=>`${head('My Budget')}<main><div><div class="mid">Let's find your number</div><p class="mute">Monthly amounts in ${esc(S.cur.trim())}. Leave a box empty if it doesn't apply. This stays on your phone.</p></div>
    <form id="budget">${QUESTIONS.map(([k,q])=>`<label>${q}<input name="${k}" inputmode="numeric" ${k==='income'?'required':''} value="${S.budget?.[k]?num(S.budget[k]):''}"></label>`).join('')}
    ${S.tx.length?'':'<label>Already saved for this goal<input name="saved" inputmode="numeric"></label>'}${primary('Show my timeline','')}${plain('Skip for now','type="button" data-go="home"')}</form></main>`,

  result:()=>{const spare=S.budget?leftOver(S.budget):0,togo=Math.max(0,S.goal-total());
    const card=([id,icon,name,share])=>{const m=Math.floor(spare*share),months=m>0?Math.ceil(togo/m):0;
      return months&&months<=1200?`<button class="item pace" data-pace="${id}"><span class="emo">${icon}</span><span class="t"><b>${name}: ${money(m)} a month</b><span class="mute">${share*100}% of what's left</span><span class="price">${duration(months)} · ${addMonths(months).toLocaleDateString('en-GB',{month:'short',year:'numeric'})}</span></span></button>`:''};
    const cards=togo&&spare>0?PACES.map(card).join(''):'';
    return`${head('My Timeline')}<main><div class="card" style="padding:18px"><div class="big">${money(spare)}</div><p class="mute">left each month after your expenses</p></div>
    ${cards?`<p><b>${money(togo)} to go. Pick your pace:</b></p>${cards}<p class="mute">This assumes the same income and expenses each month, with no interest or price rises.</p>`
      :`<div class="card" style="padding:18px"><p>${!togo?'You already have enough for this goal. 🎉':spare<=0?'Your expenses are as high as your income or higher, so there is no timeline yet. Try lowering a cost, or update your income.':'At this amount it would take over 100 years. Try a smaller first goal.'}</p></div>`}
    ${S.dream==='save'?`<div class="card" style="padding:14px">${suggestHTML('save',S.country,S.cur)}</div>`:''}
    ${plain('Change my answers','data-go="budget"')}${plain('Go to my monkey','data-go="home"')}</main>`}
};
function cleanBudget(b){
  if(!b||!(b.income>0))return null;
  return Object.fromEntries(QUESTIONS.map(([k])=>[k,b[k]>0?Math.round(b[k]):0]));
}
function saveBudget(f){
  const n=k=>Number(String(f.get(k)||'').replace(/[^\d.]/g,''))||0;
  if(!(n('income')>0))return toast('Enter what you earn each month');
  S.budget=cleanBudget(Object.fromEntries(QUESTIONS.map(([k])=>[k,n(k)])));
  if(n('saved')>0&&!S.tx.length)S.tx.push({id:'start',amt:Math.round(n('saved')),note:'Already saved',date:today()});
  if(save())go('result');
}
function pickPace(id){
  const[, ,name,share]=PACES.find(p=>p[0]===id),m=Math.floor(leftOver(S.budget)*share);
  S.by=iso(addMonths(Math.ceil((S.goal-total())/m)));
  if(save()){go('home');toast(`${name} pace set. ${money(m)} a month!`)}
}

'use strict';
const KEY='stacked.v1';
const RANKS=[[0,'Empty Pockets'],[.02,'First Stack'],[.1,'Warming Up'],[.2,'Stack Set'],[.5,'Fully Loaded'],[.75,'Almost There'],[1,'Stacked Max']];
const $=s=>document.querySelector(s);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const day=s=>new Date(s+'T00:00:00');
const today=()=>iso(new Date());
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const validDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(day(s));

function fresh(){const n=new Date();return{setup:false,name:'',cur:'E£',goal:500000,by:iso(new Date(n.getFullYear()+1,n.getMonth(),n.getDate())),start:today(),tx:[],dream:'house',bought:{},spent:0,worn:'',sound:true}}
function clean(d){
  if(!d||!Array.isArray(d.tx)||!(d.goal>0))throw Error('bad');
  const f=fresh();
  const bought={};for(const[k,v]of Object.entries(d.bought||{}))if(SHOP.some(x=>x[0]===k)&&v>0)bought[k]=Math.floor(v);
  return{dream:Object.hasOwn(DREAMS,d.dream)?d.dream:f.dream,bought,spent:d.spent>0?Math.floor(d.spent):0,worn:Object.hasOwn(WEAR,d.worn)?d.worn:'',sound:d.sound!==false,setup:true,name:String(d.name||'').slice(0,30),cur:String(d.cur??f.cur).slice(0,4),goal:Math.round(+d.goal),
    by:validDate(d.by)?d.by:f.by,start:validDate(d.start)?d.start:f.start,
    tx:d.tx.filter(t=>t&&Number.isFinite(t.amt)&&validDate(t.date)).map(t=>({id:String(t.id).replace(/\W/g,''),amt:Math.round(t.amt),note:String(t.note||'').slice(0,40),date:t.date}))};
}
let S;try{const raw=localStorage.getItem(KEY);S=raw?clean(JSON.parse(raw)):fresh()}catch{S=fresh()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch{toast('Could not save on this phone');return false}}

const num=n=>Math.abs(n).toLocaleString('en-US');
const money=n=>(n<0?'−':'')+S.cur+num(Math.round(n));
const short=n=>S.cur+(n>=1e6?+(n/1e6).toFixed(2)+'M':n>=1e4?+(n/1e3).toFixed(1)+'K':num(n));
const sum=a=>a.reduce((s,t)=>s+t.amt,0);
const total=()=>sum(S.tx);
const monthKey=()=>today().slice(0,7);
const thisMonth=()=>sum(S.tx.filter(t=>t.date.startsWith(monthKey())));
const niceDate=s=>s===today()?'Today':day(s).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});

function plan(){
  const now=day(today()),end=day(S.by),start=day([S.start,...S.tx.map(t=>t.date)].sort()[0]);
  const months=(a,b)=>Math.max(1,(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth()+1);
  const before=total()-thisMonth();
  const left=Math.max(0,S.goal-total());
  const need=!left?0:end<now?left:Math.min(left+Math.max(0,thisMonth()),Math.ceil((S.goal-before)/months(now,end)));
  const share=Math.min(1,Math.max(0,(now-start)/Math.max(1,end-start)));
  return{need,left,late:end<now&&left>0,diff:Math.round(total()-S.goal*share),avg:S.goal/Math.max(1,Math.round((end-start)/2629800000))};
}

function mascot(level){
  const coin=(x,y,n)=>Array.from({length:n},(_,i)=>`<g transform="translate(${x} ${y-i*9})"><ellipse cy="5" rx="21" ry="8" fill="#c77d1b"/><ellipse rx="21" ry="8" fill="#f4b53a"/><ellipse rx="11" ry="3.5" fill="none" stroke="#c77d1b" stroke-width="2"/></g>`).join('');
  const eye=x=>`<circle cx="${x}" cy="104" r="14" fill="#fff6ea"/><circle cx="${x+2}" cy="107" r="7" fill="#4b2386"/><circle cx="${x+4}" cy="104" r="2" fill="#fff"/>`;
  const s='fill="none" stroke="#4b2386" stroke-width="5" stroke-linecap="round"';
  const face=level==='max'
    ?`<path d="M72 92h96l-6 20q-18 12-34-4h-16q-16 16-34 4z" fill="#22103a"/><path d="M98 148q22 34 46 0z" fill="#4b2386"/>`
    :level==='zero'
    ?`${eye(96)}${eye(142)}<path d="M80 96h32M126 96h32" ${s}/><path d="M104 156q15-16 30 0" ${s}/>`
    :`${eye(96)}${eye(142)}<path d="M84 84q12-7 24 0M132 84q12-7 24 2" ${s}/><path d="M104 144q17 ${level==='high'?22:13} 34-2" ${s}/>`;
  return`<svg viewBox="0 0 240 210" role="img" aria-label="Piggy mascot"><ellipse cx="118" cy="190" rx="80" ry="9" fill="#0005"/>
  <path d="M55 76L48 28q28 2 45 26zM150 52q18-24 44-26l-6 50z" fill="#7a3cc0"/>
  <ellipse cx="111" cy="118" rx="80" ry="70" fill="#7a3cc0"/><ellipse cx="122" cy="118" rx="76" ry="70" fill="#d7b3e2"/>
  <rect x="100" y="55" width="40" height="8" rx="4" fill="#7a3cc0"/>
  <ellipse cx="121" cy="130" rx="20" ry="13" fill="#e89ac4"/><circle cx="114" cy="130" r="3.5" fill="#4b2386"/><circle cx="128" cy="130" r="3.5" fill="#4b2386"/>
  ${face}${WEAR[S.worn]||''}${level==='zero'?coin(198,183,1):coin(36,183,level==='max'?4:level==='high'?2:1)+coin(204,183,level==='max'?5:3)}</svg>`;
}
const level=()=>{const r=total()/S.goal;return total()<=0?'zero':r>=1?'max':r>=.5?'high':'some'};
const logo=`<svg viewBox="0 0 100 100" width="34" height="34" aria-hidden="true"><g fill="#c39bfa"><rect x="18" y="62" width="64" height="16" rx="8"/><rect x="24" y="42" width="64" height="16" rx="8"/><rect x="12" y="22" width="64" height="16" rx="8"/></g></svg>`;

const head=t=>`<header><button data-back aria-label="Back">‹</button><span>${t}</span><span></span></header>`;
const foot=(a,b)=>`<footer>${a}${b||''}</footer>`;
const primary=(label,attr)=>`<button class="btn primary" ${attr}>${label}</button>`;
const plain=(label,attr)=>`<button class="btn" ${attr}>${label}</button>`;
const curSelect=v=>{const list=['E£','$','€','£','SAR ','AED ','KWD ','QAR '];if(!list.includes(v))list.push(v);return`<label>Currency<select name="cur">${list.map(c=>`<option value="${esc(c)}"${c===v?' selected':''}>${esc(c.trim())}</option>`).join('')}</select></label>`};
const goalFields=()=>`<label>What are you saving for?<select name="dream">${Object.entries(DREAMS).map(([k,v])=>`<option value="${k}"${k===S.dream?' selected':''}>${v}</option>`).join('')}</select></label><label>Savings goal<input name="goal" inputmode="numeric" required value="${num(S.goal)}"></label><label>Reach it by<input name="by" type="date" required min="${today()}" value="${S.by<today()?fresh().by:S.by}"></label>`;

const views={
  setup:()=>`<main><div class="pet large">${mascot('some')}</div><div style="text-align:center"><div class="mid">Set your goal</div><p class="mute">You can change this any time.</p></div>
    <form id="setup">${goalFields()}${curSelect(S.cur)}<label>Your name (optional)<input name="name" maxlength="30" autocomplete="off"></label>${primary('Start saving','')}</form></main>`,

  home:()=>{const t=total(),p=plan();return`<header><span>${logo}</span><span></span><button class="avatar" data-go="settings" aria-label="Settings">${esc((S.name.trim()[0]||'⚙').toUpperCase())}</button></header>
    <main><div class="hero">${logo.replace('width="34" height="34"','')}<small>stacked</small><div class="big" data-count="${thisMonth()}">${money(thisMonth())}</div><button class="pill" data-go="tx">☰ Saved This Month</button></div>
    <nav class="tiles"><button data-go="dream"><span>${{house:'🏠',car:'🚗',trip:'🏝️',wedding:'💍',other:'🚀'}[S.dream]}</span>Dream<small>${stagesBuilt()}/6 built</small></button><button data-go="shop"><span>🛍️</span>Shop<small>🪙 ${num(coins())}</small></button><button data-go="trophies"><span>🏆</span>Trophies<small>${streak()?`🔥 ${streak()} mo streak`:`${unlocked().length}/${ACH.length}`}</small></button></nav>
    <div class="card"><button class="pet" data-oink aria-label="Pet the piggy">${mascot(level())}</button><div class="mid" data-count="${t}">${money(t)}</div><div class="bar"><i style="width:${Math.min(100,Math.max(0,t/S.goal*100))}%"></i></div><div class="mute">Goal ${short(S.goal)}</div><button class="pill" data-go="savings">🐷 My Savings</button></div>
    <div class="card"><div class="plan"><svg viewBox="0 0 48 48" fill="none" stroke="#c39bfa" stroke-width="3" stroke-linecap="round"><rect x="5" y="9" width="38" height="34" rx="6"/><path d="M5 19h38M15 4v9M33 4v9M24 26v9"/></svg>
      <div><div class="mid" style="margin:0">${money(p.need)}</div><div class="mute">${p.late?'left, and your goal date has passed':p.left?'a month to hit your goal':'left to save. Goal reached!'}</div></div></div><button class="pill" data-go="plan">↗ Monthly Plan</button></div></main>
    ${foot(primary('Stack It','data-go="add"'))}`},

  savings:()=>{const t=total(),r=t/S.goal;let i=0;RANKS.forEach((x,k)=>{if(r>=x[0])i=k});const next=RANKS[i+1];
    return`${head('My Savings')}<main><div class="pet large">${mascot(level())}</div><div class="card" style="padding:18px 10px"><div class="big">${money(t)}</div><div class="rank">${RANKS[i][1]}</div>
    <div class="dots">${RANKS.slice(1).map((x,k)=>`<span class="dot${k<i?' on':''}" title="${x[1]}: ${money(x[0]*S.goal)}">${k<i?'✓':'🔒'}</span>`).join('')}</div>
    <div class="mute">${next?`${money(Math.ceil(next[0]*S.goal)-t)} to ${next[1]}`:'Savings goal reached!'}</div></div></main>
    ${foot(primary('Stack It','data-go="add"'),plain('View Transactions','data-go="tx"'))}`},

  add:()=>`${head(A.out?'Take Money Out':A.id?'Edit Entry':'Stack It')}<main>
    <div class="chips">${[500,1000,5000,10000].map(n=>`<button data-chip="${n}">+${num(n)}</button>`).join('')}</div>
    <div class="amount" id="amt" aria-live="polite"></div>
    <div class="pad">${['1','2','3','4','5','6','7','8','9','000','0','⌫'].map(k=>`<button data-key="${k}"${k==='⌫'?' aria-label="Delete digit"':''}>${k}</button>`).join('')}</div>
    <div class="row2"><label>Note<input id="note" maxlength="40" placeholder="${A.out?'Car repair':'Salary, side gig…'}" value="${esc(A.note)}"></label><label>Date<input id="date" type="date" max="${today()}" value="${A.date}"></label></div>
    ${primary(A.id?'Save Changes':A.out?'Take It Out':'Stack It','data-confirm')}${A.id?plain('Delete Entry','data-delete'):''}</main>`,

  tx:()=>`${head('Transactions')}<main>${S.tx.length?`<div class="list">${[...S.tx].reverse().sort((a,b)=>b.date.localeCompare(a.date)).map(t=>`<button class="tx${t.amt<0?' out':''}" data-edit="${t.id}"><span class="ic">${t.amt<0?'↑':'↓'}</span><span class="t"><b>${esc(t.note||(t.amt<0?'Taken out':'Saved'))}</b><span class="mute">${niceDate(t.date)}</span></span><span class="v">${t.amt<0?'−':'+'}${S.cur}${num(t.amt)}</span></button>`).join('')}</div><p class="mute" style="text-align:center">Tap an entry to edit or delete it.</p>`:'<p class="mute" style="text-align:center;margin-top:60px">Nothing here yet.<br>Tap Stack It to add your first savings.</p>'}</main>
    ${foot(primary('Stack It','data-go="add"'),plain('Take Money Out','data-go="out"'))}`,

  plan:()=>{const p=plan(),y=new Date().getFullYear(),m=new Date().getMonth();
    const vals=Array.from({length:12},(_,i)=>sum(S.tx.filter(t=>t.date.startsWith(`${y}-${String(i+1).padStart(2,'0')}`))));
    const max=Math.max(p.avg,...vals.map(Math.abs))*1.05;
    return`${head('Monthly Plan')}<main><div class="card" style="padding:20px 14px"><div class="big">${money(p.need)}</div>
    <p class="mute">${p.left?`${p.late?'still to save. Your date was':'a month to reach '+short(S.goal)+' by'} ${niceDate(S.by)}.<br>You're ${money(Math.abs(p.diff))} ${p.diff>=0?'ahead of':'behind'} plan.`:'You reached your goal. Set a bigger one?'}</p>
    <div class="chart">${vals.map((v,i)=>`<i class="${v<0?'neg':''}" style="height:${Math.abs(v)/max*100}%" title="${money(v)}"></i>`).join('')}<div class="avg" style="bottom:${p.avg/max*100}%"></div></div>
    <div class="months">${[...'JFMAMJJASOND'].map((c,i)=>i===m?`<b>${c}</b>`:`<span>${c}</span>`).join('')}</div><div class="mute">- - - Plan average ${money(p.avg)} a month · ${y}</div></div></main>
    ${foot(primary('Edit Goal','data-go="settings"'))}`},

  settings:()=>`${head('Settings')}<main><form id="settings">${goalFields()}${curSelect(S.cur)}<label>Your name<input name="name" maxlength="30" autocomplete="off" value="${esc(S.name)}"></label><label class="check"><input type="checkbox" name="sound"${S.sound?' checked':''}> Sound effects</label>${primary('Save','')}</form>
    <p class="mute">Your savings are stored only on this phone. Save a backup now and then, so you don't lose them if you change phones or clear browser data.</p>
    ${plain('Save Backup','data-export')}${plain('Restore Backup','data-import')}<input id="file" type="file" accept=".json,application/json" hidden>${plain('Erase Everything','data-erase')}</main>`
};

let view='home',A={};
Object.assign(views,gameViews);
function render(still){
  if(!S.setup||!views[view])view=S.setup?'home':'setup';
  $('#app').innerHTML=views[view]();
  $('#app').classList.remove('enter');
  if(!still){void $('#app').offsetWidth;$('#app').classList.add('enter');document.querySelectorAll('[data-count]').forEach(countUp)}
  if(view==='add')paintAmount();
}
function paintAmount(){$('#amt').textContent=S.cur+num(A.amt)}
// History lets the phone's back gesture work.
function go(v,entry){
  if(v==='add'||v==='out'){A=entry?{id:entry.id,amt:Math.abs(entry.amt),out:entry.amt<0,note:entry.note,date:entry.date}:{amt:0,out:v==='out',note:'',date:today()};v='add'}
  view=v;history.pushState({v,d:(history.state?.d||0)+1},'');render();
}
function back(){history.state?history.back():(view='home',render())}
addEventListener('popstate',e=>{view=e.state?.v||'home';if(view==='add'&&A.amt===undefined)view='home';closeSheet();render()});

let tt;
function toast(msg){const t=$('#toast');t.textContent=msg;t.className='show';clearTimeout(tt);tt=setTimeout(()=>t.className='',2600)}
function ask(msg,yes,fn){
  const s=$('#sheet');s.innerHTML=`<div role="alertdialog" aria-label="${esc(msg)}"><p><b>${esc(msg)}</b></p>${primary(yes,'data-yes')}${plain('Cancel','data-no')}</div>`;s.hidden=false;
  s.onclick=e=>{if(e.target.closest('[data-yes]')){closeSheet();fn()}else if(e.target===s||e.target.closest('[data-no]'))closeSheet()};
}
function closeSheet(){$('#sheet').hidden=true}
function setAmount(n){if(n<=999999999){A.amt=n;paintAmount()}}

function confirmEntry(){
  A.note=$('#note').value.trim();A.date=$('#date').value||today();
  if(!A.amt)return toast('Enter an amount first');
  if(A.date>today())return toast('The date cannot be in the future');
  const rest=total()-(A.id?S.tx.find(t=>t.id===A.id).amt:0);
  if(A.out&&A.amt>rest)return toast(`You only have ${money(Math.max(0,rest))} saved`);
  const before=snapshot(),e={id:A.id||Date.now().toString(36)+Math.random().toString(36).slice(2,6),amt:A.out?-A.amt:A.amt,note:A.note,date:A.date};
  const i=S.tx.findIndex(t=>t.id===e.id);i<0?S.tx.push(e):S.tx[i]=e;
  if(!save())return;
  navigator.vibrate?.(30);
  const {id,out,amt}=A;
  // Going back closes any open popup, so show the reward after it has happened.
  const done=()=>{if(id||out)toast(id?'Entry updated':'Taken out');else celebrate(before,amt)};
  if(history.state){addEventListener('popstate',done,{once:true});back()}else{back();done()}
  A={};
}

document.addEventListener('click',e=>{
  const b=e.target.closest('#app button');if(!b)return;
  const d=b.dataset;
  if(d.go)go(d.go);
  else if('back' in d)back();
  else if(d.buy)buy(d.buy);
  else if('oink' in d){b.classList.remove('wiggle');void b.offsetWidth;b.classList.add('wiggle');rain(['🪙','💜'],8);sound([300,240])}
  else if(d.chip){setAmount(A.amt+ +d.chip);sound([880])}
  else if(d.key)setAmount(d.key==='⌫'?Math.floor(A.amt/10):Number(String(A.amt)+d.key));
  else if('confirm' in d)confirmEntry();
  else if(d.edit)go('add',S.tx.find(t=>t.id===d.edit));
  else if('delete' in d)ask('Delete this entry?','Delete',()=>{S.tx=S.tx.filter(t=>t.id!==A.id);save();back();toast('Entry deleted')});
  else if('export' in d){
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=`stacked-backup-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  else if('import' in d)$('#file').click();
  else if('erase' in d)ask('Erase all your savings data? This cannot be undone.','Erase Everything',()=>{S=fresh();save();const n=history.state?.d||0;view='home';n?history.go(-n):render()});
});
document.addEventListener('change',async e=>{
  if(e.target.id!=='file'||!e.target.files[0])return;
  try{const d=clean(JSON.parse(await e.target.files[0].text()));ask('Replace what is on this phone with the backup?','Restore',()=>{S=d;save();back();toast('Backup restored')})}
  catch{toast('That file is not a Stacked backup')}
  e.target.value='';
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  const f=new FormData(e.target),goal=Number(String(f.get('goal')).replace(/[^\d]/g,''));
  if(!(goal>0))return toast('Enter a goal above zero');
  const first=!S.setup;
  if(!first)S.sound=f.has('sound');
  Object.assign(S,{setup:true,dream:f.get('dream'),goal,by:f.get('by'),cur:f.get('cur'),name:String(f.get('name')).trim()});
  if(!save())return;
  if(first){view='home';render()}else{back();toast('Saved')}
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&view==='home')render()});

// After a reload, stay on the same screen so Back still matches the history.
if(history.state&&history.state.v!=='add')view=history.state.v;
else if(history.state)history.back();
render();
setTimeout(()=>$('#splash').classList.add('gone'),900);
navigator.storage?.persist?.();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});

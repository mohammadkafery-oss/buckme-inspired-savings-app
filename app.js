'use strict';
const KEY='stacked.v1';
const RANKS=[[0,'Empty Pockets'],[.02,'First Stack'],[.1,'Warming Up'],[.2,'Stack Set'],[.5,'Fully Loaded'],[.75,'Almost There'],[1,'Stacked Max']];
const $=s=>document.querySelector(s);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const day=s=>new Date(s+'T00:00:00');
const today=()=>iso(new Date());
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const validDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(day(s));

function fresh(){const n=new Date();return{setup:false,name:'',cur:'E£',goal:500000,by:iso(new Date(n.getFullYear()+1,n.getMonth(),n.getDate())),start:today(),tx:[],dream:'house',bought:{},spent:0,worn:'',sound:true,base:0,prices:{},custom:{},units:[],budget:null,fed:0,label:'',goals:[],at:0,toured:false,country:''}}
function cleanOne(d){
  if(!d||!Array.isArray(d.tx)||!(d.goal>0))throw Error('bad');
  const f=fresh();
  const bought={};for(const[k,v]of Object.entries(d.bought||{}))if(SHOP.some(x=>x[0]===k)&&v>0)bought[k]=Math.floor(v);
  return{country:typeof d.country==='string'&&(d.country===''||country(d.country))?d.country:guessCountry(d.cur??f.cur),toured:d.toured===true,label:String(d.label||'').slice(0,24),...cleanBuild(d),dream:Object.hasOwn(DREAMS,d.dream)?d.dream:f.dream,bought,spent:d.spent>0?Math.floor(d.spent):0,worn:Object.hasOwn(WEAR,d.worn)?d.worn:'',sound:d.sound!==false,setup:true,name:String(d.name||'').slice(0,30),cur:String(d.cur??f.cur).slice(0,4),goal:Math.round(+d.goal),
    by:validDate(d.by)?d.by:f.by,start:validDate(d.start)?d.start:f.start,
    tx:d.tx.filter(t=>t&&Number.isFinite(t.amt)&&validDate(t.date)).map(t=>({id:String(t.id).replace(/\W/g,''),amt:Math.round(t.amt),note:String(t.note||'').slice(0,40),date:t.date}))};
}
function clean(d){const one=cleanOne(d);return{...one,...cleanGoals(d,one,cleanOne)}}
let S;try{const raw=localStorage.getItem(KEY);S=raw?clean(JSON.parse(raw)):fresh()}catch{S=fresh()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch{toast('Could not save on this phone');return false}}

const num=n=>Math.abs(n).toLocaleString('en-US');
const money=n=>(n<0?'−':'')+S.cur+num(Math.round(n));
const short=n=>S.cur+(n>=1e9?+(n/1e9).toFixed(2)+'B':n>=1e6?+(n/1e6).toFixed(2)+'M':n>=1e4?+(n/1e3).toFixed(1)+'K':num(n));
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

const level=()=>{const r=total()/S.goal;return total()<=0?'zero':r>=1?'max':r>=.5?'high':'some'};
const logo=`<svg viewBox="0 0 100 100" width="34" height="34" aria-hidden="true"><g fill="#ffc857"><rect x="18" y="62" width="64" height="16" rx="8"/><rect x="24" y="42" width="64" height="16" rx="8"/><rect x="12" y="22" width="64" height="16" rx="8"/></g></svg>`;

const head=t=>`<header><button data-back aria-label="Back">‹</button><span>${t}</span><span></span></header>`;
const foot=(a,b)=>`<footer>${a}${b||''}</footer>`;
const primary=(label,attr)=>`<button class="btn primary" ${attr}>${label}</button>`;
const plain=(label,attr)=>`<button class="btn" ${attr}>${label}</button>`;
const curSelect=v=>{const list=Object.entries(CURRENCIES).map(([code,[sym]])=>[sym,code]);if(!list.some(x=>x[0]===v))list.push([v,v.trim()]);return`<label>Currency<select name="cur">${list.map(([sym,code])=>`<option value="${esc(sym)}"${sym===v?' selected':''}>${esc(code)}${sym.trim()===code?'':` (${esc(sym.trim())})`}</option>`).join('')}</select></label>`};
const countrySelect=v=>`<label>Where do you live?<select name="country"><option value="">Somewhere else</option>${COUNTRIES.map(c=>`<option value="${c[0]}"${c[0]===v?' selected':''}>${esc(c[1])}</option>`).join('')}</select></label>`;
const dreamSelect=v=>`<label>What are you saving for?<select name="dream">${Object.entries(DREAMS).map(([k,n])=>`<option value="${k}"${k===v?' selected':''}>${ICONS[k]} ${n}</option>`).join('')}</select></label>`;
const suggestBox=dream=>`<div class="suggest">${suggestHTML(dream,S.country,S.cur)}</div>`;
const goalFields=first=>`${dreamSelect(S.dream)}${suggestBox(S.dream)}<label>Savings goal<input name="goal" inputmode="numeric" required value="${first?'':num(S.goal)}" placeholder="How much do you need?"></label>${first?'':`<label>Reach it by<input name="by" type="date" required min="${today()}" value="${S.by<today()?fresh().by:S.by}"></label>`}`;

const views={
  setup:()=>`<main><div class="pet large">${mascot('some')}</div><div style="text-align:center"><div class="mid">What are you saving for?</div><p class="mute">You can change this any time.</p></div>
    <form id="setup">${countrySelect(S.country)}${curSelect(S.cur)}${goalFields(true)}<label>Your name (optional)<input name="name" maxlength="30" autocomplete="off"></label>${primary('Next','')}</form></main>`,

  savings:()=>{const t=total(),r=t/S.goal;let i=0;RANKS.forEach((x,k)=>{if(r>=x[0])i=k});const next=RANKS[i+1];
    return`${head('My Savings')}<main><div id="bubble" class="bubble" role="status"></div><button class="pet large touch" data-oink aria-label="Poke the monkey">${mascot(level())}</button>${palButtons()}<div class="card" style="padding:18px 10px"><div class="big">${money(t)}</div><div class="rank">${RANKS[i][1]}</div>
    <div class="dots">${RANKS.slice(1).map((x,k)=>`<span class="dot${k<i?' on':''}" title="${x[1]}: ${money(x[0]*S.goal)}">${k<i?'✓':'🔒'}</span>`).join('')}</div>
    <div class="mute">${next?`${money(Math.ceil(next[0]*S.goal)-t)} to ${next[1]}`:'Savings goal reached!'}</div></div></main>
    ${foot(primary('Stack It','data-go="add"'),plain('View Transactions','data-go="tx"'))}`},

  add:()=>`${head(A.out?'Take Money Out':A.id?'Edit Entry':'Stack It')}<main>
    ${!A.id&&allGoals().length>1?`<label>${A.out?'Take from':'Save to'}<select id="goalpick">${allGoals().map((g,i)=>`<option value="${i}"${i===S.at?' selected':''}>${ICONS[g.dream]} ${esc(goalName(g))}</option>`).join('')}</select></label>`:''}
    <div class="chips">${chips().map(n=>`<button data-chip="${n}">+${num(n)}</button>`).join('')}</div>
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
    ${foot(primary('Time To My Goal',`data-go="${S.budget?'result':'budget'}"`),plain('Edit Goal','data-go="settings"'))}`},

  settings:()=>`${head('Settings')}<main><form id="settings"><label>Goal name<input name="label" maxlength="24" autocomplete="off" placeholder="${DREAMS[S.dream]}" value="${esc(S.label)}"></label>${countrySelect(S.country)}${curSelect(S.cur)}${goalFields()}<label>Your name<input name="name" maxlength="30" autocomplete="off" value="${esc(S.name)}"></label><label class="check"><input type="checkbox" name="sound"${S.sound?' checked':''}> Sound effects</label>${primary('Save','')}</form>
    <p class="mute">Your savings are stored only on this phone. Save a backup now and then, so you don't lose them if you change phones or clear browser data.</p>
    ${plain('Show me around again','data-tour')}${plain('Save Backup','data-export')}${plain('Restore Backup','data-import')}<input id="file" type="file" accept=".json,application/json" hidden>${allGoals().length>1?plain('Delete This Goal','data-delgoal'):''}${plain('Erase Everything','data-erase')}</main>`
};

let view='home',A={};
Object.assign(views,gameViews,planViews,goalViews,homeViews);
function render(still){
  if(!S.setup||!views[view])view=S.setup?'home':'setup';
  $('#app').innerHTML=views[view]();
  $('#app').classList.remove('enter');
  if(!still){void $('#app').offsetWidth;$('#app').classList.add('enter');document.querySelectorAll('[data-count]').forEach(countUp)}
  if(view==='add')paintAmount();
  frame();
  if(!still&&view==='home')setTimeout(()=>{if(view==='home')say(facts()[0])},700);
  if(view!=='home')endTour();
  else if(!still&&!S.toured)setTimeout(startTour,1100);
}
/* Quick-add buttons sized to the currency: about 10, 20, 100 and 200 US dollars. */
function chips(){
  const x=(CURRENCIES[codeOf(S.cur)]?.[1]||50)*10,p=10**Math.floor(Math.log10(x)),base=(x/p>=5?5:x/p>=2?2:1)*p;
  return[1,2,10,20].map(k=>k*base);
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
function setAmount(n){if(n<=999999999999){A.amt=n;paintAmount()}}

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
  if(d.suggest){const f=b.closest('form'),i=f?.querySelector('[name=goal]');
    if(i){i.value=num(+d.suggest);b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));sound([660])}
    else{S.base=0;S.goal=+d.suggest;if(save()){go('home');toast('Goal set')}}return}
  if(d.tab)tab(d.tab);
  else if(d.go)go(d.go);
  else if('back' in d)back();
  else if(d.buy)buy(d.buy);
  else if(d.price)editPrice(d.price);
  else if(d.pace)pickPace(d.pace);
  else if(d.goal){switchGoal(+d.goal);save();if(view==='goals')return tab('home');const y=$('main').scrollTop;render(true);$('main').scrollTop=y}
  else if('tour' in d){if(view!=='home'){S.toured=false;tab('home')}else tourStep(0)}
  else if('delgoal' in d)ask(`Delete "${goalName(S)}" and its history? This cannot be undone.`,'Delete Goal',()=>{deleteGoal();save();render();toast('Goal deleted')});
  else if(d.idea)addItem(d.idea);
  else if('additem' in d)addItem();
  else if('addunit' in d)addUnit();
  else if(d.unit)ask('Remove this unit price?','Remove',()=>{S.units.splice(+d.unit,1);save();render(true)});
  else if('usesum' in d){const sum=Math.round(items().reduce((s,x)=>s+x.cost,0));S.base||=S.goal;S.goal=sum;save();render(true);toast('Goal updated')}
  else if('oink' in d)poke();
  else if(d.pal)palDo(d.pal);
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
  if(e.target.id==='goalpick'){A.note=$('#note').value;A.date=$('#date').value||today();switchGoal(+e.target.value);save();return render(true)}
  const form=e.target.closest?.('#setup,#settings,#newgoal');
  if(form&&['country','cur','dream'].includes(e.target.name)){
    const f=form.elements;
    // Choosing a country picks its currency; it can still be changed after.
    if(e.target.name==='country'&&f.cur&&country(e.target.value))f.cur.value=CURRENCIES[country(e.target.value)[2]][0];
    form.querySelector('.suggest').innerHTML=suggestHTML(f.dream.value,f.country?f.country.value:S.country,f.cur?f.cur.value:S.cur);
    return;
  }
  if(e.target.id!=='file'||!e.target.files[0])return;
  try{const d=clean(JSON.parse(await e.target.files[0].text()));ask('Replace what is on this phone with the backup?','Restore',()=>{S=d;save();back();toast('Backup restored')})}
  catch{toast('That file is not a Stacked backup')}
  e.target.value='';
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  if(e.target.id==='newgoal')return addGoal(new FormData(e.target));
  if(e.target.id==='budget')return saveBudget(new FormData(e.target));
  const f=new FormData(e.target),goal=Number(String(f.get('goal')).replace(/[^\d]/g,''));
  if(!(goal>0))return toast('Enter a goal above zero');
  const first=!S.setup;
  if(!first)S.sound=f.has('sound');
  if(goal!==S.goal)S.base=0;
  if(f.has('label'))S.label=String(f.get('label')).trim();
  Object.assign(S,{setup:true,dream:f.get('dream'),goal,by:f.get('by')||S.by,cur:f.get('cur'),country:f.get('country'),name:String(f.get('name')).trim()});
  if(!save())return;
  if(first){view='home';render();go('budget')}else{back();toast('Saved')}
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&view==='home')render()});

// After a reload, stay on the same screen so Back still matches the history.
if(history.state&&history.state.v!=='add')view=history.state.v;
else if(history.state)history.back();
render();
setTimeout(()=>$('#splash').classList.add('gone'),900);
navigator.storage?.persist?.();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});

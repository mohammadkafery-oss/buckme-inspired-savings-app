'use strict';
/* Game layer: dream builder, brick wall, medals, achievements, shop, effects.
   Coins are play money. Spending them never changes real savings. */
const DREAMS={save:'Just saving money',house:'Buying a house',car:'Buying a car',wedding:'Getting married',study:'Studying',business:'Building a business',trip:'A trip',other:'Something else'};
const AT=[.02,.15,.35,.55,.75,1];
const ART={
  save:[],
  study:['<rect x="52" y="60" width="96" height="118" fill="#7a4a24"/><g fill="#0e1b1a" opacity=".45"><rect x="58" y="66" width="84" height="32"/><rect x="58" y="104" width="84" height="32"/><rect x="58" y="142" width="84" height="30"/></g>',
    '<g fill="#d6455d"><rect x="62" y="72" width="9" height="26"/><rect x="90" y="114" width="9" height="22"/></g><g fill="#3a86b8"><rect x="73" y="76" width="9" height="22"/><rect x="101" y="108" width="9" height="28"/><rect x="64" y="148" width="9" height="24"/></g><g fill="#ffc857"><rect x="84" y="70" width="9" height="28"/><rect x="112" y="112" width="9" height="24"/><rect x="76" y="150" width="9" height="22"/></g><g fill="#62d6a0"><rect x="96" y="78" width="9" height="20"/><rect x="62" y="110" width="9" height="26"/><rect x="118" y="146" width="9" height="26"/></g>',
    '<path d="M154 140h78v8h-78zM160 148v30M226 148v30" stroke="#c9a06b" stroke-width="7" fill="#c9a06b"/>',
    '<path d="M216 140v-30l-14-12" stroke="#cfc8da" stroke-width="5" fill="none"/><path d="M190 88l22 6-8 16z" fill="#ffc857"/>',
    '<rect x="166" y="112" width="34" height="24" rx="3" fill="#9fd8f5" stroke="#cfc8da" stroke-width="3"/><rect x="160" y="136" width="46" height="4" rx="2" fill="#cfc8da"/>',
    '<g class="fly"><path d="M100 30l34-14 34 14-34 14z" fill="#f4eefb"/><path d="M116 38v14q18 10 36 0V38" fill="#f4eefb"/><path d="M164 32v20" stroke="#ffc857" stroke-width="4"/></g>'],
  business:['<rect x="45" y="168" width="160" height="12" fill="#8d8597"/>',
    '<rect x="55" y="80" width="140" height="90" fill="#e8c9a0"/>',
    '<g fill="#9fd8f5"><rect x="68" y="108" width="60" height="44"/></g><rect x="145" y="108" width="36" height="62" fill="#6b4226"/>',
    '<path d="M48 80h154l-10 22H58z" fill="#d6455d"/><path d="M78 80l-4 22M108 80l-2 22M142 80l2 22M172 80l4 22" stroke="#fff" stroke-width="7"/>',
    '<rect x="78" y="46" width="94" height="28" rx="6" fill="#7a3cc0"/><text x="125" y="66" font-size="17" font-weight="800" text-anchor="middle" fill="#fff">OPEN</text>',
    '<g fill="#f4b53a" stroke="#c77d1b" stroke-width="3"><circle cx="218" cy="160" r="12"/><circle cx="210" cy="136" r="9"/><circle cx="224" cy="114" r="7"/></g>'],
  trip:['<rect x="0" y="162" width="240" height="38" fill="#3a86b8"/><ellipse cx="120" cy="170" rx="95" ry="22" fill="#e9c77b"/>',
    '<path d="M66 166q-4-45 10-78" stroke="#8a5a32" stroke-width="10" fill="none"/><g fill="#3e9a4a"><path d="M76 88q-35-20-52 8 28-10 52-8"/><path d="M76 88q30-28 55-5-30-5-55 5"/><path d="M76 88q-5-35 26-42-18 18-26 42"/></g>',
    '<circle cx="196" cy="42" r="24" fill="#ffd25a"/>',
    '<rect x="135" y="126" width="48" height="40" rx="6" fill="#a35bd0"/><path d="M149 126v-10h20v10" stroke="#d7f5ea" stroke-width="5" fill="none"/><path d="M135 143h48" stroke="#d7f5ea" stroke-width="4"/>',
    '<g class="fly"><path d="M90 40h50l14 8-14 8H90l-14-20h10zM112 42l-10-24h10l22 24zM112 54l-10 24h10l22-24z" fill="#f4eefb"/></g>',
    '<path d="M196 132h30l-15 17z" fill="#ff7aa8"/><path d="M211 149v17M201 167h20M214 140l10-20" stroke="#f4eefb" stroke-width="3"/>'],
  wedding:['<path d="M80 200l22-40h36l22 40z" fill="#b8456b"/><rect x="20" y="156" width="200" height="8" rx="4" fill="#6f5a86"/>',
    '<path d="M55 158V90q0-60 65-60t65 60v68" stroke="#f4eefb" stroke-width="9" fill="none"/>',
    '<g fill="#f58fc0"><circle cx="55" cy="90" r="12"/><circle cx="70" cy="52" r="11"/><circle cx="120" cy="30" r="14"/><circle cx="170" cy="52" r="11"/><circle cx="185" cy="90" r="12"/></g>',
    '<g fill="#fff3e2" stroke="#e8a0bd" stroke-width="3"><rect x="96" y="134" width="48" height="24"/><rect x="104" y="114" width="32" height="20"/><rect x="112" y="98" width="16" height="16"/></g>',
    '<g fill="none" stroke="#f4b53a" stroke-width="5"><circle cx="112" cy="66" r="13"/><circle cx="129" cy="66" r="13"/></g>',
    '<g class="fly" fill="#ff5d86"><path d="M30 50q-12-16 0-18 6 0 6 8 0-8 6-8 12 2-12 18M205 40q-12-16 0-18 6 0 6 8 0-8 6-8 12 2-12 18"/></g>'],
  other:['<rect x="40" y="172" width="160" height="18" rx="5" fill="#6f6680"/>',
    '<rect x="92" y="72" width="56" height="92" rx="8" fill="#e9e2f4"/>',
    '<path d="M92 76q4-42 28-58 24 16 28 58z" fill="#d6455d"/>',
    '<circle cx="120" cy="102" r="15" fill="#9fd8f5" stroke="#7a3cc0" stroke-width="6"/>',
    '<path d="M92 126l-28 40h28zM148 126l28 40h-28z" fill="#7a3cc0"/>',
    '<g class="flame"><path d="M100 164q20 46 40 0z" fill="#ffb13d"/><path d="M109 164q11 26 22 0z" fill="#ffe27a"/></g>']
};
/* Wall: one brick per unit saved. Big goals use bigger bricks to stay under 500. */
const unit=()=>[10,50,100,500,1000,2000,5000,10000,50000,100000,500000,1e6].find(u=>S.goal/u<=500&&(u>=1000||S.goal<20000))||1e7;
const bricks=()=>Math.max(0,Math.floor(total()/unit()));

function months(){
  const m={};S.tx.forEach(t=>{const k=t.date.slice(0,7);m[k]=(m[k]||0)+t.amt});
  const avg=plan().avg;
  return Object.keys(m).sort().reverse().map(k=>({k,v:m[k],medal:m[k]>=avg*1.5?3:m[k]>=avg?2:m[k]>=unit()?1:0}));
}
function streak(){
  const have=new Set(months().filter(m=>m.v>0).map(m=>m.k));
  const d=day(today());d.setDate(1);
  if(!have.has(iso(d).slice(0,7)))d.setMonth(d.getMonth()-1);
  let n=0;while(have.has(iso(d).slice(0,7))){n++;d.setMonth(d.getMonth()-1)}
  return n;
}
const ACH=[
  ['🌱','First Stack','Save something',()=>S.tx.some(t=>t.amt>0)],
  ['🧱','Bricklayer','Lay 10 bricks',()=>bricks()>=10],
  ['🏗️','Master Builder','Lay 100 bricks',()=>bricks()>=100],
  ['🔥','On Fire','Save 3 months in a row',()=>streak()>=3],
  ['📅','Half a Year','Save 6 months in a row',()=>streak()>=6],
  ['🥇','Golden Month','Win a gold medal',()=>months().some(m=>m.medal===3)],
  ['⛰️','Halfway','Reach half your goal',()=>total()>=S.goal/2],
  ['👑','Dream Done','Reach your goal',()=>total()>=S.goal],
  ['🕳️','Minimalist','Buy Nothing',()=>(S.bought.nothing||0)>0],
  ['🛍️','Big Spender','Buy 5 things in the shop',()=>Object.values(S.bought).reduce((a,b)=>a+b,0)>=5]
];
const unlocked=()=>ACH.filter(a=>allGoals().some(g=>across(g,a[3])));

/* id, icon, name, price, type, line */
const SHOP=[
  ['banana','🍌','Banana',5,'use','The monkey approves.'],
  ['nothing','🕳️','Nothing',10,'use','Absolutely nothing.'],
  ['happy','😊','Happiness',25,'use','Money can buy it. This once.'],
  ['air','💨','Premium Fresh Air',15,'use','Same as the free one.'],
  ['rock','🪨','Pet Rock',40,'use','Very low maintenance.'],
  ['cap','🧢','Cap',60,'wear','For casual saving.'],
  ['party','🥳','Party Hat',80,'wear','Every deposit is a party.'],
  ['bow','🎀','Bow',80,'wear','Fancy.'],
  ['phones','🎧','Headphones',150,'wear','Blocks out impulse buys.'],
  ['crown','👑','Crown',500,'wear','Royalty of not spending.']
];
const WEAR={
  cap:'<path d="M84 62q36-44 74 0z" fill="#3a86b8"/><rect x="146" y="56" width="42" height="9" rx="4" fill="#2c6a94"/>',
  party:'<path d="M96 56l26-52 24 52z" fill="#ff5d86"/><path d="M106 36l30 6M101 47l38 7" stroke="#ffe27a" stroke-width="5"/><circle cx="122" cy="6" r="7" fill="#ffe27a"/>',
  bow:'<path d="M160 64l30-17v34zM160 64l-30-17v34z" fill="#ff5d86"/><circle cx="160" cy="64" r="8" fill="#c93a62"/>',
  phones:'<path d="M50 112q0-64 72-64t72 64" stroke="#1b1524" stroke-width="10" fill="none"/><g fill="#ff5d86"><rect x="38" y="98" width="22" height="38" rx="10"/><rect x="186" y="98" width="22" height="38" rx="10"/></g>',
  crown:'<path d="M88 60l-6-44 22 20 18-30 18 30 22-20-6 44z" fill="#f4b53a" stroke="#c77d1b" stroke-width="3"/>'
};
const coinsEarned=()=>sumGoals(()=>Math.floor(Math.max(0,total())/unit()*10))+unlocked().length*15;
const coins=()=>Math.max(0,coinsEarned()-S.spent);

const gameViews={
  dream:()=>buildView(),

  shop:()=>`${head('Shop')}<main><div class="card" style="padding:16px"><div class="big">🪙 ${num(coins())}</div><p class="mute">Pretend shop, no real money. You get 10 for every ${money(unit())} saved and 15 per achievement. Real savings are never spent.</p></div>
    <div class="pet">${mascot(level())}</div>
    <div class="grid">${SHOP.map(([id,ic,name,price,type,line])=>{const n=S.bought[id]||0,own=type==='wear'&&n;return`<button class="item${S.worn===id?' on':''}" data-buy="${id}"><span class="emo">${ic}</span><b>${name}</b><span class="mute">${line}</span><span class="price">${own?(S.worn===id?'Take off':'Wear'):`🪙 ${price}`}${type==='use'&&n?` · have ${n}`:''}</span></button>`}).join('')}</div></main>`,

  trophies:()=>{const b=bricks(),all=Math.ceil(S.goal/unit()),shown=Math.min(all,(Math.floor(b/10)+3)*10),got=unlocked(),ms=months().filter(m=>m.medal);
    return`${head('Trophy Room')}<main>
    <div class="card" style="padding:16px"><b>My Wall</b><p class="mute">${num(b)} of ${num(all)} bricks · 1 brick = ${money(unit())}</p>
    <div class="wall">${Array.from({length:shown},(_,i)=>`<i class="${i<b?(i%50===49?'dia':i%10===9?'gold':'on'):''}" style="animation-delay:${Math.min(i,60)*15}ms"></i>`).join('')}</div></div>
    <div class="card" style="padding:16px"><b>Monthly Medals</b><p class="mute">🥉 ${money(unit())} · 🥈 ${money(Math.ceil(plan().avg))} · 🥇 ${money(Math.ceil(plan().avg*1.5))}</p>
    <div class="medals">${ms.length?ms.map(m=>`<span><em>${['','🥉','🥈','🥇'][m.medal]}</em>${day(m.k+'-01').toLocaleDateString('en-GB',{month:'short',year:'2-digit'})}</span>`).join(''):'<p class="mute">Save this month to win your first medal.</p>'}</div></div>
    <div class="list">${ACH.map(a=>{const ok=got.includes(a);return`<div class="tx${ok?'':' locked'}"><span class="emo">${a[0]}</span><span class="t"><b>${a[1]}</b><span class="mute">${a[2]}</span></span><span class="v">${ok?'✓':''}</span></div>`}).join('')}</div></main>`}
};

/* Effects */
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let audio;
function sound(notes){
  if(!S.sound)return;
  try{audio||=new AudioContext();audio.resume();
    notes.forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.08;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.2)});
  }catch{}
}
function rain(chars,n=10){
  if(calm())return;
  for(let i=0;i<n;i++){const s=document.createElement('span');s.className='drop';s.textContent=chars[i%chars.length];s.style.left=Math.random()*94+'%';s.style.animationDelay=Math.random()*.5+'s';s.style.fontSize=18+Math.random()*18+'px';document.body.append(s);setTimeout(()=>s.remove(),2400)}
}
function countUp(el){
  const to=Number(el.dataset.count);if(calm()||!to)return;
  const t0=performance.now();
  (function step(t){const k=Math.min(1,(t-t0)/700);el.textContent=money(to*(1-(1-k)**3));if(k<1&&el.isConnected)requestAnimationFrame(step)})(t0);
}
function buy(id){
  const [,ic,name,price,type]=SHOP.find(x=>x[0]===id);
  if(type==='wear'&&S.bought[id]){S.worn=S.worn===id?'':id;sound([660])}
  else{
    if(coins()<price){sound([180,140]);return toast(`You need ${num(price-coins())} more coins. Stack more!`)}
    S.spent+=price;S.bought[id]=(S.bought[id]||0)+1;if(type==='wear')S.worn=id;
    sound([784,1047]);
    if(id==='nothing')toast(['You got nothing. Enjoy.','Still nothing. Great choice.','Nothing again. Collector!'][(S.bought[id]-1)%3]);
    else{rain([ic],5);toast(`${name} is yours`)}
  }
  save();const y=$('main').scrollTop;render(true);$('main').scrollTop=y;
}

'use strict';
/* Home screen, money box, the deposit show and the monkey's tour. */
const PIECES={
  study:['Bookshelf','Books','Desk','Lamp','Laptop','Graduation cap'],trip:['Island','Palm tree','Sunshine','Suitcase','Plane','Cocktail'],wedding:['Aisle','Arch','Flowers','Cake','Rings','Hearts'],
  business:['Floor','Walls','Window & door','Awning','Open sign','First earnings'],other:['Launch pad','Rocket body','Nose cone','Window','Fins','Lift-off']
};
/* What the monkey buys next. House and car use the cost lists, your own items
   come first for other goals, and otherwise the scene is bought piece by piece. */
function milestones(){
  if(S.dream==='save')return[];
  if(items().length)return funded();
  let done=0;
  return AT.map((a,i)=>{const cost=Math.max(1,Math.round(a*S.goal)-done),paid=Math.max(0,Math.min(cost,total()-done));done+=cost;return{icon:'🧩',name:(PIECES[S.dream]||[])[i]||`Step ${i+1}`,cost,paid,part:paid/cost}});
}
const nextBuy=()=>milestones().find(x=>x.part<1);
function moneyBox(x,y,k,part){
  const h=34*Math.max(0,Math.min(1,part));
  return`<g class="moneybox" transform="translate(${x} ${y}) scale(${k})"><rect x="0" y="8" width="44" height="40" rx="9" fill="#ffffff22" stroke="#cdeee4" stroke-width="2.5"/>
  <rect class="fill" x="4" y="${44-h}" width="36" height="${h}" rx="4" fill="#ffc857"/><rect x="5" y="1" width="34" height="9" rx="4" fill="#c98b2e"/><rect x="14" y="4" width="16" height="3" rx="1.5" fill="#3a2606"/>
  <text x="22" y="32" font-size="11" font-weight="800" text-anchor="middle" fill="#fff" stroke="#0e1b1a" stroke-width="2.5" paint-order="stroke">${Math.floor(part*100)}%</text></g>`;
}
const boxPart=()=>S.dream==='save'?Math.max(0,Math.min(1,total()/S.goal)):nextBuy()?.part??1;
const sceneBox=()=>moneyBox(3,150,1,boxPart());

function homeView(){
  const t=total(),n=nextBuy(),r=Math.max(0,Math.min(1,t/S.goal));let rank=0;RANKS.forEach((x,k)=>{if(t/S.goal>=x[0])rank=k});
  return`<header><span>${logo}</span><span>Stacked</span><button data-tour aria-label="Show me around">?</button></header>
  <main><div class="switch">${allGoals().map((g,i)=>`<button data-goal="${i}"${i===S.at?' aria-current="true"':''}>${ICONS[g.dream]} ${esc(goalName(g))}</button>`).join('')}<button data-go="newgoal">＋ New goal</button></div>
  <div class="card stage"><div id="bubble" class="bubble" role="status"></div><button class="pet touch" data-oink aria-label="Poke the monkey">${scene()}</button>${palButtons()}</div>
  <div class="card money"><div class="mid" data-count="${t}">${money(t)}</div><div class="mute">of ${money(S.goal)} · ${money(thisMonth())} this month</div><div class="bar"><i style="width:${r*100}%"></i></div>
    <p>${S.dream==='save'?`Your money box is <b>${Math.floor(boxPart()*100)}% full</b>`:n?`Next buy: <b>${n.icon} ${esc(n.name)}</b><br><span class="mute">${money(n.cost-n.paid)} to go</span>`:'<b>Everything is bought! 🎉</b>'}</p><button class="rank" data-go="savings">${RANKS[rank][1]} ›</button></div>
  <div class="quick${S.dream==='save'?' two':''}">${S.dream==='save'?'':'<button data-go="dream"><span>🛒</span>Shopping list</button>'}<button data-go="plan"><span>📅</span>My plan</button><button data-go="tx"><span>🧾</span>History</button></div></main>`;
}
const rewardSwitch=()=>`<div class="seg">${[['shop','🛍️ Shop'],['trophies','🏆 Trophies']].map(([v,n])=>`<button data-tab="${v}"${view===v?' aria-current="true"':''}>${n}</button>`).join('')}</div>`;
const homeViews={home:homeView,goals:()=>`${head('My Goals')}<main>${goalList()}</main>`};

/* ---------- the deposit show ---------- */
const snapshot=()=>{const n=nextBuy();return{bricks:bricks(),owned:milestones().filter(x=>x.part>=1).map(x=>x.name),box:boxPart(),next:n?.name,ach:unlocked(),coins:coinsEarned()}};
function celebrate(before,amount){
  const now=snapshot(),bought=milestones().filter(x=>x.part>=1&&!before.owned.includes(x.name)),n=nextBuy();
  // The box starts where it was, unless the monkey emptied it to go shopping.
  const from=!bought.length&&before.next===now.next?before.box:0,to=bought.length?1:now.box,saving=S.dream==='save';
  const lines=[`🐵 ${money(amount)} is in the money box`];
  bought.slice(0,3).forEach(x=>lines.push(`🛒 I bought: ${x.icon} <b>${esc(x.name)}</b>`));
  if(bought.length>3)lines.push(`🛒 and ${bought.length-3} more things`);
  if(saving)lines.push(`📦 Your money box is ${Math.floor(now.box*100)}% full`);
  if(n)lines.push(`📦 Box for ${esc(n.name)}: ${Math.floor(n.part*100)}% full`);
  if(now.bricks>before.bricks)lines.push(`🧱 ${num(now.bricks-before.bricks)} new brick${now.bricks-before.bricks>1?'s':''} on your wall`);
  now.ach.filter(a=>!before.ach.includes(a)).forEach(a=>lines.push(`${a[0]} Achievement: ${a[1]}`));
  if(now.coins>before.coins)lines.push(`🪙 +${num(now.coins-before.coins)} coins`);
  const coins=Array.from({length:5},(_,i)=>`<g class="toss" style="animation-delay:${.15+i*.22}s"><circle r="9" fill="#f4b53a" stroke="#c77d1b" stroke-width="2"/></g>`).join('');
  const s=$('#sheet');
  s.innerHTML=`<div class="win" role="dialog" aria-label="Saved"><svg class="deposit" viewBox="0 0 240 170">${monkey(62,162,'high',.5)}${moneyBox(146,66,1.8,to)}${coins}</svg>
  <div class="big">+${money(amount)}</div>${lines.map((l,i)=>`<p style="animation-delay:${1.2+i*.25}s">${l}</p>`).join('')}${saving?'':`<div class="card reveal">${scene()}</div>`}${primary('Nice!','data-no')}</div>`;
  s.hidden=false;s.onclick=e=>{if(e.target===s||e.target.closest('[data-no]'))closeSheet()};
  const fill=s.querySelector('.deposit .fill');
  fill.animate?.([{transform:`scaleY(${to?from/to:1})`},{transform:'scaleY(1)'}],{duration:1300,delay:300,fill:'backwards'});
  s.querySelector('.deposit .pal').classList.add('five');
  sound([523,659,784,659,1047]);if(bought.length)setTimeout(()=>rain(bought.map(x=>x.icon),6),1300);
}

/* ---------- tour ---------- */
const TOUR=[
  [null,'Hi, I am your monkey! I sleep in a tree until you save. Let me show you around. It takes a few seconds.'],
  ['.stage .touch','This is our building site. Tap me or rub me any time.'],
  ['.stage .moneybox','This is the money box. When you save, I put the money in here.'],
  ['[data-tab=add]','Tap here every time you put money aside. It is the only button you really need.'],
  ['[data-go=dream]','Here is everything I have bought, and what is next.'],
  ['[data-tab=goals]','Saving for more than one thing? Add and switch goals here.'],
  ['[data-tab=shop]','Saving earns pretend coins. Spend them on bananas and hats, and see your trophies.'],
  ['[data-tab=settings]','Change your goal or back up your savings here. Now go stack something!']
];
let step=-1;
function endTour(done){
  step=-1;$('#tour')?.remove();
  if(done){S.toured=true;save();const m=$('main');if(m)m.scrollTop=0}
}
function tourStep(i){
  if(i>=TOUR.length)return endTour(true);
  step=i;
  const[sel,text]=TOUR[i];
  if(sel==='[data-go=dream]'&&!$(sel))return tourStep(i+1);
  const target=sel&&$(sel);
  target?.scrollIntoView({block:'center'});
  const r=target?.getBoundingClientRect();
  let t=$('#tour');if(!t){t=document.createElement('div');t.id='tour';document.body.append(t)}
  const top=r&&r.top+r.height/2>innerHeight/2;
  t.innerHTML=`${r?`<div class="spot" style="left:${r.left-6}px;top:${r.top-6}px;width:${r.width+12}px;height:${r.height+12}px"></div>`:'<div class="spot none"></div>'}
  <div class="talk ${r?(top?'at-top':'at-bottom'):'middle'}" role="dialog" aria-label="Tour"><svg viewBox="40 40 165 145" width="74">${monkeyHead(i===TOUR.length-1?'high':'some')}</svg><div><p>${text}</p>
  <div class="row"><button data-skip>${i===TOUR.length-1?'':'Skip'}</button><span class="mute">${i+1}/${TOUR.length}</span><button class="go" data-next>${i===TOUR.length-1?'Start':'Next'}</button></div></div></div>`;
  t.onclick=e=>{if(e.target.closest('[data-next]'))tourStep(i+1);else if(e.target.closest('[data-skip]')&&i<TOUR.length-1)endTour(true)};
}
const startTour=()=>{if(view==='home'&&step<0&&$('#sheet').hidden)tourStep(0)};

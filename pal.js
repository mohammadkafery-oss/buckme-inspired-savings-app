'use strict';
/* The interactive monkey: taps, petting, feeding, high fives, talk.
   Everything it says about money comes from the user's own numbers. */
const bananas=()=>Math.max(0,(S.bought.banana||0)-S.fed);
const pick=a=>a[Math.floor(Math.random()*a.length)];
function facts(){
  const t=total(),out=[];
  if(t<=0)return['Stack something so I can get out of this tree.'];
  out.push(t>=S.goal?'We did it! The whole goal is saved.':`We're ${Math.floor(t/S.goal*100)}% there. ${money(S.goal-t)} to go.`);
  const next=items().length&&funded().find(x=>x.part<1);
  if(next)out.push(`${money(next.cost-next.paid)} more covers ${next.name}.`);
  const p=plan();if(p.left&&!p.late)out.push(`${money(p.need)} a month gets us there by ${niceDate(S.by)}.`);
  if(streak()>1)out.push(`${streak()} months in a row. Keep it going!`);
  const last=S.tx.filter(x=>x.amt>0).map(x=>x.date).sort().pop();
  if(last){const n=Math.round((day(today())-day(last))/864e5);out.push(n<=0?'You stacked today. Nice one!':`Last stack was ${n} day${n>1?'s':''} ago.`)}
  return out;
}
let line=0,hush;
function say(text){
  const b=$('#bubble');if(!b)return;
  b.textContent=text;b.classList.add('show');clearTimeout(hush);hush=setTimeout(()=>b.classList.remove('show'),3800);
}
function act(move){
  document.querySelectorAll('#app .pal').forEach(g=>{g.classList.remove('jump','flip','shake','five','eat','dizzy');void g.getBoundingClientRect();g.classList.add(move)});
}
let taps=[];
function poke(){
  const now=Date.now();
  if(now-petted<600)return; // the click that ends a petting stroke
  taps=[...taps.filter(t=>now-t<4000),now];
  if(taps.length>=5){taps=[];act('dizzy');sound([500,400,300]);return say('Whoa… the room is spinning.')}
  act(pick(['jump','flip','shake']));sound([520,780]);
  say(taps.length===1?facts()[line++%facts().length]:pick(['Hehe, that tickles!','Ooh ooh!','Yes? I am listening.','Again!']));
}
function palDo(what){
  if(what==='talk'){const f=facts();act('jump');sound([660]);return say(f[line++%f.length])}
  if(what==='five'){act('five');sound([200,900]);navigator.vibrate?.(40);return say(pick(['High five!','Team work!','Smack! Nice.']))}
  if(!bananas()){
    const cost=SHOP.find(x=>x[0]==='banana')[3];
    if(coins()<cost){act('shake');sound([180,140]);return say('No coins for bananas. Stack some money and we eat.')}
    S.spent+=cost;S.bought.banana=(S.bought.banana||0)+1;
  }
  S.fed++;save();act('eat');rain(['🍌'],3);sound([300,380,300,380]);
  const y=$('main').scrollTop;render(true);$('main').scrollTop=y;act('eat');
  say(pick(['Yum!','Best banana ever.','Mmm. Building is hungry work.']));
}
const palButtons=()=>`<div class="pal-actions"><button data-pal="feed">🍌 Feed<small>${bananas()?`${bananas()} left`:`🪙 ${SHOP.find(x=>x[0]==='banana')[3]}`}</small></button><button data-pal="five">✋ High five</button><button data-pal="talk">💬 Talk</button></div>`;

/* Eyes follow the finger; rubbing the monkey pets it. */
let rub=0,petted=0,lastPoint;
function look(e){
  document.querySelectorAll('#app .pupils').forEach(g=>{
    const r=g.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),d=Math.hypot(dx,dy)||1,k=Math.min(1,d/80);
    g.style.transform=`translate(${dx/d*4*k}px,${dy/d*4*k}px)`;
  });
}
addEventListener('pointerdown',e=>{rub=0;lastPoint=e;look(e)});
addEventListener('pointermove',e=>{
  look(e);
  if(!lastPoint||!e.target.closest?.('.touch'))return;
  rub+=Math.hypot(e.clientX-lastPoint.clientX,e.clientY-lastPoint.clientY);lastPoint=e;
  if(rub>160&&Date.now()-petted>1500){rub=0;petted=Date.now();rain(['💜'],4);act('shake');sound([240,300,360]);say(pick(['That is the spot.','Purr… can monkeys purr?','More scratches please.']))}
});
const release=()=>{lastPoint=null;setTimeout(()=>document.querySelectorAll('#app .pupils').forEach(g=>g.style.transform=''),700)};
addEventListener('pointerup',release);addEventListener('pointercancel',release);

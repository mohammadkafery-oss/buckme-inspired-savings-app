'use strict';
/* What your savings "get you".
   House: NAHB Cost of Constructing a Home 2024 (US). Shares of the SALE price:
   lot 13.7%, construction 64.4% split by stage, the rest builder costs and profit.
   Car: Argonne National Laboratory (2000), Table 2.3, shares of factory MANUFACTURING cost. */
const C=.644;
const COSTS={
  house:[['lot','🌳','Land (finished lot)',13.7],['permits','📐','Permits, fees & design',7.6*C],['found','🧱','Foundation',10.5*C],['frame','🪵','Frame & roof structure',16.6*C],
    ['walls','🏠','Outside walls',5.7*C],['roof','🛖','Roofing',3.9*C],['windows','🪟','Windows & doors',3.8*C],['plumb','🚰','Plumbing',6.3*C],['elec','💡','Electrical',6.4*C],['hvac','❄️','Heating & cooling',6.5*C],
    ['drywall','🧰','Insulation & drywall',4.9*C],['floor','🟫','Floors',3.6*C],['kitchen','🍳','Kitchen & appliances',6.3*C],['inside','🎨','Paint, trim & fixtures',9.3*C],['garden','🌷','Garden, driveway & cleanup',6.5*C]],
  car:[['engine','⚙️','Engine',21.53],['gear','🕹️','Transmission',5.03],['frame','🔩','Chassis, suspension & drivetrain parts',14.52],['body','🚗','Body shell & paint',13.35],['glass','🪟','Glass',2.32],
    ['wheels','🛞','Wheels & tyres',5.19],['brakes','🛑','Steering & brakes',3.94],['inside','💺','Interior & electrics',10.8],['bumpers','🛡️','Bumpers & fenders',2.29],['assembly','🔧','Assembly',21.03]]
};
const rest=100-COSTS.house.reduce((s,x)=>s+x[3],0);
COSTS.house.push(['handover','🔑','Builder costs, sales & profit',rest]);
const SOURCES={
  house:['NAHB, Cost of Constructing a Home 2024','https://www.nahb.org/news-and-economics/housing-economics-plus/special-studies/special-studies-pages/cost-of-constructing-a-home-in-2024','US national averages for a new single-family home, applied as percentages to your goal. Land and building costs differ a lot between countries, so replace them with real quotes when you have them.'],
  car:['Argonne National Laboratory, 2000 (Table 2.3)','https://publications.anl.gov/anlpubs/2000/05/36138.pdf','Shares of what it costs a factory to make a petrol car, from a 2000 study, applied to your goal. It shows progress; it is not a shop price for each part.']
};
const own=()=>!COSTS[S.dream];
const IDEAS={wedding:['Venue','Food & drinks','Dress & suit','Rings','Photos','Honeymoon'],business:['Licence & registration','Shop rent','Equipment','First stock','Branding & website','Cash reserve'],trip:['Flights','Stay','Visa','Spending money'],study:['Tuition','Books & supplies','Laptop','Housing','Exam fees']};
const ideas=()=>(IDEAS[S.dream]||[]).filter(n=>!(S.custom[S.dream]||[]).some(x=>x.n===n));
function items(){
  if(own())return(S.custom[S.dream]||[]).map((x,i)=>({id:String(i),icon:'🏷️',name:x.n,cost:x.p,mine:true}));
  const p=S.prices[S.dream]||{};
  return COSTS[S.dream].map(([id,icon,name,pct])=>({id,icon,name,pct,mine:p[id]!==undefined,cost:p[id]??Math.round((S.base||S.goal)*pct/100)}));
}
/* Savings pay for the items in order. part: 0..1 of each one that is covered. */
function funded(){
  let left=Math.max(0,total());
  const list=items().map(x=>{const paid=Math.min(left,x.cost);left-=paid;return{...x,paid,part:x.cost?paid/x.cost:1}});
  // Rounding must not leave the last item a few units short at 100% of the goal.
  const sum=list.reduce((s,x)=>s+x.cost,0);
  if(total()>=S.goal&&Math.abs(sum-S.goal)<=list.length)list.forEach(x=>{x.paid=x.cost;x.part=1});
  return list;
}
const ownedNames=()=>funded().filter(x=>x.part>=1).map(x=>x.name);

/* ---------- monkey ---------- */
function monkeyHead(level){
  const eye=x=>`<g class="eye"><circle cx="${x}" cy="102" r="12" fill="#fff"/><g class="pupils"><circle cx="${x+1}" cy="105" r="6" fill="#2a1608"/><circle cx="${x+3}" cy="102" r="2" fill="#fff"/></g></g>`;
  const s='fill="none" stroke="#4a2a14" stroke-width="5" stroke-linecap="round"';
  const face=level==='sleep'?`<path d="M88 102q10 9 20 0M134 102q10 9 20 0" ${s}/><path d="M110 150q11 7 22 0" ${s}/>`
    :level==='max'?`<path d="M74 90h94l-6 20q-18 12-34-4h-14q-16 16-34 4z" fill="#1b0f2a"/><path d="M100 142q21 32 42 0z" fill="#4a2a14"/>`
    :level==='zero'?`${eye(99)}${eye(143)}<path d="M86 92h26M130 92h26" ${s}/><path d="M106 156q15-14 30 0" ${s}/>`
    :`${eye(99)}${eye(143)}<path d="M87 83q12-7 24 0M131 83q12-7 24 1" ${s}/><path d="M102 142q19 ${level==='high'?24:15} 38-1" ${s}/>`;
  return`<g fill="#8a5a36"><circle cx="52" cy="108" r="26"/><circle cx="190" cy="108" r="26"/></g><g fill="#e9bf95"><circle cx="52" cy="108" r="14"/><circle cx="190" cy="108" r="14"/></g>
  <ellipse cx="121" cy="112" rx="68" ry="64" fill="#8a5a36"/><path d="M104 52q14-22 30-6-10-2-12 10z" fill="#8a5a36"/>
  <path d="M121 82q-20-18-38-3-14 16-1 36-14 45 39 47 53-2 39-47 13-20-1-36-18-15-38 3z" fill="#f2cfa6"/>
  <ellipse cx="114" cy="124" rx="3" ry="4" fill="#4a2a14"/><ellipse cx="128" cy="124" rx="3" ry="4" fill="#4a2a14"/>${face}${WEAR[S.worn]||''}`;
}
function mascot(level){
  const coin=(x,y,n)=>Array.from({length:n},(_,i)=>`<g transform="translate(${x} ${y-i*9})"><ellipse cy="5" rx="21" ry="8" fill="#c77d1b"/><ellipse rx="21" ry="8" fill="#f4b53a"/></g>`).join('');
  return`<svg viewBox="0 0 240 210" role="img" aria-label="Monkey"><ellipse cx="120" cy="190" rx="80" ry="9" fill="#0005"/><g class="pal">${monkeyHead(level)}<g class="hand"><circle cx="204" cy="66" r="22" fill="#e9bf95" stroke="#8a5a36" stroke-width="6"/><path d="M196 56v-16M206 54v-18M216 58v-14" stroke="#e9bf95" stroke-width="7" stroke-linecap="round"/></g><text class="snack" x="150" y="170" font-size="40">🍌</text></g>${level==='zero'?coin(200,183,1):coin(34,183,level==='max'?4:level==='high'?2:1)+coin(208,183,level==='max'?5:3)}</svg>`;
}
/* Small monkey with a body: x,y is where it sits. */
const monkey=(x,y,mood,k=.3,turn=0)=>`<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})"><g class="pal"><path d="M160 210q70 0 55-60" stroke="#8a5a36" stroke-width="16" fill="none" stroke-linecap="round"/>
  <g transform="translate(-121 -250)"><ellipse cx="121" cy="205" rx="46" ry="50" fill="#8a5a36"/><ellipse cx="121" cy="212" rx="28" ry="34" fill="#f2cfa6"/><path d="M85 245h30M127 245h30" stroke="#8a5a36" stroke-width="18" stroke-linecap="round"/>${monkeyHead(mood)}<path class="arm" d="M160 200q35 12 40 38" stroke="#8a5a36" stroke-width="18" fill="none" stroke-linecap="round"/><text class="snack" x="140" y="205" font-size="60">🍌</text></g></g></g>`;
const tree=`<path d="M38 178q-6-60 2-112" stroke="#6b4226" stroke-width="14" fill="none"/><path d="M40 112q28 6 66 0" stroke="#6b4226" stroke-width="9" fill="none" stroke-linecap="round"/><g fill="#3e8a45"><circle cx="30" cy="55" r="30"/><circle cx="62" cy="45" r="26"/><circle cx="48" cy="30" r="24"/></g>`;
const ground=`<rect x="0" y="176" width="240" height="24" fill="#234340"/>`;

/* grow(part, x, y, w, h): a block that fills from the bottom as it is paid for. */
const grow=(p,x,y,w,h,fill)=>`<rect x="${x}" y="${y+h*(1-p)}" width="${w}" height="${h*p}" fill="${fill}"/>`;
const ghost=(p,svg)=>p>=1?svg:`<g class="ghost">${svg}</g>${p>0?`<g opacity="${.2+p*.75}">${svg}</g>`:''}`;
function houseScene(f){
  const p=Object.fromEntries(f.map(x=>[x.id,x.part])),done=f.every(x=>x.part>=1),working=total()>0&&!done;
  const bricks=Array.from({length:6},(_,r)=>Array.from({length:6},(_,c)=>(r*6+c)/36<p.walls?`<rect x="${101+c*19+(r%2?4:0)}" y="${154-r*11}" width="17" height="9" fill="#c45f4b"/>`:'').join('')).join('');
  return`${ground}${p.lot?grow(Math.min(1,p.lot),90,176,145,8,'#5c8f4e')+`<path d="M96 176v-18" stroke="#c9a06b" stroke-width="3"/><rect x="84" y="148" width="26" height="14" fill="#c9a06b"/><text x="97" y="158" font-size="8" text-anchor="middle" fill="#3a2410">${done?'HOME':p.lot>=1?'MINE':'LAND'}</text>`:''}
  ${p.permits>0&&p.found<1?`<g transform="translate(205 158) rotate(-8)"><rect width="28" height="20" fill="#3a86b8"/><path d="M5 15V8l8-5 8 5v7z" fill="none" stroke="#fff"/></g>`:''}
  ${grow(p.found,95,165,130,11,'#8d8597')}
  ${p.frame>0?`<g stroke="#c9a06b" stroke-width="4" fill="none" opacity="${.35+p.frame*.65}"><path d="M101 165V100M130 165V100M160 165V100M190 165V100M219 165V100M99 100h122M96 102l64-46 64 46"/></g>`:''}
  ${bricks}
  ${p.drywall>=1?'<rect x="101" y="99" width="118" height="66" fill="#f0d9b8" opacity=".25"/>':''}
  ${grow(p.roof,155,50,1,1,'none')}${p.roof>0?`<path d="M90 104l70-52 70 52z" fill="#a8434f" opacity="${.25+p.roof*.75}"/>`:''}
  ${p.windows>0?`<g opacity="${.25+p.windows*.75}"><g fill="#9fd8f5" stroke="#fff" stroke-width="2"><rect x="110" y="112" width="24" height="22"/><rect x="186" y="112" width="24" height="22"/></g><rect x="147" y="128" width="26" height="37" fill="#6b4226"/></g>`:''}
  ${p.elec>=1?'<circle cx="160" cy="90" r="7" fill="#ffe27a"/>':''}${p.plumb>=1?'<path d="M223 176v-26h8" stroke="#7fb7d8" stroke-width="4" fill="none"/>':''}${p.hvac>=1?'<rect x="197" y="143" width="18" height="12" fill="#e9e2f4"/><path d="M199 147h14M199 151h14" stroke="#6f6680"/>':''}
  ${p.floor>0?grow(Math.min(1,p.floor),101,158,118,7,'#a8682f'):''}
  ${p.kitchen>0?`<g opacity="${.3+p.kitchen*.7}"><rect x="178" y="142" width="38" height="16" fill="#e9e2f4"/><path d="M178 148h38M190 148v10M203 148v10" stroke="#8d8597"/><rect x="182" y="138" width="12" height="4" fill="#2a1608"/></g>`:''}${p.kitchen>=1?'<path d="M178 70v-14h10v22" fill="#7d3540"/><g class="fly" fill="#cfc8da"><circle cx="183" cy="46" r="5"/><circle cx="190" cy="35" r="7"/></g>':''}
  ${p.inside>=1?'<rect x="151" y="106" width="18" height="12" fill="#f4b53a" stroke="#fff"/>':''}
  ${p.garden>0?`<g opacity="${p.garden}" fill="#f58fc0"><circle cx="104" cy="182" r="4"/><circle cx="118" cy="184" r="4"/><circle cx="202" cy="183" r="4"/><circle cx="216" cy="181" r="4"/></g>`:''}
  ${tree}${done?monkey(160,165,'max',.26):working?monkey(78,176,p.frame>0?'high':'some',.25)+(p.frame>0?'<g class="hammer"><path d="M88 150l10-14" stroke="#c9a06b" stroke-width="4"/><rect x="92" y="130" width="14" height="8" rx="2" fill="#cfc8da"/></g>':''):monkey(75,107,'sleep',.24)+'<g class="fly" fill="#fff" font-size="13" font-weight="700"><text x="96" y="70">z</text><text x="108" y="56">Z</text></g>'}`;
}
function carScene(f){
  const p=Object.fromEntries(f.map(x=>[x.id,x.part])),done=f.every(x=>x.part>=1);
  const wheel=x=>`<g><circle cx="${x}" cy="158" r="18" fill="#1b1524" stroke="#cfc8da" stroke-width="6"/><circle cx="${x}" cy="158" r="4" fill="#cfc8da"/></g>`;
  return`${ground}${tree}
  ${ghost(p.frame,'<path d="M82 154h140" stroke="#8d8597" stroke-width="7"/>')}
  ${ghost(p.body,'<path d="M78 155v-26q0-9 12-11h20l22-30q4-5 11-5h40q7 0 12 5l22 30q18 3 18 18v19h-14q-2-24-20-24t-20 24h-58q-2-24-20-24t-20 24z" fill="#d6455d"/>')}
  ${ghost(p.glass,'<path d="M118 118l18-26h22v26zM164 92h19q4 0 7 4l17 22h-43z" fill="#9fd8f5"/>')}
  ${ghost(p.engine,'<g fill="#b9b2c6"><rect x="200" y="128" width="24" height="18" rx="3"/><rect x="204" y="121" width="6" height="8"/><rect x="214" y="121" width="6" height="8"/></g>')}
  ${ghost(p.gear,'<circle cx="190" cy="141" r="8" fill="none" stroke="#f4b53a" stroke-width="4" stroke-dasharray="4 3"/>')}
  ${ghost(p.inside,'<path d="M146 118v-14h8v14z M174 116l10-10" stroke="#4a2a14" stroke-width="4" fill="#4a2a14"/>')}
  ${ghost(p.bumpers,'<g fill="#e9e2f4"><rect x="72" y="146" width="10" height="9" rx="3"/><rect x="229" y="146" width="10" height="9" rx="3"/></g>')}
  ${ghost(p.wheels,wheel(108)+wheel(206))}
  ${ghost(p.brakes,'<g stroke="#ff9b4a" stroke-width="3" fill="none"><path d="M100 151q8-7 16 0M198 151q8-7 16 0"/></g>')}
  ${ghost(p.assembly,'<circle cx="228" cy="136" r="5" fill="#ffe27a"/>')}
  ${done?monkey(150,122,'max',.24):total()>0?monkey(52,176,'some',.25):monkey(75,107,'sleep',.24)+'<g class="fly" fill="#fff" font-size="13" font-weight="700"><text x="96" y="70">z</text><text x="108" y="56">Z</text></g>'}`;
}
function scene(){
  const svg=inner=>`<svg class="scene" viewBox="0 0 240 200" role="img" aria-label="${DREAMS[S.dream]}: ${Math.round(Math.max(0,total())/S.goal*100)}% saved">${inner}${sceneBox()}</svg>`;
  if(S.dream==='save'){const r=total()/S.goal;return`<svg class="scene" viewBox="0 0 240 200" role="img" aria-label="Money box: ${Math.round(Math.max(0,r)*100)}% full">${ground}${moneyBox(112,56,2.5,r)}${monkey(58,178,total()<=0?'sleep':r>=1?'max':'some',.34)}</svg>`}
  if(S.dream==='house')return svg(houseScene(funded()));
  if(S.dream==='car')return svg(carScene(funded()));
  const r=total()/S.goal;
  return svg(ART[S.dream].map((a,i)=>r>=AT[i]?a:`<g class="ghost">${a}</g>`).join('')+(total()>0?monkey(72,196,r>=1?'max':'some',.24):monkey(72,196,'sleep',.24)));
}
const stagesBuilt=()=>own()?AT.filter(a=>total()/S.goal>=a).length:ownedNames().length;

function buildView(){
  const f=funded(),next=f.find(x=>x.part<1),got=f.filter(x=>x.part>=1).length,sum=f.reduce((s,x)=>s+x.cost,0),src=SOURCES[S.dream];
  const row=x=>`<button class="tx item-row" data-price="${x.id}"><span class="emo">${x.part>=1?'✅':x.icon}</span><span class="t"><b>${esc(x.name)}</b><span class="mute">${money(x.paid)} of ${money(x.cost)}${x.pct?` · ${x.mine?'your price':+x.pct.toFixed(1)+'%'}`:''}</span><span class="meter"><i style="width:${x.part*100}%"></i></span></span></button>`;
  return`${head('Shopping List')}<main><div class="card">${scene()}<p style="padding:8px"><b>${!f.length?'Add the real prices of what you need below.':total()<=0?'Your monkey is asleep in a tree. Stack something to start.':next?`Next: ${next.icon} ${esc(next.name)}, ${money(next.cost-next.paid)} to go`:'Everything on your list is covered! 🎉'}</b></p>${f.length?`<p class="mute">Your ${money(Math.max(0,total()))} covers ${got} of ${f.length} fully.</p>`:''}</div>
  ${f.length?`<div class="list">${f.map(row).join('')}</div><p class="mute">Savings pay for items from the top down. Tap one to ${own()?'change or remove it':'enter a real price'}.</p>`:''}
  ${sum&&Math.abs(sum-S.goal)>f.length?`<div class="card" style="padding:14px"><p>Your list adds up to <b>${money(sum)}</b>, your goal is <b>${money(S.goal)}</b>.</p>${plain(`Make ${money(sum)} my goal`,'data-usesum')}</div>`:''}
  ${own()&&ideas().length?`<p class="mute">Ideas to add with your own price:</p><div class="ideas">${ideas().map(n=>`<button data-idea="${esc(n)}">+ ${esc(n)}</button>`).join('')}</div>`:''}
  ${own()?plain('+ Add an item and its price','data-additem'):''}
  <div class="card" style="padding:14px"><b>What could I buy?</b><p class="mute">Enter a unit price from a local shop, such as one brick.</p>
  ${S.units.map((u,i)=>`<button class="tx" data-unit="${i}"><span class="t"><b>${num(Math.floor(Math.max(0,total())/u.p))} × ${esc(u.n)}</b><span class="mute">${S.cur}${u.p.toLocaleString('en-US')} each · tap to remove</span></span></button>`).join('')}${plain('+ Add a unit price','data-addunit')}</div>
  ${src?`<p class="mute">Source: <a href="${src[1]}" target="_blank" rel="noopener">${src[0]}</a>. ${src[2]}</p>`:''}</main>${foot(primary('Stack It','data-go="add"'))}`;
}

/* ---------- editing prices ---------- */
const price=v=>Math.round(Number(String(v).replace(/[^\d.]/g,''))*100)/100;
function form(title,fields,onSave,extra){
  const s=$('#sheet');
  s.innerHTML=`<div role="dialog" aria-label="${esc(title)}"><b>${esc(title)}</b>${fields}${primary('Save','data-ok')}${extra?plain(extra[0],'data-extra'):''}${plain('Cancel','data-no')}</div>`;s.hidden=false;
  s.onclick=e=>{
    if(e.target===s||e.target.closest('[data-no]'))return closeSheet();
    const ok=e.target.closest('[data-ok]');if(!ok&&!e.target.closest('[data-extra]'))return;
    if((ok?onSave:extra[1])(s)===false)return;
    closeSheet();save();const y=$('main').scrollTop;render(true);$('main').scrollTop=y;
  };
}
const nameField=v=>`<label>Name<input id="f-name" maxlength="40" value="${esc(v)}"></label>`;
const priceField=v=>`<label>Price (${esc(S.cur.trim())})<input id="f-price" inputmode="decimal" value="${v}"></label>`;
const read=s=>{const n=s.querySelector('#f-name')?.value.trim(),p=price(s.querySelector('#f-price').value);if(n===''||!(p>0)||p>1e12){toast('Enter a name and a price above zero');return null}return{n,p}};
function editPrice(id){
  if(own()){const list=S.custom[S.dream],x=list[+id];
    return form('Edit item',nameField(x.n)+priceField(x.p),s=>{const v=read(s);if(!v)return false;list[+id]=v},['Remove item',()=>{list.splice(+id,1)}])}
  const x=items().find(i=>i.id===id),map=S.prices[S.dream]||={};
  form(`Real price: ${x.name}`,priceField(x.cost),s=>{const v=read(s);if(!v)return false;map[id]=Math.round(v.p)},x.mine&&['Use the average again',()=>{delete map[id]}]);
}
const addItem=(name='')=>form('New item',nameField(name)+priceField(''),s=>{const v=read(s);if(!v)return false;(S.custom[S.dream]||=[]).push(v)});
const addUnit=()=>form('Unit price',nameField('')+priceField(''),s=>{const v=read(s);if(!v)return false;S.units.push(v)});
/* Keep only well-formed prices from storage or a backup file. */
function cleanBuild(d){
  const list=a=>(Array.isArray(a)?a:[]).filter(x=>x&&x.n&&x.p>0).slice(0,50).map(x=>({n:String(x.n).slice(0,40),p:+x.p}));
  const prices={};for(const k in COSTS){prices[k]={};for(const[id]of COSTS[k]){const v=d.prices?.[k]?.[id];if(v>0)prices[k][id]=Math.round(v)}}
  return{budget:cleanBudget(d.budget),base:d.base>0?Math.round(d.base):0,prices,custom:{study:list(d.custom?.study),trip:list(d.custom?.trip),wedding:list(d.custom?.wedding),business:list(d.custom?.business),other:list(d.custom?.other)},units:list(d.units),fed:d.fed>0?Math.floor(d.fed):0};
}

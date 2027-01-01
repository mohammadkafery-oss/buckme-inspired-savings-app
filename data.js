'use strict';
/* Countries, currencies and published prices. Nothing here is invented: where
   there is no published figure for a country, the app asks the user to type one.
   Rates: units per 1 USD on 1 January 2027, fawazahmed0/exchange-api (CC0).
   Homes: median asking price per square metre in USD, Untera Global Price-per-m²
   Index, June 2026 (CC BY 4.0). */
const RATE_DATE='1 January 2027';
const CURRENCIES={"EGP":["E£",53.3068],"SAR":["SAR ",3.75],"AED":["AED ",3.6725],"KWD":["KWD ",0.3116],"QAR":["QAR ",3.64],"BHD":["BHD ",0.376],"OMR":["OMR ",0.385],"JOD":["JOD ",0.709],"LBP":["LBP ",88564.9369],"IQD":["IQD ",1516.1311],"MAD":["MAD ",10.3033],"DZD":["DZD ",140.4659],"TND":["TND ",3.1372],"LYD":["LYD ",6.566],"SDG":["SDG ",600.2138],"USD":["$",1],"GBP":["£",0.7895],"CAD":["C$",1.4468],"AUD":["A$",1.5454],"NZD":["NZ$",1.8802],"EUR":["€",0.9486],"CHF":["CHF ",0.8739],"SEK":["SEK ",10.6546],"NOK":["NOK ",10.0452],"DKK":["DKK ",7.0918],"PLN":["zł ",4.2069],"CZK":["Kč ",23.213],"HUF":["Ft ",344.8831],"RON":["lei ",5.0616],"RSD":["RSD ",111.3911],"UAH":["₴",45.3012],"TRY":["₺",51.836],"RUB":["₽",83.9291],"KZT":["₸",454.6998],"INR":["₹",93.6682],"PKR":["PKR ",276.1287],"BDT":["৳",125.2411],"CNY":["CN¥",6.6664],"JPY":["¥",162.9788],"KRW":["₩",1331.2974],"HKD":["HK$",7.8411],"TWD":["NT$",33.1461],"SGD":["S$",1.3041],"MYR":["RM ",4.1777],"IDR":["Rp ",18526.241],"THB":["฿",34.1083],"VND":["₫",25990.8374],"PHP":["₱",64.3049],"BRL":["R$",5.7115],"ARS":["AR$",1628.5177],"CLP":["CL$",1022.9938],"COP":["CO$",3486.673],"PEN":["S/ ",3.5031],"UYU":["$U ",41.4773],"PYG":["₲",6187.8497],"BOB":["Bs ",11.7745],"MXN":["MX$",20.0276],"CRC":["₡",445.7562],"GTQ":["Q ",7.6635],"HNL":["L ",26.8341],"NIO":["NIO ",36.7984],"PAB":["B/.",1],"ZAR":["R ",18.0617],"NGN":["₦",1388.6213],"KES":["KSh ",130.03],"GHS":["GH₵",11.5899],"ILS":["₪",3.3844]};
const COUNTRIES=[["DZ","Algeria","DZD",0],["AR","Argentina","ARS",1850],["AU","Australia","AUD",0],["AT","Austria","EUR",5133],["BH","Bahrain","BHD",2647],["BD","Bangladesh","BDT",830],["BE","Belgium","EUR",2731],["BO","Bolivia","BOB",881],["BR","Brazil","BRL",1342],["CA","Canada","CAD",3489],["CL","Chile","CLP",1412],["CN","China","CNY",0],["CO","Colombia","COP",1273],["CR","Costa Rica","CRC",1409],["HR","Croatia","EUR",4065],["CY","Cyprus","EUR",3567],["CZ","Czechia","CZK",2011],["DK","Denmark","DKK",2560],["EG","Egypt","EGP",1292],["SV","El Salvador","USD",1539],["FI","Finland","EUR",2516],["FR","France","EUR",3032],["DE","Germany","EUR",4143],["GH","Ghana","GHS",0],["GT","Guatemala","GTQ",1991],["HN","Honduras","HNL",1563],["HK","Hong Kong","HKD",18994],["HU","Hungary","HUF",1316],["IN","India","INR",1376],["ID","Indonesia","IDR",738],["IQ","Iraq","IQD",0],["IE","Ireland","EUR",4378],["IL","Israel","ILS",0],["IT","Italy","EUR",1490],["JP","Japan","JPY",998],["JO","Jordan","JOD",1122],["KZ","Kazakhstan","KZT",971],["KE","Kenya","KES",845],["KW","Kuwait","KWD",0],["LB","Lebanon","LBP",0],["LY","Libya","LYD",0],["LT","Lithuania","EUR",2498],["MY","Malaysia","MYR",0],["MX","Mexico","MXN",1425],["MA","Morocco","MAD",1386],["NL","Netherlands","EUR",0],["NZ","New Zealand","NZD",3106],["NI","Nicaragua","NIO",847],["NG","Nigeria","NGN",315],["NO","Norway","NOK",0],["OM","Oman","OMR",0],["PK","Pakistan","PKR",711],["PA","Panama","PAB",1959],["PY","Paraguay","PYG",714],["PE","Peru","PEN",0],["PH","Philippines","PHP",0],["PL","Poland","PLN",2850],["PT","Portugal","EUR",2718],["QA","Qatar","QAR",3633],["RO","Romania","RON",1860],["RU","Russia","RUB",0],["SA","Saudi Arabia","SAR",1305],["RS","Serbia","RSD",2788],["SG","Singapore","SGD",0],["SK","Slovakia","EUR",3623],["ZA","South Africa","ZAR",516],["KR","South Korea","KRW",3201],["ES","Spain","EUR",3992],["SD","Sudan","SDG",0],["SE","Sweden","SEK",3195],["CH","Switzerland","CHF",0],["TW","Taiwan","TWD",4857],["TH","Thailand","THB",2660],["TN","Tunisia","TND",704],["TR","Turkey","TRY",1230],["UA","Ukraine","UAH",1756],["AE","United Arab Emirates","AED",4533],["GB","United Kingdom","GBP",6019],["US","United States","USD",2475],["UY","Uruguay","UYU",3042],["VN","Vietnam","VND",3768]];
const HOMES=['Untera price index, June 2026','https://untera.io/market-reports/global-price-per-square-meter-2026'];
const KBB=['Kelley Blue Book, November 2026','https://www.kbb.com/car-advice/when-will-car-prices-drop'];
const CCB=['CarCostBreakdown, 2026','https://carcostbreakdown.com/blog/global-new-car-prices-by-country-2026'];
const INSTA=['InstaDriv, December 2026','https://eg.instadriv.com/en/news/egyptian-market/egypt-new-car-market-in-numbers-december-2026-6373'];
const ALC=['ALcarzz, December 2026','https://alcarzz.com/car-prices-in-uae'];
/* [label, amount in the country's own currency, note, source] */
const CARS={
  US:[['Average new car',51091,'average price paid, before sales tax',KBB]],
  DE:[['Average new car',44560,'2025 average, private buyers, DAT report',CCB]],
  CN:[['Average new car',174000,'June 2026 average, CPCA',CCB]],
  EG:[['Cheapest new car',550000,'lowest price on sale',INSTA],['Middle of the market',2000000,'median price of new trims on sale',INSTA]],
  AE:[['Entry-level new car',72000,'lowest starting price listed',ALC],['Average new car',137788,'average of 118 models listed',ALC]]
};
const KNOT=['The Knot 2026 Real Weddings Study','https://www.theknot.com/content/average-wedding-cost'];
const ASK=name=>[name+', via ask.wedding','https://ask.wedding/how-much-does-a-wedding-cost'];
const TWC=['TrueWeddingCost, December 2026 (planning estimate)','https://trueweddingcost.com/guides/global-wedding-cost-report-2026'];
const range=(city,a,b)=>[[`${city}, modest`,a,'planning estimate, not a survey',TWC],[`${city}, bigger`,b,'planning estimate, not a survey',TWC]];
const avg=(a,src)=>[['Average wedding',a,'survey average, without ring and honeymoon',src]];
const WEDDINGS={
  US:avg(34200,KNOT),GB:avg(21990,ASK('Hitched 2026')),IE:avg(36000,ASK('One Fab Day survey')),DE:avg(17006,ASK('Bridebook 2026')),FR:avg(19293,ASK('Mariages.net 2026')),
  IT:avg(25970,ASK('Matrimonio.com 2026')),ES:avg(25183,ASK('Bodas.net 2026')),IN:avg(3950000,ASK('WedMeGood 2025-26')),
  EG:range('Cairo',600000,1400000),SA:range('Riyadh',180000,300000),AE:range('Dubai',200000,360000),KW:range('Kuwait City',18000,35000),QA:range('Doha',150000,300000),
  BH:range('Manama',12000,24000),OM:range('Muscat',12000,25000),PK:range('Lahore',4000000,6800000),TR:range('Istanbul',1200000,2500000),CA:range('Toronto',48000,72000)
};
const OECD=['OECD Education at a Glance 2025','https://oecd.org/content/dam/oecd/en/publications/reports/2025/09/education-at-a-glance-2025-country-notes_9749f4ff/united-states_e87f109d/784df67f-en.pdf'];
const GOVUK=['GOV.UK, 2026 to 2027 tuition fees','https://www.gov.uk/government/publications/tuition-fees-and-student-support-2026-to-2027-academic-year/changes-to-tuition-fees-2026-to-2027-academic-year-and-2027-to-2028-academic-year'];
const JPF=['national university standard fee','https://thetutorbridge.com/cost-of-education-by-country'];
const STUDY={
  US:[['1 year, public university',9596,'average tuition only',OECD],['4-year degree',38384,'average tuition only',OECD]],
  GB:[['1 year in England',9790,'maximum home tuition fee',GOVUK],['3-year degree',29370,'tuition only, at today\'s cap',GOVUK]],
  JP:[['1 year, national university',535800,'tuition only',JPF],['4-year degree',2143200,'tuition only',JPF]]
};

const country=code=>COUNTRIES.find(c=>c[0]===code);
const codeOf=symbol=>Object.keys(CURRENCIES).find(k=>CURRENCIES[k][0]===symbol);
/* For data saved before countries existed. */
const guessCountry=symbol=>({'E£':'EG','$':'US','£':'GB','SAR ':'SA','AED ':'AE','KWD ':'KW','QAR ':'QA'})[symbol]||'';
/* Round to three figures so converted prices do not look falsely exact. */
const round3=n=>{if(n<1000)return Math.round(n);const p=10**(Math.floor(Math.log10(n))-2);return Math.round(n/p)*p};

/* What this goal tends to cost where the user lives, in the chosen currency. */
function suggestions(dream,code,symbol,budget){
  if(dream==='save'){
    const spend=budget?QUESTIONS.slice(1).reduce((s,[k])=>s+(budget[k]||0),0):0;
    return spend?[3,6].map(m=>({label:`${m} months of my expenses`,amount:spend*m,note:'a safety cushion, from your budget answers'})):[];
  }
  const c=country(code);if(!c)return[];
  const from=CURRENCIES[c[2]][1],to=(CURRENCIES[codeOf(symbol)]||CURRENCIES[c[2]])[1],converted=Math.abs(to-from)>1e-9;
  if(dream==='house')return c[3]?[70,100,150].map(m=>({label:`${m} m² home`,amount:round3(c[3]*m*to),note:'median asking price, converted from US dollars',source:HOMES})):[];
  const list={car:CARS,wedding:WEDDINGS,study:STUDY}[dream]?.[code]||[];
  return list.map(([label,amount,note,source])=>({label,amount:converted?round3(amount/from*to):amount,note:converted?`${note}, converted at ${RATE_DATE} rates`:note,source}));
}
/* The suggestion chips under a goal form. */
function suggestHTML(dream,code,symbol){
  const list=suggestions(dream,code,symbol,S.budget),where=country(code)?.[1];
  if(!list.length)return`<p class="mute">${dream==='save'?'Type the amount you want. After the budget questions I can suggest one from your expenses.':!where?'Pick your country to see suggestions, or type your own amount.':`I have no reliable published price for this in ${esc(where)}, so type your own amount.`}</p>`;
  const sources=[...new Map(list.filter(x=>x.source).map(x=>[x.source[1],x.source])).values()];
  return`<p><b>Suggested${dream==='save'?'':` for ${esc(where)}`}</b> <span class="mute">tap one, or type your own</span></p>
  <div class="suggest-list">${list.map(x=>`<button type="button" data-suggest="${x.amount}"><span><b>${esc(x.label)}</b><small>${esc(x.note)}</small></span><b>${symbol}${Math.round(x.amount).toLocaleString('en-US')}</b></button>`).join('')}</div>
  ${sources.length?`<p class="mute small">Source: ${sources.map(s=>`<a href="${s[1]}" target="_blank" rel="noopener">${esc(s[0])}</a>`).join(', ')}. A starting point, not a quote.</p>`:''}`;
}

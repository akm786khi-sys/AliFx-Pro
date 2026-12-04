const $=id=>document.getElementById(id);
async function sha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('smc|'+s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
let stored=null;try{stored=localStorage.getItem('smc_pw')}catch(e){}
if(!stored){$('lockLbl').textContent='Create a password (min 6 characters)';$('lockBtn').textContent='Set password'}
$('lockBtn').onclick=async()=>{const p=$('pw').value;
  if(!stored){if(p.length<6){$('lockErr').textContent='At least 6 characters.';return}try{localStorage.setItem('smc_pw',await sha(p))}catch(e){}unlock()}
  else if(await sha(p)===stored)unlock();else $('lockErr').textContent='Wrong password.'};
$('pw').addEventListener('keydown',e=>{if(e.key==='Enter')$('lockBtn').click()});
$('rst').onclick=e=>{e.preventDefault();if(confirm('Delete the saved password? You will create a new one, shared by all Ali bots.')){try{localStorage.removeItem('smc_pw')}catch(x){}location.reload()}};
function unlock(){$('lock').style.display='none';$('app').style.display='block';LX.start()}
/*Q*/
const WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],FM={};
function lt(tz,d){const f=FM[tz]||(FM[tz]=new Intl.DateTimeFormat('en-US',{timeZone:tz,weekday:'short',hour:'numeric',minute:'numeric',hour12:false})),o={};f.formatToParts(d).forEach(x=>o[x.type]=x.value);return{wd:WD.indexOf(o.weekday),m:(+o.hour%24)*60+ +o.minute}}
const SES=[{n:'Asia',c:'Tokyo',tz:'Asia/Tokyo',s:540,e:1080},{n:'London',c:'London',tz:'Europe/London',s:480,e:1020},{n:'New York',c:'New York',tz:'America/New_York',s:480,e:1020}];
function ss(s,d){const t=lt(s.tz,d),wk=t.wd>=1&&t.wd<=5;
  if(wk&&t.m>=s.s&&t.m<s.e)return{open:1,left:s.e-t.m,pct:(t.m-s.s)/(s.e-s.s)};
  if(wk&&t.m<s.s)return{open:0,wait:s.s-t.m};
  let a=1;while(!(((t.wd+a)%7)>=1&&((t.wd+a)%7)<=5))a++;return{open:0,wait:a*1440-t.m+s.s}}
function mk(d){const t=lt('America/New_York',d),T=t.wd*1440+t.m;return(T>=1020&&T<8220)?{open:1,left:8220-T}:{open:0,wait:T>=8220?10080-T+1020:1020-T}}
const dur=m=>{m=Math.max(0,Math.round(m));const d=m/1440|0,h=(m%1440)/60|0;return d?d+'d '+h+'h':h?h+'h '+m%60+'m':m+'m'};
const hms=ms=>{const s=Math.max(0,ms/1000|0);return[s/3600|0,s%3600/60|0,s%60].map(x=>String(x).padStart(2,'0')).join(':')};
const hmm=m=>String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const clk=(d,m)=>new Date(d.getTime()+m*60000).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
const tm=t=>new Date(t).toLocaleString([],{weekday:'short',hour:'2-digit',minute:'2-digit'});
function actv(d){const a=SES.filter(s=>ss(s,d).open).map(s=>s.n);return a.length?a.join(' + '):'Off-session'}
function volx(v){const tr=[];for(let i=1;i<v.length;i++){const h=+v[i].high,l=+v[i].low,p=+v[i-1].close;tr.push(Math.max(h-l,Math.abs(h-p),Math.abs(l-p)))}
  const a14=tr.slice(-14).reduce((a,b)=>a+b,0)/14,a100=tr.slice(-100).reduce((a,b)=>a+b,0)/Math.min(100,tr.length),r=a14/a100;return{r,l:r<.75?'Low':r>1.3?'High':'Normal'}}
const BASE={PAXGUSDT:1.2,EURUSDT:.5,GBPUSDT:.6,AUDUSDT:.7,BTCUSDT:3};
function vol24(d,k){const rg=(+d.highPrice-+d.lowPrice)/+d.lastPrice*100,r=rg/BASE[k];return{rg,r,l:r<.7?'Low':r>1.3?'High':'Normal'}}
const CCOL={USD:'#2ee6a6',EUR:'#8b5cf6',GBP:'#ff5d73',JPY:'#f472b6',CHF:'#fb7185',AUD:'#22d3ee',NZD:'#a3e635',CAD:'#f97316',XAU:'#d9a62e',XAG:'#aab0c0',WTI:'#64748b'};
const pi=p=>{const[a,b]=p.split('/');return`<span class="pc"><i style="--c:${CCOL[a]||'#8b5cf6'}">${a=='XAU'?'Au':a.slice(0,2)}</i><i style="--c:${CCOL[b]||'#8b5cf6'}">${b=='USD'?'$':b.slice(0,2)}</i></span>`};
const dc=p=>/JPY/.test(p)?3:/^XAU|^WTI/.test(p)?2:/^XAG/.test(p)?3:5;
const curs=p=>/^(XAU|XAG|WTI)/.test(p)?['USD']:p.split('/');
/*E*/
// ---- 3D scene ----
(function(){let y=100,s='',x=6,sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<18;i++){const o=y,c=y+(r()-.6)*18;y=Math.min(125,Math.max(20,c));const up=c<o,h=Math.min(o,c)-r()*7,l=Math.max(o,c)+r()*7,col=up?'#2ee6a6':'#ff5d73';
    s+=`<line x1="${x+4}" x2="${x+4}" y1="${h}" y2="${l}" stroke="${col}"/><rect x="${x}" y="${Math.min(o,c)}" width="8" height="${Math.abs(o-c)+1}" fill="${col}"/>`;x+=16}
  $('chart').innerHTML=s;
  const F=(c,t,x)=>`<i style="${c};transform:${t}">${x||''}</i>`;
  $('bar').innerHTML=[F('width:110px;height:52px','translateZ(28px)','AU 999.9'),F('width:110px;height:52px','rotateY(180deg) translateZ(28px)','ALI FX'),F('width:56px;height:52px;left:27px','rotateY(90deg) translateZ(55px)'),F('width:56px;height:52px;left:27px','rotateY(-90deg) translateZ(55px)'),F('width:110px;height:56px;top:-2px','rotateX(90deg) translateZ(26px)'),F('width:110px;height:56px;top:-2px','rotateX(-90deg) translateZ(26px)')].join('');
  let L='';for(let z=-6;z<=6;z+=2)L+=`<i style="transform:translateZ(${z}px)">${Math.abs(z)==6?'$':''}</i>`;$('coin').innerHTML=L})();
// ---- live ticker (Binance public data, indicative) ----
let TD={};
const BN=['https://data-api.binance.vision/api/v3','https://api.binance.com/api/v3'];
async function bj(p){let er;for(const b of BN){try{const r=await fetch(b+p);if(!r.ok)throw Error(r.status);return await r.json()}catch(e){er=e}}throw er}
const TK=[['PAXGUSDT','XAU/USD'],['EURUSDT','EUR/USD'],['GBPUSDT','GBP/USD'],['AUDUSDT','AUD/USD'],['BTCUSDT','BTC/USD']];
async function tick(){const r=await Promise.allSettled(TK.map(k=>bj('/ticker/24hr?symbol='+k[0])));r.forEach((x,i)=>{if(x.status=='fulfilled')TD[TK[i][0]]=x.value});
  const h=TK.filter(k=>TD[k[0]]).map(k=>{const d=TD[k[0]],c=+d.priceChangePercent,p=+d.lastPrice;return`<span><em>${k[1]}</em> <b>${p>=100?p.toFixed(2):p.toFixed(4)}</b> <i class="${c>=0?'u':'d'}">${c>=0?'▲':'▼'} ${Math.abs(c).toFixed(2)}%</i></span>`}).join('');
  $('tkLock').innerHTML=h;if($('tkApp'))$('tkApp').innerHTML=h}
// ---- lock-screen live status ----
function paintLock(){const d=new Date(),m=mk(d);
  $('mk0').textContent=m.open?'● FOREX OPEN · closes in '+dur(m.left):'● FOREX CLOSED · opens in '+dur(m.wait);$('mk0').className='pill '+(m.open?'on':'off');
  $('ses0').innerHTML=SES.map(s=>`<span class="${ss(s,d).open?'on':''}"><i></i>${s.n}</span>`).join('')}
LX.start=async function(){
  try{const l=document.createElement('link');l.rel='stylesheet';l.href='app.css?v=1';document.head.appendChild(l);
    const r=await fetch('app.html?v=1');if(!r.ok)throw Error('missing');$('app').innerHTML=await r.text()}
  catch(e){$('app').innerHTML='<div class="card"><b>Login works.</b><div class="note">The terminal screen (app.html and app.css) is not installed yet.</div></div>';return}
  LX.init.forEach(f=>{try{f()}catch(e){console.error(e)}})};
paintLock();tick();setInterval(paintLock,1000);setInterval(tick,10000);

// ---- news ----
let NEWS,drTab='n',nTick=0;
async function loadNews(){const u='https://nfs.faireconomy.media/ff_calendar_thisweek.json';let d=null;
  for(const s of [u,'https://api.allorigins.win/raw?url='+encodeURIComponent(u),'https://corsproxy.io/?'+encodeURIComponent(u)]){try{const r=await fetch(s);if(!r.ok)continue;const j=await r.json();if(Array.isArray(j)){d=j;break}}catch(e){}}
  NEWS=d?d.filter(x=>x.impact==='High'||x.impact==='Medium').map(x=>({t:new Date(x.date).getTime(),c:x.country,n:x.title,i:x.impact,f:x.forecast,p:x.previous})).sort((a,b)=>a.t-b.t):null}
const newsFor=p=>(NEWS||[]).filter(x=>x.i==='High'&&(curs(p).includes(x.c)||(p.startsWith('WTI')&&/crude|oil/i.test(x.n))));
// ---- live panels ----
function paint(){
  const d=new Date(),m=mk(d),t=m.open?'● FOREX OPEN · closes in '+dur(m.left):'● FOREX CLOSED · opens in '+dur(m.wait);
  $('mkpill').textContent=t;$('mkpill').className='pill '+(m.open?'on':'off');
  const S=SES.map(s=>({s,r:ss(s,d)}));
  $('sesRow').innerHTML=S.map(x=>`<div class="sc ${x.r.open?'on':''}"><b>${x.s.n}</b><small>${x.r.open?'OPEN':'CLOSED'}</small><div class="pb"><u style="width:${x.r.open?Math.round(x.r.pct*100):0}%"></u></div><em>${x.r.open?'ends '+clk(d,x.r.left):'opens in '+dur(x.r.wait)}</em></div>`).join('');
  const now=d.getTime();
  if(NEWS===undefined)$('nx').innerHTML='<div><small>NEWS RADAR</small><b>Loading economic calendar...</b></div>';
  else if(NEWS===null)$('nx').innerHTML='<div><small>NEWS RADAR</small><b>Feed unavailable. Check forexfactory.com/calendar before trading.</b></div>';
  else{const n=NEWS.find(x=>x.i==='High'&&x.t>now-1800000);$('nb').textContent=NEWS.filter(x=>x.i==='High'&&x.t>now&&x.t<now+864e5).length;
    $('nx').innerHTML=!n?'<div><small>NEWS RADAR</small><b>No more high-impact news this week.</b></div>':n.t>now?`<div><small>NEXT HIGH-IMPACT NEWS</small><b>${n.c} · ${n.n}</b></div><div class="cd">${hms(n.t-now)}</div>`:`<div><small>NEWS LIVE NOW</small><b>${n.c} · ${n.n}</b></div><div class="cd live">LIVE</div>`}
  if($('dr').classList.contains('on')&&nTick++%5==0)paintDr()}
function paintDr(){const d=new Date(),now=d.getTime();let h='';
  if(drTab=='n'){
    if(NEWS===undefined)h='<div class="note">Loading...</div>';
    else if(NEWS===null)h='<div class="note">News feed unavailable. Check forexfactory.com/calendar before trading.</div>';
    else h=NEWS.filter(x=>x.t>now-12*36e5&&x.t<now+5*864e5).slice(0,40).map(x=>{const s=x.t<now-1800000?'Released':Math.abs(x.t-now)<=1800000?'LIVE':'Upcoming';
      return`<div class="ev ${x.i}"><span class="st ${s}">${s}</span><b>${x.c}</b> ${x.n}<small>${tm(x.t)} · ${x.i} impact · Forecast ${x.f||'-'} · Previous ${x.p||'-'}</small></div>`}).join('')||'<div class="note">No events in the next days.</div>';
  }else{const m=mk(d),S=SES.map(s=>({s,r:ss(s,d)}));
    h=`<div class="card"><b>Forex market</b><div class="note">${m.open?'OPEN · closes in '+dur(m.left)+' (Friday 17:00 New York)':'CLOSED · opens in '+dur(m.wait)+' (Sunday 17:00 New York)'}</div></div>`+
    S.map(x=>`<div class="card"><div class="h"><b>${x.s.n} session</b><span class="pill ${x.r.open?'on':'off'}">${x.r.open?'OPEN':'CLOSED'}</span></div><div class="note">${x.s.c} time ${hmm(x.s.s)}-${hmm(x.s.e)}</div>
      <div class="pb"><u style="width:${x.r.open?Math.round(x.r.pct*100):0}%"></u></div><div class="note">${x.r.open?'Started '+dur((x.s.e-x.s.s)-x.r.left)+' ago · ends at '+clk(d,x.r.left)+' your time':'Opens at '+clk(d,x.r.wait)+' your time · in '+dur(x.r.wait)}</div></div>`).join('')+
    (SES[1]&&ss(SES[1],d).open&&ss(SES[2],d).open?'<div class="card"><b>🔥 London + New York overlap</b><div class="note">Peak liquidity and the strongest moves of the day.</div></div>':'')+
    '<div class="card"><b>Volatility (last 24h range)</b>'+(TK.filter(k=>TD[k[0]]).map(k=>{const v=vol24(TD[k[0]],k[0]);return`<div class="vr"><span>${k[1]}</span><span>${v.rg.toFixed(2)}% · <b style="color:${v.l=='High'?'var(--dn)':v.l=='Low'?'var(--mu)':'var(--up)'}">${v.l}</b></span></div><div class="pb"><u style="width:${Math.min(100,v.r*50)}%"></u></div>`}).join('')||'<div class="note">Loading...</div>')+'<div class="note">Indicative, from Binance gold/FX pairs.</div></div>'}
  $('drBody').innerHTML=h}
function openDr(t){drTab=t;$('tabN').className='bt'+(t=='n'?' on':'');$('tabS').className='bt'+(t=='s'?' on':'');$('dr').classList.add('on');$('ov').classList.add('on');paintDr()}
const closeDr=()=>{$('dr').classList.remove('on');$('ov').classList.remove('on')};
LX.init.push(function(){
  $('btnNews').onclick=()=>openDr('n');$('btnSes').onclick=()=>openDr('s');$('tabN').onclick=()=>openDr('n');$('tabS').onclick=()=>openDr('s');$('drX').onclick=closeDr;$('ov').onclick=closeDr;
  paint();setInterval(paint,1000);loadNews();setInterval(loadNews,1800000)});

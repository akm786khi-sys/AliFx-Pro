const FX=['EUR/USD','GBP/USD','USD/JPY','USD/CHF','AUD/USD','NZD/USD','USD/CAD','EUR/GBP','EUR/JPY','GBP/JPY','AUD/JPY','EUR/AUD'],COM=['XAU/USD','XAG/USD','WTI/USD'];
const TFS={scalp:['1min','5min','15min'],intra:['15min','30min','1h','4h']};
function elite(c){return c.replace('hr>=7&&hr<20','hr>=7&&hr<17').replace('f.length<2','f.length<3').replace('X.rs[i]<70','X.rs[i]<62')}
LX.init.push(function(){
let E=null,E2=null,mode='scalp',busy=false;
try{$('key').value=localStorage.getItem('smc_key')||''}catch(e){}
['ALLFX','ALLCOM','ALL'].forEach((v,i)=>$('pair').add(new Option(['All Forex pairs','Gold, Silver & Oil','Everything (slow)'][i],v)));
FX.concat(COM).forEach(p=>$('pair').add(new Option(p)));$('pair').value='EUR/USD';
function setMode(m){mode=m;$('m_scalp').className='bt'+(m=='scalp'?' on':'');$('m_intra').className='bt'+(m=='intra'?' on':'');
  $('tf').innerHTML='';$('tf').add(new Option('All timeframes','ALL'));TFS[m].forEach(t=>$('tf').add(new Option(t)));$('tf').value='ALL'}
$('m_scalp').onclick=()=>setMode('scalp');$('m_intra').onclick=()=>setMode('intra');setMode('scalp');
async function loadEngine(){
  try{const t=await (await fetch('/smc-signal/index.html?'+Date.now())).text(),m=t.match(/\/\*P\*\/([\s\S]*?)\/\*E\*\//);if(!m)throw 0;
    const mkE=c=>new Function(c+';return{MODES,TGT,STR,analyze}')();E=mkE(m[1]);E2=mkE(elite(m[1]));
    E.STR.forEach(s=>$('chips').insertAdjacentHTML('beforeend',`<label><input type="checkbox" id="c_${s[0]}" checked> ${s[1]}</label>`));
  }catch(e){$('msg').textContent='Engine failed to load. The Ali FX index.html must exist in the smc-signal repo.'}
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
$('go').onclick=async()=>{
  if(busy)return;if(!E){$('msg').textContent='Engine is still loading, try again in a moment.';return}
  const key=$('key').value.trim();if(!key){$('msg').textContent='Enter your Twelve Data API key first.';return}
  try{localStorage.setItem('smc_key',key)}catch(e){}
  const qv=$('q').value,eng=qv=='elite'?E2:E,Q=qv=='norm'?'norm':'strict',qn={norm:'Normal',strict:'Strict',elite:'Elite'}[qv],P=eng.MODES[mode],t=eng.TGT[$('tgt').value],pv=$('pair').value;
  const pairs=pv=='ALLFX'?FX:pv=='ALLCOM'?COM:pv=='ALL'?FX.concat(COM):[pv],tfs=$('tf').value=='ALL'?TFS[mode]:[$('tf').value];
  const ids=E.STR.map(s=>s[0]).filter(id=>$('c_'+id).checked);if(!ids.length){$('msg').textContent='Select at least one strategy.';return}
  const jobs=[];pairs.forEach(p=>tfs.forEach(x=>jobs.push([p,x])));
  busy=true;$('go').disabled=true;if(typeof loadNews=='function')await loadNews();
  const res=[],skip=[],seen={};let fatal='';
  for(let q=0;q<jobs.length;q++){
    $('msg').textContent=`Scanning ${q+1}/${jobs.length}: ${jobs[q][0]} ${jobs[q][1]} (free API limit needs short waits)`;
    if(q)await sleep(7600);
    try{
      const u=`https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(jobs[q][0])}&interval=${jobs[q][1]}&outputsize=1000&order=ASC&timezone=UTC&apikey=${encodeURIComponent(key)}`;
      const r=await (await fetch(u)).json();
      if(r.status==='error'||!r.values){const m=r.message||'No data';if(/api ?key|credits|limit/i.test(m)){fatal=m;break}throw Error(m)}
      const v=r.values.slice(0,-1);if(v.length<150)throw Error('Too few candles');
      const a=eng.analyze(v,P,ids,Q,t),vx=volx(v);
      a.sigs.forEach(s=>res.push({...s,st:a.st,pair:jobs[q][0],tf:jobs[q][1],qn,vx}));
      const nx=(typeof newsFor=='function'?newsFor(jobs[q][0]):[]).filter(x=>x.t>Date.now()&&x.t-Date.now()<5400000)[0];
      if(nx&&!seen[jobs[q][0]]){seen[jobs[q][0]]=1;const w=v.slice(-12);res.push({news:nx,pair:jobs[q][0],tf:jobs[q][1],hi:Math.max(...w.map(x=>+x.high)),lo:Math.min(...w.map(x=>+x.low)),at:+v[v.length-1].high-+v[v.length-1].low})}
    }catch(e){skip.push(jobs[q][0]+' '+jobs[q][1])}
    show(res);
  }
  busy=false;$('go').disabled=false;
  $('msg').textContent=fatal?('Error: '+fatal):'Scan complete.'+(skip.length?' Skipped (no data on your plan): '+[...new Set(skip)].slice(0,6).join(', '):'');
};
const gr=x=>x.sc>=5?'A+':x.sc>=4?'A':'B';
function show(res){
  const only=$('prof').checked,now=Date.now(),nm=Object.fromEntries(E.STR),act=actv(new Date());
  const S1=res.filter(x=>!x.news).map(x=>({...x,ok:x.st.n>=15&&x.st.avg>0})).filter(x=>!only||x.ok).sort((a,b)=>b.sc-a.sc||b.st.avg-a.st.avg),N1=res.filter(x=>x.news);
  if(!S1.length&&!N1.length){$('out').innerHTML='<div class="card">No setups right now. Scan again later, use Normal quality, or turn off the profitable-record filter.</div>';return}
  const h1=N1.map(x=>{const d=dc(x.pair),f=z=>z.toFixed(d),pad=.1*x.at,rg=x.hi-x.lo;
    return`<div class="card sig n"><div class="h"><b>${pi(x.pair)}<span>${x.pair}<small>News straddle</small></span></b><span class="gd">${Math.max(0,Math.round((x.news.t-now)/60000))} min</span></div>
    <div class="note" style="color:var(--tx)">${x.news.c} ${x.news.n} (${tm(x.news.t)})${x.news.f?` · forecast ${x.news.f}, previous ${x.news.p||'-'}`:''}</div>
    <div class="gr"><div>Buy stop<b>${f(x.hi+pad)}</b></div><div>Sell stop<b>${f(x.lo-pad)}</b></div><div>SL (opposite)<b>${f(x.lo-pad)}</b></div><div>Range<b>${f(rg)}</b></div></div>
    <div class="warn">High risk: spreads and slippage widen on news and fake breakouts are common. Use a small size or skip.</div></div>`}).join('');
  const h2=S1.map(x=>{const d=dc(x.pair),f=z=>z.toFixed(d),B=x.dir=='BUY',nw=(typeof newsFor=='function'?newsFor(x.pair):[]),nr=nw.find(y=>Math.abs(y.t-now)<=1800000),nx=nw.filter(y=>y.t>now).sort((a,b)=>a.t-b.t)[0];
    return`<div class="card sig ${B?'':'s'}"><div class="h"><b>${pi(x.pair)}<span>${x.pair}<span class="gd">${gr(x)}</span><small>${x.tf} · ${x.qn}</small></span></b><span class="tg ${B?'':'sell'}">${x.dir}</span></div>
    <div class="note" style="color:var(--tx)">${x.f.map(i=>nm[i]).join(' + ')}</div>
    <div class="gr"><div>Entry<b>${f(x.e)}</b></div><div>Stop loss<b>${f(x.sl)}</b></div><div>TP1 · ${x.r1}R<b>${f(x.tp1)}</b></div><div>TP2 · ${x.r2}R<b>${f(x.tp2)}</b></div></div>
    <div class="tags"><span>🕒 ${act}</span><span>〰 Volatility ${x.vx.l}</span><span>Accuracy ${(x.st.win*100).toFixed(0)}% · ${x.st.n} trades · avg ${x.st.avg>=0?'+':''}${x.st.avg.toFixed(2)}R${x.ok?'':' (weak)'}</span></div>
    ${nr?'<div class="warn">⚠ News now: '+nr.c+' '+nr.n+'. Do not trade.</div>':nx&&nx.t-now<7200000?'<div class="note">News in '+Math.round((nx.t-now)/60000)+' min: '+nx.c+' '+nx.n+(nx.f?' (forecast '+nx.f+', previous '+(nx.p||'-')+')':'')+'</div>':''}</div>`}).join('');
  $('out').innerHTML=h1+h2;
}
loadEngine();
});

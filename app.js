const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cls=v=>String(v).trim().startsWith('-')?'neg':'pos';
let DATA=null,filter='all';
function row(left,right){return `<div class="row"><div>${left}</div><div class="right">${right}</div></div>`}
function stockRow(s,extra=''){return row(
 `<div class="sym">${s.rank?`<span class="rank">#${esc(s.rank)}</span>`:''}${esc(s.symbol)}</div><div class="meta">${esc(s.sector||s.name||'')}${extra}</div>`,
 `<div class="price">${esc(s.ltp)}</div><div class="day ${cls(s.day)}">${esc(s.day)} aaj</div><span class="pill">${esc(s.vs||s.to||'')} vs 25H</span>`)}
function renderActive(){
 const q=$('search').value.trim().toLowerCase();
 let list=DATA.active.filter(s=>(s.symbol+' '+s.sector).toLowerCase().includes(q));
 if(filter==='day')list=list.filter(s=>!String(s.day).startsWith('-'));
 if(filter==='rs')list=list.filter(s=>parseFloat(s.rsRank)>=80);
 $('activeList').innerHTML=list.length?list.map(s=>stockRow(s,` · RS ${esc(s.rsRank)} · ${esc(s.stage)}`)).join(''):'<p class="sub">Koi stock nahi mila.</p>';
}
fetch('data.json?v=1').then(r=>r.json()).then(d=>{DATA=d;
 $('sync').textContent=`📸 Sheet snapshot · Last sync: ${d.sync} · live price nahi hai`;
 $('gate').innerHTML=`🟢 ${esc(d.mood.direction)}<small>Global + India direction · Net mood ${esc(d.mood.netMood)} · India ${esc(d.mood.india)} (${esc(d.mood.breadth)})</small>`;
 const c=d.counts;
 $('counts').innerHTML=[[c.tracked,'Stocks tracked'],[c.active,'Active breakout'],[c.near,'Near breakout'],[c.trendingUp,'Trending up'],[c.topSector,'Top sector']].map(x=>`<div class="count"><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div>`).join('');
 const m=d.mood;
 $('strip').innerHTML=[['NIFTY',m.nifty,m.niftyDay],['BANK NIFTY',m.bankNifty,m.bankDay],['VIX',m.vix,''],['USD/INR',m.usdInr,''],['FII',m.fii,''],['DII',m.dii,''],['BRENT',m.brent,''],['GOLD',m.gold,''],['SILVER',m.silver,'']]
  .map(x=>`<div class="tick">${x[0]}<br><b>${esc(x[1])}</b> <span class="${cls(x[2])}">${esc(x[2])}</span></div>`).join('');
 $('top20List').innerHTML=d.top20.map(s=>stockRow(s,` · Speed ${esc(s.speed)} · ${esc(s.signal)}`)).join('');
 $('picksList').innerHTML=d.picks.map(s=>{const pill=s.action.includes('BUY')?'':s.action.includes('STOP')?'bad':'warn';
  return `<div class="row"><div><div class="sym">${esc(s.symbol)} <span class="pill ${pill}">${esc(s.action)}</span></div>
  <div class="meta">${esc(s.catalyst)}</div><div class="plan"><span class="buy">Buy ${esc(s.buy)}</span><span class="sl">SL ${esc(s.sl)}</span><span class="tg">Target ${esc(s.target)}</span><span>Upside ${esc(s.upside)}</span></div></div>
  <div class="right"><div class="price">${esc(s.ltp)}</div><div class="day">RS ${esc(s.rs)}</div></div></div>`}).join('');
 renderActive();
 $('nearList').innerHTML=d.near.map(s=>row(
  `<div class="sym">${esc(s.symbol)}</div><div class="meta">${esc(s.name)} · ${esc(s.sector)}</div>`,
  `<div class="price">${esc(s.ltp)}</div><div class="day ${cls(s.day)}">${esc(s.day)} aaj</div><span class="pill warn">${esc(s.to)} to 25H</span>`)).join('');
 const max=Math.max(...d.sectors.map(s=>parseFloat(s.count)||0));
 $('sectorList').innerHTML=d.sectors.map(s=>`<div class="row"><div style="flex:1"><div class="sym">${esc(s.name)}</div>
  <div class="meta">${esc(s.rec)} · Avg ${esc(s.avgVs)} vs 25H · ${esc(s.catalyst)}</div>
  <div class="bar"><i style="width:${Math.round((parseFloat(s.count)||0)/max*100)}%"></i></div></div>
  <div class="right"><div class="price">${esc(s.count)}</div><div class="day ${cls(s.day)}">${esc(s.day)}</div></div></div>`).join('');
 $('indexList').innerHTML=d.indices.map(s=>row(`<div class="sym">${esc(s.name)}</div><div class="meta">RSI ${esc(s.rsi)} · ${esc(s.signal)}</div>`,
  `<div class="price">${esc(s.level)}</div><div class="day ${cls(s.day)}">${esc(s.day)}</div>`)).join('');
 $('rules').innerHTML=d.rules.map(r=>`<li>${esc(r)}</li>`).join('');
}).catch(()=>{$('sync').textContent='Data load nahi hua — page refresh karo.'});
$('search').addEventListener('input',()=>DATA&&renderActive());
document.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{filter=b.dataset.f;document.querySelectorAll('.chips button').forEach(x=>x.classList.toggle('on',x===b));DATA&&renderActive();});

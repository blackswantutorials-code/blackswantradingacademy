(function(){
  const root=document.getElementById('bsw-index-live-grid');
  const status=document.getElementById('bsw-index-live-status');
  if(!root||!status)return;
  const api='https://blackswan-market-api.blackswantutorials.workers.dev/api/market/quotes';
  const indices=[
    {symbol:'NIFTY50',name:'NIFTY 50',exchange:'NSE'},
    {symbol:'BANKNIFTY',name:'BANK NIFTY',exchange:'NSE'},
    {symbol:'SENSEX',name:'SENSEX',exchange:'BSE'},
    {symbol:'BANKEX',name:'BANKEX',exchange:'BSE'},
    {symbol:'INDIAVIX',name:'INDIA VIX',exchange:'NSE'}
  ];
  const cards=new Map();
  const fmt=n=>Number(n).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
  indices.forEach(item=>{
    const card=document.createElement('article');
    card.className='bsw-index-live-card';
    card.innerHTML='<div class="bsw-index-card-head"><span class="bsw-index-name"></span><span class="bsw-index-exchange"></span></div><div class="bsw-index-ltp">—</div><div class="bsw-index-change">Waiting for Angel One feed…</div><div class="bsw-index-range"><span>OPEN <b>—</b></span><span>HIGH <b>—</b></span><span>LOW <b>—</b></span></div>';
    card.querySelector('.bsw-index-name').textContent=item.name;
    card.querySelector('.bsw-index-exchange').textContent=item.exchange;
    root.append(card);
    cards.set(item.symbol,card);
  });
  function marketSession(){
    const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
    const get=k=>parts.find(x=>x.type===k)?.value||'';
    const day=get('weekday'),minutes=Number(get('hour'))*60+Number(get('minute'));
    return !['Sat','Sun'].includes(day)&&minutes>=555&&minutes<=930;
  }
  async function refresh(){
    try{
      const response=await fetch(api+'?symbols='+indices.map(x=>x.symbol).join(','),{headers:{Accept:'application/json'},cache:'no-store'});
      const data=await response.json();
      if(!response.ok||data.success!==true||!Array.isArray(data.quotes))throw new Error(data.message||'Angel One quote feed unavailable');
      const stamp=data.timestamp?new Date(data.timestamp):new Date();
      const seen=new Set();
      data.quotes.forEach(q=>{
        const key=String(q.symbol||'').toUpperCase();
        const card=cards.get(key);if(!card)return;
        seen.add(key);
        const ltp=Number(q.ltp),change=Number(q.change||0),pct=Number(q.changePercent||0);
        if(!Number.isFinite(ltp))return;
        card.querySelector('.bsw-index-ltp').textContent=fmt(ltp);
        const changeNode=card.querySelector('.bsw-index-change');
        changeNode.textContent=(change>0?'+':'')+fmt(change)+' ('+(pct>0?'+':'')+pct.toFixed(2)+'%)';
        card.classList.toggle('positive',change>0);card.classList.toggle('negative',change<0);
        const range=card.querySelectorAll('.bsw-index-range b');
        range[0].textContent=Number.isFinite(Number(q.open))?fmt(q.open):'—';
        range[1].textContent=Number.isFinite(Number(q.high))?fmt(q.high):'—';
        range[2].textContent=Number.isFinite(Number(q.low))?fmt(q.low):'—';
        card.dataset.updated=stamp.toISOString();
      });
      indices.forEach(item=>{if(!seen.has(item.symbol)){const card=cards.get(item.symbol);card.querySelector('.bsw-index-change').textContent='Quote not returned';card.classList.remove('positive','negative');}});
      const time=Number.isFinite(stamp.getTime())?stamp.toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit'}):'time unavailable';
      status.textContent=(marketSession()?'MARKET SESSION • ':'MARKET CLOSED / LAST AVAILABLE QUOTE • ')+'Angel One SmartAPI · Updated '+time+' IST';
    }catch(error){
      status.textContent='Angel One feed unavailable: '+error.message;
      root.querySelectorAll('.bsw-index-live-card').forEach(card=>{if(card.querySelector('.bsw-index-ltp').textContent==='—')card.querySelector('.bsw-index-change').textContent='Feed unavailable';});
    }
  }
  refresh();
  window.setInterval(refresh,15000);
})();
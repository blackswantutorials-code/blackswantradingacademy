(function(){
  const API='https://blackswan-ai.blackswantutorials.workers.dev/';
  const css=`
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Sora:wght@500;600;700;800&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap');
  :root{--bg:#06101e;--panel:#0b1a2c;--panel2:#10243b;--line:#203a59;--muted:#91a8c3;--text:#edf5ff;--blue:#287bff;--green:#20c997;--red:#ff667a}
  #bsw-ai-page{width:min(1500px,100%);margin:0 auto;padding:18px;color:var(--text);font-family:Inter,'Noto Sans Devanagari',sans-serif}
  #bsw-ai-page *{box-sizing:border-box}
  .bsw-terminal{min-height:calc(100vh - 110px);display:grid;grid-template-columns:248px minmax(0,1fr);grid-template-rows:auto auto minmax(560px,1fr);gap:12px}
  .bsw-top{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:14px 18px;border:1px solid var(--line);border-radius:16px;background:linear-gradient(110deg,#102744,#09182a 65%,#102b4a)}
  .bsw-brand{display:flex;align-items:center;gap:12px}.bsw-orb{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;background:linear-gradient(145deg,#287bff,#1746a0);box-shadow:0 0 28px #287bff55;font-size:20px}
  .bsw-brand strong{font:800 17px Sora,Inter,sans-serif;letter-spacing:.04em}.bsw-brand small{display:block;color:#9cb5d2;font-size:10px;letter-spacing:.14em;margin-top:4px}
  .bsw-top-right{display:flex;align-items:center;gap:10px;color:#a9bfd9;font-size:12px}.bsw-online{color:#5ee0ac}.bsw-online:before{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;background:#20c997;margin-right:7px;box-shadow:0 0 10px #20c997}
  .bsw-tickers{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
  .bsw-ticker{border:1px solid var(--line);background:linear-gradient(145deg,#0e2137,#091728);border-radius:13px;padding:12px 14px;min-width:0}
  .bsw-ticker b{display:block;font:700 11px Sora;color:#9db9da;letter-spacing:.08em}.bsw-ticker .bsw-ticker-price{display:block;color:#f0f6ff;font:800 clamp(20px,2.1vw,27px) Sora,Inter,sans-serif;margin-top:8px;letter-spacing:-.04em}.bsw-ticker .bsw-ticker-change{display:block;font:700 11px Inter,sans-serif;margin-top:5px}.bsw-ticker .bsw-ticker-meta{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;color:#7f9ab8;font-size:9px;margin-top:10px}.bsw-ticker .bsw-ticker-state{color:#f5c76b}.bsw-ticker.up .bsw-ticker-change{color:#20c997}.bsw-ticker.down .bsw-ticker-change{color:#ff667a}.bsw-ticker.live .bsw-ticker-state{color:#20c997}.bsw-ticker .bsw-ticker-state:before{content:'●';font-size:8px;margin-right:5px}
  .bsw-sidebar{grid-column:1;grid-row:3;border:1px solid var(--line);border-radius:16px;background:#091729;padding:15px;display:flex;flex-direction:column;gap:16px}
  .bsw-side-label{color:#718ba8;font-size:10px;font-weight:800;letter-spacing:.14em;text-transform:uppercase}
  .bsw-side-btn{width:100%;text-align:left;border:1px solid #294665;border-radius:10px;padding:11px;background:#10243a;color:#dcecff;font:600 12px Inter;cursor:pointer}
  .bsw-side-btn:hover,.bsw-side-btn.active{border-color:#438df4;background:#15345a}
  .bsw-side-list{display:grid;gap:7px}.bsw-side-item{color:#9bb1cb;font-size:12px;padding:7px 8px;border-radius:8px}
  .bsw-side-note{margin-top:auto;border:1px solid #294665;background:#0d2035;border-radius:12px;padding:12px;color:#9eb4ce;font-size:11px;line-height:1.55}
  .bsw-workspace{grid-column:2;grid-row:3;min-width:0;border:1px solid var(--line);border-radius:16px;background:radial-gradient(ellipse at 75% 0,#143a6650,transparent 45%),#071525;display:flex;flex-direction:column;overflow:hidden}
  .bsw-work-head{padding:15px 18px;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;gap:10px;background:#0b1b2e}
  .bsw-work-head h1{font:700 15px Sora;margin:0}.bsw-work-head p{font-size:11px;color:#8ea8c5;margin:5px 0 0}
  .bsw-mode-tag{border:1px solid #315780;border-radius:99px;color:#bcd8ff;background:#102a49;padding:7px 10px;font-size:10px;white-space:nowrap}
  .bsw-prompts{display:flex;gap:8px;flex-wrap:wrap;padding:12px 16px;border-bottom:1px solid #1a3450}
  .bsw-prompt{border:1px solid #294b70;border-radius:99px;background:#10243b;color:#c5dcf8;padding:8px 11px;font-size:11px;cursor:pointer}
  .bsw-log{flex:1;min-height:250px;overflow:auto;padding:20px;display:flex;flex-direction:column;gap:13px}
  .bsw-msg{max-width:min(820px,90%);padding:13px 16px;border-radius:14px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px}
  .bsw-msg.bot{align-self:flex-start;background:#10243a;border:1px solid #274767;color:#e3efff;border-bottom-left-radius:4px}
  .bsw-msg.user{align-self:flex-end;background:linear-gradient(135deg,#287bff,#1d56bc);color:#fff;border-bottom-right-radius:4px}
  .bsw-status{min-height:18px;padding:0 18px 8px;color:#91a9c4;font-size:11px}
  .bsw-composer-wrap{padding:12px 14px 10px;background:#09182a;border-top:1px solid var(--line)}
  .bsw-attachment-preview{display:flex;align-items:center;gap:9px;color:#a9c3df;font-size:11px;padding:0 3px 9px}
  .bsw-attachment-preview img{width:42px;height:42px;object-fit:cover;border-radius:8px;border:1px solid #34577c}
  .bsw-compose{display:flex;align-items:flex-end;gap:9px;border:1px solid #315477;background:#061321;border-radius:14px;padding:9px}
  .bsw-input{flex:1;min-width:0;max-height:130px;resize:vertical;border:0;outline:0;background:transparent;color:#fff;padding:9px 6px;font:13px Inter,'Noto Sans Devanagari',sans-serif}
  .bsw-input::placeholder{color:#7892af}
  .bsw-tool{width:36px;height:36px;flex:0 0 36px;border:1px solid #2a4969;border-radius:10px;background:#10243b;color:#b9d4f4;display:grid;place-items:center;cursor:pointer;font-size:15px}
  .bsw-tool:hover,.bsw-tool.on{border-color:#4d9aff;background:#153a65;color:#fff}
  .bsw-send{height:38px;padding:0 15px;border:0;border-radius:10px;background:linear-gradient(135deg,#3188ff,#1d5ed0);color:white;font-weight:800;cursor:pointer}
  .bsw-send:disabled{opacity:.5;cursor:wait}
  .bsw-foot{text-align:center;color:#718aa7;font-size:10px;padding:8px 4px 2px}
  .bsw-hidden{display:none!important}
  #bsw-ai-launch{position:fixed;left:18px;bottom:82px;z-index:9998;border:1px solid #60a5fa;border-radius:999px;background:linear-gradient(135deg,#2563eb,#1d4ed8);color:#fff;padding:13px 18px;display:flex;align-items:center;gap:10px;font:800 13px Inter;box-shadow:0 10px 30px #0008;cursor:pointer}
  #bsw-ai-shell{position:fixed;left:18px;bottom:142px;z-index:9999;width:min(420px,calc(100vw - 28px));height:min(640px,calc(100dvh - 110px));display:flex;flex-direction:column;background:var(--bg);color:var(--text);border:1px solid #31517b;border-radius:20px;box-shadow:0 24px 70px #000b;overflow:hidden;font:14px Inter}
  #bsw-ai-shell[hidden]{display:none!important}
  @media(max-width:850px){.bsw-terminal{grid-template-columns:1fr;grid-template-rows:auto auto auto auto}.bsw-sidebar{grid-column:1;grid-row:3;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.bsw-side-label,.bsw-side-list,.bsw-side-note{display:none}.bsw-workspace{grid-column:1;grid-row:4;min-height:620px}.bsw-tickers{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media(max-width:520px){.bsw-tickers{grid-template-columns:1fr}#bsw-ai-page{padding:9px}.bsw-top{padding:12px}.bsw-brand strong{font-size:14px}.bsw-top-right{font-size:10px}.bsw-ticker{padding:10px}.bsw-sidebar{grid-template-columns:repeat(2,minmax(0,1fr))}.bsw-workspace{min-height:650px}.bsw-log{padding:13px}.bsw-msg{max-width:96%;font-size:12px}.bsw-tool{width:32px;height:34px;flex-basis:32px}.bsw-send{padding:0 11px}}
  `;
  const style=document.createElement('style');style.textContent=css+`
  .bsw-head-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end}.bsw-expand-btn{border:1px solid #3b6591;border-radius:9px;background:#123052;color:#dcecff;padding:8px 11px;font:700 11px Inter;cursor:pointer;white-space:nowrap}.bsw-expand-btn:hover{background:#194675;border-color:#559cff}
  #bsw-ai-shell.bsw-ai-expanded{inset:0!important;left:0!important;bottom:0!important;width:100vw!important;height:100dvh!important;max-height:100dvh!important;border-radius:0!important;z-index:100000!important}
  #bsw-ai-page.bsw-ai-expanded{position:fixed!important;inset:0!important;z-index:100000!important;width:100vw!important;height:100dvh!important;max-width:none!important;margin:0!important;padding:12px!important;background:var(--bg)!important;overflow:auto!important}
  #bsw-ai-page.bsw-ai-expanded .bsw-terminal{min-height:calc(100dvh - 24px)!important}
  .bsw-price-panel{grid-column:2;grid-row:3;min-width:0;border:1px solid var(--line);border-radius:16px;background:#071525;display:none;flex-direction:column;overflow:auto;padding:16px}
  .bsw-price-panel.open{display:flex}
  .bsw-price-toolbar{display:flex;gap:9px;flex-wrap:wrap;align-items:end;padding:12px 0}
  .bsw-price-field{display:grid;gap:5px;color:#91a8c3;font-size:10px;min-width:120px}
  .bsw-price-field select,.bsw-price-field input{background:#081525;color:#edf5ff;border:1px solid #294663;border-radius:8px;padding:9px;min-width:120px}
  .bsw-price-tabs{display:flex;gap:7px;align-items:center;flex-wrap:wrap}
  .bsw-price-tab{background:#10243b;border:1px solid #294663;color:#c5dcf8;border-radius:8px;padding:8px 12px;cursor:pointer}
  .bsw-price-tab.active{background:#164a7d;border-color:#2588ff;color:#fff}
  .bsw-price-tablewrap{overflow:auto;border:1px solid #203a59;border-radius:10px}
  .bsw-price-table{width:100%;border-collapse:collapse;min-width:760px;font-size:12px}
  .bsw-price-table th,.bsw-price-table td{text-align:right;padding:11px 12px;border-bottom:1px solid #1c3550;white-space:nowrap}
  .bsw-price-table th{color:#91a8c3;background:#0d1e31}
  .bsw-price-table th:first-child,.bsw-price-table td:first-child{text-align:left}
  .bsw-price-status{color:#9bb4d0;font-size:11px;padding:12px 2px}
  .bsw-pa-chart-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0}.bsw-pa-chart{min-width:0;border:1px solid var(--line);border-radius:12px;background:linear-gradient(160deg,#10243b,#081626);padding:12px}.bsw-pa-chart h3{font:700 11px Sora;margin:0 0 5px;color:#cfe2fb;letter-spacing:.06em}.bsw-pa-chart small{display:block;color:#7f9ab8;font-size:9px;margin-bottom:8px}.bsw-pa-chart-top{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap}.bsw-pa-tools{display:flex;gap:4px;flex-wrap:wrap}.bsw-pa-tool{background:#102b46;border:1px solid #294665;color:#c5dcf8;border-radius:5px;padding:4px 7px;font-size:10px;cursor:pointer}.bsw-pa-tool.active{background:#164a7d;border-color:#2588ff;color:#fff}.bsw-pa-ohlc{display:flex;align-items:center;gap:13px;flex-wrap:wrap;padding:7px 9px;margin:5px 0 8px;background:#0b2035;border:1px solid #1e3b59;border-radius:6px;color:#a9c2df;font-size:11px;min-height:28px}.bsw-pa-ohlc b{color:#fff}.bsw-pa-ohlc strong{color:#e8f2ff;font-weight:700}.bsw-pa-chart-canvas{height:280px;width:100%;min-width:0}.bsw-pa-chart-canvas canvas{display:block}.bsw-pa-chart-empty{height:150px;display:grid;place-items:center;text-align:center;color:#91a8c3;font-size:11px;padding:12px;border:1px dashed #294665;border-radius:8px}.bsw-pa-chart-meta{display:flex;justify-content:space-between;color:#8ea8c5;font-size:9px;margin-top:6px;gap:6px}@media(max-width:900px){.bsw-pa-chart-grid{grid-template-columns:1fr}}
  .bsw-price-empty{padding:32px;text-align:center;color:#91a8c3;font-size:12px}
  .bsw-price-actions{display:flex;gap:8px;align-items:center;margin-left:auto}
  @media(max-width:850px){.bsw-price-panel{grid-column:1;grid-row:4}.bsw-workspace{grid-column:1;grid-row:4}.bsw-price-field{flex:1}}
`;document.head.appendChild(style);
  const page=document.getElementById('bsw-ai-page');const history=[];let busy=false,think=false,attachment=null;
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
  const MARKET_API='https://blackswan-market-api.blackswantutorials.workers.dev/api/market/quotes';
  const tickerState={};
  function mountLiveTickers(host){
    const names=['NIFTY 50','SENSEX','INDIA VIX'];
    const cards={};
    names.forEach(name=>{
      const card=el('div','bsw-ticker');card.dataset.instrument=name;
      card.append(el('b','',name),el('strong','bsw-ticker-price','—'),el('span','bsw-ticker-change','Waiting for exchange feed'));
      const meta=el('div','bsw-ticker-meta');meta.append(el('span','bsw-ticker-state','CONNECTING'),el('span','bsw-ticker-time','—'));
      card.append(meta);host.append(card);cards[name]=card;
    });
    const fmt=n=>Number(n).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
    const norm=v=>String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
    const aliases={'NIFTY 50':['NIFTY50','NIFTY'],'SENSEX':['SENSEX'],'INDIA VIX':['INDIAVIX','INDIAVOLATILITYINDEX']};
    const findQuote=(quotes,name)=>quotes.find(q=>{const key=norm(q.symbol||q.tradingSymbol||q.name);return aliases[name].includes(key);});
    const refresh=async()=>{
      try{
        const url=MARKET_API+'?symbols='+encodeURIComponent('NIFTY50,SENSEX,INDIA VIX');
        const res=await fetch(url,{method:'GET',headers:{'Accept':'application/json'},cache:'no-store'});
        if(!res.ok)throw new Error('HTTP '+res.status);
        const data=await res.json();
        if(!data||data.success!==true||!Array.isArray(data.quotes))throw new Error(data&&data.error?data.error:'Invalid market feed response');
        const stamp=data.timestamp?new Date(data.timestamp):new Date();
        names.forEach(name=>{
          const card=cards[name],q=findQuote(data.quotes,name);
          if(!q||q.ltp===undefined||q.ltp===null){card.classList.remove('live','up','down');card.querySelector('.bsw-ticker-state').textContent='NO QUOTE';card.querySelector('.bsw-ticker-change').textContent='Quote unavailable';return;}
          const change=Number(q.change||0),pct=Number(q.changePercent||0);
          card.querySelector('.bsw-ticker-price').textContent=fmt(q.ltp);
          card.querySelector('.bsw-ticker-change').textContent=(change>0?'+':'')+fmt(change)+'  ('+(pct>0?'+':'')+pct.toFixed(2)+'%)';
          const high=q.high!==undefined?'H '+fmt(q.high):'',low=q.low!==undefined?'L '+fmt(q.low):'';
          card.querySelector('.bsw-ticker-time').textContent=[high,low].filter(Boolean).join('  ');
          const fresh=Number.isFinite(stamp.getTime())&&(Date.now()-stamp.getTime()<=60000);
          card.querySelector('.bsw-ticker-state').textContent=(fresh?'LIVE · ':'STALE · ')+(Number.isFinite(stamp.getTime())?stamp.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Asia/Kolkata'}):'TIME UNKNOWN');
          if(!fresh)card.classList.remove('live');
          card.classList.add('live');card.classList.toggle('up',change>0);card.classList.toggle('down',change<0);
        });
      }catch(err){
        names.forEach(name=>{const card=cards[name];card.classList.remove('live');card.querySelector('.bsw-ticker-state').textContent='FEED OFFLINE';card.querySelector('.bsw-ticker-change').textContent='Live quote unavailable';});
        console.warn('BLACKSWAN market feed:',err.message);
      }
    };
    refresh();window.setInterval(refresh,15000);
  }
  function buildChat(root,full){
    root.classList.add('bsw-workspace');
    const head=el('div','bsw-work-head');const hgroup=el('div');hgroup.append(el('h1','','BLACKSWAN AI WORKSPACE'),el('p','','Market education • Research • Technical learning'));const headActions=el('div','bsw-head-actions');headActions.append(el('span','bsw-mode-tag','● EDUCATION MODE'));const expand=el('button','bsw-expand-btn','⛶ Full Page');expand.type='button';expand.title='Open BLACKSWAN AI in full page';expand.addEventListener('click',()=>{const target=full&&page?page:root;const expanded=target.classList.toggle('bsw-ai-expanded');expand.textContent=expanded?'↙ Restore':'⛶ Full Page';expand.title=expanded?'Restore window size':'Open BLACKSWAN AI in full page';if(expanded){document.documentElement.style.overflow='hidden';}else{document.documentElement.style.overflow='';}});headActions.append(expand);head.append(hgroup,headActions);root.append(head);
    const prompts=el('div','bsw-prompts');
    ['Explain India VIX','NIFTY trend analysis basics','How does option premium work?','Teach me candlestick patterns'].forEach(t=>{const b=el('button','bsw-prompt',t);b.type='button';b.addEventListener('click',()=>{input.value=t;input.focus();});prompts.append(b);});root.append(prompts);
    const log=el('div','bsw-log');log.setAttribute('aria-live','polite');log.append(el('div','bsw-msg bot','नमस्कार! मी BLACKSWAN AI. बाजार, Options Trading, India VIX किंवा Technical Analysis बद्दल विचारा. तुम्ही मराठी, हिंदी किंवा English मध्ये प्रश्न विचारू शकता.'));root.append(log);
    const status=el('div','bsw-status');root.append(status);
    const wrap=el('div','bsw-composer-wrap');const preview=el('div','bsw-attachment-preview bsw-hidden');const form=el('form','bsw-compose');
    const attach=el('button','bsw-tool','＋');attach.type='button';attach.title='Attach image or file';
    const file=el('input','bsw-hidden');file.type='file';file.accept='image/*,.pdf,.csv,.xlsx,.xls,.txt';file.setAttribute('aria-label','Attach image or file');
    const input=el('textarea','bsw-input');input.rows=1;input.maxLength=4000;input.placeholder='Ask BLACKSWAN AI about markets…';input.setAttribute('aria-label','Your message');
    const thinkBtn=el('button','bsw-tool','✧');thinkBtn.type='button';thinkBtn.title='Deep Think mode';thinkBtn.setAttribute('aria-pressed','false');
    const mic=el('button','bsw-tool','🎙');mic.type='button';mic.title='Voice input';
    const send=el('button','bsw-send','Send');send.type='submit';
    form.append(attach,file,input,thinkBtn,mic,send);wrap.append(preview,form,el('div','bsw-foot','Educational use only • AI responses can be inaccurate • Verify market data independently'));root.append(wrap);
    attach.addEventListener('click',()=>file.click());
    file.addEventListener('change',()=>{const f=file.files&&file.files[0];if(!f)return;attachment=f;preview.replaceChildren();if(f.type.startsWith('image/')){const img=document.createElement('img');img.src=URL.createObjectURL(f);preview.append(img);}preview.append(el('span','',f.name+' • '+Math.round(f.size/1024)+' KB'));const clear=el('button','bsw-tool','×');clear.type='button';clear.addEventListener('click',()=>{attachment=null;file.value='';preview.classList.add('bsw-hidden');preview.replaceChildren();});preview.append(clear);preview.classList.remove('bsw-hidden');status.textContent='Attachment preview ready. Visual/document analysis requires the secure file-processing backend connection.';});
    thinkBtn.addEventListener('click',()=>{think=!think;thinkBtn.classList.toggle('on',think);thinkBtn.setAttribute('aria-pressed',String(think));thinkBtn.title=think?'Deep Think is ON':'Deep Think mode';status.textContent=think?'Deep Think enabled: answers will request more detailed explanations.':'';});
    mic.addEventListener('click',()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){status.textContent='Voice input is not supported in this browser. Try Chrome or Edge.';return;}const rec=new SR();rec.lang='hi-IN';rec.interimResults=false;rec.maxAlternatives=1;mic.classList.add('on');status.textContent='Listening…';rec.onresult=e=>{input.value+=(input.value?' ':'')+e.results[0][0].transcript;};rec.onerror=()=>{status.textContent='Microphone unavailable or permission denied.';};rec.onend=()=>{mic.classList.remove('on');if(status.textContent==='Listening…')status.textContent='';};try{rec.start();}catch(e){mic.classList.remove('on');status.textContent='Could not start voice input.';}});
    form.addEventListener('submit',async e=>{e.preventDefault();const typed=input.value.trim();if((!typed&&!attachment)||busy)return;if(attachment&&!typed){status.textContent='Please add a text question with the attachment.';return;}let message=typed;if(think)message='Please provide a deeper, structured analysis with clear reasoning summary, assumptions, risks, and a concise conclusion. Do not reveal hidden chain-of-thought. User question: '+typed;if(attachment)message+=' [Attachment selected: '+attachment.name+'. The file is not yet transmitted for AI visual/document analysis.]';busy=true;send.disabled=true;input.disabled=true;status.textContent='BLACKSWAN AI is thinking…';log.append(el('div','bsw-msg user',typed+(attachment?'\n📎 '+attachment.name:'')));input.value='';try{const response=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,history:history.slice(-8)})});const data=await response.json();if(!response.ok)throw new Error(data.error||'AI service unavailable');const reply=String(data.reply||'Please try again.');history.push({role:'user',content:message},{role:'assistant',content:reply});log.append(el('div','bsw-msg bot',reply));}catch(err){log.append(el('div','bsw-msg bot','Sorry, I could not connect right now. '+err.message));}finally{busy=false;send.disabled=false;input.disabled=false;input.focus();status.textContent='';log.scrollTop=log.scrollHeight;attachment=null;file.value='';preview.replaceChildren();preview.classList.add('bsw-hidden');}log.scrollTop=log.scrollHeight;});
    input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit();}});
  }

  function buildPriceActionPanel(panel){
    panel.className='bsw-price-panel';
    const head=el('div','bsw-work-head');const hg=el('div');hg.append(el('h1','','PRICE ACTION • OPTIONS OHLC'),el('p','','1-minute & 5-minute candles • Expiry-wise archive and previous trading dates'));const back=el('button','bsw-price-tab','← Back to AI');back.type='button';head.append(hg,back);panel.append(head);
    const toolbar=el('div','bsw-price-toolbar');
    const makeField=(label,tag,options)=>{const box=el('label','bsw-price-field',label);const input=document.createElement(tag);if(tag==='select'){options.forEach(o=>input.append(new Option(o.label,o.value)));}box.append(input);toolbar.append(box);return input;};
    const index=makeField('INDEX','select',[['NIFTY50','NIFTY 50'],['BANKNIFTY','BANK NIFTY'],['SENSEX','SENSEX'],['BANKEX','BANKEX'],['FINNIFTY','FIN NIFTY'],['MIDCAPNIFTY','MIDCAP NIFTY']].map(x=>({value:x[0],label:x[1]})));
    const date=makeField('TRADING DATE','input',[]);date.type='date';date.value=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(new Date());
    const expiry=makeField('EXPIRY DATE','select',[{value:'ALL',label:'All expiry dates'}]);
    const previousDate=makeField('PREVIOUS / AVAILABLE DATES','select',[{value:'',label:'Select available date'}]);
    const call=makeField('CALL TYPE','select',[{value:'CE',label:'CE'},{value:'PE',label:'PE'}]);
    const strike=makeField('STRIKE PRICE','select',[{value:'ALL',label:'All strike prices'}]);
    const actions=el('div','bsw-price-actions');const exportBtn=el('button','bsw-price-tab','↓ Export Excel');exportBtn.type='button';actions.append(exportBtn);toolbar.append(actions);panel.append(toolbar);
    const timeTabs=el('div','bsw-price-tabs');const calendarBtn=el('button','bsw-price-tab','▦ Calendar');calendarBtn.type='button';calendarBtn.addEventListener('click',()=>{date.focus();if(date.showPicker)date.showPicker();});timeTabs.append(calendarBtn);const one=el('button','bsw-price-tab active','1 Minute');const five=el('button','bsw-price-tab','5 Minutes');one.type=five.type='button';timeTabs.append(one,five);panel.append(timeTabs);
    const status=el('div','bsw-price-status','Loading expiry dates and archived Price Action data…');panel.append(status);
    let timeframe='1m',lastRows=[];
    const chartGrid=el('div','bsw-pa-chart-grid');
    const makeChartCard=(title,sub)=>{const card=el('div','bsw-pa-chart');const top=el('div','bsw-pa-chart-top');const labels=el('div');const heading=el('h3','',title),subtitle=el('small','',sub);labels.append(heading,subtitle);const tools=el('div','bsw-pa-tools');const makeTool=(txt,tip)=>{const b=el('button','bsw-pa-tool',txt);b.type='button';b.title=tip;tools.append(b);return b;};const interval=el('select','bsw-pa-tool');interval.title='Candle timeframe';interval.append(new Option('1m','1m'),new Option('5m','5m'));interval.value=timeframe;tools.append(interval);const chartType=el('select','bsw-pa-tool');chartType.title='Chart type';[['Candles','candles'],['Bars','bars'],['Line','line'],['Area','area'],['Heikin Ashi','heikin']].forEach(x=>chartType.append(new Option(x[0],x[1])));tools.append(chartType);const fit=makeTool('Fit','Fit all candles'),zoomIn=makeTool('+','Zoom in'),zoomOut=makeTool('−','Zoom out'),ema=makeTool('EMA 9','Toggle EMA 9'),ema20=makeTool('EMA 20','Toggle EMA 20'),volume=makeTool('VOL','Toggle volume'),full=makeTool('⛶','Full screen');top.append(labels,tools);card.append(top);const ohlc=el('div','bsw-pa-ohlc','Select or hover a candle to view OHLC');card.append(ohlc);const area=el('div','bsw-pa-chart-empty','Waiting for real archived candles…');card.append(area);const meta=el('div','bsw-pa-chart-meta','—');card.append(meta);chartGrid.append(card);return {card,area,meta,ohlc,heading,subtitle,interval,chartType,fit,zoomIn,zoomOut,ema,ema20,volume,full,chart:null,candleSeries:null,barSeries:null,lineSeries:null,areaSeries:null,emaSeries:null,ema20Series:null,volumeSeries:null,emaOn:false,ema20On:false,volumeOn:false,selectedCandle:null};};
    const indexChart=makeChartCard('INDEX • '+index.options[index.selectedIndex].text,'Underlying index • '+timeframe);
    const ceChart=makeChartCard('CALL PREMIUM • CE','Selected expiry / strike • '+timeframe);
    const peChart=makeChartCard('PUT PREMIUM • PE','Selected expiry / strike • '+timeframe);
    panel.append(chartGrid);
    let chartLibraryPromise=null;
    const ensureChartLibrary=()=>{if(window.LightweightCharts)return Promise.resolve(window.LightweightCharts);if(!chartLibraryPromise){chartLibraryPromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/lightweight-charts@4.2.2/dist/lightweight-charts.standalone.production.js';script.onload=()=>window.LightweightCharts?resolve(window.LightweightCharts):reject(new Error('Chart library did not initialize'));script.onerror=()=>reject(new Error('Could not load candlestick chart tools'));document.head.append(script);});}return chartLibraryPromise;};
    const applyChartMode=(target)=>{if(!target.chart)return;const mode=target.chartMode||target.chartType.value||'candles';const raw=target.rawCandles||[];let display=raw;if(mode==='heikin'){let po,pc;display=raw.map((x,i)=>{const close=(x.open+x.high+x.low+x.close)/4;const open=i===0?(x.open+x.close)/2:(po+pc)/2;po=open;pc=close;return {...x,open,close,high:Math.max(x.high,open,close),low:Math.min(x.low,open,close)};});}target.candleSeries.setData(display);target.barSeries.setData(raw);target.lineSeries.setData(raw.map(x=>({time:x.time,value:x.close})));target.areaSeries.setData(raw.map(x=>({time:x.time,value:x.close})));target.candleSeries.applyOptions({visible:mode==='candles'||mode==='heikin'});target.barSeries.applyOptions({visible:mode==='bars'});target.lineSeries.applyOptions({visible:mode==='line'});target.areaSeries.applyOptions({visible:mode==='area'});};
    const drawChart=async(target,rows,label)=>{const points=(rows||[]).filter(x=>[x.open,x.high,x.low,x.close].every(v=>Number.isFinite(Number(v)))).sort((a,b)=>String(a.candle_time).localeCompare(String(b.candle_time)));if(!points.length){target.area.className='bsw-pa-chart-empty';target.area.textContent='No archived OHLC candles available for this selection.';target.meta.textContent='No data';return;}try{const L=await ensureChartLibrary();if(!target.chart){target.area.className='bsw-pa-chart-canvas';target.area.replaceChildren();target.chart=L.createChart(target.area,{width:Math.max(300,target.area.clientWidth),height:280,layout:{background:{type:'solid',color:'#081626'},textColor:'#a9c2df',fontSize:11},grid:{vertLines:{color:'#142b43'},horzLines:{color:'#142b43'}},rightPriceScale:{borderColor:'#294665'},timeScale:{borderColor:'#294665',timeVisible:true,secondsVisible:false},crosshair:{mode:L.CrosshairMode.Normal},handleScroll:{mouseWheel:true,pressedMouseMove:true},handleScale:{mouseWheel:true,pinch:true,axisPressedMouseMove:true}});target.candleSeries=target.chart.addCandlestickSeries({upColor:'#16c784',downColor:'#ea3943',borderUpColor:'#16c784',borderDownColor:'#ea3943',wickUpColor:'#16c784',wickDownColor:'#ea3943',priceLineVisible:true});target.barSeries=target.chart.addBarSeries({upColor:'#16c784',downColor:'#ea3943',priceLineVisible:true});target.lineSeries=target.chart.addLineSeries({color:'#46a0ff',lineWidth:2,priceLineVisible:true});target.areaSeries=target.chart.addAreaSeries({lineColor:'#46a0ff',topColor:'rgba(70,160,255,.35)',bottomColor:'rgba(70,160,255,.02)',lineWidth:2,priceLineVisible:true});target.emaSeries=target.chart.addLineSeries({color:'#f5b942',lineWidth:2,priceLineVisible:false,lastValueVisible:false});target.ema20Series=target.chart.addLineSeries({color:'#b18cff',lineWidth:2,priceLineVisible:false,lastValueVisible:false});target.volumeSeries=target.chart.addHistogramSeries({priceFormat:{type:'volume'},priceScaleId:'',priceLineVisible:false,lastValueVisible:false});target.volumeSeries.priceScale().applyOptions({scaleMargins:{top:0.82,bottom:0}});const showOHLC=(c,pinned)=>{if(!c)return;const up=c.close>=c.open;const stamp=new Date(c.time*1000);const day=stamp.toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric'});const clock=stamp.toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false});target.ohlc.innerHTML='<b>'+day+' '+clock+(pinned?' • SELECTED':'')+'</b><span>O <strong>'+c.open+'</strong></span><span>H <strong>'+c.high+'</strong></span><span>L <strong>'+c.low+'</strong></span><span>C <strong style="color:'+(up?'#16c784':'#ea3943')+'">'+c.close+'</strong></span>';};target.chart.subscribeCrosshairMove(param=>{if(!target.selectedCandle&&param&&param.time){const c=param.seriesData?.get(target.candleSeries)||param.seriesData?.get(target.barSeries)||param.seriesData?.get(target.lineSeries)||param.seriesData?.get(target.areaSeries);if(c&&c.open!==undefined)showOHLC(c,false);}});target.chart.subscribeClick(param=>{if(!param||!param.time)return;const c=param.seriesData?.get(target.candleSeries)||param.seriesData?.get(target.barSeries);if(c){target.selectedCandle=c;showOHLC(c,true);}else{const q=target.candleSeries.data().find(x=>x.time===param.time);if(q){target.selectedCandle=q;showOHLC(q,true);}}});target.fit.addEventListener('click',()=>target.chart.timeScale().fitContent());target.zoomIn.addEventListener('click',()=>target.chart.timeScale().scrollToPosition(0,false));target.zoomIn.addEventListener('click',()=>target.chart.timeScale().applyOptions({barSpacing:target.chart.timeScale().options().barSpacing*1.2}));target.zoomOut.addEventListener('click',()=>target.chart.timeScale().applyOptions({barSpacing:Math.max(2,target.chart.timeScale().options().barSpacing/1.2)}));target.ema.addEventListener('click',()=>{target.emaOn=!target.emaOn;target.emaSeries.applyOptions({visible:target.emaOn});target.ema.classList.toggle('active',target.emaOn);});target.ema20.addEventListener('click',()=>{target.ema20On=!target.ema20On;target.ema20Series.applyOptions({visible:target.ema20On});target.ema20.classList.toggle('active',target.ema20On);});target.volume.addEventListener('click',()=>{target.volumeOn=!target.volumeOn;target.volumeSeries.applyOptions({visible:target.volumeOn});target.volume.classList.toggle('active',target.volumeOn);});target.interval.addEventListener('change',()=>{if(target.interval.value!==timeframe){timeframe=target.interval.value;[indexChart,ceChart,peChart].forEach(x=>x.interval.value=timeframe);one.classList.toggle('active',timeframe==='1m');five.classList.toggle('active',timeframe==='5m');load().then(refreshCharts);}});target.chartType.addEventListener('change',()=>{target.chartMode=target.chartType.value;applyChartMode(target);});target.full.addEventListener('click',()=>{if(!document.fullscreenElement)target.card.requestFullscreen?.();else document.exitFullscreen?.();});new ResizeObserver(()=>{if(target.chart)target.chart.applyOptions({width:Math.max(300,target.area.clientWidth)});}).observe(target.area);}const candles=points.map(x=>({time:Math.floor(Date.parse(date.value+'T'+String(x.candle_time).slice(0,5)+':00+05:30')/1000),open:Number(x.open),high:Number(x.high),low:Number(x.low),close:Number(x.close)})).filter(x=>Number.isFinite(x.time));target.rawCandles=candles;target.candleSeries.setData(candles);target.barSeries.setData(candles.map(x=>({time:x.time,open:x.open,high:x.high,low:x.low,close:x.close})));target.lineSeries.setData(candles.map(x=>({time:x.time,value:x.close})));target.areaSeries.setData(candles.map(x=>({time:x.time,value:x.close})));let prev9=0,prev20=0;const ema9=candles.map((x,i)=>{prev9=i===0?x.close:(x.close*(2/10)+prev9*(8/10));return {time:x.time,value:prev9};});const ema20=candles.map((x,i)=>{prev20=i===0?x.close:(x.close*(2/21)+prev20*(19/21));return {time:x.time,value:prev20};});target.emaSeries.setData(ema9);target.ema20Series.setData(ema20);target.emaSeries.applyOptions({visible:target.emaOn});target.ema20Series.applyOptions({visible:target.ema20On});target.volumeSeries.setData(points.map(x=>({time:Math.floor(Date.parse(date.value+'T'+String(x.candle_time).slice(0,5)+':00+05:30')/1000),value:Number(x.volume)||0,color:Number(x.close)>=Number(x.open)?'rgba(22,199,132,.35)':'rgba(234,57,67,.35)'})));target.volumeSeries.applyOptions({visible:target.volumeOn});target.chart.timeScale().fitContent();applyChartMode(target);target.selectedCandle=null;target.meta.textContent=points.length+' OHLC candles • O '+points[points.length-1].open+' H '+points[points.length-1].high+' L '+points[points.length-1].low+' C '+points[points.length-1].close+' • '+points[0].candle_time+' – '+points[points.length-1].candle_time;}catch(e){target.area.className='bsw-pa-chart-empty';target.area.textContent='Candlestick chart unavailable: '+e.message;target.meta.textContent='Chart tool loading error';}}; 
    const refreshCharts=async()=>{const tfLabel=timeframe==='5m'?'5m':'1m';indexChart.heading.textContent='INDEX • '+index.options[index.selectedIndex].text;indexChart.subtitle.textContent='Underlying index • '+tfLabel;ceChart.subtitle.textContent='Selected expiry / strike • '+tfLabel;peChart.subtitle.textContent='Selected expiry / strike • '+tfLabel;const chosenStrike=strike.value||'ALL';const fetchType=async(type)=>{const u=new URL(api+'/api/price-action/candles');[['index',index.value],['date',date.value],['expiry',expiry.value],['type',type],['strike',chosenStrike],['timeframe',timeframe]].forEach(([k,v])=>u.searchParams.set(k,v));const r=await fetch(u,{headers:{Accept:'application/json'},cache:'no-store'});const d=await parseApiResponse(r,'Chart API');if(!r.ok||!d.success)throw new Error(d.message||'Chart data unavailable');return d.rows||[];};const results=await Promise.allSettled([fetchType('CE'),fetchType('PE')]);if(results[0].status==='fulfilled')drawChart(ceChart,results[0].value,'CE premium');else{ceChart.area.className='bsw-pa-chart-empty';ceChart.area.textContent='CE chart unavailable: '+results[0].reason.message;ceChart.meta.textContent='API error';}if(results[1].status==='fulfilled')drawChart(peChart,results[1].value,'PE premium');else{peChart.area.className='bsw-pa-chart-empty';peChart.area.textContent='PE chart unavailable: '+results[1].reason.message;peChart.meta.textContent='API error';}try{const u=new URL(api+'/api/price-action/index-candles');[['index',index.value],['date',date.value],['timeframe',timeframe]].forEach(([k,v])=>u.searchParams.set(k,v));const r=await fetch(u,{headers:{Accept:'application/json'},cache:'no-store'});const d=await parseApiResponse(r,'Index chart API');if(!r.ok||!d.success)throw new Error(d.message||'Index candles unavailable');drawChart(indexChart,d.rows||[],'underlying index');}catch(e){indexChart.area.className='bsw-pa-chart-empty';indexChart.area.textContent='Index chart unavailable: '+e.message;indexChart.meta.textContent='API error';}};
    const tableWrap=el('div','bsw-price-tablewrap');const table=el('table','bsw-price-table');const thead=document.createElement('thead');const tr=document.createElement('tr');['INDEX','EXPIRY','TRADING DATE','CALL TYPE','STRIKE PRICE','TIME','OPEN','HIGH','LOW','CLOSE','VOLUME'].forEach(t=>tr.append(el('th','',t)));thead.append(tr);table.append(thead);const tbody=document.createElement('tbody');table.append(tbody);tableWrap.append(table);panel.append(tableWrap);
    const note=el('div','bsw-price-status','Date list shows recent weekdays for the selected expiry; market holidays may be absent. Candles display only when real Angel One data is available.');panel.append(note);
    const api='https://blackswan-market-api.blackswantutorials.workers.dev';
    const parseApiResponse=async(res,label)=>{
      const body=await res.text();
      if(!body.trim()) throw new Error(label+' returned an empty response (HTTP '+res.status+').');
      try{return JSON.parse(body);}catch(_){throw new Error(label+' returned invalid JSON (HTTP '+res.status+'): '+body.slice(0,180));}
    };
    const fillExpiryAndDates=async()=>{
      const selectedExpiry=expiry.value||'ALL';
      expiry.replaceChildren(new Option('Current + Previous Historical Expiries','ALL'));
      previousDate.replaceChildren(new Option('Select available date',''));
      try{
        const u=new URL(api+'/api/price-action/expiries');u.searchParams.set('index',index.value);u.searchParams.set('expiry',selectedExpiry);
        const r=await fetch(u,{headers:{Accept:'application/json'},cache:'no-store'});const d=await parseApiResponse(r,'Expiry API');if(!r.ok||!d.success)throw new Error(d.message||'Could not load expiry dates');
        const expiryDates=[...new Set((d.expiries||[]).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)))];
        const currentExpiry=d.currentExpiry||null;
        const previousDates=expiryDates.filter(x=>x!==currentExpiry);
        const addExpiryGroup=(label,dates)=>{if(!dates.length)return;const group=document.createElement('optgroup');group.label=label;dates.forEach(x=>group.append(new Option(x,x)));expiry.append(group);};
        addExpiryGroup('CURRENT EXPIRY',currentExpiry?[currentExpiry]:[]);
        addExpiryGroup('PREVIOUS WEEKLY EXPIRIES',previousDates.filter(x=>d.expiryTypes?.[x]==='WEEKLY'));
        addExpiryGroup('PREVIOUS MONTHLY EXPIRIES',previousDates.filter(x=>d.expiryTypes?.[x]==='MONTHLY'));
        if(selectedExpiry!=='ALL'&&expiryDates.includes(selectedExpiry))expiry.value=selectedExpiry;
        if(d.expirySchedule){const s=d.expirySchedule;status.textContent=index.options[index.selectedIndex].text+' • Current: '+(currentExpiry||'Not listed')+' • '+(s.weeklyAvailable?'Weekly: '+s.weeklyDay+' • ':'Monthly-only series • ')+'Monthly: '+s.monthlyDay+' • '+s.exchange+' • Previous archived expiries: '+(d.previousExpiryCount||0);}
        (d.tradeDates||[]).forEach(x=>previousDate.append(new Option(x,x)));
        if((d.tradeDates||[]).includes(date.value))previousDate.value=date.value;
      }catch(e){status.textContent='Expiry/date list unavailable: '+e.message;}
    };
    const load=async()=>{
      status.textContent='Fetching archived candles and all matching strike prices…';tbody.replaceChildren();
      try{
        const u=new URL(api+'/api/price-action/candles');[['index',index.value],['date',date.value],['expiry',expiry.value],['type',call.value],['strike',strike.value],['timeframe',timeframe]].forEach(([k,v])=>u.searchParams.set(k,v));
        const r=await fetch(u,{headers:{Accept:'application/json'},cache:'no-store'});const d=await parseApiResponse(r,'Price Action API');if(!r.ok||!d.success)throw new Error(d.message||'Price Action API unavailable');
        lastRows=d.rows||[];
        const chosen=strike.value;strike.replaceChildren(new Option('All strike prices','ALL'));(d.strikes||[]).forEach(x=>strike.append(new Option(Number(x).toLocaleString('en-IN'),String(x))));strike.value=(d.strikes||[]).map(String).includes(chosen)?chosen:'ALL';
        if(!lastRows.length){status.textContent='No archived candles found for this selection. Available strikes: '+(d.strikes||[]).length+'.';const er=document.createElement('tr');const empty=el('td','bsw-price-empty','No candle rows stored for this date / expiry / option type. Select another previous date or expiry.');empty.colSpan=11;er.append(empty);tbody.append(er);return;}
        lastRows.forEach(x=>{const row=document.createElement('tr');[x.underlying,x.expiry_date,x.trade_date,x.option_type,x.strike_price,x.candle_time,x.open,x.high,x.low,x.close,x.volume].forEach(v=>row.append(el('td','',String(v??'—'))));tbody.append(row);});
        status.textContent=lastRows.length+' candles loaded • '+d.index+' • '+d.date+' • '+d.timeframe+' • '+(d.strikes||[]).length+' available strikes • '+d.source;
      }catch(e){status.textContent='Data unavailable: '+e.message;lastRows=[];}
    };
    const refresh=async()=>{await fillExpiryAndDates();await load();await refreshCharts();};
    index.addEventListener('change',refresh);
    expiry.addEventListener('change',async()=>{await fillExpiryAndDates();await load();await refreshCharts();});
    date.addEventListener('change',async()=>{previousDate.value=date.value;await load();await refreshCharts();});
    previousDate.addEventListener('change',async()=>{if(previousDate.value){date.value=previousDate.value;await load();await refreshCharts();}});
    call.addEventListener('change',load);strike.addEventListener('change',async()=>{await load();await refreshCharts();});
    one.addEventListener('click',async()=>{timeframe='1m';one.classList.add('active');five.classList.remove('active');await load();await refreshCharts();});five.addEventListener('click',async()=>{timeframe='5m';five.classList.add('active');one.classList.remove('active');await load();await refreshCharts();});
    exportBtn.addEventListener('click',()=>{
      if(!lastRows.length){status.textContent='No rows to export. Select a date/expiry with archived data first.';return;}
      const cols=[['Index','underlying'],['Expiry Date','expiry_date'],['Trading Date','trade_date'],['Timeframe','timeframe'],['Option Type','option_type'],['Strike Price','strike_price'],['Candle Time','candle_time'],['Open','open'],['High','high'],['Low','low'],['Close','close'],['Volume','volume'],['Source','source']];
      const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
      const cell=(v)=>{const n=Number(v);const numeric=v!==null&&v!==''&&Number.isFinite(n)&&typeof v!=='string'?'<Cell><Data ss:Type="Number">'+n+'</Data></Cell>':'<Cell><Data ss:Type="String">'+esc(v)+'</Data></Cell>';return numeric;};
      const header='<Row>'+cols.map(c=>'<Cell ss:StyleID="Header"><Data ss:Type="String">'+esc(c[0])+'</Data></Cell>').join('')+'</Row>';
      const body=lastRows.map(row=>'<Row>'+cols.map(c=>cell(row[c[1]])).join('')+'</Row>').join('');
      const xml='<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Styles><Style ss:ID="Header"><Font ss:Bold="1"/></Style></Styles><Worksheet ss:Name="Price Action"><Table>'+header+body+'</Table></Worksheet></Workbook>';
      const blob=new Blob([xml],{type:'application/vnd.ms-excel;charset=utf-8'});const a=document.createElement('a');const url=URL.createObjectURL(blob);a.href=url;a.download='BLACKSWAN-Price-Action-'+index.value+'-'+date.value+'.xls';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      status.textContent='Excel sheet exported • '+lastRows.length+' rows.';
    });
    back.addEventListener('click',()=>{panel.classList.remove('open');const chat=panel.parentElement.querySelector('.bsw-workspace');if(chat)chat.style.display='flex';});
    refresh();
  }

  function mountTerminal(host){
    const app=el('div','bsw-terminal');
    const top=el('header','bsw-top');const brand=el('div','bsw-brand');brand.append(el('div','bsw-orb','◈'));const name=el('div');name.append(el('strong','','BLACKSWAN AI'),el('small','','MARKET INTELLIGENCE TERMINAL'));brand.append(name);const tr=el('div','bsw-top-right');tr.append(el('span','bsw-online','AI READY'),el('span','','IST • INDIA'));top.append(brand,tr);app.append(top);
    const tickers=el('div','bsw-tickers');mountLiveTickers(tickers);app.append(tickers);
    const side=el('aside','bsw-sidebar');side.append(el('div','bsw-side-label','Workspace'));const newChat=el('button','bsw-side-btn active','＋  New conversation');newChat.type='button';newChat.addEventListener('click',()=>{history.length=0;const log=host.querySelector('.bsw-log');log.replaceChildren(el('div','bsw-msg bot','नमस्कार! मी BLACKSWAN AI. नवीन संभाषण सुरू झाले. तुमचा प्रश्न विचारा.'));});side.append(newChat);
    side.append(el('div','bsw-side-label','AI Modules'));const list=el('div','bsw-side-list');['◈  Market Analyst','⌁  Options Intelligence','◉  India VIX Research','▤  Economic Calendar','▣  Trading Academy Tutor'].forEach(s=>list.append(el('div','bsw-side-item',s)));const paBtn=el('button','bsw-side-btn','▥  Price Action');paBtn.type='button';list.append(paBtn);side.append(list);
    const note=el('div','bsw-side-note','Live index quotes are fetched securely from the BLACKSWAN market-data Worker. If the feed disconnects, the terminal will show its status instead of inventing prices. AI output is educational, not a trade instruction.');side.append(note);app.append(side);
    const work=el('section','');buildChat(work,true);app.append(work);const pricePanel=el('section','');buildPriceActionPanel(pricePanel);app.append(pricePanel);paBtn.addEventListener('click',()=>{work.style.display='none';pricePanel.classList.add('open');});host.replaceChildren(app);if(new URLSearchParams(window.location.search).get('module')==='price-action'){work.style.display='none';pricePanel.classList.add('open');}
  }
  if(page){mountTerminal(page);return;}
  const launch=el('button','');launch.id='bsw-ai-launch';launch.textContent='◈  BLACKSWAN AI';const shell=el('section','');shell.id='bsw-ai-shell';shell.hidden=true;buildChat(shell,false);document.body.append(launch,shell);launch.addEventListener('click',()=>{shell.hidden=!shell.hidden;});
})();
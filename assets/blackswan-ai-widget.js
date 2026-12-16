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
  .bsw-tickers{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
  .bsw-ticker{border:1px solid var(--line);background:linear-gradient(145deg,#0e2137,#091728);border-radius:13px;padding:12px 14px;min-width:0}
  .bsw-ticker b{display:block;font:700 12px Sora;color:#d9eaff}.bsw-ticker span{display:block;color:#7f9ab8;font-size:10px;margin-top:5px}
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
  @media(max-width:520px){#bsw-ai-page{padding:9px}.bsw-top{padding:12px}.bsw-brand strong{font-size:14px}.bsw-top-right{font-size:10px}.bsw-ticker{padding:10px}.bsw-sidebar{grid-template-columns:repeat(2,minmax(0,1fr))}.bsw-workspace{min-height:650px}.bsw-log{padding:13px}.bsw-msg{max-width:96%;font-size:12px}.bsw-tool{width:32px;height:34px;flex-basis:32px}.bsw-send{padding:0 11px}}
  `;
  const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
  const page=document.getElementById('bsw-ai-page');const history=[];let busy=false,think=false,attachment=null;
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
  function buildChat(root,full){
    root.classList.add('bsw-workspace');
    const head=el('div','bsw-work-head');const hgroup=el('div');hgroup.append(el('h1','','BLACKSWAN AI WORKSPACE'),el('p','','Market education • Research • Technical learning'));head.append(hgroup,el('span','bsw-mode-tag','● EDUCATION MODE'));root.append(head);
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
  function mountTerminal(host){
    const app=el('div','bsw-terminal');
    const top=el('header','bsw-top');const brand=el('div','bsw-brand');brand.append(el('div','bsw-orb','◈'));const name=el('div');name.append(el('strong','','BLACKSWAN AI'),el('small','','MARKET INTELLIGENCE TERMINAL'));brand.append(name);const tr=el('div','bsw-top-right');tr.append(el('span','bsw-online','AI READY'),el('span','','IST • INDIA'));top.append(brand,tr);app.append(top);
    const tickers=el('div','bsw-tickers');['NIFTY 50','BANKNIFTY','SENSEX','INDIA VIX'].forEach(n=>{const t=el('div','bsw-ticker');t.append(el('b','',n),el('span','','Market feed not connected'));tickers.append(t);});app.append(tickers);
    const side=el('aside','bsw-sidebar');side.append(el('div','bsw-side-label','Workspace'));const newChat=el('button','bsw-side-btn active','＋  New conversation');newChat.type='button';newChat.addEventListener('click',()=>{history.length=0;const log=host.querySelector('.bsw-log');log.replaceChildren(el('div','bsw-msg bot','नमस्कार! मी BLACKSWAN AI. नवीन संभाषण सुरू झाले. तुमचा प्रश्न विचारा.'));});side.append(newChat);
    side.append(el('div','bsw-side-label','AI Modules'));const list=el('div','bsw-side-list');['◈  Market Analyst','⌁  Options Intelligence','◉  India VIX Research','▤  Economic Calendar','▣  Trading Academy Tutor'].forEach(s=>list.append(el('div','bsw-side-item',s)));side.append(list);
    const note=el('div','bsw-side-note','Market prices are hidden until a verified live data feed is connected. AI output is educational, not a trade instruction.');side.append(note);app.append(side);
    const work=el('section','');buildChat(work,true);app.append(work);host.replaceChildren(app);
  }
  if(page){mountTerminal(page);return;}
  const launch=el('button','');launch.id='bsw-ai-launch';launch.textContent='◈  BLACKSWAN AI';const shell=el('section','');shell.id='bsw-ai-shell';shell.hidden=true;buildChat(shell,false);document.body.append(launch,shell);launch.addEventListener('click',()=>{shell.hidden=!shell.hidden;});
})();
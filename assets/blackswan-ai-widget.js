(function(){
  const API='https://blackswan-ai.blackswantutorials.workers.dev/';
  const css=`
  #bsw-ai-launch{position:fixed;left:18px;bottom:82px;z-index:9998;border:1px solid #60a5fa;border-radius:999px;background:linear-gradient(135deg,#2563eb,#1d4ed8);color:#fff;padding:13px 18px;display:flex;align-items:center;gap:10px;font:800 13px Arial,sans-serif;box-shadow:0 10px 30px #0008;cursor:pointer}
  #bsw-ai-launch .dot{width:9px;height:9px;border-radius:50%;background:#86efac;box-shadow:0 0 0 4px #86efac33}
  #bsw-ai-shell{position:fixed;left:18px;bottom:142px;z-index:9999;width:min(390px,calc(100vw - 28px));height:min(590px,calc(100dvh - 110px));display:flex;flex-direction:column;background:#07111f;color:#f4f7fc;border:1px solid #31517b;border-radius:20px;box-shadow:0 24px 70px #000b;overflow:hidden;font:14px Arial,sans-serif}
  #bsw-ai-shell[hidden]{display:none!important}
  .bsw-ai-head{padding:16px 17px;background:linear-gradient(120deg,#10294c,#0b1830);display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #244267}
  .bsw-ai-brand{font-weight:900;letter-spacing:.04em}.bsw-ai-sub{font-size:11px;color:#a9c4e8;margin-top:4px}
  #bsw-ai-full-link{color:#bfdbfe;font-size:11px;text-decoration:none;margin-left:auto;margin-right:9px}.bsw-ai-close{border:0;border-radius:9px;background:#1c3557;color:#fff;width:32px;height:32px;font-size:20px;cursor:pointer}
  .bsw-ai-log{padding:15px;overflow:auto;flex:1;display:flex;flex-direction:column;gap:11px;background:radial-gradient(ellipse at 90% 0,#15335a55,transparent 55%),#07111f}
  .bsw-ai-msg{max-width:88%;padding:11px 13px;border-radius:14px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
  .bsw-ai-msg.bot{align-self:flex-start;background:#132744;border:1px solid #29486e;color:#e6efff;border-bottom-left-radius:4px}
  .bsw-ai-msg.user{align-self:flex-end;background:#2563eb;color:white;border-bottom-right-radius:4px}
  .bsw-ai-status{font-size:11px;color:#9db4d1;min-height:15px;padding:0 15px 7px;background:#07111f}
  .bsw-ai-form{display:flex;gap:8px;padding:12px;background:#0c1b30;border-top:1px solid #203b5f}
  .bsw-ai-input{min-width:0;flex:1;resize:none;max-height:100px;border:1px solid #345477;border-radius:12px;background:#07111f;color:#fff;padding:12px;font:14px Arial;outline:none}
  .bsw-ai-input:focus{border-color:#60a5fa}.bsw-ai-send{border:0;border-radius:12px;background:#3b82f6;color:#fff;font-weight:800;padding:0 15px;cursor:pointer}.bsw-ai-send:disabled{opacity:.55;cursor:wait}
  .bsw-ai-foot{padding:7px 12px 10px;text-align:center;background:#0c1b30;color:#8098b8;font-size:10px}
  #bsw-ai-page{max-width:1000px;margin:42px auto;padding:0 18px;color:#f4f7fc;font-family:Arial,sans-serif}
  .bsw-ai-page-hero{padding:34px;border:1px solid #29486e;border-radius:24px;background:radial-gradient(ellipse at 85% 0,#1e4a8066,transparent 55%),linear-gradient(135deg,#0d1d34,#07111f);margin-bottom:22px}
  .bsw-ai-page-hero h1{font-size:clamp(30px,5vw,48px);margin:0 0 10px;color:#fff}.bsw-ai-page-hero p{color:#b8cbe4;line-height:1.65;margin:0}
  .bsw-ai-page-card{border:1px solid #29486e;border-radius:20px;background:#081526;overflow:hidden}
  .bsw-ai-page-card #bsw-ai-log{height:min(48vh,470px);min-height:260px}
  .bsw-ai-prompts{display:flex;gap:8px;flex-wrap:wrap;padding:12px 15px;border-bottom:1px solid #203b5f;background:#0c1b30}
  .bsw-ai-prompt{border:1px solid #345477;border-radius:999px;background:#102744;color:#cfe3ff;padding:8px 11px;font-size:12px;cursor:pointer}
  #@media(max-width:600px){#bsw-ai-launch{left:10px;bottom:64px;padding:11px 14px}#bsw-ai-shell{left:8px;bottom:115px;width:calc(100vw - 16px);height:min(620px,calc(100dvh - 78px))}.bsw-ai-page-hero{padding:24px 20px}#bsw-ai-page{margin:24px auto}}
  `;
  const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
  const page=document.getElementById('bsw-ai-page');
  const history=[];
  let count=0,busy=false;
  function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
  function makeChat(parent,full){
    const shell=full?parent:el('section','');if(!full){shell.id='bsw-ai-shell';shell.hidden=true;}
    const head=el('div','bsw-ai-head');const brand=el('div');brand.append(el('div','bsw-ai-brand','BLACKSWAN AI'),el('div','bsw-ai-sub','Your learning & trading education assistant'));
    head.append(brand);
    if(!full){const fullLink=el('a','bsw-ai-full-link','Full page ↗');fullLink.href='/ai/';head.append(fullLink);const close=el('button','bsw-ai-close','×');close.type='button';close.setAttribute('aria-label','Close chat');close.addEventListener('click',()=>shell.hidden=true);head.append(close);}
    const log=el('div','bsw-ai-log');log.id='bsw-ai-log';log.setAttribute('aria-live','polite');
    log.append(el('div','bsw-ai-msg bot','Namaskar! I am BLACKSWAN AI. Ask me about stock markets, options trading, or anything else. मराठी, हिंदी आणि English मध्ये विचारा.'));
    const status=el('div','bsw-ai-status');status.id='bsw-ai-status';
    const form=el('form','bsw-ai-form');const input=el('textarea','bsw-ai-input');input.rows=1;input.maxLength=4000;input.placeholder='Type your question…';input.setAttribute('aria-label','Your message');
    const send=el('button','bsw-ai-send','Send');send.type='submit';form.append(input,send);
    const foot=el('div','bsw-ai-foot','Educational information only. No personalized buy/sell calls. AI answers may be inaccurate.');
    shell.append(head);
    if(full){const prompts=el('div','bsw-ai-prompts');['Explain India VIX','What is option premium?','Teach me candlestick basics'].forEach(t=>{const b=el('button','bsw-ai-prompt',t);b.type='button';b.addEventListener('click',()=>{input.value=t;input.focus();});prompts.append(b);});shell.append(prompts);}
    shell.append(log,status,form,foot);
    form.addEventListener('submit',async e=>{
      e.preventDefault();const message=input.value.trim();if(!message||busy)return;
      if(count>=10){status.textContent='This browser session has reached its 10-message test limit. Please try again later.';return;}
      count++;busy=true;send.disabled=true;input.disabled=true;status.textContent='BLACKSWAN AI is thinking…';
      log.append(el('div','bsw-ai-msg user',message));input.value='';log.scrollTop=log.scrollHeight;
      try{
        const response=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,history:history.slice(-8)})});
        const data=await response.json();if(!response.ok)throw new Error(data.error||'AI service unavailable');
        const reply=String(data.reply||'Please try again.');
        history.push({role:'user',content:message},{role:'assistant',content:reply});
        log.append(el('div','bsw-ai-msg bot',reply));
      }catch(err){log.append(el('div','bsw-ai-msg bot','Sorry, I could not connect right now. '+err.message));}
      finally{busy=false;send.disabled=false;input.disabled=false;input.focus();status.textContent='';log.scrollTop=log.scrollHeight;}
    });
    input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit();}});
    return shell;
  }
  if(page){makeChat(page.querySelector('.bsw-ai-page-card')||page,true);return;}
  const launch=el('button','');launch.id='bsw-ai-launch';launch.type='button';launch.innerHTML='<span class="dot"></span><span>BLACKSWAN AI</span>';
  const shell=makeChat(document.body,false);document.body.append(launch,shell);
  launch.addEventListener('click',()=>{shell.hidden=!shell.hidden;if(!shell.hidden){const input=shell.querySelector('textarea');input.focus();}});
})();
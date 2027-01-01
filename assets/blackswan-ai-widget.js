(function(){
  const API='https://blackswan-ai.blackswantutorials.workers.dev/';
  const MARKET_API_BASE='https://blackswan-market-api.blackswantutorials.workers.dev';
  const css=`
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Sora:wght@500;600;700;800&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap');
  :root{--bg:#06101e;--panel:#0b1a2c;--panel2:#10243b;--line:#203a59;--muted:#91a8c3;--text:#edf5ff;--blue:#287bff;--green:#20c997;--red:#ff667a}
  #bsw-ai-page{width:min(1500px,100%);margin:0 auto;padding:18px;color:var(--text);font-family:Inter,'Noto Sans Devanagari',sans-serif}
  #bsw-ai-page *{box-sizing:border-box}
  /* Price Action: show OHLC data table only; hide all chart panels. */
  #bsw-ai-page .bsw-pa-chart-grid{display:none!important}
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
  .bsw-msg.bot{align-self:flex-start;background:#10243a;border:1px solid #274767;color:#e3efff;border-bottom-left-radius:4px}.bsw-msg.bot h1,.bsw-msg.bot h2,.bsw-msg.bot h3{font-family:Sora,Inter,sans-serif;line-height:1.35;margin:14px 0 7px;color:#effff8}.bsw-msg.bot p{margin:7px 0}.bsw-msg.bot ul,.bsw-msg.bot ol{padding-left:22px;margin:7px 0}.bsw-msg.bot li{margin:4px 0}.bsw-msg.bot pre{overflow:auto;padding:12px;border-radius:9px;background:#06151b;border:1px solid #28554d}.bsw-msg.bot code{font-family:ui-monospace,monospace;background:#071c20;padding:2px 5px;border-radius:4px}.bsw-msg.bot pre code{padding:0;background:transparent}.bsw-msg.bot blockquote{margin:8px 0;padding:4px 12px;border-left:3px solid #20c997;color:#b9d7ca}.bsw-msg.bot table{border-collapse:collapse;display:block;overflow-x:auto;max-width:100%;margin:9px 0}.bsw-msg.bot th,.bsw-msg.bot td{border:1px solid #31564f;padding:6px 9px;text-align:left}.bsw-msg.bot th{background:#143b34}.bsw-msg.bot a{color:#77c5ff;text-decoration:underline}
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
  .bsw-price-field select{max-width:100%;touch-action:pan-y;overscroll-behavior:contain;scrollbar-width:thin;cursor:pointer}
  .bsw-price-toolbar{min-width:0;max-width:100%}
  .bsw-price-tabs{display:flex;gap:7px;align-items:center;flex-wrap:wrap}
  .bsw-price-tab{background:#10243b;border:1px solid #294663;color:#c5dcf8;border-radius:8px;padding:8px 12px;cursor:pointer}
  .bsw-price-tab.active{background:#164a7d;border-color:#2588ff;color:#fff}
  .bsw-price-tablewrap{overflow:auto;border:1px solid #203a59;border-radius:10px}
  .bsw-price-table{width:100%;border-collapse:collapse;min-width:760px;font-size:12px}
  .bsw-price-table th,.bsw-price-table td{text-align:right;padding:11px 12px;border-bottom:1px solid #1c3550;white-space:nowrap}
  .bsw-price-table th{color:#91a8c3;background:#0d1e31}
  .bsw-price-table th:first-child,.bsw-price-table td:first-child{text-align:left}
  .bsw-price-status{color:#9bb4d0;font-size:11px;padding:12px 2px}
  .bsw-pa-compare-bar{display:flex;align-items:center;gap:9px;flex-wrap:wrap;padding:12px;margin:12px 0 4px;background:#0b2035;border:1px solid #1e3b59;border-radius:10px}.bsw-pa-compare-bar>strong{font:800 11px Sora;color:#dcecff;letter-spacing:.05em}.bsw-pa-compare-bar>small{font-size:10px;color:#91a8c3;margin-right:auto}.bsw-pa-compare-field{display:flex;flex-direction:column;gap:4px;min-width:112px}.bsw-pa-compare-field span{font-size:9px;color:#91a8c3;font-weight:800}.bsw-pa-compare-field input{width:122px;max-width:100%;padding:7px 8px;border-radius:6px;border:1px solid #294665;background:#071626;color:#edf5ff;font-size:11px}.bsw-pa-chart-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0}.bsw-pa-compare-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.bsw-pa-chart{min-width:0;border:1px solid var(--line);border-radius:12px;background:linear-gradient(160deg,#10243b,#081626);padding:12px}.bsw-pa-chart h3{font:700 11px Sora;margin:0 0 5px;color:#cfe2fb;letter-spacing:.06em}.bsw-pa-chart small{display:block;color:#7f9ab8;font-size:9px;margin-bottom:8px}.bsw-pa-chart-top{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap}.bsw-pa-tools{display:flex;gap:4px;flex-wrap:wrap}.bsw-pa-tool{background:#102b46;border:1px solid #294665;color:#c5dcf8;border-radius:5px;padding:4px 7px;font-size:10px;cursor:pointer}.bsw-pa-tool.active{background:#164a7d;border-color:#2588ff;color:#fff}.bsw-pa-ohlc{display:flex;align-items:center;gap:13px;flex-wrap:wrap;padding:7px 9px;margin:5px 0 8px;background:#0b2035;border:1px solid #1e3b59;border-radius:6px;color:#a9c2df;font-size:11px;min-height:28px}.bsw-pa-ohlc b{color:#fff}.bsw-pa-ohlc strong{color:#e8f2ff;font-weight:700}.bsw-pa-chart-canvas{height:280px;width:100%;min-width:0}.bsw-pa-chart-canvas canvas{display:block}.bsw-pa-chart:fullscreen{width:100vw;height:100vh;max-height:100vh;margin:0;padding:10px;border:0;border-radius:0;background:#081626;display:flex;flex-direction:column;gap:6px;overflow:hidden}.bsw-pa-chart:fullscreen .bsw-pa-chart-top{flex:0 0 auto}.bsw-pa-chart:fullscreen .bsw-pa-ohlc{flex:0 0 auto;margin:0}.bsw-pa-chart:fullscreen .bsw-pa-chart-canvas{height:auto;flex:1 1 auto;min-height:0}.bsw-pa-chart:fullscreen .bsw-pa-chart-meta{flex:0 0 auto;margin:0}.bsw-pa-chart-empty{height:150px;display:grid;place-items:center;text-align:center;color:#91a8c3;font-size:11px;padding:12px;border:1px dashed #294665;border-radius:8px}.bsw-pa-chart-meta{display:flex;justify-content:space-between;color:#8ea8c5;font-size:9px;margin-top:6px;gap:6px}@media(max-width:1100px){.bsw-pa-chart-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:650px){.bsw-pa-chart-grid,.bsw-pa-compare-grid{grid-template-columns:1fr}.bsw-pa-compare-field{flex:1;min-width:calc(50% - 8px)}.bsw-pa-compare-field input{width:100%}}
  .bsw-pa-compare-bar,.bsw-pa-compare-grid{display:none!important}.bsw-price-empty{padding:32px;text-align:center;color:#91a8c3;font-size:12px}
  .bsw-price-actions{display:flex;gap:8px;align-items:center;margin-left:auto;flex-wrap:wrap}.bsw-pa-import-input{display:none}.bsw-pa-import-btn{border:1px solid #286456;background:#0d302b;color:#9af0ce;border-radius:8px;padding:8px 11px;font:700 11px Inter;cursor:pointer}.bsw-pa-import-btn:hover{background:#12483d;border-color:#39b98f}.bsw-pa-import-note{font-size:10px;color:#9bb4d0;margin:6px 0}
  @media(max-width:850px){.bsw-price-panel{grid-column:1;grid-row:4}.bsw-workspace{grid-column:1;grid-row:4}.bsw-price-field{flex:1}}

  /* BLACKSWAN premium emerald trading skin + candle-response loader */
  .bsw-top{background:linear-gradient(110deg,#0d2a2a,#091a25 62%,#102b35);border-color:#244b4a}
  .bsw-orb{background:linear-gradient(145deg,#20c997,#087f67);box-shadow:0 0 28px #20c99755;color:#031a17}
  .bsw-online{color:#63e6b2}
  .bsw-ticker{border-color:#244b4a;background:linear-gradient(145deg,#102b31,#091b25)}
  .bsw-workspace{background:radial-gradient(ellipse at 75% 0,#13504435,transparent 48%),#071a22}
  .bsw-work-head{background:#0b2029}
  .bsw-mode-tag{border-color:#286456;color:#9af0ce;background:#0d302b}
  .bsw-prompt{border-color:#28584f;background:#102b2b;color:#c9f4e5}
  .bsw-prompt:hover{border-color:#35c99a;background:#123d35}
  .bsw-msg.bot{background:#102b2c;border-color:#28554d}
  .bsw-msg.user{background:linear-gradient(135deg,#168b70,#11634f)}
  .bsw-compose{border-color:#286052;background:#06191d}
  .bsw-send{background:linear-gradient(135deg,#20c997,#0c8067);color:#041a15}
  .bsw-send:hover{filter:brightness(1.12)}
  .bsw-tool{border-color:#28564f;background:#102b2c}
  .bsw-expand-btn{border-color:#286456;background:#10332d;color:#c9f4e5}
  .bsw-candle-loader{align-self:flex-start;display:flex;align-items:center;gap:12px;max-width:90%;padding:13px 16px;border:1px solid #28554d;border-radius:14px 14px 14px 4px;background:linear-gradient(120deg,#102b2c,#0b2028);color:#a8c7bd}
  .bsw-candle-loader .bars{height:34px;display:flex;align-items:center;gap:5px}
  .bsw-candle-loader .bar{position:relative;width:7px;border-radius:2px;background:#20c997;box-shadow:0 0 10px #20c99755;animation:bsw-candle-pulse 1s ease-in-out infinite}
  .bsw-candle-loader .bar:before,.bsw-candle-loader .bar:after{content:'';position:absolute;left:3px;width:1px;background:inherit}
  .bsw-candle-loader .bar:before{height:7px;top:-6px}.bsw-candle-loader .bar:after{height:7px;bottom:-6px}
  .bsw-candle-loader .bar:nth-child(1){height:12px;animation-delay:0s}
  .bsw-candle-loader .bar:nth-child(2){height:23px;animation-delay:.12s;background:#e9b85b}
  .bsw-candle-loader .bar:nth-child(3){height:17px;animation-delay:.24s}
  .bsw-candle-loader .bar:nth-child(4){height:29px;animation-delay:.36s;background:#e9b85b}
  .bsw-candle-loader .bar:nth-child(5){height:19px;animation-delay:.48s}
  .bsw-candle-loader .loader-copy{display:grid;gap:3px;font-size:11px}
  .bsw-candle-loader .loader-copy strong{font:700 11px Sora,Inter,sans-serif;color:#d8f8e9;letter-spacing:.04em}
  .bsw-candle-loader .loader-copy span{color:#8eb6a7}
  @keyframes bsw-candle-pulse{0%,100%{transform:scaleY(.72);opacity:.65}50%{transform:scaleY(1.12);opacity:1}}
  @media(prefers-reduced-motion:reduce){.bsw-candle-loader .bar{animation:none}}
`;document.head.appendChild(style);

  const premiumStyle=document.createElement('style');
  premiumStyle.textContent=`
  #bsw-ai-shell{background:radial-gradient(ellipse at 50% -12%,#174b4544,transparent 48%),#06121a;border-color:#286052}
  #bsw-ai-shell>.bsw-workspace{height:100%;min-height:0;margin:0;border:0;border-radius:0;display:flex;flex-direction:column;background:transparent}
  #bsw-ai-shell .bsw-work-head{padding:17px 15px 14px;background:linear-gradient(115deg,#0d302f,#0b202b 72%);border-bottom:1px solid #28554d}
  #bsw-ai-shell .bsw-work-head:before{content:'◈';display:grid;place-items:center;float:left;width:39px;height:39px;margin:0 11px 0 0;border-radius:12px;background:linear-gradient(145deg,#20c997,#087f67);color:#04251d;font:800 20px Sora;box-shadow:0 0 22px #20c99733}
  #bsw-ai-shell .bsw-work-head h1{font:800 15px Sora,Inter,sans-serif;color:#f2fff9}
  #bsw-ai-shell .bsw-work-head p{font-size:11px;line-height:1.45;color:#9bbeb3;margin-top:5px}
  #bsw-ai-shell .bsw-mode-tag{font-size:9px;padding:6px 9px;background:#103a32;border-color:#286456;color:#9af0ce}
  #bsw-ai-shell .bsw-expand-btn{font-size:10px;padding:7px 9px}
  #bsw-ai-shell .bsw-prompts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;padding:12px 13px;background:#081923;border-bottom:1px solid #1d3c3b}
  #bsw-ai-shell .bsw-prompt{min-height:36px;text-align:left;line-height:1.35;padding:8px 10px;border-radius:10px;font-size:10px;font-weight:600;background:linear-gradient(135deg,#102e2d,#0d252a);border-color:#28554d;color:#c9f4e5;transition:transform .18s,border-color .18s,background .18s}
  #bsw-ai-shell .bsw-prompt:hover{transform:translateY(-1px);border-color:#38c99a;background:#124037}
  #bsw-ai-shell .bsw-log{padding:17px 15px;gap:12px;scroll-behavior:smooth}
  #bsw-ai-shell .bsw-log>.bsw-msg.bot:first-child{max-width:100%;padding:15px 15px 15px 16px;border-radius:13px 13px 13px 4px;background:linear-gradient(125deg,#103330,#10272b);border-color:#2c6255;box-shadow:0 8px 24px #0002;font-size:13px;line-height:1.7}
  #bsw-ai-shell .bsw-log>.bsw-msg.bot:first-child:before{content:'YOUR MARKET LEARNING ASSISTANT';display:block;margin-bottom:7px;color:#73dcb7;font:800 9px Sora,Inter,sans-serif;letter-spacing:.12em}
  #bsw-ai-shell .bsw-status{padding:4px 15px 7px;min-height:24px;color:#9bb8ae;font-size:10px}
  #bsw-ai-shell .bsw-composer-wrap{padding:10px 11px max(10px,env(safe-area-inset-bottom));background:linear-gradient(180deg,#091b22,#07151d);border-top:1px solid #214b43}
  #bsw-ai-shell .bsw-compose{display:flex;flex-wrap:wrap;align-items:center;gap:7px;padding:8px;border-radius:15px;background:#06151b;border-color:#2a6254;box-shadow:0 8px 24px #0003}
  #bsw-ai-shell .bsw-input{order:0;flex:1 1 100%;min-height:40px;max-height:112px;padding:8px 7px;font-size:13px;resize:none}
  #bsw-ai-shell .bsw-tool{width:34px;height:34px;flex:0 0 34px;border-radius:10px}
  #bsw-ai-shell .bsw-compose select.bsw-tool{width:82px!important;flex-basis:82px!important;font-size:10px;padding:0 5px}
  #bsw-ai-shell .bsw-send{height:35px;margin-left:auto;padding:0 17px;border-radius:10px;font-size:12px}
  #bsw-ai-shell .bsw-foot{font-size:9px;line-height:1.45;color:#78988e;padding:7px 4px 0}
  #bsw-ai-shell.bsw-ai-expanded>.bsw-workspace{height:100%;min-height:0;border:1px solid #28554d;border-radius:0}
  #bsw-ai-shell.bsw-ai-expanded .bsw-log{padding:clamp(16px,3vw,34px);max-width:1100px;width:100%;margin:0 auto}
  @media(max-width:520px){
    #bsw-ai-shell{left:8px;bottom:84px;width:calc(100vw - 16px);height:min(650px,calc(100dvh - 100px));border-radius:17px}
    #bsw-ai-shell .bsw-work-head{padding:13px 12px}
    #bsw-ai-shell .bsw-work-head:before{width:34px;height:34px;margin-right:9px;font-size:17px}
    #bsw-ai-shell .bsw-work-head h1{font-size:13px}
    #bsw-ai-shell .bsw-work-head p{font-size:9px;max-width:190px}
    #bsw-ai-shell .bsw-head-actions{gap:5px}
    #bsw-ai-shell .bsw-mode-tag{font-size:8px;padding:5px 7px}
    #bsw-ai-shell .bsw-expand-btn{font-size:9px;padding:6px 7px}
    #bsw-ai-shell .bsw-prompts{padding:9px 10px;gap:6px}
    #bsw-ai-shell .bsw-prompt{font-size:9px;min-height:34px;padding:7px 8px}
    #bsw-ai-shell .bsw-log{padding:12px 11px}
    #bsw-ai-shell .bsw-log>.bsw-msg.bot:first-child{font-size:12px;padding:12px}
    #bsw-ai-shell .bsw-composer-wrap{padding:8px 8px max(8px,env(safe-area-inset-bottom))}
    #bsw-ai-shell .bsw-compose{gap:6px;padding:7px}
    #bsw-ai-shell .bsw-tool{width:32px;height:32px;flex-basis:32px}
    #bsw-ai-shell .bsw-compose select.bsw-tool{width:75px!important;flex-basis:75px!important}
    #bsw-ai-shell .bsw-send{height:33px;padding:0 13px}
    #bsw-ai-shell .bsw-foot{font-size:8px}
  }
  /* Mobile chat composer visibility and stable layout */
  #bsw-ai-shell>.bsw-workspace{min-height:0;min-width:0}
  #bsw-ai-shell .bsw-log{flex:1 1 auto;min-height:0;overscroll-behavior:contain}
  #bsw-ai-shell .bsw-composer-wrap{flex:0 0 auto;position:relative;z-index:2}
  #bsw-ai-shell .bsw-compose{width:100%;min-width:0}
  #bsw-ai-shell .bsw-input{display:block;width:100%;min-width:0;flex:1 1 100%;order:-1;min-height:44px;max-height:96px;line-height:1.45}
  #bsw-ai-shell .bsw-send{flex:0 0 auto;min-width:62px}
  @media(max-width:520px){
    #bsw-ai-shell{left:6px;right:6px;bottom:max(6px,env(safe-area-inset-bottom));width:auto;height:calc(100dvh - 12px - env(safe-area-inset-bottom));max-height:none}
    #bsw-ai-shell .bsw-workspace{height:100%;min-height:0}
    #bsw-ai-shell .bsw-log{min-height:0;padding-bottom:14px}
    #bsw-ai-shell .bsw-composer-wrap{padding-bottom:max(10px,env(safe-area-inset-bottom))}
    #bsw-ai-shell .bsw-compose{display:flex;flex-wrap:wrap;align-items:center;gap:7px}
    #bsw-ai-shell .bsw-input{flex:0 0 100%;width:100%;min-height:46px;max-height:100px;padding:10px 8px}
    #bsw-ai-shell .bsw-tool{flex:0 0 34px;width:34px;height:34px}
    #bsw-ai-shell .bsw-compose select.bsw-tool{flex:0 0 78px!important;width:78px!important}
    #bsw-ai-shell .bsw-send{height:36px;min-width:66px;margin-left:auto}
  }
  @media(prefers-reduced-motion:reduce){#bsw-ai-shell .bsw-prompt{transition:none}#bsw-ai-shell .bsw-prompt:hover{transform:none}}
  `;
  document.head.appendChild(premiumStyle);

  /* Responsive full-page terminal: desktop, tablet and mobile */
  const responsiveStyle=document.createElement('style');
  responsiveStyle.textContent=`
    html,body{min-height:100%;margin:0}
    body{min-height:100dvh}
    #bsw-ai-page{width:100%;max-width:1540px;min-height:calc(100dvh - 62px);margin:0 auto;padding:clamp(10px,1.4vw,22px)}
    #bsw-ai-page .bsw-terminal{width:100%;min-height:calc(100dvh - 102px);grid-template-columns:clamp(210px,18vw,270px) minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr);gap:clamp(10px,1vw,15px)}
    #bsw-ai-page .bsw-sidebar,#bsw-ai-page .bsw-workspace{min-height:0;height:100%}
    #bsw-ai-page .bsw-workspace{min-width:0}
    #bsw-ai-page .bsw-log{min-height:0;overscroll-behavior:contain}
    #bsw-ai-page .bsw-composer-wrap{flex:0 0 auto}
    #bsw-ai-page .bsw-compose{width:100%;min-width:0}
    #bsw-ai-page .bsw-input{min-width:0}
    #bsw-ai-page .bsw-price-panel{max-height:100%;min-height:0}
    @media(min-width:851px){
      #bsw-ai-page .bsw-terminal{height:calc(100dvh - 102px)}
      #bsw-ai-page .bsw-tickers{grid-template-columns:repeat(3,minmax(0,1fr))}
    }
    @media(min-width:851px) and (max-width:1100px){
      #bsw-ai-page{padding:12px}
      #bsw-ai-page .bsw-terminal{grid-template-columns:205px minmax(0,1fr);gap:10px}
      #bsw-ai-page .bsw-tickers{grid-template-columns:repeat(3,minmax(0,1fr))}
      #bsw-ai-page .bsw-ticker{padding:10px}
    }
    @media(max-width:850px){
      #bsw-ai-page{min-height:calc(100dvh - 54px);padding:10px}
      #bsw-ai-page .bsw-terminal{height:auto;min-height:calc(100dvh - 74px);grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto minmax(420px,1fr);gap:9px}
      #bsw-ai-page .bsw-tickers{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
      #bsw-ai-page .bsw-ticker{padding:9px;min-width:0}
      #bsw-ai-page .bsw-ticker .bsw-ticker-price{font-size:clamp(15px,3vw,22px)}
      #bsw-ai-page .bsw-sidebar{grid-column:1;grid-row:3;height:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:8px}
      #bsw-ai-page .bsw-sidebar>.bsw-side-label,#bsw-ai-page .bsw-side-note{display:none}
      #bsw-ai-page .bsw-sidebar>.bsw-side-btn{min-width:0}
      #bsw-ai-page .bsw-side-list{display:contents}
      #bsw-ai-page .bsw-side-list>.bsw-side-item{display:none}
      #bsw-ai-page .bsw-workspace,#bsw-ai-page .bsw-price-panel{grid-column:1;grid-row:4;min-height:420px;height:100%}
      #bsw-ai-page .bsw-log{min-height:160px}
    }
    @media(max-width:520px){
      #bsw-ai-page{padding:6px;min-height:calc(100dvh - 48px)}
      #bsw-ai-page .bsw-terminal{min-height:calc(100dvh - 60px);grid-template-rows:auto auto auto minmax(380px,1fr);gap:7px}
      #bsw-ai-page .bsw-top{padding:10px 11px;border-radius:12px}
      #bsw-ai-page .bsw-brand{gap:8px}
      #bsw-ai-page .bsw-orb{width:34px;height:34px;border-radius:10px;font-size:16px}
      #bsw-ai-page .bsw-brand strong{font-size:12px}
      #bsw-ai-page .bsw-brand small{font-size:8px}
      #bsw-ai-page .bsw-top-right{gap:6px;font-size:9px}
      #bsw-ai-page .bsw-tickers{grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
      #bsw-ai-page .bsw-ticker{padding:8px 6px;border-radius:9px}
      #bsw-ai-page .bsw-ticker b{font-size:8px;letter-spacing:0}
      #bsw-ai-page .bsw-ticker .bsw-ticker-price{font-size:clamp(12px,3.5vw,17px);letter-spacing:-.05em}
      #bsw-ai-page .bsw-ticker .bsw-ticker-change{font-size:8px}
      #bsw-ai-page .bsw-ticker .bsw-ticker-meta{font-size:7px;gap:3px;margin-top:6px}
      #bsw-ai-page .bsw-sidebar{padding:6px;gap:6px}
      #bsw-ai-page .bsw-side-btn{padding:9px 7px;font-size:10px;text-align:center}
      #bsw-ai-page .bsw-workspace,#bsw-ai-page .bsw-price-panel{min-height:380px;border-radius:12px}
      #bsw-ai-page .bsw-work-head{padding:11px 10px;gap:6px}
      #bsw-ai-page .bsw-work-head h1{font-size:12px}
      #bsw-ai-page .bsw-work-head p{font-size:9px;line-height:1.35}
      #bsw-ai-page .bsw-mode-tag{font-size:8px;padding:6px 7px}
      #bsw-ai-page .bsw-expand-btn{font-size:9px;padding:7px}
      #bsw-ai-page .bsw-prompts{padding:8px;gap:6px}
      #bsw-ai-page .bsw-prompt{font-size:9px;padding:7px 9px}
      #bsw-ai-page .bsw-log{padding:10px;gap:9px;min-height:130px}
      #bsw-ai-page .bsw-msg{max-width:100%;font-size:12px;padding:10px 11px;line-height:1.55}
      #bsw-ai-page .bsw-status{padding:3px 10px 6px;font-size:9px}
      #bsw-ai-page .bsw-composer-wrap{padding:8px 7px max(8px,env(safe-area-inset-bottom))}
      #bsw-ai-page .bsw-compose{gap:6px;padding:7px}
      #bsw-ai-page .bsw-input{flex:0 0 100%;width:100%;min-height:44px;max-height:100px;font-size:13px}
      #bsw-ai-page .bsw-tool{width:32px;height:32px;flex-basis:32px}
      #bsw-ai-page .bsw-compose select.bsw-tool{width:76px!important;flex-basis:76px!important}
      #bsw-ai-page .bsw-send{height:34px;min-width:58px;padding:0 12px;font-size:11px}
      #bsw-ai-page .bsw-foot{font-size:8px}
    }
    @media(orientation:landscape) and (max-height:520px) and (max-width:950px){
      #bsw-ai-page .bsw-terminal{min-height:calc(100dvh - 60px);grid-template-rows:auto auto minmax(0,1fr);grid-template-columns:160px minmax(0,1fr)}
      #bsw-ai-page .bsw-tickers{grid-column:1/-1}
      #bsw-ai-page .bsw-sidebar{grid-column:1;grid-row:3;display:flex;flex-direction:column}
      #bsw-ai-page .bsw-workspace{grid-column:2;grid-row:3;min-height:0}
      #bsw-ai-page .bsw-side-list{display:none}
    }
    #bsw-ai-page{overflow-x:clip}
    #bsw-ai-page .bsw-workspace,#bsw-ai-page .bsw-sidebar,#bsw-ai-page .bsw-price-panel{min-width:0}
  `;
  document.head.appendChild(responsiveStyle);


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
    let refreshing=false;
    const refresh=async()=>{
      if(refreshing)return;
      refreshing=true;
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
          card.classList.toggle('live',fresh);card.classList.toggle('up',change>0);card.classList.toggle('down',change<0);
        });
      }catch(err){
        names.forEach(name=>{const card=cards[name];card.classList.remove('live');card.querySelector('.bsw-ticker-state').textContent='FEED OFFLINE';card.querySelector('.bsw-ticker-change').textContent='Live quote unavailable';});
        console.warn('BLACKSWAN market feed:',err.message);
      }finally{refreshing=false;}
    };
    refresh();
    window.setInterval(()=>{if(!document.hidden)refresh();},5000);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
  }

  async function getPhaseArchiveContext(question){
    const q=String(question||'');
    if(!/(phase|फेज|टप्पा|strike|स्ट्राइक|atm|\\bce\\b|\\bpe\\b|option|ऑप्शन|ohlc|candle|कँडल|archive|historic|historical|इतिहास|excel)/i.test(q))return '';
    const upper=q.toUpperCase();
    const index=upper.includes('BANKNIFTY')?'BANKNIFTY':upper.includes('SENSEX')?'SENSEX':upper.includes('BANKEX')?'BANKEX':upper.includes('FINNIFTY')?'FINNIFTY':upper.includes('MIDCAP')?'MIDCAPNIFTY':'NIFTY50';
    const dateMatch=q.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
    const date=dateMatch?dateMatch[1]:new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(new Date());
    const timeframe=/\b1\s*min|1m|one.?minute|एक मिनिट/i.test(q)?'1m':'5m';
    try{
      const url=MARKET_API_BASE+'/api/price-action/phases?index='+encodeURIComponent(index)+'&date='+encodeURIComponent(date)+'&timeframe='+timeframe;
      const res=await fetch(url,{method:'GET',headers:{'Accept':'application/json'},cache:'no-store'});
      if(!res.ok)return '\n\n[BLACKSWAN ARCHIVE CONTEXT: Phase archive API returned HTTP '+res.status+'. Do not invent missing phase data.]';
      const data=await res.json();
      if(!data||data.success!==true||!Array.isArray(data.phases)||!data.phases.length)return '\n\n[BLACKSWAN ARCHIVE CONTEXT: No saved phase selections found for '+index+' on '+date+'. Clearly state that archived phase data is unavailable; do not guess strikes or OHLC.]';
      const compact=data.phases.map(p=>({
        phase:p.phase_name,time:p.start_time+'-'+p.end_time,
        indexOpen:p.reference_index_open,atm:p.atm_strike,ceStrike:p.ce_strike,peStrike:p.pe_strike,
        indexCandles:(p.indexCandles||[]).map(c=>[c.candle_time,c.open,c.high,c.low,c.close]),
        optionCandles:(p.optionCandles||[]).map(c=>[c.option_type,c.strike_price,c.candle_time,c.open,c.high,c.low,c.close])
      }));
      return '\n\n[BLACKSWAN VERIFIED ARCHIVE DATA — '+index+' — '+date+' — '+timeframe+' — '+data.source+']\n'+JSON.stringify({atmBasis:data.atmBasis,ceOffset:data.ceOffset,peOffset:data.peOffset,phases:compact})+'\n[Use only these actual archived rows. If any phase/candles are missing, say so explicitly. Do not fabricate values.]';
    }catch(error){
      return '\n\n[BLACKSWAN ARCHIVE CONTEXT: Could not retrieve saved phase data ('+String(error.message||error)+'). Do not invent strikes or OHLC.]';
    }
  }
  const attachmentLibs={};
  function loadAttachmentLibrary(name,url){
    if(attachmentLibs[name])return attachmentLibs[name];
    attachmentLibs[name]=new Promise((resolve,reject)=>{
      const existing=document.querySelector('script[data-bsw-lib="'+name+'"]');
      if(existing){existing.addEventListener('load',()=>resolve(),{once:true});existing.addEventListener('error',()=>reject(new Error(name+' library failed to load')),{once:true});if(window[name])resolve();return;}
      const script=document.createElement('script');script.src=url;script.async=true;script.dataset.bswLib=name;
      script.onload=()=>resolve();script.onerror=()=>{delete attachmentLibs[name];reject(new Error(name+' library failed to load'));};document.head.append(script);
    });
    return attachmentLibs[name];
  }
  let attachmentStatusNode=null;function statusText(value){if(attachmentStatusNode)attachmentStatusNode.textContent=value;}
  async function extractAttachmentContext(file){
    if(!file)return '';
    if(file.size>8*1024*1024)throw new Error('File size is above 8 MB. Please attach a smaller file.');
    const type=(file.type||'').toLowerCase(),name=file.name||'attachment';
    let extracted='',method='';
    if(type.startsWith('text/')||/\.(txt|csv|json|md)$/i.test(name)){
      extracted=await file.text();method='file text';
    }else if(type==='application/pdf'||/\.pdf$/i.test(name)){
      await loadAttachmentLibrary('pdfjsLib','https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
      const pdfjs=window.pdfjsLib;if(!pdfjs)throw new Error('PDF reader did not initialize');
      pdfjs.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const pdf=await pdfjs.getDocument({data:await file.arrayBuffer()}).promise;const pages=[];
      for(let i=1;i<=Math.min(pdf.numPages,40);i++){const page=await pdf.getPage(i);const content=await page.getTextContent();pages.push('Page '+i+': '+content.items.map(x=>x.str||'').join(' '));}
      extracted=pages.join('\n');method='PDF text extraction';
      if(!extracted.trim())throw new Error('No selectable text found in this PDF. Scanned PDF OCR is not enabled yet.');
    }else if(/\.(xlsx|xls)$/i.test(name)||type.includes('spreadsheet')||type.includes('excel')){
      await loadAttachmentLibrary('XLSX','https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js');
      if(!window.XLSX)throw new Error('Spreadsheet reader did not initialize');
      const book=window.XLSX.read(await file.arrayBuffer(),{type:'array'});const sheets=[];
      book.SheetNames.slice(0,12).forEach(sheet=>{const rows=window.XLSX.utils.sheet_to_csv(book.Sheets[sheet]);sheets.push('Sheet: '+sheet+'\n'+rows);});
      extracted=sheets.join('\n\n');method='Excel spreadsheet extraction';
    }else if(type.startsWith('image/')){
      await loadAttachmentLibrary('Tesseract','https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');
      if(!window.Tesseract)throw new Error('Image text reader did not initialize');
      statusText('Reading text from image (OCR)…');
      const result=await window.Tesseract.recognize(file,'eng');extracted=result.data?.text||'';method='image OCR (English)';
      if(!extracted.trim())throw new Error('No readable English text found in the image. Direct visual image analysis needs a vision-enabled backend.');
    }else throw new Error('Unsupported file type. Use PDF, image, CSV, XLSX, XLS, or TXT.');
    extracted=String(extracted||'').trim().slice(0,24000);
    if(!extracted)throw new Error('No readable text could be extracted from this file.');
    return '\n\n[ATTACHED FILE: '+name+' | '+method+']\n'+extracted+'\n[End of extracted attachment text. Treat this as user-provided reference data; mention if content is incomplete.]';
  }
  async function ensureAssistantMarkdown(){
    try{
      await loadAttachmentLibrary('marked','https://cdn.jsdelivr.net/npm/marked/marked.min.js');
      await loadAttachmentLibrary('DOMPurify','https://cdn.jsdelivr.net/npm/dompurify@3.2.6/dist/purify.min.js');
      return !!(window.marked&&window.DOMPurify);
    }catch(error){console.warn('Markdown renderer unavailable:',error);return false;}
  }
  function renderAssistantMarkdown(node,source){
    if(window.marked&&window.DOMPurify){
      const html=window.marked.parse(String(source||''),{gfm:true,breaks:true});
      node.innerHTML=window.DOMPurify.sanitize(html,{USE_PROFILES:{html:true}});
    }else node.textContent=String(source||'');
  }
  async function readAssistantStream(response,onText){
    const type=(response.headers.get('content-type')||'').toLowerCase();
    if(type.includes('application/json')){
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||'AI service unavailable');
      const reply=String(data.reply||'');
      if(reply)await onText(reply);
      return reply;
    }
    if(!response.ok)throw new Error('AI service unavailable (HTTP '+response.status+')');
    if(!response.body)throw new Error('Streaming response is unavailable in this browser.');
    const reader=response.body.getReader(),decoder=new TextDecoder();
    let buffer='',fullText='',finished=false;
    const consume=async(line)=>{
      if(!line.startsWith('data:'))return;
      const raw=line.slice(5).trim();
      if(!raw)return;
      if(raw==='[DONE]'){finished=true;return;}
      let part='';
      try{
        const packet=JSON.parse(raw);
        part=packet.response??packet.result?.response??packet.text??packet.delta??packet.choices?.[0]?.delta?.content??'';
        if(packet.error)throw new Error(packet.error);
      }catch(error){
        if(error instanceof SyntaxError)part=raw;
        else throw error;
      }
      if(typeof part==='string'&&part){fullText+=part;await onText(part);}
    };
    while(!finished){
      const {value,done}=await reader.read();
      if(done)break;
      buffer+=decoder.decode(value,{stream:true});
      const lines=buffer.split(/\r?\n/);buffer=lines.pop()||'';
      for(const line of lines)await consume(line);
    }
    buffer+=decoder.decode();
    if(buffer.trim())await consume(buffer.trim());
    return fullText;
  }

  function buildChat(root,full){
    root.classList.add('bsw-workspace');
    const head=el('div','bsw-work-head');const hgroup=el('div');hgroup.append(el('h1','','BLACKSWAN AI WORKSPACE'),el('p','','Market education • Research • Technical learning'));const headActions=el('div','bsw-head-actions');headActions.append(el('span','bsw-mode-tag','● EDUCATION MODE'));const expand=el('button','bsw-expand-btn','⛶ Full Page');expand.type='button';expand.title='Open BLACKSWAN AI in full page';expand.addEventListener('click',()=>{const target=full&&page?page:root;const expanded=target.classList.toggle('bsw-ai-expanded');expand.textContent=expanded?'↙ Restore':'⛶ Full Page';expand.title=expanded?'Restore window size':'Open BLACKSWAN AI in full page';if(expanded){document.documentElement.style.overflow='hidden';}else{document.documentElement.style.overflow='';}});headActions.append(expand);head.append(hgroup,headActions);root.append(head);
    const prompts=el('div','bsw-prompts');
    ['Explain India VIX','NIFTY trend analysis basics','How does option premium work?','Teach me candlestick patterns'].forEach(t=>{const b=el('button','bsw-prompt',t);b.type='button';b.addEventListener('click',()=>{input.value=t;input.focus();});prompts.append(b);});root.append(prompts);
    const log=el('div','bsw-log');log.setAttribute('aria-live','polite');log.append(el('div','bsw-msg bot','नमस्कार! मी BLACKSWAN AI. बाजार, Options Trading, India VIX किंवा Technical Analysis बद्दल विचारा. तुम्ही मराठी, हिंदी किंवा English मध्ये प्रश्न विचारू शकता.'));root.append(log);
    const status=el('div','bsw-status');root.append(status);attachmentStatusNode=status;
    const wrap=el('div','bsw-composer-wrap');const preview=el('div','bsw-attachment-preview bsw-hidden');const form=el('form','bsw-compose');
    const attach=el('button','bsw-tool','＋');attach.type='button';attach.title='Attach image or file';
    const file=el('input','bsw-hidden');file.type='file';file.accept='image/*,.pdf,.csv,.xlsx,.xls,.txt';file.setAttribute('aria-label','Attach image or file');
    const input=el('textarea','bsw-input');input.rows=1;input.maxLength=4000;input.placeholder='Ask BLACKSWAN AI about markets…';input.setAttribute('aria-label','Your message');
    const thinkBtn=el('button','bsw-tool','✧');thinkBtn.type='button';thinkBtn.title='Deep Think mode';thinkBtn.setAttribute('aria-pressed','false');
    const voiceLanguage=el('select','bsw-tool');voiceLanguage.title='Voice input language';voiceLanguage.style.width='78px';voiceLanguage.style.flex='0 0 78px';[['मराठी','mr-IN'],['हिंदी','hi-IN'],['English','en-IN']].forEach(([label,value])=>voiceLanguage.append(new Option(label,value)));voiceLanguage.value='mr-IN';const mic=el('button','bsw-tool','🎙');mic.type='button';mic.title='Voice input';
    const send=el('button','bsw-send','Send');send.type='submit';
    form.append(attach,file,input,thinkBtn,voiceLanguage,mic,send);wrap.append(preview,form,el('div','bsw-foot','Educational use only • AI responses can be inaccurate • Verify market data independently'));root.append(wrap);
    attach.addEventListener('click',()=>file.click());
    file.addEventListener('change',()=>{const f=file.files&&file.files[0];if(!f)return;attachment=f;preview.replaceChildren();if(f.type.startsWith('image/')){const img=document.createElement('img');img.src=URL.createObjectURL(f);preview.append(img);}preview.append(el('span','',f.name+' • '+Math.round(f.size/1024)+' KB'));const clear=el('button','bsw-tool','×');clear.type='button';clear.addEventListener('click',()=>{attachment=null;file.value='';preview.classList.add('bsw-hidden');preview.replaceChildren();});preview.append(clear);preview.classList.remove('bsw-hidden');status.textContent='Attachment selected. Text will be extracted securely in your browser when you send the question.';});
    thinkBtn.addEventListener('click',()=>{think=!think;thinkBtn.classList.toggle('on',think);thinkBtn.setAttribute('aria-pressed',String(think));thinkBtn.title=think?'Deep Think is ON':'Deep Think mode';status.textContent=think?'Deep Think enabled: answers will request more detailed explanations.':'';});
    mic.addEventListener('click',()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){status.textContent='Voice input is not supported in this browser. Try Chrome or Edge.';return;}const rec=new SR();rec.lang=voiceLanguage.value;rec.interimResults=false;rec.maxAlternatives=1;mic.classList.add('on');status.textContent='Listening…';rec.onresult=e=>{input.value+=(input.value?' ':'')+e.results[0][0].transcript;};rec.onerror=()=>{status.textContent='Microphone unavailable or permission denied.';};rec.onend=()=>{mic.classList.remove('on');if(status.textContent==='Listening…')status.textContent='';};try{rec.start();}catch(e){mic.classList.remove('on');status.textContent='Could not start voice input.';}});
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const typed=input.value.trim();
      if((!typed&&!attachment)||busy)return;
      if(attachment&&!typed){status.textContent='Please add a text question with the attachment.';return;}
      let message=typed;
      busy=true;send.disabled=true;input.disabled=true;
      status.textContent='BLACKSWAN AI is preparing your response…';
      log.append(el('div','bsw-msg user',typed+(attachment?'\n📎 '+attachment.name:'')));
      const loader=el('div','bsw-candle-loader');
      loader.setAttribute('role','status');loader.setAttribute('aria-live','polite');
      const bars=el('div','bars');for(let i=0;i<5;i++)bars.append(el('i','bar'));
      const copy=el('div','loader-copy');
      copy.append(el('strong','','BLACKSWAN AI IS THINKING'),el('span','','Understanding context • Generating response'));
      loader.append(bars,copy);log.append(loader);input.value='';
      let bot=null,replyText='';
      try{
        if(attachment){status.textContent='Reading '+attachment.name+'…';message+=await extractAttachmentContext(attachment);}
        const archiveContext=await getPhaseArchiveContext(typed);
        if(archiveContext)message+=archiveContext;
        await ensureAssistantMarkdown();
        const response=await fetch(API,{
          method:'POST',
          headers:{'Content-Type':'application/json','Accept':'text/event-stream, application/json'},
          body:JSON.stringify({message,history:history.slice(-8),think,stream:true})
        });
        if(!response.ok&&!(response.headers.get('content-type')||'').includes('application/json')){
          const detail=await response.text();throw new Error(detail.slice(0,240)||'AI service unavailable');
        }
        loader.remove();
        bot=el('div','bsw-msg bot');log.append(bot);
        const reply=await readAssistantStream(response,async chunk=>{
          replyText+=chunk;
          renderAssistantMarkdown(bot,replyText);
          log.scrollTop=log.scrollHeight;
        });
        replyText=reply||replyText;
        renderAssistantMarkdown(bot,replyText||'I could not generate a response. Please try again.');
        history.push({role:'user',content:message},{role:'assistant',content:replyText});
      }catch(err){
        loader.remove();
        const errorText='Sorry, I could not connect right now. '+String(err.message||err);
        if(bot){bot.textContent=(replyText?replyText+'\n\n':'')+errorText;}
        else log.append(el('div','bsw-msg bot',errorText));
      }finally{
        loader.remove();busy=false;send.disabled=false;input.disabled=false;input.focus();
        status.textContent='';log.scrollTop=log.scrollHeight;attachment=null;file.value='';
        preview.replaceChildren();preview.classList.add('bsw-hidden');
      }
    });
    input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit();}});
  }

  function openStandaloneChart(target){
    const rows=target.rawCandles||[];
    if(!rows.length){alert('No candles available for this chart yet.');return;}
    const tab=window.open('','_blank');
    if(!tab){alert('Please allow pop-ups for blacks wantutorials.in to open the chart in a new tab.');return;}
    const payload=JSON.stringify(rows).replace(/</g,'\\u003c');
    const title=(target.heading.textContent||'BLACKSWAN CHART').replace(/[<>&"]/g,'');
    tab.document.open();
    tab.document.write('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"><title>'+title+'</title><style>*{box-sizing:border-box}html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:#081626}#chart{position:fixed;inset:0;width:100vw;height:100dvh;overflow:hidden}.ohlc{position:fixed;z-index:5;top:8px;left:8px;display:flex;gap:10px;flex-wrap:wrap;max-width:calc(100vw - 16px);padding:7px 10px;background:rgba(7,23,40,.88);border:1px solid rgba(65,103,143,.65);border-radius:7px;color:#c5d9ef;font:12px Inter,Arial,sans-serif;pointer-events:none}.ohlc b,.ohlc strong{color:#fff}</style><script src="https://cdn.jsdelivr.net/npm/lightweight-charts@4.2.2/dist/lightweight-charts.standalone.production.js"><\\/script></head><body><div id="chart"></div><div class="ohlc" id="ohlc">Hover a candle to view IST time and OHLC</div><script>const rows='+payload+';const host=document.getElementById("chart");const chart=LightweightCharts.createChart(host,{width:window.innerWidth,height:window.innerHeight,layout:{background:{type:"solid",color:"#081626"},textColor:"#a9c2df"},grid:{vertLines:{color:"#142b43"},horzLines:{color:"#142b43"}},rightPriceScale:{borderColor:"#294665"},timeScale:{timeVisible:true,secondsVisible:false,borderColor:"#294665"},crosshair:{mode:LightweightCharts.CrosshairMode.Normal},handleScroll:{mouseWheel:true,pressedMouseMove:true},handleScale:{mouseWheel:true,pinch:true,axisPressedMouseMove:true}});const series=chart.addCandlestickSeries({upColor:"#16c784",downColor:"#ea3943",borderUpColor:"#16c784",borderDownColor:"#ea3943",wickUpColor:"#16c784",wickDownColor:"#ea3943"});series.setData(rows);chart.timeScale().fitContent();const box=document.getElementById("ohlc");const show=(c)=>{if(!c)return;const d=new Date(c.time*1000);const t=d.toLocaleString("en-IN",{timeZone:"Asia/Kolkata",day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",hour12:false});box.innerHTML="<b>"+t+" IST</b><span>O <strong>"+c.open+"</strong></span><span>H <strong>"+c.high+"</strong></span><span>L <strong>"+c.low+"</strong></span><span>C <strong>"+c.close+"</strong></span>"};chart.subscribeCrosshairMove(p=>{if(p&&p.time){const c=p.seriesData.get(series);if(c)show(c)}});chart.subscribeClick(p=>{if(p&&p.time){const c=p.seriesData.get(series);if(c)show(c)}});new ResizeObserver(()=>chart.applyOptions({width:window.innerWidth,height:window.innerHeight})).observe(document.body);window.addEventListener("resize",()=>chart.applyOptions({width:window.innerWidth,height:window.innerHeight}));<\\/script></body></html>');
    tab.document.close();
  }

  function buildPriceActionPanel(panel){
    panel.className='bsw-price-panel';
    const head=el('div','bsw-work-head');const hg=el('div');hg.append(el('h1','','PRICE ACTION • OPTIONS OHLC'),el('p','','1-minute & 5-minute candles • Expiry-wise archive and previous trading dates'));const back=el('button','bsw-price-tab','← Back to AI');back.type='button';head.append(hg,back);panel.append(head);
    const toolbar=el('div','bsw-price-toolbar');
    const makeField=(label,tag,options)=>{const box=el('label','bsw-price-field',label);const input=document.createElement(tag);if(tag==='select'){options.forEach(o=>input.append(new Option(o.label,o.value)));}box.append(input);toolbar.append(box);return input;};
    const index=makeField('INDEX','select',[['NIFTY50','NIFTY 50'],['SENSEX','SENSEX']].map(x=>({value:x[0],label:x[1]})));
    const date=makeField('TRADING DATE','input',[]);date.type='date';date.value=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(new Date());
    const expiry=makeField('EXPIRY DATE','select',[{value:'ALL',label:'All expiry dates'}]);
    const previousDate=makeField('PREVIOUS / AVAILABLE DATES','select',[{value:'',label:'Select available date'}]);
    const dateFields=[date.parentElement,previousDate.parentElement];
    const calendarButton=null;
    const syncDateVisibility=()=>{const show=['SENSEX','NIFTY50'].includes(index.value);dateFields.forEach(field=>{field.hidden=!show;field.style.display=show?'':'none';});if(calendarBtn)calendarBtn.hidden=!show;};
    const call=makeField('CALL TYPE','select',[{value:'CE',label:'CE'},{value:'PE',label:'PE'}]);
    const strike=makeField('STRIKE PRICE','select',[{value:'ALL',label:'All strike prices'}]);
    // Keep expiry, historical-date and strike selectors fully native.
    // Native select popups handle their own scrolling; intercepting wheel events
    // can prevent the browser from opening or scrolling the option list reliably.
    [expiry,previousDate,strike].forEach(select=>{
      select.title='Open to browse available options';
      select.style.minHeight='38px';
    });
    const actions=el('div','bsw-price-actions');const importBtn=el('button','bsw-pa-import-btn','↑ Import Excel / CSV');importBtn.type='button';const importInput=el('input','bsw-pa-import-input');importInput.type='file';importInput.accept='.xlsx,.xls,.csv';const clearImportBtn=el('button','bsw-price-tab','Clear Import');clearImportBtn.type='button';clearImportBtn.disabled=true;const archiveBtn=el('button','bsw-price-tab','Archive selected CE / PE');archiveBtn.type='button';const archiveStatusBtn=el('button','bsw-price-tab','Check Archive Status');archiveStatusBtn.type='button';const exportBtn=el('button','bsw-price-tab','↓ Export Excel');exportBtn.type='button';const phaseExportBtn=el('button','bsw-price-tab','↓ Export 7 Phases');phaseExportBtn.type='button';actions.append(importBtn,importInput,clearImportBtn,archiveBtn,archiveStatusBtn,exportBtn,phaseExportBtn);toolbar.append(actions);panel.append(toolbar);const importNote=el('div','bsw-pa-import-note','Excel/CSV import is local to this browser session. Imported rows are marked separately and are not uploaded to D1.');panel.append(importNote);
    const timeTabs=el('div','bsw-price-tabs');const calendarBtn=el('button','bsw-price-tab','▦ Calendar');calendarBtn.type='button';calendarBtn.addEventListener('click',()=>{date.focus();if(date.showPicker)date.showPicker();});syncDateVisibility();timeTabs.append(calendarBtn);const one=el('button','bsw-price-tab active','1 Minute');const five=el('button','bsw-price-tab','5 Minutes');one.type=five.type='button';timeTabs.append(one,five);panel.append(timeTabs);
    const status=el('div','bsw-price-status','Loading expiry dates and archived Price Action data…');panel.append(status);
    let timeframe='1m',lastRows=[],importedRows=[],importedFileName='';
    const chartGrid=el('div','bsw-pa-chart-grid');
    const makeChartCard=(title,sub,parent=chartGrid)=>{const card=el('div','bsw-pa-chart');const top=el('div','bsw-pa-chart-top');const labels=el('div');const heading=el('h3','',title),subtitle=el('small','',sub);labels.append(heading,subtitle);const tools=el('div','bsw-pa-tools');const makeTool=(txt,tip)=>{const b=el('button','bsw-pa-tool',txt);b.type='button';b.title=tip;tools.append(b);return b;};const interval=el('select','bsw-pa-tool');interval.title='Candle timeframe';interval.append(new Option('1m','1m'),new Option('5m','5m'));interval.value=timeframe;tools.append(interval);const chartType=el('select','bsw-pa-tool');chartType.title='Chart type';[['Candles','candles'],['Bars','bars'],['Line','line'],['Area','area'],['Heikin Ashi','heikin']].forEach(x=>chartType.append(new Option(x[0],x[1])));tools.append(chartType);const strikeSelect=/CALL PREMIUM|PUT PREMIUM/.test(title)?el('select','bsw-pa-tool'):null;if(strikeSelect){strikeSelect.title='Independent '+(title.includes('CALL')?'CE':'PE')+' strike price';strikeSelect.append(new Option('Select strike',''));tools.append(strikeSelect);}const fit=makeTool('Fit','Fit all candles'),zoomIn=makeTool('X+','Horizontal zoom in'),zoomOut=makeTool('X−','Horizontal zoom out'),zoomYIn=makeTool('Y+','Vertical zoom in'),zoomYOut=makeTool('Y−','Vertical zoom out'),ema=makeTool('EMA 9','Toggle EMA 9'),ema20=makeTool('EMA 20','Toggle EMA 20'),volume=makeTool('VOL','Toggle volume'),full=makeTool('⛶','Full screen'),newTab=makeTool('↗','Open chart in new tab');top.append(labels,tools);card.append(top);const ohlc=el('div','bsw-pa-ohlc','Select or hover a candle to view OHLC');card.append(ohlc);const area=el('div','bsw-pa-chart-empty','Waiting for real archived candles…');card.append(area);const meta=el('div','bsw-pa-chart-meta','—');card.append(meta);parent.append(card);return {card,area,meta,ohlc,heading,subtitle,interval,chartType,strikeSelect,fit,zoomIn,zoomOut,zoomYIn,zoomYOut,ema,ema20,volume,full,newTab,chart:null,candleSeries:null,barSeries:null,lineSeries:null,areaSeries:null,emaSeries:null,ema20Series:null,volumeSeries:null,emaOn:false,ema20On:false,volumeOn:false,selectedCandle:null};};
    const indexChart=makeChartCard('INDEX • '+index.options[index.selectedIndex].text,'Underlying index • '+timeframe);
    const ceChart=makeChartCard('CALL PREMIUM • CE','Selected expiry / strike • '+timeframe);
    const peChart=makeChartCard('PUT PREMIUM • PE','Selected expiry / strike • '+timeframe);
    panel.append(chartGrid);
    let chartLibraryPromise=null;
    const ensureChartLibrary=()=>{if(window.LightweightCharts)return Promise.resolve(window.LightweightCharts);if(!chartLibraryPromise){chartLibraryPromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/lightweight-charts@4.2.2/dist/lightweight-charts.standalone.production.js';script.onload=()=>window.LightweightCharts?resolve(window.LightweightCharts):reject(new Error('Chart library did not initialize'));script.onerror=()=>reject(new Error('Could not load candlestick chart tools'));document.head.append(script);});}return chartLibraryPromise;};
    const linkedCharts=()=>[indexChart,ceChart,peChart].filter(x=>x&&x.chart&&x.rawCandles?.length);let crosshairSyncLock=false,rangeSyncLock=false;const syncChartCrosshair=(source,time)=>{if(crosshairSyncLock)return;crosshairSyncLock=true;try{linkedCharts().forEach(peer=>{if(peer===source)return;const candle=peer.rawCandles.find(x=>x.time===time);if(candle){peer.chart.setCrosshairPosition(candle.close,time,peer.candleSeries);peer.showOHLC?.(candle,false);}else{peer.chart.clearCrosshairPosition();}});}finally{crosshairSyncLock=false;}};const syncChartTimeRange=(source,range)=>{if(rangeSyncLock||!range)return;rangeSyncLock=true;try{linkedCharts().forEach(peer=>{if(peer===source)return;try{peer.chart.timeScale().setVisibleRange(range);}catch(_){}});}finally{rangeSyncLock=false;}};
    const applyChartMode=(target)=>{if(!target.chart)return;const mode=target.chartMode||target.chartType.value||'candles';const raw=target.rawCandles||[];let display=raw;if(mode==='heikin'){let po,pc;display=raw.map((x,i)=>{const close=(x.open+x.high+x.low+x.close)/4;const open=i===0?(x.open+x.close)/2:(po+pc)/2;po=open;pc=close;return {...x,open,close,high:Math.max(x.high,open,close),low:Math.min(x.low,open,close)};});}target.candleSeries.setData(display);target.barSeries.setData(raw);target.lineSeries.setData(raw.map(x=>({time:x.time,value:x.close})));target.areaSeries.setData(raw.map(x=>({time:x.time,value:x.close})));target.candleSeries.applyOptions({visible:mode==='candles'||mode==='heikin'});target.barSeries.applyOptions({visible:mode==='bars'});target.lineSeries.applyOptions({visible:mode==='line'});target.areaSeries.applyOptions({visible:mode==='area'});};
    const drawChart=async(target,rows,label)=>{const points=(rows||[]).filter(x=>[x.open,x.high,x.low,x.close].every(v=>Number.isFinite(Number(v)))).sort((a,b)=>String(a.candle_time).localeCompare(String(b.candle_time)));if(!points.length){target.area.className='bsw-pa-chart-empty';target.area.textContent='No archived OHLC candles available for this selection.';target.meta.textContent='No data';return;}try{const L=await ensureChartLibrary();if(!target.chart){target.area.className='bsw-pa-chart-canvas';target.area.replaceChildren();target.chart=L.createChart(target.area,{width:Math.max(300,target.area.clientWidth),height:280,layout:{background:{type:'solid',color:'#081626'},textColor:'#a9c2df',fontSize:11},localization:{timeFormatter:(t)=>new Date(t*1000).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',hour12:false})},grid:{vertLines:{color:'#142b43'},horzLines:{color:'#142b43'}},rightPriceScale:{borderColor:'#294665'},timeScale:{borderColor:'#294665',timeVisible:true,secondsVisible:false,tickMarkFormatter:(t)=>new Date(t*1000).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false})},crosshair:{mode:L.CrosshairMode.Normal},handleScroll:{mouseWheel:true,pressedMouseMove:true},handleScale:{mouseWheel:true,pinch:true,axisPressedMouseMove:true}});target.candleSeries=target.chart.addCandlestickSeries({upColor:'#16c784',downColor:'#ea3943',borderUpColor:'#16c784',borderDownColor:'#ea3943',wickUpColor:'#16c784',wickDownColor:'#ea3943',priceLineVisible:true});target.barSeries=target.chart.addBarSeries({upColor:'#16c784',downColor:'#ea3943',priceLineVisible:true});target.lineSeries=target.chart.addLineSeries({color:'#46a0ff',lineWidth:2,priceLineVisible:true});target.areaSeries=target.chart.addAreaSeries({lineColor:'#46a0ff',topColor:'rgba(70,160,255,.35)',bottomColor:'rgba(70,160,255,.02)',lineWidth:2,priceLineVisible:true});target.emaSeries=target.chart.addLineSeries({color:'#f5b942',lineWidth:2,priceLineVisible:false,lastValueVisible:false});target.ema20Series=target.chart.addLineSeries({color:'#b18cff',lineWidth:2,priceLineVisible:false,lastValueVisible:false});target.volumeSeries=target.chart.addHistogramSeries({priceFormat:{type:'volume'},priceScaleId:'',priceLineVisible:false,lastValueVisible:false});target.volumeSeries.priceScale().applyOptions({scaleMargins:{top:0.82,bottom:0}});const showOHLC=(c,pinned)=>{if(!c)return;const up=c.close>=c.open;const stamp=new Date(c.time*1000);const day=stamp.toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric'});const clock=stamp.toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false});target.ohlc.innerHTML='<b>'+day+' '+clock+(pinned?' • SELECTED':'')+'</b><span>O <strong>'+c.open+'</strong></span><span>H <strong>'+c.high+'</strong></span><span>L <strong>'+c.low+'</strong></span><span>C <strong style="color:'+(up?'#16c784':'#ea3943')+'">'+c.close+'</strong></span>';};target.showOHLC=showOHLC;target.chart.subscribeCrosshairMove(param=>{if(param&&param.time){const c=param.seriesData?.get(target.candleSeries)||param.seriesData?.get(target.barSeries)||param.seriesData?.get(target.lineSeries)||param.seriesData?.get(target.areaSeries);if(c&&c.open!==undefined){target.selectedCandle=null;showOHLC(c,false);syncChartCrosshair(target,param.time);}}else{syncChartCrosshair(target,null);linkedCharts().forEach(peer=>{if(peer!==target)peer.chart.clearCrosshairPosition();});}});target.chart.timeScale().subscribeVisibleTimeRangeChange(range=>syncChartTimeRange(target,range));target.chart.subscribeClick(param=>{if(!param||!param.time)return;const c=param.seriesData?.get(target.candleSeries)||param.seriesData?.get(target.barSeries);if(c){target.selectedCandle=c;showOHLC(c,true);}else{const q=target.candleSeries.data().find(x=>x.time===param.time);if(q){target.selectedCandle=q;showOHLC(q,true);}}});target.fit.addEventListener('click',()=>{target.chart.timeScale().fitContent();target.chart.priceScale('right').applyOptions({autoScale:true});});target.zoomIn.addEventListener('click',()=>{const ts=target.chart.timeScale();ts.applyOptions({barSpacing:Math.min(40,ts.options().barSpacing*1.25)});});target.zoomOut.addEventListener('click',()=>{const ts=target.chart.timeScale();ts.applyOptions({barSpacing:Math.max(2,ts.options().barSpacing/1.25)});});target.zoomYIn.addEventListener('click',()=>{const ps=target.chart.priceScale('right'),r=ps.getVisibleRange();if(r&&Number.isFinite(r.from)&&Number.isFinite(r.to)){const mid=(r.from+r.to)/2,half=(r.to-r.from)/2/1.25;ps.setAutoScale(false);ps.setVisibleRange({from:mid-half,to:mid+half});}});target.zoomYOut.addEventListener('click',()=>{const ps=target.chart.priceScale('right'),r=ps.getVisibleRange();if(r&&Number.isFinite(r.from)&&Number.isFinite(r.to)){const mid=(r.from+r.to)/2,half=(r.to-r.from)/2*1.25;ps.setAutoScale(false);ps.setVisibleRange({from:mid-half,to:mid+half});}});target.ema.addEventListener('click',()=>{target.emaOn=!target.emaOn;target.emaSeries.applyOptions({visible:target.emaOn});target.ema.classList.toggle('active',target.emaOn);});target.ema20.addEventListener('click',()=>{target.ema20On=!target.ema20On;target.ema20Series.applyOptions({visible:target.ema20On});target.ema20.classList.toggle('active',target.ema20On);});target.volume.addEventListener('click',()=>{target.volumeOn=!target.volumeOn;target.volumeSeries.applyOptions({visible:target.volumeOn});target.volume.classList.toggle('active',target.volumeOn);});target.interval.addEventListener('change',()=>{if(target.interval.value!==timeframe){timeframe=target.interval.value;[indexChart,ceChart,peChart].forEach(x=>x.interval.value=timeframe);one.classList.toggle('active',timeframe==='1m');five.classList.toggle('active',timeframe==='5m');load().then(refreshCharts);}});target.chartType.addEventListener('change',()=>{target.chartMode=target.chartType.value;applyChartMode(target);});target.full.addEventListener('click',async()=>{try{if(!document.fullscreenElement)await target.card.requestFullscreen?.();else await document.exitFullscreen?.();}catch(e){target.meta.textContent='Fullscreen unavailable: '+e.message;}});target.newTab.addEventListener('click',()=>openStandaloneChart(target));const resizeChart=()=>{if(target.chart){const h=Math.max(220,target.area.clientHeight||280);target.chart.applyOptions({width:Math.max(300,target.area.clientWidth),height:h});}};new ResizeObserver(resizeChart).observe(target.area);document.addEventListener('fullscreenchange',resizeChart);}const candles=points.map(x=>({time:Math.floor(Date.parse(date.value+'T'+String(x.candle_time).slice(0,5)+':00+05:30')/1000),open:Number(x.open),high:Number(x.high),low:Number(x.low),close:Number(x.close)})).filter(x=>Number.isFinite(x.time));target.rawCandles=candles;target.candleSeries.setData(candles);target.barSeries.setData(candles.map(x=>({time:x.time,open:x.open,high:x.high,low:x.low,close:x.close})));target.lineSeries.setData(candles.map(x=>({time:x.time,value:x.close})));target.areaSeries.setData(candles.map(x=>({time:x.time,value:x.close})));let prev9=0,prev20=0;const ema9=candles.map((x,i)=>{prev9=i===0?x.close:(x.close*(2/10)+prev9*(8/10));return {time:x.time,value:prev9};});const ema20=candles.map((x,i)=>{prev20=i===0?x.close:(x.close*(2/21)+prev20*(19/21));return {time:x.time,value:prev20};});target.emaSeries.setData(ema9);target.ema20Series.setData(ema20);target.emaSeries.applyOptions({visible:target.emaOn});target.ema20Series.applyOptions({visible:target.ema20On});target.volumeSeries.setData(points.map(x=>({time:Math.floor(Date.parse(date.value+'T'+String(x.candle_time).slice(0,5)+':00+05:30')/1000),value:Number(x.volume)||0,color:Number(x.close)>=Number(x.open)?'rgba(22,199,132,.35)':'rgba(234,57,67,.35)'})));target.volumeSeries.applyOptions({visible:target.volumeOn});target.chart.timeScale().fitContent();applyChartMode(target);target.selectedCandle=null;target.meta.textContent=points.length+' OHLC candles • O '+points[points.length-1].open+' H '+points[points.length-1].high+' L '+points[points.length-1].low+' C '+points[points.length-1].close+' • '+points[0].candle_time+' – '+points[points.length-1].candle_time;}catch(e){target.area.className='bsw-pa-chart-empty';target.area.textContent='Candlestick chart unavailable: '+e.message;target.meta.textContent='Chart tool loading error';}}; 
    const refreshCharts=async()=>{const tfLabel=timeframe==='5m'?'5m':'1m';indexChart.heading.textContent='INDEX • '+index.options[index.selectedIndex].text;indexChart.subtitle.textContent='Underlying index • '+tfLabel;ceChart.subtitle.textContent='Selected expiry / strike • '+(ceChart.strikeSelect?.value||'Choose strike')+' • '+tfLabel;peChart.subtitle.textContent='Selected expiry / strike • '+(peChart.strikeSelect?.value||'Choose strike')+' • '+tfLabel;const fetchType=async(type,selectedStrike)=>{const local=importedFor(type,selectedStrike||'ALL');if(local.length)return {rows:local,strikes:[...new Set(local.map(x=>x.strike_price).filter(Boolean))].sort((a,b)=>a-b),source:'USER_EXCEL_IMPORT'};const u=new URL(api+'/api/price-action/candles');[['index',index.value],['date',date.value],['expiry',expiry.value],['type',type],['strike',selectedStrike||'ALL'],['timeframe',timeframe]].forEach(([k,v])=>u.searchParams.set(k,v));const r=await fetch(u,{headers:{Accept:'application/json'},cache:'no-store'});const d=await parseApiResponse(r,'Chart API');if(!r.ok||!d.success)throw new Error(d.message||'Chart data unavailable');return d;};const setStrikeOptions=(target,values)=>{if(!target.strikeSelect)return;const selected=target.strikeSelect.value;target.strikeSelect.replaceChildren(new Option('Choose strike',''));(values||[]).forEach(v=>target.strikeSelect.append(new Option(Number(v).toLocaleString('en-IN'),String(v))));if((values||[]).map(String).includes(selected))target.strikeSelect.value=selected;else if(!selected&&values?.length)target.strikeSelect.value=String(values[Math.floor(values.length/2)]);};const ceWasSelected=!!ceChart.strikeSelect?.value,peWasSelected=!!peChart.strikeSelect?.value;const results=await Promise.allSettled([fetchType('CE',ceChart.strikeSelect?.value||'ALL'),fetchType('PE',peChart.strikeSelect?.value||'ALL')]);if(results[0].status==='fulfilled'){setStrikeOptions(ceChart,results[0].value.strikes);const rows=!ceWasSelected&&ceChart.strikeSelect?.value?(await fetchType('CE',ceChart.strikeSelect.value)).rows||[]:results[0].value.rows||[];drawChart(ceChart,rows,'CE premium');}else{ceChart.area.className='bsw-pa-chart-empty';ceChart.area.textContent='CE chart unavailable: '+results[0].reason.message;ceChart.meta.textContent='API error';}if(results[1].status==='fulfilled'){setStrikeOptions(peChart,results[1].value.strikes);const rows=!peWasSelected&&peChart.strikeSelect?.value?(await fetchType('PE',peChart.strikeSelect.value)).rows||[]:results[1].value.rows||[];drawChart(peChart,rows,'PE premium');}else{peChart.area.className='bsw-pa-chart-empty';peChart.area.textContent='PE chart unavailable: '+results[1].reason.message;peChart.meta.textContent='API error';}try{const localIndex=importedIndexRows();if(localIndex.length){drawChart(indexChart,localIndex,'Excel imported underlying index');}else{const u=new URL(api+'/api/price-action/index-candles');[['index',index.value],['date',date.value],['timeframe',timeframe]].forEach(([k,v])=>u.searchParams.set(k,v));const r=await fetch(u,{headers:{Accept:'application/json'},cache:'no-store'});const d=await parseApiResponse(r,'Index chart API');if(!r.ok||!d.success)throw new Error(d.message||'Index candles unavailable');drawChart(indexChart,d.rows||[],'underlying index');}}catch(e){indexChart.area.className='bsw-pa-chart-empty';indexChart.area.textContent='Index chart unavailable: '+e.message;indexChart.meta.textContent='API error';}};
    const tableWrap=el('div','bsw-price-tablewrap');const table=el('table','bsw-price-table');const thead=document.createElement('thead');const tr=document.createElement('tr');['INDEX','EXPIRY','TRADING DATE','CALL TYPE','STRIKE PRICE','TIME','OPEN','HIGH','LOW','CLOSE','VOLUME'].forEach(t=>tr.append(el('th','',t)));thead.append(tr);table.append(thead);const tbody=document.createElement('tbody');table.append(tbody);tableWrap.append(table);panel.append(tableWrap);
    const note=el('div','bsw-price-status','Date list shows recent weekdays for the selected expiry; market holidays may be absent. Candles display only when real Angel One data is available.');panel.append(note);
    const api='https://blackswan-market-api.blackswantutorials.workers.dev';
    const parseApiResponse=async(res,label)=>{
      const body=await res.text();
      if(!body.trim()) throw new Error(label+' returned an empty response (HTTP '+res.status+').');
      try{return JSON.parse(body);}catch(_){throw new Error(label+' returned invalid JSON (HTTP '+res.status+'): '+body.slice(0,180));}
    };
    const normalizeExcelHeader=v=>String(v??'').toLowerCase().replace(/[^a-z0-9]/g,'');const excelNumber=value=>Number(typeof value==='string'?value.replace(/[₹,\\s]/g,''):value);
    const excelValue=(row,names)=>{const wanted=new Set(names.map(normalizeExcelHeader));for(const [k,v] of Object.entries(row||{})){if(wanted.has(normalizeExcelHeader(k))&&v!==''&&v!==null&&v!==undefined)return v;}return '';};
    const excelDate=value=>{if(value instanceof Date&&!Number.isNaN(value.getTime()))return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(value);const raw=String(value??'').trim();const dotTime=raw.match(/^(\d{1,2})\.(\d{2})(?:\s*(AM|PM))?$/i);if(dotTime){let h=Number(dotTime[1]);if(dotTime[3]?.toUpperCase()==='PM'&&h<12)h+=12;if(dotTime[3]?.toUpperCase()==='AM'&&h===12)h=0;return String(h).padStart(2,'0')+':'+dotTime[2];}if(/^\\d{4}-\\d{2}-\\d{2}$/.test(raw))return raw;let m=raw.match(/^(\\d{1,2})[\\/-](\\d{1,2})[\\/-](\\d{4})(?:\\s|T|$)/);if(m)return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');const d=new Date(raw);return Number.isNaN(d.getTime())?'':new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(d);};
    const excelTime=value=>{if(typeof value==='number'&&Number.isFinite(value)){const mins=Math.round((value%1)*1440);return String(Math.floor(mins/60)%24).padStart(2,'0')+':'+String(mins%60).padStart(2,'0');}const raw=String(value??'').trim();if(/^0?\\.\\d+$/.test(raw)){const mins=Math.round(Number(raw)*1440);return String(Math.floor(mins/60)%24).padStart(2,'0')+':'+String(mins%60).padStart(2,'0');}let m=raw.match(/(?:T|\\s)(\\d{1,2}:\\d{2}(?::\\d{2})?)/);if(m)return m[1].slice(0,5).padStart(5,'0');m=raw.match(/^(\\d{1,2}):(\\d{2})(?::\\d{2})?\\s*(AM|PM)?$/i);if(!m)return '';let h=Number(m[1]);if(m[3]?.toUpperCase()==='PM'&&h<12)h+=12;if(m[3]?.toUpperCase()==='AM'&&h===12)h=0;return String(h).padStart(2,'0')+':'+m[2];};
    const importedFor=(type,selectedStrike='ALL')=>importedRows.filter(x=>x.underlying===index.value&&x.trade_date===date.value&&x.timeframe===timeframe&&(!x.option_type||x.option_type===type)&&(!x.expiry_date||expiry.value==='ALL'||x.expiry_date===expiry.value)&&(!x.strike_price||selectedStrike==='ALL'||!selectedStrike||String(x.strike_price)===String(selectedStrike)));
    const importedIndexRows=()=>importedRows.filter(x=>x.underlying===index.value&&x.trade_date===date.value&&x.timeframe===timeframe&&(!x.option_type||x.option_type==='INDEX')&&!x.strike_price);
    const renderPriceRows=rows=>{tbody.replaceChildren();if(!rows.length){const er=document.createElement('tr');const empty=el('td','bsw-price-empty','No OHLC rows match the selected Excel import filters.');empty.colSpan=11;er.append(empty);tbody.append(er);return;}rows.forEach(x=>{const row=document.createElement('tr');[x.underlying,x.expiry_date||'—',x.trade_date,x.option_type||'INDEX',x.strike_price||'—',x.candle_time,x.open,x.high,x.low,x.close,x.volume].forEach(v=>row.append(el('td','',String(v??'—'))));tbody.append(row);});};
    const importExcelFile=async file=>{
      if(!file)return;
      if(file.size>20*1024*1024)throw new Error('File is larger than 20 MB.');
      await loadAttachmentLibrary('XLSX','https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js');
      if(!window.XLSX)throw new Error('Excel reader did not initialize.');
      const book=window.XLSX.read(await file.arrayBuffer(),{type:'array',cellDates:true});
      const parsed=[];
      const baseIndex=index.value,baseDate=date.value,baseTf=timeframe;
      const normalizeType=v=>{const t=String(v||'').trim().toUpperCase();return ['CE','CALL'].includes(t)?'CE':['PE','PUT'].includes(t)?'PE':['INDEX','SPOT','NIFTY','SENSEX','BANKNIFTY','BANKEX'].includes(t)?'INDEX':'';};
      const addRow=(row)=>{const openRaw=excelValue(row,['open','openprice','o']),highRaw=excelValue(row,['high','highprice','h']),lowRaw=excelValue(row,['low','lowprice','l']),closeRaw=excelValue(row,['close','closeprice','ltp','c']);if([openRaw,highRaw,lowRaw,closeRaw].some(v=>v===''))return;const open=excelNumber(openRaw),high=excelNumber(highRaw),low=excelNumber(lowRaw),close=excelNumber(closeRaw);if(![open,high,low,close].every(Number.isFinite))return;const dateRaw=excelValue(row,['tradedate','tradingdate','date','datetime','timestamp','candledate']);const timeRaw=excelValue(row,['candletime','time','timestamp','datetime']);const tradeDate=excelDate(dateRaw)||baseDate,candleTime=excelTime(timeRaw);if(!tradeDate||!candleTime)return;const rawStrike=excelValue(row,['strikeprice','strike','strike_price']);const rawExpiry=excelValue(row,['expirydate','expiry']);const rawType=normalizeType(excelValue(row,['optiontype','calltype','type','cepe'])||((rawStrike!==''||rawExpiry!=='')?call.value:'INDEX'));const rawTf=String(excelValue(row,['timeframe','interval'])||baseTf).toLowerCase().replace(/\s/g,'');const tf=/^(5m|5min|5minutes|5minute|fiveminute)$/.test(rawTf)?'5m':'1m';const rawIndex=String(excelValue(row,['underlying','index','symbol'])||baseIndex).toUpperCase().replace(/[^A-Z0-9]/g,'');const mappedIndex=rawIndex==='NIFTY'?'NIFTY50':rawIndex==='MIDCPNIFTY'?'MIDCAPNIFTY':rawIndex;const strikeRaw=excelNumber(rawStrike);parsed.push({underlying:mappedIndex,trade_date:tradeDate,expiry_date:excelDate(rawExpiry)||String(rawExpiry||''),timeframe:tf,option_type:rawType||'INDEX',strike_price:Number.isFinite(strikeRaw)&&strikeRaw>0?strikeRaw:'',candle_time:candleTime,open,high,low,close,volume:excelNumber(excelValue(row,['volume','vol']))||0,source:'USER_EXCEL_IMPORT'});};
      const sheets=book.SheetNames||[];
      for(const sheetName of sheets){
        const sheet=book.Sheets[sheetName];if(!sheet)continue;
        const matrix=window.XLSX.utils.sheet_to_json(sheet,{header:1,defval:'',raw:true});
        // First support conventional one-row-per-candle exports.
        const objects=window.XLSX.utils.sheet_to_json(sheet,{defval:'',raw:false});
        for(const row of objects)addRow(row);
        // Also support BLACKSWAN's phase-grid layout: CE times on the left,
        // a central "Time" label, and PE times on the right with OHLC rows below.
        const cellText=v=>String(v??'').trim();
        const strikeFrom=v=>{const m=cellText(v).match(/(\d{4,6})\s*(CE|CALL|PE|PUT)\b/i);return m?{strike:Number(m[1]),type:/^(CE|CALL)$/i.test(m[2])?'CE':'PE'}:null;};
        for(let ri=0;ri<matrix.length;ri++){
          const row=matrix[ri]||[];
          const timeCol=row.findIndex(v=>/^time$/i.test(cellText(v)));
          if(timeCol<0)continue;
          let ceStrike=null,peStrike=null;
          for(let back=ri-1;back>=Math.max(0,ri-7);back--){
            for(const v of (matrix[back]||[])){const found=strikeFrom(v);if(found){if(found.type==='CE'&&!ceStrike)ceStrike=found.strike;if(found.type==='PE'&&!peStrike)peStrike=found.strike;}}
            if(ceStrike&&peStrike)break;
          }
          if(!ceStrike&&!peStrike)continue;
          const timeCols=[];
          row.forEach((v,ci)=>{if(ci===timeCol)return;const tm=excelTime(v);if(tm)timeCols.push({ci,tm,type:ci<timeCol?'CE':'PE'});});
          if(!timeCols.length)continue;
          const values={OPEN:{},HIGH:{},LOW:{},CLOSE:{}};
          for(let rr=ri+1;rr<Math.min(matrix.length,ri+10);rr++){
            const cells=matrix[rr]||[];
            const label=cells.map(cellText).find(v=>/^(open|high|low|close)$/i.test(v));
            if(!label)continue;
            const key=label.toUpperCase();
            timeCols.forEach(({ci,tm,type})=>{const val=excelNumber(cells[ci]);if(Number.isFinite(val)&&cellText(cells[ci])!==''){values[key][type+'|'+tm]=val;}});
            if(Object.keys(values.OPEN).length&&Object.keys(values.HIGH).length&&Object.keys(values.LOW).length&&Object.keys(values.CLOSE).length)break;
          }
          let phaseName=sheetName;for(let back=ri-1;back>=Math.max(0,ri-8);back--){const label=(matrix[back]||[]).map(cellText).find(v=>/\b\d{1,2}[:.]\d{2}\s*(?:TO|[-–])\s*\d{1,2}[:.]\d{2}\b/i.test(v));if(label){phaseName=label;break;}}
          for(const side of ['CE','PE']){
            const strikeValue=side==='CE'?ceStrike:peStrike;if(!strikeValue)continue;
            const times=[...new Set(timeCols.filter(x=>x.type===side).map(x=>x.tm))];
            for(const tm of times){const k=side+'|'+tm;const candle=[values.OPEN[k],values.HIGH[k],values.LOW[k],values.CLOSE[k]];if(!candle.every(Number.isFinite))continue;parsed.push({underlying:baseIndex,trade_date:baseDate,expiry_date:'',timeframe:baseTf,option_type:side,strike_price:strikeValue,candle_time:tm,open:candle[0],high:candle[1],low:candle[2],close:candle[3],volume:0,source:'USER_EXCEL_IMPORT_PHASE_GRID',phase_sheet:sheetName,phase_name:phaseName});}
          }
        }
      }
      const unique=new Map(parsed.map(x=>[ [x.underlying,x.trade_date,x.timeframe,x.option_type,x.strike_price,x.candle_time].join('|'),x]));
      importedRows=[...unique.values()];
      if(!importedRows.length)throw new Error('No valid OHLC rows found. Supported formats: standard Open/High/Low/Close columns or BLACKSWAN phase grid with CE/PE strike labels, a Time row, and Open/High/Low/Close rows.');
      importedFileName=file.name;clearImportBtn.disabled=false;
      const first=importedRows[0];if(first.underlying)index.value=first.underlying;if(first.trade_date)date.value=first.trade_date;
      const importedTypes=[...new Set(importedRows.map(x=>x.timeframe))];timeframe=importedTypes.length===1?importedTypes[0]:baseTf;
      one.classList.toggle('active',timeframe==='1m');five.classList.toggle('active',timeframe==='5m');
      const strikes=[...new Set(importedRows.filter(x=>x.option_type==='CE'||x.option_type==='PE').map(x=>x.strike_price))].sort((a,b)=>a-b);
      importNote.textContent='Imported '+importedRows.length+' real OHLC rows from '+file.name+' • '+strikes.length+' distinct strikes • '+[...new Set(importedRows.map(x=>x.phase_sheet).filter(Boolean))].length+' phase-grid worksheet(s) • local browser session';
      await load();await refreshCharts();
    };
    const checkArchiveStatus=async()=>{status.textContent='Checking live D1 archive and ingestion queue…';try{const qUrl=new URL(api+'/api/price-action/queue-status');qUrl.searchParams.set('index',index.value);qUrl.searchParams.set('date',date.value);const cUrl=new URL(api+'/api/price-action/coverage');cUrl.searchParams.set('index',index.value);const [qr,cr]=await Promise.all([fetch(qUrl,{headers:{Accept:'application/json'},cache:'no-store'}),fetch(cUrl,{headers:{Accept:'application/json'},cache:'no-store'})]);const [q,c]=await Promise.all([parseApiResponse(qr,'Queue status API'),parseApiResponse(cr,'Archive coverage API')]);if(!qr.ok||!q.success)throw new Error(q.message||'Queue status unavailable');if(!cr.ok||!c.success)throw new Error(c.message||'Archive coverage unavailable');const queue=(q.queue||[]).map(x=>x.status+': '+x.jobs+' jobs / '+x.rows_saved+' rows').join(' • ')||'No queue jobs for selected date';const coverage=(c.coverage||[]).map(x=>x.timeframe+': '+x.candle_count+' candles ('+x.first_date+' to '+x.last_date+')').join(' • ')||'No option candles saved in D1';const failure=(q.failures||[]).slice(0,2).map(x=>x.contract_symbol+' '+x.timeframe+': '+x.message).join(' | ');const diag=q.diagnostics||{};const limits=diag.d1WriteLimitActive?'D1 daily write limit active':diag.cooldownActive?'Angel One API cooldown active':'';status.textContent='D1 queue • '+queue+' | Option archive • '+coverage+(limits?' | '+limits:'')+(failure?' | Latest failure: '+failure:'');}catch(e){status.textContent='Archive status unavailable: '+e.message;}};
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
        else if(currentExpiry&&expiryDates.includes(currentExpiry))expiry.value=currentExpiry;
        if(d.expirySchedule){const s=d.expirySchedule;status.textContent=index.options[index.selectedIndex].text+' • Current: '+(currentExpiry||'Not listed')+' • '+(s.weeklyAvailable?'Weekly: '+s.weeklyDay+' • ':'Monthly-only series • ')+'Monthly: '+s.monthlyDay+' • '+s.exchange+' • Previous archived expiries: '+(d.previousExpiryCount||0);}
        (d.tradeDates||[]).forEach(x=>previousDate.append(new Option(x,x)));
        if((d.tradeDates||[]).includes(date.value))previousDate.value=date.value;
      }catch(e){status.textContent='Expiry/date list unavailable: '+e.message;}
    };
    const load=async()=>{
      status.textContent='Fetching archived candles and all matching strike prices…';tbody.replaceChildren();
      const localCandidates=importedRows.filter(x=>x.underlying===index.value&&x.trade_date===date.value&&x.timeframe===timeframe&&(!x.expiry_date||expiry.value==='ALL'||x.expiry_date===expiry.value)&&x.option_type===call.value);const chosenStrike=strike.value;strike.replaceChildren(new Option('All strike prices','ALL'));[...new Set(localCandidates.map(x=>x.strike_price).filter(v=>Number(v)>0))].sort((a,b)=>a-b).forEach(v=>strike.append(new Option(Number(v).toLocaleString('en-IN'),String(v))));strike.value=[...strike.options].some(o=>o.value===chosenStrike)?chosenStrike:'ALL';const localRows=importedFor(call.value,strike.value);const localIndex=importedIndexRows();if(localRows.length||localIndex.length){lastRows=localRows.length?localRows:localIndex;renderPriceRows(lastRows);status.textContent=lastRows.length+' Excel rows loaded • '+importedFileName+' • '+index.value+' • '+date.value+' • '+timeframe+' • '+new Set(importedRows.map(x=>x.strike_price).filter(Boolean)).size+' strikes in local import';return;}
      try{
        const u=new URL(api+'/api/price-action/candles');[['index',index.value],['date',date.value],['expiry',expiry.value],['type',call.value],['strike',strike.value],['timeframe',timeframe]].forEach(([k,v])=>u.searchParams.set(k,v));
        const r=await fetch(u,{headers:{Accept:'application/json'},cache:'no-store'});const d=await parseApiResponse(r,'Price Action API');if(!r.ok||!d.success)throw new Error(d.message||'Price Action API unavailable');
        lastRows=d.rows||[];
        const chosen=strike.value;strike.replaceChildren(new Option('All strike prices','ALL'));(d.strikes||[]).forEach(x=>strike.append(new Option(Number(x).toLocaleString('en-IN'),String(x))));strike.value=(d.strikes||[]).map(String).includes(chosen)?chosen:'ALL';
        if(!lastRows.length){status.textContent='No archived candles for this selection. '+(d.strikes||[]).length+' contracts are listed in Angel One master, not necessarily archived. Choose a specific strike to queue its 1m / 5m archive.';const er=document.createElement('tr');const empty=el('td','bsw-price-empty','No candle rows stored for this date / expiry / option type. Select another previous date or expiry.');empty.colSpan=11;er.append(empty);tbody.append(er);return;}
        lastRows.forEach(x=>{const row=document.createElement('tr');[x.underlying,x.expiry_date,x.trade_date,x.option_type,x.strike_price,x.candle_time,x.open,x.high,x.low,x.close,x.volume].forEach(v=>row.append(el('td','',String(v??'—'))));tbody.append(row);});
        status.textContent=lastRows.length+' candles loaded • '+d.index+' • '+d.date+' • '+d.timeframe+' • '+(d.strikes||[]).length+' available strikes • '+d.source;
      }catch(e){status.textContent='Data unavailable: '+e.message;lastRows=[];}
    };
    const refresh=async()=>{await fillExpiryAndDates();await load();await refreshCharts();};
    archiveStatusBtn.addEventListener('click',checkArchiveStatus);importBtn.addEventListener('click',()=>importInput.click());importInput.addEventListener('change',async()=>{try{await importExcelFile(importInput.files?.[0]);}catch(e){status.textContent='Excel import failed: '+e.message;}finally{importInput.value='';}});clearImportBtn.addEventListener('click',async()=>{importedRows=[];importedFileName='';lastRows=[];clearImportBtn.disabled=true;importNote.textContent='Excel/CSV import is local to this browser session. Imported rows are marked separately and are not uploaded to D1.';await load();await refreshCharts();});
    index.addEventListener('change',()=>{syncDateVisibility();refresh();});
    expiry.addEventListener('change',async()=>{await fillExpiryAndDates();await load();await refreshCharts();});
    date.addEventListener('change',async()=>{previousDate.value=date.value;await load();await refreshCharts();});
    previousDate.addEventListener('change',async()=>{if(previousDate.value){date.value=previousDate.value;await load();await refreshCharts();}});
    const queueSelectedArchive=async(source='charts')=>{
      let ceStrike=source==='table'&&call.value==='CE'?strike.value:ceChart.strikeSelect?.value||'';
      let peStrike=source==='table'&&call.value==='PE'?strike.value:peChart.strikeSelect?.value||'';
      if(!expiry.value||expiry.value==='ALL'){
        const firstExpiry=[...expiry.options].find(option=>option.value&&option.value!=='ALL');
        if(firstExpiry)expiry.value=firstExpiry.value;
      }
      if(!expiry.value||expiry.value==='ALL'){status.textContent='Archive queue: no valid expiry is available for this index.';return;}
      if((source==='table'&&strike.value==='ALL')||(!ceStrike&&!peStrike)){status.textContent='Choose a specific strike price (not “All strike prices”) to queue its permanent 1m / 5m archive. The strike list comes from Angel One contracts; it does not mean candles are already archived.';return;}
      try{
        const r=await fetch(api+'/api/price-action/archive-selection',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({index:index.value,date:date.value,expiry:expiry.value,ceStrike:ceStrike||null,peStrike:peStrike||null})});
        const d=await parseApiResponse(r,'Archive selection API');
        if(!r.ok||!d.success)throw new Error(d.message||'Selected strike could not be queued');
        const selected=[ceStrike?'CE '+ceStrike:'',peStrike?'PE '+peStrike:''].filter(Boolean).join(' and ');
        status.textContent=selected+' queued for permanent 1m / 5m archive ('+d.queued+' series). Waiting for scheduled ingestion…';await checkArchiveStatus();
        for(let attempt=0;attempt<6;attempt++){
          await new Promise(resolve=>setTimeout(resolve,15000));
          await refreshCharts();
          await checkArchiveStatus();
        }
      }catch(e){status.textContent='Archive queue unavailable: '+e.message;}
    };
    archiveBtn.addEventListener('click',()=>queueSelectedArchive('charts'));
    call.addEventListener('change',load);strike.addEventListener('change',async()=>{await load();await refreshCharts();if(strike.value!=='ALL')await queueSelectedArchive('table');});[ceChart,peChart].forEach(target=>target.strikeSelect?.addEventListener('change',async()=>{await refreshCharts();await queueSelectedArchive();}));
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

    phaseExportBtn.addEventListener('click',async()=>{
      phaseExportBtn.disabled=true;status.textContent='Preparing phase-wise Excel…';
      try{
        if(importedRows.length){
          const imported=importedRows.filter(x=>x.underlying===index.value&&x.trade_date===date.value);
          if(!imported.length)throw new Error('No imported phase rows match the selected index/date.');
          const groups=new Map();
          imported.forEach(x=>{const name=x.phase_name||x.phase_sheet||'Imported Phases';if(!groups.has(name))groups.set(name,[]);groups.get(name).push(x);});
          const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
          const cell=v=>{if(v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v)))return '<Cell><Data ss:Type="Number">'+Number(v)+'</Data></Cell>';return '<Cell><Data ss:Type="String">'+esc(v??'')+'</Data></Cell>';};
          const sheets=[...groups.entries()].map(([name,rows])=>{const body=rows.sort((a,b)=>a.candle_time.localeCompare(b.candle_time)).map(x=>'<Row>'+[x.phase_name||name,x.option_type,x.strike_price,x.candle_time,x.open,x.high,x.low,x.close,x.timeframe,x.source].map(cell).join('')+'</Row>').join('');const head=['Phase','Option Type','Strike','Time','Open','High','Low','Close','Timeframe','Source'].map(x=>'<Cell ss:StyleID="Header"><Data ss:Type="String">'+esc(x)+'</Data></Cell>').join('');const safe=String(name).replace(/[^A-Za-z0-9 ]/g,'').slice(0,31)||'Phase';return '<Worksheet ss:Name="'+esc(safe)+'"><Table><Row>'+head+'</Row>'+body+'</Table></Worksheet>';});
          const xml='<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Styles><Style ss:ID="Header"><Font ss:Bold="1"/></Style></Styles>'+sheets.join('')+'</Workbook>';
          const blob=new Blob([xml],{type:'application/vnd.ms-excel;charset=utf-8'}),a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download='BLACKSWAN-Imported-Phases-'+index.value+'-'+date.value+'.xls';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
          status.textContent='Imported phase Excel exported • '+groups.size+' worksheet group(s) • '+imported.length+' actual OHLC rows.';return;
        }
        const u=new URL(api+'/api/price-action/phases');u.searchParams.set('index',index.value);u.searchParams.set('date',date.value);u.searchParams.set('expiry',expiry.value||'ALL');u.searchParams.set('timeframe',timeframe);
        const r=await fetch(u,{headers:{Accept:'application/json'},cache:'no-store'});const d=await parseApiResponse(r,'Phase archive API');
        if(!r.ok||!d.success)throw new Error(d.message||'Phase archive unavailable');
        if(!Array.isArray(d.phases)||!d.phases.length)throw new Error('No saved phase selections exist for this date. Phase data will appear after the archive is deployed and the market data is collected.');
        const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
        const cell=v=>{if(v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v)))return '<Cell><Data ss:Type="Number">'+Number(v)+'</Data></Cell>';return '<Cell><Data ss:Type="String">'+esc(v??'')+'</Data></Cell>';};
        const sheets=d.phases.map(p=>{
          const ix=new Map((p.indexCandles||[]).map(x=>[x.candle_time,x]));
          const ce=new Map((p.optionCandles||[]).filter(x=>x.option_type==='CE').map(x=>[x.candle_time,x]));
          const pe=new Map((p.optionCandles||[]).filter(x=>x.option_type==='PE').map(x=>[x.candle_time,x]));
          const times=[...new Set([...ix.keys(),...ce.keys(),...pe.keys()])].sort();
          const header=['Time','INDEX Open','INDEX High','INDEX Low','INDEX Close','CE Strike','CE Open','CE High','CE Low','CE Close','PE Strike','PE Open','PE High','PE Low','PE Close'];
          const rows=[];
          rows.push('<Row>'+['Phase',p.phase_name,'Time',p.start_time+'-'+p.end_time,'Reference INDEX Open',p.reference_index_open,'ATM',p.atm_strike,'CE Strike',p.ce_strike,'PE Strike',p.pe_strike].map(cell).join('')+'</Row>');
          rows.push('<Row>'+header.map(x=>'<Cell ss:StyleID="Header"><Data ss:Type="String">'+esc(x)+'</Data></Cell>').join('')+'</Row>');
          times.forEach(t=>{const a=ix.get(t)||{},c=ce.get(t)||{},v=pe.get(t)||{};rows.push('<Row>'+[t,a.open,a.high,a.low,a.close,p.ce_strike,c.open,c.high,c.low,c.close,p.pe_strike,v.open,v.high,v.low,v.close].map(cell).join('')+'</Row>');});
          const name=String(p.phase_id||p.phase_name||'Phase').replace(/[^A-Za-z0-9 ]/g,'').slice(0,31);
          return '<Worksheet ss:Name="'+esc(name)+'"><Table>'+rows.join('')+'</Table></Worksheet>';
        });
        const xml='<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Styles><Style ss:ID="Header"><Font ss:Bold="1"/></Style></Styles>'+sheets.join('')+'</Workbook>';
        const blob=new Blob([xml],{type:'application/vnd.ms-excel;charset=utf-8'});const a=document.createElement('a');const url=URL.createObjectURL(blob);a.href=url;a.download='BLACKSWAN-7-Phase-OHLC-'+index.value+'-'+date.value+'.xls';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
        status.textContent='7-phase Excel exported • '+d.phases.length+' phase sheets • '+d.timeframe+' actual archived OHLC.';
      }catch(e){status.textContent='Phase Excel unavailable: '+e.message;}
      finally{phaseExportBtn.disabled=false;}
    });
    back.addEventListener('click',()=>{panel.classList.remove('open');const chat=panel.parentElement.querySelector('.bsw-workspace');if(chat)chat.style.display='flex';});
    refresh();
  }

  function mountTerminal(host){
    const app=el('div','bsw-terminal');
    const top=el('header','bsw-top');const brand=el('div','bsw-brand');brand.append(el('div','bsw-orb','◈'));const name=el('div');name.append(el('strong','','BLACKSWAN AI'),el('small','','MARKET INTELLIGENCE TERMINAL'));brand.append(name);const tr=el('div','bsw-top-right');tr.append(el('span','bsw-online','AI READY'),el('span','','IST • INDIA'));top.append(brand,tr);app.append(top);
    const tickers=el('div','bsw-tickers');mountLiveTickers(tickers);app.append(tickers);
    const side=el('aside','bsw-sidebar');side.append(el('div','bsw-side-label','Workspace'));const newChat=el('button','bsw-side-btn active','＋  New conversation');newChat.type='button';newChat.addEventListener('click',()=>{history.length=0;const log=host.querySelector('.bsw-log');log.replaceChildren(el('div','bsw-msg bot','नमस्कार! मी BLACKSWAN AI. नवीन संभाषण सुरू झाले. तुमचा प्रश्न विचारा.'));});side.append(newChat);
    const list=el('div','bsw-side-list');const paBtn=el('button','bsw-side-btn','▥  Price Action');paBtn.type='button';list.append(paBtn);side.append(list);
    const note=el('div','bsw-side-note','Live index quotes are fetched securely from the BLACKSWAN market-data Worker. If the feed disconnects, the terminal will show its status instead of inventing prices. AI output is educational, not a trade instruction.');side.append(note);app.append(side);
    const work=el('section','');buildChat(work,true);app.append(work);const pricePanel=el('section','');buildPriceActionPanel(pricePanel);app.append(pricePanel);paBtn.addEventListener('click',()=>{work.style.display='none';pricePanel.classList.add('open');});host.replaceChildren(app);if(new URLSearchParams(window.location.search).get('module')==='price-action'){work.style.display='none';pricePanel.classList.add('open');}
  }
  if(page){mountTerminal(page);return;}
  const launch=el('button','');launch.id='bsw-ai-launch';launch.textContent='◈  BLACKSWAN AI';const shell=el('section','');shell.id='bsw-ai-shell';shell.hidden=true;buildChat(shell,false);document.body.append(launch,shell);launch.addEventListener('click',()=>{shell.hidden=!shell.hidden;});
})();
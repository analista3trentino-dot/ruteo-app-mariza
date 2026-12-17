// =====================================================================
//  CHATBOT · pantalla
// ---------------------------------------------------------------------
//  El personaje, la conversación y las señales en la pantalla.
//  Nombre, cargo y cara se cambian en chatbot.js. Las respuestas salen de
//  ia-motor.js (clientes), ia-datos.js (datos) e ia-guia.js (uso de la
//  app), que se cargan al abrirlo. Mismo archivo en TR1 y TM2.
//  Para apagarlo, sacá la línea de ia.js en index.html.
// =====================================================================
(function () {
  const VER = '20261217b';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[m]));
  const neg = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const TM2 = () => !!document.querySelector('script[src*="ficha.js"]');
  const BOT = () => Object.assign({nombre: 'Mariza', cargo: 'Analista Trentino', avatar: 'mari', globito: '¿Te ayudo?', lugar: 'tarjeta'}, typeof CHATBOT !== 'undefined' ? CHATBOT : {});
  const IMG = n => (window.CB_IMG && window.CB_IMG[n]) || 'imagenes/chatbot/' + n + '.webp?v=' + VER;
  const PROPIA = () => { const a = BOT().avatar; return a && a !== 'mari' ? a : ''; };   // si ponen otra imagen en chatbot.js, se usa esa (sin gestos)
  // ---------- Estados de ánimo: gesto, objeto de la mano, fondo y frase ----------
  const ANIMO = {
    saluda: {c: '', o: 'chat', f: 'azul', e: ''}, piensa: {c: 'piensa', o: 'puntos', f: 'azul', e: 'Pensando…'}, busca: {c: 'atenta', o: 'lupa', f: 'azul', e: 'Revisé tus datos'},
    festeja: {c: 'feliz', o: 'copa', f: 'verde', e: '¡Buena noticia!'}, preocupa: {c: 'preocupa', o: 'baja', f: 'rojo', e: 'Ojo con esto'}, sorpresa: {c: 'sorpresa', o: 'ojo', f: 'violeta', e: '¡Mirá esto!'},
    ensena: {c: 'habla', o: 'libro', f: 'celeste', e: 'Te explico', x: 'vincha'}, idea: {c: 'guino', o: 'foco', f: 'ambar', e: 'Tengo una idea'}, precio: {c: 'habla', o: 'precio', f: 'violeta', e: 'Acá está el precio'},
    ruta: {c: 'atenta', o: 'pin', f: 'celeste', e: 'En la ruta'}, duda: {c: 'duda', o: 'duda', f: 'violeta', e: 'Necesito un dato más'}, carino: {c: 'guino', o: 'corazon', f: 'rosa', e: '¡Gracias!'}
  };
  const gesto = c => c ? `<img class="mk-p" src="${IMG(c)}" alt="">` : `<img class="mk-p mk-b" src="${IMG('par')}" alt="">`;
  const cara = m => PROPIA() ? `<span class="mk foto"><img src="${esc(PROPIA())}" alt=""></span>` : `<span class="mk"><span class="mk-z"><img src="${IMG('cuerpo')}" alt="">${gesto((ANIMO[m] || ANIMO.saluda).c)}</span></span>`;
  const HOLO = {chat: '<path d="M14 18h20M14 25h13"/>', puntos: '<g class="ho-p" fill="currentColor" stroke="none"><circle cx="14" cy="22" r="3"/><circle cx="24" cy="22" r="3"/><circle cx="34" cy="22" r="3"/></g>', lupa: '<circle cx="21" cy="19" r="8"/><path d="M27 25l7 7"/>', copa: '<path d="M16 10h16v8a8 8 0 0 1-16 0zM16 13h-5c0 6 2 8 6 8M32 13h5c0 6-2 8-6 8M24 26v5M18 32h12"/>', baja: '<path d="M10 12l9 9 6-5 12 13M37 21v8h-8"/>', ojo: '<path d="M24 10v13M24 30v.5"/>', libro: '<path d="M24 14c-4-3-9-3-13-2v17c4-1 9-1 13 2 4-3 9-3 13-2V12c-4-1-9-1-13 2zM24 14v17"/>', foco: '<path d="M19 27a9 9 0 1 1 10 0v3H19zM20.5 34h7"/>', precio: '<path d="M37 23L25 35 11 21V10h11z"/><circle cx="18" cy="17" r="2"/>', pin: '<path d="M24 35s-10-9-10-16a10 10 0 0 1 20 0c0 7-10 16-10 16z"/><circle cx="24" cy="19" r="3.5"/>', duda: '<path d="M18 17a6 6 0 1 1 9 5c-2.5 1.5-3 2.5-3 5M24 32v.5"/>', corazon: '<path d="M24 33S11 25 11 17a6.5 6.5 0 0 1 13-2 6.5 6.5 0 0 1 13 2c0 8-13 16-13 16z"/>'};
  const VINCHA = '<svg class="mk-x" viewBox="0 0 730 815" aria-hidden="true"><g fill="none" stroke-linecap="round"><path d="M172 215C158 70 245-2 326-2S490 68 484 200" stroke="#141032" stroke-width="27"/><path d="M172 215C158 70 245-2 326-2S490 68 484 200" stroke="#7B5CF0" stroke-width="15"/><path d="M176 258c8 70 48 104 108 108" stroke="#141032" stroke-width="13"/></g><rect x="146" y="180" width="46" height="92" rx="21" fill="#8BE3FF" stroke="#141032" stroke-width="7"/><rect x="466" y="172" width="42" height="88" rx="20" fill="#8BE3FF" stroke="#141032" stroke-width="7"/><ellipse cx="290" cy="366" rx="21" ry="14" fill="#7B5CF0" stroke="#141032" stroke-width="6"/></svg>';
  const S = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 2.2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    x: S('<path d="M6 6l12 12M18 6L6 18"/>', 2.6), casa: S('<path d="M4 11l8-7 8 7v8.5a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19.5z"/>'),
    ir: S('<polygon points="3 11 22 2 13 21 11 13 3 11"/>'), lp: S('<path d="M12 2l9 9-10 10-9-9V2z"/><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor"/>'),
    tel: S('<path d="M5 3h4l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>'), env: S('<path d="M12 20V5M5.5 11.5L12 5l6.5 6.5"/>', 2.8),
    cop: S('<rect x="8" y="8" width="12" height="13" rx="2.5"/><path d="M16 8V5.5A2.5 2.5 0 0 0 13.5 3h-7A2.5 2.5 0 0 0 4 5.5v8A2.5 2.5 0 0 0 6.5 16H8"/>'),
    ruta: S('<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H16a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h7.5"/>'), cli: S('<path d="M3 9l1.5-5h15L21 9v1a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/><path d="M5 13v8h14v-8M10 21v-5h4v5"/>'),
    pre: S('<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor"/>'), uso: S('<path d="M12 6.5C10 4.8 7 4.2 3 4.5v14c4-.3 7 .3 9 2 2-1.7 5-2.3 9-2v-14c-4-.3-7 .3-9 2z"/><path d="M12 6.5v14"/>'), ver: S('<path d="M5 3l14 8-6 1.5L10 19z"/>'), graf: S('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>')
  };
  const css = `
  .cb-fab{position:fixed;right:0;bottom:calc(70px + env(safe-area-inset-bottom,0px));z-index:951;padding:0;margin:0;border:0;background:none;color:#fff;font-family:var(--f-txt);cursor:pointer;text-align:left;-webkit-tap-highlight-color:transparent;transition:transform .35s cubic-bezier(.3,1.2,.5,1)} .cb-fab *{box-sizing:border-box}
  .cb-fab b{display:block;font:800 1rem/1.15 var(--f-tit);color:#fff} .cb-fab small{display:block;font-size:.76rem;line-height:1.25;color:#E4ECFF;white-space:nowrap}
  .lz-personaje{width:136px;height:176px} .lz-fig{position:absolute;right:6px;bottom:30px;width:128px;height:143px;filter:drop-shadow(0 6px 12px rgba(12,26,46,.4));transition:transform .35s} .lz-fig>img:first-child{display:block;width:100%} .lz-pl{position:absolute;right:8px;bottom:0;left:0;padding:8px 10px 9px;border-radius:15px;background:linear-gradient(120deg,#2C6FB5,#4A2FA8);border:2px solid #fff;box-shadow:0 8px 20px -6px rgba(12,26,46,.6);text-align:center}
  .lz-personaje .lz-ca{display:none} .lz-personaje.lz-mini,.lz-tarjeta.lz-mini{right:12px;bottom:calc(80px + env(safe-area-inset-bottom,0px));width:62px;height:62px;padding:0;display:block;border:2px solid #fff;border-radius:50%;background:#3A2A8C;box-shadow:0 0 0 2px #8BE3FF,0 12px 26px -8px rgba(12,26,46,.6);animation:lzMini .3s cubic-bezier(.3,1.4,.5,1)} @keyframes lzMini{from{transform:scale(1.5);opacity:.4}} .lz-mini .lz-fig,.lz-mini .lz-pl,.lz-tarjeta.lz-mini .lz-tx{display:none} .cb-fab.lz-mini:not(.lz-pestana) .lz-ca{display:block;position:relative;width:58px;height:58px} .lz-tarjeta.lz-mini .mk{border:0}
  .lz-tarjeta{right:12px;bottom:calc(80px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:11px;height:66px;padding:0 20px 0 5px;border-radius:33px;background:linear-gradient(120deg,#2C6FB5,#4A2FA8);border:2px solid #fff;box-shadow:0 12px 28px -8px rgba(12,26,46,.6)} .lz-tarjeta .lz-ca{position:relative;flex:none;width:54px;height:54px} .lz-tarjeta .mk{border:2px solid #8BE3FF}
  .lz-pestana{top:44%;bottom:auto;width:54px;padding:7px 5px 14px;border-radius:22px 0 0 22px;background:linear-gradient(170deg,#2C6FB5,#4A2FA8);border:2px solid #fff;border-right:0;box-shadow:-6px 8px 22px -8px rgba(12,26,46,.6);display:flex;flex-direction:column;align-items:center;gap:9px} .lz-pestana .lz-ca{position:relative;width:42px;height:42px} .lz-pestana .lz-tx{writing-mode:vertical-rl;transform:rotate(180deg);text-align:left} .lz-pestana .lz-tx b{font-size:.95rem} .lz-pestana .lz-tx small{font-size:.72rem}
  .lz-ca::after,.lz-pl::after{content:"";position:absolute;width:15px;height:15px;border-radius:50%;background:#16B27B;border:3px solid #fff;box-sizing:border-box;right:-1px;bottom:0} .lz-pl::after{right:-5px;top:-7px;bottom:auto}
  .mk{display:block;position:relative;width:100%;height:100%;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 50% 30%,#4B8FD8,#3A2A8C 85%)} .mk.foto img{width:100%;height:100%;object-fit:cover;display:block} .mk-z{position:absolute;display:block;width:177%;left:-33.6%;top:-1%} .mk-z>img:first-child{display:block;width:100%;height:auto} .mk-p{position:absolute;left:31.5%;top:16.93%;width:32.33%;height:auto} .mk-b{opacity:0;animation:mkPar 4.6s infinite} @keyframes mkPar{0%,95.5%,99%,100%{opacity:0}96%,98.5%{opacity:1}} .mk-x{position:absolute;left:0;top:0;width:100%;overflow:visible}
  
  .cb-fab.entra{animation:cbPop .55s cubic-bezier(.3,1.5,.5,1) both} @keyframes cbPop{from{opacity:0;transform:scale(.4) translateY(24px)}to{opacity:1;transform:none}}
  .cb-glo{position:fixed;right:138px;bottom:calc(206px + env(safe-area-inset-bottom,0px));z-index:951;padding:11px 16px;border:0;border-radius:18px 18px 4px 18px;background:#3B2A94;color:#fff;font:700 .95rem var(--f-txt);box-shadow:0 12px 26px -10px rgba(12,26,46,.6);cursor:pointer;animation:cbPop .4s cubic-bezier(.3,1.4,.5,1) both}
  body.glo-tarjeta .cb-glo{right:20px;bottom:calc(156px + env(safe-area-inset-bottom,0px))} body.glo-pestana .cb-glo{right:64px;bottom:auto;top:calc(44% + 8px)}
  body.con-ia .fab{bottom:calc(252px + env(safe-area-inset-bottom,0px))} body.con-ia.glo-tarjeta .fab{bottom:calc(156px + env(safe-area-inset-bottom,0px))} body.con-ia.glo-pestana .fab{bottom:calc(82px + env(safe-area-inset-bottom,0px))}
  @media(min-width:760px){.lz-personaje,.lz-tarjeta{right:24px}.lz-personaje.lz-mini,.lz-tarjeta.lz-mini{right:24px}.cb-glo{right:166px}body.glo-tarjeta .cb-glo{right:32px}}
  body.en-tour .cb-fab,body.en-tour .fab,body.cb-abierto .cb-fab,body.cb-abierto .fab,body.lp-abierta .cb-fab,body.fx-bloq .cb-fab,body.lp-abierta .cb-glo,body.fx-bloq .cb-glo{display:none}
  .cb-fon{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2999;background:rgba(8,16,30,.42);animation:cbAp .2s both} @keyframes cbAp{from{opacity:0}}
  .cb{--c1:#5B45D6;--c2:#231A66;--cb:#5B45D6;--pap:#F0EFFB;--cel:#8BE3FF;position:fixed;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));left:10px;top:calc(84px + env(safe-area-inset-top,0px));z-index:3000;display:flex;flex-direction:column;border-radius:26px;transform-origin:100% 100%;background:var(--pap);color:#0C1A2E;font:400 15px/1.45 var(--f-txt);text-align:left;box-shadow:0 18px 60px -10px rgba(0,0,0,.6);animation:cbSube .34s cubic-bezier(.2,.9,.25,1) both}
  .cb[hidden],.cb-fon[hidden]{display:none} .cb.va{animation:cbBaja .2s ease both}
  @keyframes cbSube{from{transform:scale(.35);opacity:.2}to{transform:none;opacity:1}} @keyframes cbBaja{to{transform:scale(.4);opacity:0}}
  @media(max-height:560px){.cb{top:calc(52px + env(safe-area-inset-top,0px))}}
  @media(min-width:760px){.cb{left:auto;right:24px;bottom:24px;top:auto;width:410px;height:min(700px,calc(100vh - 110px))}}
  .cb *{box-sizing:border-box} .cb button{font-family:inherit;cursor:pointer} .cb p{color:inherit}
  .cb-top{position:relative;flex:none;height:122px;color:#fff;clip-path:inset(-60px 0 0 0)} .cb-fd{border-radius:25px 25px 0 0} .cb-pie{border-radius:0 0 26px 26px} .cb-fd{position:absolute;top:0;right:0;bottom:0;left:0;opacity:0;transition:opacity .5s} .cb-fd.on{opacity:1}
  .fd-azul{background:linear-gradient(120deg,#1F6A9C,#2C3A94 45%,#3A1F78)} .fd-verde{background:linear-gradient(120deg,#0C8A7A,#1D5C9A 55%,#3A2A8C)} .fd-rojo{background:linear-gradient(120deg,#7A2158,#54206F 50%,#2A1A66)} .fd-violeta{background:linear-gradient(120deg,#5B45D6,#4A2A9E 50%,#2A1A66)} .fd-celeste{background:linear-gradient(120deg,#1B8FB8,#2A5DB0 50%,#33298A)} .fd-ambar{background:linear-gradient(120deg,#B8621B,#8A3A6B 45%,#33207A)} .fd-rosa{background:linear-gradient(120deg,#C23F87,#7A2F9E 50%,#33207A)}
  .cb-top>svg.cir{position:absolute;right:0;top:0;width:250px;height:146px;color:var(--cel);opacity:.3}
  .es{position:absolute;left:4px;bottom:-20px;width:170px;height:190px} .es-c{position:absolute;top:0;right:0;bottom:0;left:0;transform-origin:50% 100%;animation:esRes 4.5s ease-in-out infinite} @keyframes esRes{50%{transform:scale(1.012) rotate(.5deg)}} .es-c>img:first-child{width:100%;display:block} .es.salta .es-c{animation:esSal .55s cubic-bezier(.3,1.5,.5,1)} @keyframes esSal{0%{transform:none}35%{transform:translateY(-9px) scale(1.03)}100%{transform:none}} .es.niega .es-c{animation:esNie .6s ease} @keyframes esNie{25%{transform:rotate(-2.5deg)}60%{transform:rotate(2.5deg)}}
  .es.foto{left:14px;bottom:20px;width:104px;height:104px} .ho{position:absolute;left:124px;top:-4px;width:56px;height:53px;color:#E9FBFF;filter:drop-shadow(0 0 8px rgba(139,227,255,.75));animation:hoFlo 3.4s ease-in-out infinite} .ho svg{width:100%;height:100%;animation:hoIn .4s cubic-bezier(.3,1.5,.5,1) both} @keyframes hoFlo{50%{transform:translateY(-4px)}} @keyframes hoIn{from{opacity:0;transform:scale(.3) translateY(30px)}} .ho-p circle{animation:cbPun 1s infinite} .ho-p circle:nth-child(2){animation-delay:.15s} .ho-p circle:nth-child(3){animation-delay:.3s}
  .co{position:absolute;top:-12px;width:8px;height:13px;border-radius:2px;animation:coCae 1.9s ease-in both} @keyframes coCae{to{transform:translateY(176px) rotate(520deg);opacity:.2}}
  .cb-bts{position:absolute;right:6px;top:4px;display:flex;gap:3px} .cb-nom{position:absolute;left:184px;right:12px;bottom:12px} .cb-nom i{display:inline-block;vertical-align:3px;margin-left:8px;padding:2px 7px;border-radius:8px;background:#8BE3FF;color:#231A66;font:800 .66rem/1.3 var(--f-txt);letter-spacing:.02em} .cb-est{display:inline-block;margin-top:6px;padding:3px 11px;border-radius:13px;background:rgba(255,255,255,.17);font-weight:700;font-size:.83rem;animation:cbMsj .3s both} .cb-est:empty{display:none}
  .cb-av{position:relative;flex:none;border-radius:50%} .cb-nom b{display:block;font:800 1.2rem/1.15 var(--f-tit)} .cb-nom span{display:block;margin-top:3px;font-size:.84rem;line-height:1.3;color:#EAF0FB}
  .cb-tb{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:none;color:#fff;display:grid;place-items:center} .cb-tb svg{width:21px;height:21px}
  .cb-cha{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:16px 12px 12px}
  .cb-yo{display:flex;justify-content:flex-end;margin:6px 0 14px} .cb-yo span{max-width:82%;padding:10px 15px;border-radius:20px 20px 5px 20px;background:#5B45D6;color:#fff;font-weight:600;overflow-wrap:anywhere;animation:cbMsj .22s both}
  .cb-bot{display:flex;gap:8px;align-items:flex-end;margin-bottom:8px;animation:cbMsj .3s cubic-bezier(.2,.8,.2,1) both} @keyframes cbMsj{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
  .cb-bot>.cb-av{width:34px;height:34px} .cb-bot>.cb-av.no{visibility:hidden} .cb-glob{flex:0 1 auto;min-width:0;max-width:calc(100% - 42px);padding:11px 15px;border-radius:20px 20px 20px 5px;background:#fff;box-shadow:0 1px 2px rgba(12,26,46,.08);font-size:1rem;overflow-wrap:anywhere} .cb-glob b{font-weight:800} .cb-glob.an{flex:1;padding:14px}
  .cb-pun{display:flex;gap:5px;padding:5px 2px} .cb-pun i{width:8px;height:8px;border-radius:50%;background:var(--cb);animation:cbPun 1s infinite} .cb-pun i:nth-child(2){animation-delay:.15s} .cb-pun i:nth-child(3){animation-delay:.3s} @keyframes cbPun{0%,60%,100%{transform:none;opacity:.35}30%{transform:translateY(-5px);opacity:1}}
  .cb-men{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:4px 0 12px 42px} .cb-men button{display:flex;flex-direction:column;align-items:flex-start;gap:9px;min-height:100px;padding:13px;border:0;border-radius:20px;background:#fff;color:#0C1A2E;text-align:left;box-shadow:0 1px 2px rgba(12,26,46,.08),0 10px 22px -14px rgba(12,26,46,.35);font:800 .97rem/1.2 var(--f-tit);animation:cbMsj .35s both;transition:transform .12s} .cb-men button:active{transform:scale(.96)} .cb-men button:nth-child(2){animation-delay:.05s} .cb-men button:nth-child(3){animation-delay:.1s} .cb-men button:nth-child(4){animation-delay:.15s}
  .cb-men i{width:40px;height:40px;border-radius:13px;display:grid;place-items:center;background:linear-gradient(140deg,#2C6FB5,#4A2FA8);color:#E9FBFF} .cb-men svg{width:21px;height:21px}
  .cb-chi{display:flex;flex-wrap:wrap;gap:7px;margin:4px 0 14px 42px;animation:cbMsj .35s .08s both} .cb-chi button{min-height:42px;padding:7px 14px;border:1.5px solid #5B45D6;border-radius:21px;background:#fff;color:#4430B0;font-weight:700;font-size:.9rem;text-align:left} .cb-chi button:active{background:var(--c2);color:#fff}
  .ia-sec{margin:16px 0 7px;font:800 .95rem var(--f-tit)} .cb-glob>.ia-sec:first-child{margin-top:0}
  .ia-nums{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px} .ia-nums div{border-radius:14px;padding:10px 12px;background:var(--pap)} .ia-nums div:last-child:nth-child(odd){grid-column:1/-1} .ia-nums div.mal{background:#FDECEC} .ia-nums div.bien{background:#E3F6EE} .ia-nums small{display:block;font-size:.8rem;font-weight:600} .ia-nums b{display:block;font:800 1.04rem/1.25 var(--f-tit);margin-top:3px;font-variant-numeric:tabular-nums;white-space:nowrap;font-size:clamp(.82rem,3.7vw,1rem);letter-spacing:-.02em;overflow-wrap:normal} .ia-nums .mal b{color:#B42318} .ia-nums .bien b{color:#08724C}
  .ia-dat{margin-top:10px} .ia-dat:first-child{margin-top:0} .ia-dat div{display:flex;gap:10px;padding:8px 0;border-bottom:1px solid #E4E1F5} .ia-dat span{flex:0 0 38%;font-size:.89rem} .ia-dat b{flex:1;font-weight:700;font-size:.92rem;text-align:right;overflow-wrap:anywhere}
  .ia-bar{display:grid;gap:9px} .ia-bar div{display:grid;grid-template-columns:1fr auto;gap:3px 10px;font-size:.91rem} .ia-bar span{font-weight:600;min-width:0;overflow-wrap:anywhere} .ia-bar b{font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap} .ia-bar i{grid-column:1/-1;height:9px;border-radius:6px;background:#E4E1F5;overflow:hidden} .ia-bar i u{display:block;height:100%;border-radius:6px;background:var(--c1);transform-origin:left;animation:iaCre .6s cubic-bezier(.2,.8,.2,1) both} .ia-bar div.hl u{background:#E0479E} @keyframes iaCre{from{transform:scaleX(0)}to{transform:none}}
  .ia-it{display:flex;width:100%;align-items:center;gap:9px;padding:10px 0;border:0;border-bottom:1px solid #E4E1F5;background:none;text-align:left;color:inherit;font-size:inherit;line-height:1.35} .ia-lis>.ia-it:last-child{border-bottom:0} button.ia-it{min-height:48px} button.ia-it:active{opacity:.6} .ia-it em{flex:none;width:25px;height:25px;border-radius:50%;background:#DDD7FB;color:#231A66;font:800 .8rem/25px var(--f-tit);text-align:center} .ia-it>span{flex:1;min-width:0} .ia-it>span b{display:block;font-weight:700;font-size:.93rem;overflow-wrap:anywhere} .ia-it>span small{display:block;font-size:.81rem;color:#3D4C63;margin-top:2px;overflow-wrap:anywhere}
  .ia-v{flex:none!important;max-width:45%;text-align:right;font-weight:800;font-size:.91rem;font-variant-numeric:tabular-nums} .ia-v small{font-weight:600} .ia-v.mal{color:#B42318} .ia-v.bien{color:#08724C} .ia-v.ojo{color:#8A5A00} .ia-it.eli::after{content:"›";flex:none;font:800 1.3rem var(--f-tit)}
  .ia-pt{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px} .ia-pt span{background:var(--pap);border-radius:9px;padding:4px 8px;font-size:.81rem} .ia-pt span b{display:inline!important;font-size:.81rem!important}
  .ia-mas{width:100%;min-height:42px;margin-top:8px;border:0;border-radius:13px;background:var(--pap);color:#0C1A2E;font-weight:700;font-size:.91rem}
  .ia-tab{overflow-x:auto} .ia-tab table{width:100%;border-collapse:collapse;font-size:.87rem} .ia-tab th{font:800 .83rem/1.25 var(--f-tit);text-align:right;padding:4px 5px 8px;vertical-align:bottom;border-bottom:2px solid #0C1A2E} .ia-tab td{padding:8px 5px;border-bottom:1px solid #E4E1F5;text-align:right;font-weight:700;font-variant-numeric:tabular-nums} .ia-tab td:first-child,.ia-tab th:first-child{text-align:left;font-weight:600;padding-left:0}
  .ia-fot{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px} .ia-fot a{border-radius:14px;overflow:hidden;background:var(--pap);color:inherit;text-decoration:none;font-size:.8rem} .ia-fot img{display:block;width:100%;height:120px;object-fit:cover} .ia-fot span{display:block;padding:7px 9px}
  .ia-pas{margin:0;padding:0;list-style:none;display:grid;gap:12px} .ia-pas li{display:flex;gap:11px;align-items:flex-start} .ia-pas em{flex:none;width:28px;height:28px;border-radius:50%;background:#5B45D6;color:#fff;font:800 .9rem/28px var(--f-tit);text-align:center} .ia-pas p{margin:3px 0 0;line-height:1.45}
  .ia-txt p{margin:0 0 8px} .ia-txt p:last-child{margin:0} .ia-tem{display:grid} .ia-tem button{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:46px;padding:9px 0;border:0;border-bottom:1px solid #E4E1F5;background:none;color:inherit;font-weight:700;font-size:.95rem;text-align:left} .ia-tem button:last-child{border:0} .ia-tem button::after{content:"›";font:800 1.2rem var(--f-tit)}
  .ia-preg details{border:1.5px solid #DDD8F6;border-radius:16px;background:#fff;padding:0 10px} .ia-preg details[open]{padding-bottom:6px} .ia-preg summary{display:flex;align-items:center;gap:9px;min-height:48px;padding:0 4px;font:800 .98rem var(--f-tit);cursor:pointer;list-style:none} .ia-preg summary::-webkit-details-marker{display:none} .ia-preg summary em{margin-left:auto;min-width:28px;padding:2px 8px;border-radius:11px;background:#E9E6FA;color:#4430B0;font:700 .8rem/1.4 var(--f-txt);font-style:normal;text-align:center}
  .cb .ia-tab{table-layout:auto;width:100%} .cb .ia-tab th,.cb .ia-tab td{overflow-wrap:normal;word-break:normal;hyphens:none;font-size:.84rem;padding-left:4px;padding-right:4px} .cb .ia-tab td:first-child{padding-left:0;min-width:74px} .cb .ia-tab td:last-child{padding-right:0}
  .cb-men .tod{grid-column:1/-1;flex-direction:row;align-items:center;justify-content:center;min-height:50px;background:#5B45D6;color:#fff;text-align:center} .ia-sug .pq b{font-weight:600} .ia-sug .pq small{color:#5B45D6;font-weight:700}
  .ia-preg{display:grid;gap:10px} .ia-preg b{display:block;font:800 .95rem var(--f-tit);margin-bottom:5px} .ia-preg button{display:block;width:100%;text-align:left;min-height:42px;margin-bottom:6px;padding:9px 13px;border-radius:14px;border:0;background:var(--pap);color:inherit;font-weight:600;font-size:.92rem}
  .ia-acc{display:flex;flex-wrap:wrap;gap:7px;margin-top:13px} .ia-acc:first-child{margin-top:0} .ia-acc a,.ia-acc button{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:0 15px;border-radius:22px;border:0;background:var(--c2);color:#fff;font-weight:700;font-size:.91rem;text-decoration:none} .ia-acc svg{width:17px;height:17px} .ia-acc .cop{background:var(--pap);color:#0C1A2E} .ia-acc .tour{background:#5B45D6;color:#fff}
  .ia-f{margin:12px 0 0;font-size:.82rem;line-height:1.4;color:#3D4C63!important}
  .cb-pie{flex:none;padding:9px 12px calc(11px + env(safe-area-inset-bottom,0px));background:#fff;color:#0C1A2E;text-align:left;font-size:15px}
  .cb-ctx{display:flex;align-items:center;gap:8px;margin-bottom:8px;font-size:.87rem} .cb-ctx[hidden],.cb-sug[hidden]{display:none} .cb-ctx span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} .cb-ctx button{flex:none;min-height:36px;padding:0 13px;border:0;border-radius:18px;background:var(--pap);color:#0C1A2E;font-weight:700;font-size:.85rem}
  .cb-sug{display:grid;gap:5px;margin-bottom:8px} .cb-sug button{display:block;width:100%;min-height:46px;text-align:left;border:0;border-radius:14px;background:var(--pap);color:inherit;padding:7px 13px} .cb-sug b{display:block;font-size:.93rem} .cb-sug small{display:block;font-size:.81rem;color:#3D4C63}
  .cb-form{display:flex;gap:8px} .cb-form input{flex:1;min-width:0;height:50px;padding:0 18px;border-radius:25px;border:2px solid transparent;background:var(--pap);color:#0C1A2E;font:500 16px var(--f-txt)} .cb-form input::placeholder{color:#4B5B73;opacity:1} .cb-form input:focus{outline:none;border-color:#5B45D6} .cb-form button{flex:none;width:50px;height:50px;border:0;border-radius:50%;background:linear-gradient(140deg,#E0479E,#5B45D6);color:#fff;display:grid;place-items:center} .cb-form button svg{width:23px;height:23px}
  .tr-luz{position:fixed;z-index:4000;border-radius:16px;box-shadow:0 0 0 4px #8BE3FF,0 0 0 9999px rgba(8,16,30,.72);transition:all .35s cubic-bezier(.2,.8,.2,1);pointer-events:none} .tr-tapa{position:fixed;top:0;right:0;bottom:0;left:0;z-index:3999}
  .tr-glo{position:fixed;z-index:4001;left:12px;right:12px;max-width:430px;margin:0 auto;display:flex;gap:11px;padding:14px;border-radius:22px;background:#fff;color:#0C1A2E;font:400 1rem/1.45 var(--f-txt);box-shadow:0 20px 50px -14px rgba(0,0,0,.6);animation:cbMsj .3s both} .tr-glo .cb-av{width:52px;height:52px} .tr-glo>div{flex:1;min-width:0} .tr-glo p{margin:2px 0 11px;color:inherit} .tr-glo footer{display:flex;align-items:center;gap:8px;padding:0;text-align:left;color:#0C1A2E;font-size:.88rem} .tr-glo footer span{flex:1;font-weight:700} .tr-glo button{min-height:42px;padding:0 17px;border:0;border-radius:21px;background:#5B45D6;color:#fff;font:700 .92rem var(--f-txt);cursor:pointer} .tr-glo button.no{background:#E9E6FA;color:#231A66}
  @media(prefers-reduced-motion:reduce){.cb,.cb *,.cb-fab,.cb-fab *,.cb-glo,.tr-luz,.tr-glo{animation:none!important;transition:none!important}}`;

  let caja = null, fondo = null, M = null, motor = null, cargando = null, abierta = false, ultCli = null, turno = 0;
  const bajar = f => new Promise((ok, no) => { const s = document.createElement('script'); s.src = f + '?v=' + VER; s.onload = ok; s.onerror = () => no(new Error(f)); document.head.appendChild(s); });
  const rol = () => { if (TM2()){ const s = window.TM2 && window.TM2.sesion && window.TM2.sesion(); return !s || s.rol === 'rep' ? 'V' : s.rol === 'sup' ? 'S' : 'J'; } const m = (window.RUTEO || {}).modo; return m === 'supervisor' ? 'S' : m === 'jefatura' ? 'J' : 'V'; };
  const app = () => TM2() ? 'TM2' : 'TR1';
  const quien = () => { const R = window.RUTEO || {}; const n = TM2() ? (rol() === 'J' || !window.TM2 || !window.TM2.nombre ? '' : window.TM2.nombre()) : R.modo === 'vendedor' && R.vendedor ? R.vendedor.vn : R.modo === 'supervisor' && R.nombreSup ? R.nombreSup(R.miSup) : ''; return String(n || '').split(' ')[0].toLowerCase().replace(/^./, x => x.toUpperCase()); };

  // ---------- Botón con la cara ----------
  function estilos(){ if ($('cbCss')) return; const st = document.createElement('style'); st.id = 'cbCss'; st.textContent = css.replace(/(\d)\.(\d)00(?=[a-z%;,) ])/g, '$1.$2'); document.head.appendChild(st); }
  function boton(){
    if ($('iaFab')) return; estilos(); const B = BOT();
    const L = ['personaje', 'pestana'].includes(B.lugar) ? B.lugar : 'tarjeta', tx = `<b>${esc(B.nombre)}</b><small>${esc(B.cargo)}</small>`;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'iaFab'; b.className = 'cb-fab entra lz-' + L; b.setAttribute('aria-label', 'Preguntarle a ' + B.nombre + ', ' + B.cargo);
    b.innerHTML = L === 'personaje' && !PROPIA() ? `<span class="lz-fig"><img src="${IMG('cuerpo')}" alt="">${gesto('')}</span><span class="lz-pl">${tx}</span><span class="lz-ca">${cara()}</span>` : L === 'personaje' ? `<span class="lz-fig">${cara()}</span><span class="lz-pl">${tx}</span><span class="lz-ca">${cara()}</span>` : `<span class="lz-ca">${cara()}</span><span class="lz-tx">${tx}</span>`;
    b.onclick = () => abrir(); document.body.appendChild(b); document.body.classList.remove('glo-personaje', 'glo-tarjeta', 'glo-pestana'); document.body.classList.add('con-ia', 'glo-' + L); setTimeout(() => b.classList.remove('entra'), 700);
    // se achica sola para no tapar la lista: a los 8 segundos o al bajar; vuelve entera al llegar arriba
    let baja = false, seg = 0; const chica = si => { if (b.isConnected && L !== 'pestana') b.classList.toggle('lz-mini', si); };
    const reloj = setInterval(() => { if (!b.isConnected) return clearInterval(reloj); if ($('portada') || document.hidden || abierta) return; seg++; if (seg === 1) globo(B); if (seg >= 9){ clearInterval(reloj); chica(true); } }, 1000);
    window.addEventListener('scroll', function f(){ if (!b.isConnected) return window.removeEventListener('scroll', f); const y = window.scrollY; if (y > 60 && !baja){ baja = true; chica(true); if ($('cbGlo')) $('cbGlo').remove(); } else if (y < 20 && baja){ baja = false; chica(false); } }, {passive: true});
  }
  function globo(B){
    const hoy = new Date().toDateString(); let visto = ''; try { visto = localStorage.getItem('cb_globito') || ''; } catch (e){}
    if (B.globito && visto !== hoy){ const g = document.createElement('button'); g.type = 'button'; g.id = 'cbGlo'; g.className = 'cb-glo'; g.textContent = B.globito; g.onclick = () => abrir(); document.body.appendChild(g); try { localStorage.setItem('cb_globito', hoy); } catch (e){} setTimeout(() => g.remove(), 9000); }
  }
  function armar(){
    estilos(); const B = BOT();
    fondo = document.createElement('div'); fondo.className = 'cb-fon'; fondo.hidden = true; fondo.onclick = () => cerrar(); document.body.appendChild(fondo);
    caja = document.createElement('section'); caja.className = 'cb' + (TM2() ? ' tm2' : ''); caja.hidden = true; caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-modal', 'true'); caja.setAttribute('aria-label', B.nombre);
    caja.innerHTML = `<header class="cb-top"><i class="cb-fd fd-azul on"></i><svg class="cir" viewBox="0 0 250 146" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M250 14h-46l-10 10h-40M250 40h-34l-9 9h-20M250 137h-40l-7-7h-30"/><g fill="currentColor" stroke="none"><circle cx="151" cy="24" r="3"/><circle cx="184" cy="49" r="3"/><circle cx="170" cy="130" r="3"/></g></svg><div class="es${PROPIA() ? ' foto' : ''}" id="cbEs"></div><div id="cbHo"></div><div class="cb-nom"><b>${esc(B.nombre)}${/virtual/i.test(B.nombre + B.cargo) ? '' : '<i>VIRTUAL</i>'}</b><span>${esc(B.cargo)}</span><em class="cb-est" id="cbEst" style="font-style:normal"></em></div><div class="cb-bts"><button type="button" class="cb-tb" id="iaNue" aria-label="Volver al menú">${I.casa}</button><button type="button" class="cb-tb" id="iaX" aria-label="Cerrar">${I.x}</button></div></header>
      <div class="cb-cha" id="iaCha" aria-live="polite"></div>
      <div class="cb-pie"><div class="cb-ctx" id="iaCtx" hidden><span></span><button type="button">Cambiar</button></div><div class="cb-sug" id="iaSug" hidden></div>
      <form class="cb-form" id="iaForm" autocomplete="off"><input id="iaIn" type="text" placeholder="Escribile a ${esc(B.nombre)}" aria-label="Escribí tu pregunta" enterkeyhint="send" autocapitalize="sentences"><button type="submit" aria-label="Enviar">${I.env}</button></form></div>`;
    document.body.appendChild(caja); animo('saluda'); if (!PROPIA()) Object.keys(ANIMO).forEach(k => { if (ANIMO[k].c) new Image().src = IMG(ANIMO[k].c); });
    $('iaX').onclick = cerrar; $('iaNue').onclick = () => { if (motor) motor.olvidar(); contexto(null); animo('saluda'); menu(true); };
    $('iaForm').onsubmit = e => { e.preventDefault(); const v = $('iaIn').value.trim(); if (v) preguntar(v); };
    $('iaCtx').querySelector('button').onclick = () => { motor.olvidar(); contexto(null); $('iaIn').focus(); };
    $('iaIn').oninput = () => { const s = $('iaSug'), l = motor ? motor.sugerir($('iaIn').value) : []; s.hidden = !l.length; s.innerHTML = l.map(x => x.q ? `<button type="button" class="pq" data-p="${esc(x.q)}"><b>${esc(x.q)}</b><small>Pregunta</small></button>` : `<button type="button" data-id="${esc(x.id)}" data-n="${esc(x.n)}"><b>${esc(x.n)}</b><small>${esc(x.s)}</small></button>`).join(''); s.querySelectorAll('button').forEach(b => b.onclick = () => b.dataset.p ? preguntar(b.dataset.p) : preguntar($('iaIn').value, b.dataset.id, b.dataset.n)); };
    caja.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
  }
  function abrir(){
    if ($('portada')) return; if ($('cbGlo')) $('cbGlo').remove(); const nueva = !caja; if (nueva) armar();
    caja.hidden = fondo.hidden = false; caja.classList.remove('va'); abierta = true; document.body.style.overflow = 'hidden'; document.body.classList.add('cb-abierto');
    const R = window.RUTEO; if (R && R.apilar) R.apilar('', cerrarYa, true, 'ia'); else try { history.pushState({ia: 1}, ''); } catch (e){}
    preparar(); if (nueva) saludo();
  }
  function cerrarYa(){ if (!abierta) return; abierta = false; document.body.style.overflow = ''; document.body.classList.remove('cb-abierto'); $('iaIn').blur(); caja.classList.add('va'); fondo.hidden = true; setTimeout(() => { if (!abierta) caja.hidden = true; }, 190); }
  function cerrar(){ const R = window.RUTEO; if (R && R.tope && R.tope() === 'ia') R.volver(); else if (history.state && history.state.ia) history.back(); else cerrarYa(); }
  window.addEventListener('popstate', () => { if (abierta && !(window.RUTEO && window.RUTEO.apilar)) cerrarYa(); });

  // ---------- Datos: se cargan mientras la persona ya puede escribir ----------
  function preparar(){
    if (!window.IAGuia && !preparar.g) preparar.g = bajar('app/ia-guia.js').catch(() => { preparar.g = null; });
    if (cargando) return cargando;
    cargando = (async () => { await Promise.all([window.IAMotor ? 0 : bajar('app/ia-motor.js'), window.IADatos ? 0 : bajar('app/ia-datos.js')]); M = await window.IADatos.cargar(() => {}); motor = window.IAMotor.crear(M); })();
    cargando.catch(e => { console.error('Chatbot', e); cargando = null; });
    return cargando;
  }

  // ---------- Reacciones del personaje ----------
  let anAct = '', hablaT = null;
  function animo(m, mudo){
    const A = ANIMO[m] || ANIMO.saluda, es = $('cbEs'); if (!es) return; const igual = anAct === m; anAct = m;
    if (!igual){ const top = es.parentNode, vs = [...top.querySelectorAll('.cb-fd')], v = vs[vs.length - 1], n = document.createElement('i'); n.className = 'cb-fd fd-' + A.f; top.insertBefore(n, v.nextSibling); void n.offsetWidth; n.classList.add('on'); setTimeout(() => vs.forEach(x => x.remove()), 520); }
    $('cbEst').textContent = A.e; const es2 = $('cbEst'); es2.style.animation = 'none'; void es2.offsetWidth; es2.style.animation = '';
    $('cbHo').innerHTML = `<div class="ho"><svg viewBox="0 0 48 46" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2h30a7 7 0 0 1 7 7v25a7 7 0 0 1-7 7H19l-8 5v-5H9a7 7 0 0 1-7-7V9a7 7 0 0 1 7-7z" fill="#8BE3FF" fill-opacity=".26" stroke="#A9ECFF" stroke-width="2"/>${HOLO[A.o]}</svg></div>`;
    if (PROPIA()){ if (!es.firstChild) es.innerHTML = cara(); return; }
    const poner = c => { const d = es.querySelector('.es-c'); if (!d){ es.innerHTML = `<div class="es-c"><img src="${IMG('cuerpo')}" alt="">${gesto(c)}</div>`; return; } const v = d.querySelector('.mk-p'); if (v) v.remove(); d.querySelector('img').insertAdjacentHTML('afterend', gesto(c)); };
    clearInterval(hablaT); poner(A.c); const x = es.querySelector('.mk-x'); if (x) x.remove(); if (A.x === 'vincha') es.querySelector('.es-c').insertAdjacentHTML('beforeend', VINCHA);
    es.classList.remove('salta', 'niega'); void es.offsetWidth; if (m === 'festeja' || m === 'sorpresa' || m === 'carino') es.classList.add('salta'); if (m === 'preocupa' || m === 'duda') es.classList.add('niega');
    es.parentNode.querySelectorAll('.co').forEach(c => c.remove()); if (m === 'festeja') for (let i = 0; i < 22; i++){ const c = document.createElement('i'); c.className = 'co'; c.style.cssText = `left:${Math.round(Math.random() * 100)}%;background:${['#8BE3FF', '#FF6FB5', '#FFD45E', '#6BE7B4', '#fff'][i % 5]};animation-delay:${(Math.random() * .7).toFixed(2)}s`; es.parentNode.appendChild(c); setTimeout(() => c.remove(), 2900); }
    // mueve la boca un momento mientras contesta
    if (!mudo && ['saluda', 'ensena', 'precio', 'ruta', 'busca'].includes(m)){ let n = 0; hablaT = setInterval(() => { poner(n % 2 ? A.c === 'habla' ? '' : A.c : 'habla'); if (++n > 5){ clearInterval(hablaT); poner(A.c); } }, 190); }
  }
  // Deduce el ánimo por lo que dice la respuesta, no solo por la pregunta
  function deducir(r, txt){
    if (r.an) return r.an; if (r.k === 'guia' || r.recorrido) return 'ensena'; if (r.no || (r.b || []).some(b => b.elegir) || /^¿/.test(r.t || '')) return 'duda';
    if (['precio', 'stock'].includes(r.k)) return /sin stock/i.test(r.t) ? 'preocupa' : 'precio'; if (r.k === 'oferta') return 'idea';
    if (['listar', 'dias', 'direccion', 'ultVisita', 'horas', 'atiende'].includes(r.k) || r.k === 'visitas' && !r.cli) return 'ruta';
    if (/^(gracias|genial|buenisimo)/i.test(txt)) return 'carino'; return 'busca';
  }

  // ---------- Conversación ----------
  const C = () => $('iaCha'), abajo = el => { const c = C(); c.scrollTo({top: el ? el.offsetTop - c.offsetTop - 10 : c.scrollHeight, behavior: 'smooth'}); };
  const pausa = ms => new Promise(ok => setTimeout(ok, ms));
  function burbuja(html, o){ o = o || {}; const d = document.createElement('div'); d.className = 'cb-bot'; d.innerHTML = `<span class="cb-av${o.seguida ? ' no' : ''}">${o.seguida ? '' : cara(o.m)}</span><div class="cb-glob${o.ancha ? ' an' : ''}">${html}</div>`; C().appendChild(d); return d; }
  const puntos = () => burbuja('<div class="cb-pun"><i></i><i></i><i></i></div>');
  const limpia = () => C().querySelectorAll('.cb-chi,.cb-men').forEach(x => x.remove());
  function menu(solo){
    limpia(); if (solo) burbuja(neg(uno(['¿Con qué seguimos?', '¿Qué más necesitás?', 'Decime, ¿qué querés ver?']))); const V = rol() === 'V', d = document.createElement('div'); d.className = 'cb-men';
    const op = [['ruta', V ? 'Mi ruta de hoy' : 'Cómo va el equipo', V ? '¿Qué clientes visito hoy?' : (TM2() ? 'Cumplimiento de ayer' : 'Ranking de vendedores')], ['cli', 'Consultar un cliente', 'C'], ['pre', 'Precios y stock', 'P'], ['uso', 'Cómo usar la app', 'U']];
    d.innerHTML = op.map(x => `<button type="button" data-o="${esc(x[2])}"><i>${I[x[0]]}</i>${esc(x[1])}</button>`).join('') + '<button type="button" class="tod" data-o="Ver todas las preguntas">Ver todas las preguntas</button>'; C().appendChild(d); abajo();
    d.querySelectorAll('button').forEach(b => b.onclick = () => { const o = b.dataset.o, t = b.textContent;
      if (o === 'C') return guion(t, 'Escribime el nombre o el código del cliente. Si no te acordás del nombre completo, poné una parte.', ['¿Quiénes no compraron este mes?', '¿Quiénes bajaron su compra?', 'Top 10 clientes']);
      if (o === 'P') return preguntar('precio', null, null, t); if (o === 'U') return preguntar('usar la app', null, null, t); preguntar(o, null, null, t); });
  }
  const uno = l => l[Math.floor(Math.random() * l.length)];
  async function saludo(){
    const B = BOT(), h = new Date().getHours(), n = quien(), t = ++turno, p = puntos(); await pausa(550); if (t !== turno) return; p.remove();
    burbuja(neg(`¡${h < 12 ? 'Buen día' : h < 19 ? 'Buenas tardes' : 'Buenas noches'}${n ? ', **' + n + '**' : ''}! Soy **${B.nombre}**, tu asistente virtual. Te ayudo con tus clientes y te enseño a usar la app.`)); menu();
    try { await cargando; } catch (e){ return; } if (t !== turno || !motor) return; const r = motor.resumen(); if (r){ const b = burbuja(neg(r), {seguida: true}), m = C().querySelector('.cb-men'); if (m) C().insertBefore(b, m); abajo(); }
  }
  async function guion(yo, dice, ch){ limpia(); turno++; const u = mio(yo); animo('duda'); burbuja(neg(dice), {m: 'duda'}); chips(ch); abajo(u); if (!(window.matchMedia && matchMedia('(pointer:coarse)').matches)) $('iaIn').focus(); }
  function mio(t){ const u = document.createElement('div'); u.className = 'cb-yo'; u.innerHTML = `<span>${esc(t)}</span>`; C().appendChild(u); return u; }
  function contexto(c){ ultCli = c; const x = $('iaCtx'); x.hidden = !c; if (c) x.querySelector('span').innerHTML = 'Hablamos de <b>' + esc(c.n) + '</b>'; }
  function chips(l){ C().querySelectorAll('.cb-chi').forEach(x => x.remove()); if (!l || !l.length) return; const d = document.createElement('div'); d.className = 'cb-chi'; d.innerHTML = l.map(t => `<button type="button">${esc(t)}</button>`).join(''); d.querySelectorAll('button').forEach(b => b.onclick = () => { const t = b.textContent; if (t === 'Volver al menú'){ if (motor) motor.olvidar(); contexto(null); mio(t); animo('saluda'); menu(true); } else preguntar(t === 'Más ejemplos' ? 'ayuda' : t, null, null, t); }); C().appendChild(d); }

  // ---------- Dibujo de las respuestas ----------
  function item(x, i, b){
    const et = b.num ? `<em>${i + 1}</em>` : '', v = x.v || x.vs ? `<span class="ia-v ${x.ton || ''}">${esc(x.v || '')}${x.vs ? `<small>${esc(x.vs)}</small>` : ''}</span>` : '', pt = x.tab ? `<span class="ia-pt">${x.tab.map(t => `<span><b>${esc(t[0])}</b> ${esc(t[1])}</span>`).join('')}</span>` : '';
    const toca = x.c || x.q, at = x.c ? ` data-c="${esc(x.c)}" data-n="${esc(x.t)}" data-pq="${esc(x.pq || '')}"` : x.q ? ` data-q="${esc(x.q)}" data-n="${esc(x.t)}"${x.pers ? ' data-pers="1"' : ''}` : '';
    return `<${toca ? 'button type="button"' : 'div'} class="ia-it${b.elegir ? ' eli' : ''}"${at}>${et}<span><b>${esc(x.t)}</b>${x.s ? `<small>${esc(x.s)}</small>` : ''}${pt}</span>${v}</${toca ? 'button' : 'div'}>`;
  }
  const barras = (f, max) => { const m = Math.max(1, ...f.map(x => x[1])); return f.slice(0, max).map(x => `<div class="${x[3] ? 'hl' : ''}"><span>${esc(x[0])}</span><b>${esc(x[2])}</b><i><u style="width:${x[1] > 0 ? Math.max(1.5, x[1] / m * 100) : 0}%"></u></i></div>`).join(''); };
  const idFoto = u => (String(u || '').match(/\/d\/([\w-]+)/) || String(u || '').match(/[?&]id=([\w-]+)/) || [])[1] || '', mil = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  function bloque(b, k){
    if (b.k === 'sec') return `<h3 class="ia-sec">${esc(b.t)}</h3>`;
    if (b.k === 'nums') return `<div class="ia-nums">${b.f.map(x => `<div class="${x[2] || ''}"><small>${esc(x[0])}</small><b>${esc(x[1])}</b></div>`).join('')}</div>`;
    if (b.k === 'datos') return `<div class="ia-dat">${b.f.map(x => `<div><span>${esc(x[0])}</span><b>${esc(x[1])}</b></div>`).join('')}</div>`;
    if (b.k === 'barras'){ const n = b.max || 14; return `<div class="ia-bar" data-b="${k}">${barras(b.f, n)}</div>${b.f.length > n ? `<button type="button" class="ia-mas" data-mas="${k}">Ver ${b.f.length - n} más</button>` : ''}`; }
    if (b.k === 'tabla') return `<div class="ia-tab"><table><tr>${b.h.map(x => `<th>${esc(x)}</th>`).join('')}</tr>${b.f.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table></div>`;
    if (b.k === 'fotos') return `<div class="ia-fot">${b.f.map(x => `<a href="${/^https:\/\//.test(x.u) ? esc(x.u) : '#'}" target="_blank" rel="noopener"><img loading="lazy" alt="" src="https://drive.google.com/thumbnail?id=${encodeURIComponent(idFoto(x.u))}&sz=w500"><span>${esc([x.t, x.s].filter(Boolean).join(' · '))}</span></a>`).join('')}</div>`;
    if (b.k === 'pasos') return `<ol class="ia-pas">${b.f.map((x, i) => `<li><em>${i + 1}</em><p>${neg(x)}</p></li>`).join('')}</ol>`;
    if (b.k === 'texto') return `<div class="ia-txt">${b.f.map(x => `<p>${neg(x)}</p>`).join('')}</div>`;
    if (b.k === 'temas') return `<div class="ia-tem">${b.f.map(x => `<button type="button" data-tema="${esc(x.id)}">${esc(x.t)}</button>`).join('')}</div>`;
    if (b.k === 'pregs') return `<div class="ia-preg">${b.g.map((g, i) => { const l = g[1].map(q => `<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join(''); return b.g.length > 2 ? `<details${i ? '' : ' open'}><summary>${esc(g[0])}<em>${g[1].length}</em></summary>${l}</details>` : `<div><b>${esc(g[0])}</b>${l}</div>`; }).join('')}</div>`;
    if (b.k === 'lista'){ const n = b.max || 8; return `<div class="ia-lis" data-b="${k}">${b.f.slice(0, n).map((x, i) => item(x, i, b)).join('')}</div>${b.f.length > n ? `<button type="button" class="ia-mas" data-mas="${k}">Ver más (${mil(b.f.length - n)})</button>` : ''}`; }
    return '';
  }
  function texto(r){   // para pegar en WhatsApp
    const o = [String(r.t).replace(/\*\*/g, '*')]; (r.b || []).forEach(b => { if (b.k === 'sec') o.push('', '*' + b.t + '*'); else if (b.k === 'lista') b.f.slice(0, 30).forEach((x, i) => o.push((b.num ? (i + 1) + '. ' : '- ') + x.t + (x.v ? ': ' + x.v : '') + (x.vs ? ' (' + x.vs + ')' : ''))); else if (b.k === 'tabla') b.f.forEach(x => o.push('- ' + x[0] + ': ' + x[1] + ' / ' + x[2])); else if (b.k === 'nums' || b.k === 'datos') b.f.forEach(x => o.push(x[0] + ': ' + x[1])); else if (b.k === 'barras') b.f.slice(0, 14).forEach(x => o.push('- ' + x[0] + ': ' + x[2])); }); if (r.f) o.push('', r.f); return o.join('\n');
  }
  async function preguntar(txt, id, nom, ver, tema){
    const t = ++turno; limpia(); $('iaIn').value = ''; $('iaSug').hidden = true; if (window.matchMedia && matchMedia('(pointer:coarse)').matches) $('iaIn').blur();
    C().querySelectorAll('.cb-pun').forEach(x => x.closest('.cb-bot').remove());
    const u = mio(ver || (nom ? (txt.trim().split(/\s+/).length > 3 && !txt.includes(nom) ? txt + ': ' + nom : nom) : txt)), p = puntos(); abajo(u); animo('piensa', true);
    let r = null; const t0 = Date.now();
    try {
      if (!window.IAGuia) await (preparar.g || (preparar(), preparar.g));
      if (!id && window.IAGuia) r = tema ? window.IAGuia.uno(tema, app(), rol()) : window.IAGuia.responder(txt, app(), rol());
      if (!r){ await preparar(); r = motor.responder(txt, id); }
    } catch (e){ console.error('Chatbot', txt, e); r = motor ? {t: 'Esa no la entendí bien. ¿Me la escribís de otra forma?', chips: motor.ejemplos, no: true} : {t: 'No pude cargar los datos de los clientes. Revisá la conexión y probá otra vez.', chips: [txt, 'Cómo usar la app'], no: true}; }
    await pausa(Math.max(0, 420 - (Date.now() - t0))); p.remove(); if (t !== turno) return;
    const an = deducir(r, txt); animo(an);
    if (r.recorrido){ burbuja('¡Vamos! Te muestro la app por partes.'); setTimeout(() => recorrer(window.IAGuia.recorrido(app(), rol())), 700); return; }
    if (r.t) burbuja(neg(r.t), {m: an});
    const acc = (r.tour ? `<button type="button" class="tour" data-tour>${I.ver}Mostrame en la app</button>` : '') + (r.a || []).map(a => a.u ? `<a href="${esc(a.u)}"${/^http/.test(a.u) ? ' target="_blank" rel="noopener"' : ''}>${I[a.i] || ''}${esc(a.t)}</a>` : `<button type="button" data-lp="${esc(a.lp)}">${I[a.i] || ''}${esc(a.t)}</button>`).join(''), cop = r.k !== 'guia' && (r.b || []).length && !r.b.some(b => b.k === 'pregs' || b.elegir) ? `<button type="button" class="cop" data-cop>${I.cop}Copiar</button>` : '';
    const cu = (r.b || []).map(bloque).join('') + (acc || cop ? `<div class="ia-acc">${acc}${cop}</div>` : '') + (r.f ? `<p class="ia-f">${esc(r.f)}</p>` : '');
    if (cu){ const d = burbuja(cu, {ancha: true, seguida: !!r.t, m: an}); d.addEventListener('click', e => tocar(e, r, d)); }
    if (r.k !== 'guia') contexto(r.cli || (r.k === 'comparar' || r.no || (r.b || []).some(b => b.elegir) || /^(gracias|ayuda)/i.test(txt) ? ultCli : null));
    const ch = (r.chips || []).slice(0, 4); if (!ch.includes('Volver al menú')) ch.push('Volver al menú'); chips(ch); abajo(u);
  }
  function tocar(e, r, d){
    const t = e.target.closest('button'); if (!t) return; const D = t.dataset;
    if (D.mas != null){ const b = r.b[+D.mas], box = d.querySelector(`[data-b="${D.mas}"]`), n = box.children.length + 25; if (b.k === 'barras'){ box.innerHTML = barras(b.f, 999); t.remove(); return; } box.innerHTML = b.f.slice(0, n).map((x, i) => item(x, i, b)).join(''); if (n >= b.f.length) t.remove(); else t.textContent = `Ver más (${mil(b.f.length - n)})`; return; }
    if (D.tema) return preguntar(t.textContent, null, null, t.textContent, D.tema);
    if (D.tour != null) return recorrer(r.tour);
    if (D.c) return preguntar(D.pq || 'todo sobre', D.c, D.n);
    if (D.q) return preguntar(D.q, null, null, D.pers ? D.n : D.q);
    if (D.lp){ const c = motor.cliente(D.lp); cerrar(); setTimeout(() => window.Precios.abrirCliente({nombre: c.n, codigo: c.cod, lp: c.lp, pm: c.pm}), 260); return; }
    if (D.cop != null){ const ok = () => { t.lastChild.textContent = '¡Copiado!'; setTimeout(() => { t.lastChild.textContent = 'Copiar'; }, 1600); }, x = texto(r); (navigator.clipboard ? navigator.clipboard.writeText(x) : Promise.reject()).then(ok).catch(() => { const a = document.createElement('textarea'); a.value = x; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok(); } catch (_){} a.remove(); }); }
  }

  // ---------- "Mostrame en la app": señala el botón de verdad ----------
  function irA(sec){ if (!sec) return; if (TM2()){ const b = document.querySelector(`[data-tab="${sec}"]`); if (b) b.click(); } else if (window.RUTEO) window.RUTEO.setSeccion(sec); }
  const visible = s => [...document.querySelectorAll(s)].find(e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4; });
  async function recorrer(pasos){
    if (window.IA.demoTour) return window.IA.demoTour(pasos);
    if (abierta) cerrar(); await pausa(320); const tapa = document.createElement('div'), luz = document.createElement('div'), glo = document.createElement('div'); tapa.className = 'tr-tapa'; luz.className = 'tr-luz'; glo.className = 'tr-glo'; document.body.append(tapa, luz, glo); document.body.classList.add('en-tour'); let vistos = 0;
    const fin = v => { document.body.classList.remove('en-tour'); tapa.remove(); luz.remove(); glo.remove(); if (v) setTimeout(abrir, 120); };
    for (let i = 0; i < pasos.length; i++){
      let [sec, sel, dice, sel2, dice2] = pasos[i]; irA(sec); let el = null; for (let k = 0; k < (sel2 ? 5 : 14) && !(el = visible(sel)); k++) await pausa(180); if (!el && sel2 && (el = visible(sel2))) dice = dice2; if (!el) continue; vistos++;
      const alto = el.getBoundingClientRect().height; if (getComputedStyle(el).position !== 'fixed' && !el.closest('.tabbar')) el.scrollIntoView({block: alto > innerHeight * .5 ? 'start' : 'center'}); await pausa(260);
      const r = el.getBoundingClientRect(), top = Math.max(8, r.top - 6), bot = Math.min(innerHeight - 8, r.bottom + 6, top + innerHeight * .52); Object.assign(luz.style, {top: top + 'px', left: Math.max(6, r.left - 6) + 'px', width: Math.min(innerWidth - 12, r.width + 12) + 'px', height: bot - top + 'px'});
      const ult = i === pasos.length - 1; glo.innerHTML = `<span class="cb-av">${cara('ensena')}</span><div><p>${neg(dice)}</p><footer><span>${pasos.length > 1 ? (i + 1) + ' de ' + pasos.length : ''}</span>${ult ? '' : '<button type="button" class="no">Salir</button>'}<button type="button" class="si">${ult ? 'Entendido' : 'Siguiente'}</button></footer></div>`;
      const aba = bot + glo.offsetHeight + 18 < innerHeight; glo.style.top = (aba ? bot + 14 : Math.max(10, top - glo.offsetHeight - 14)) + 'px';
      const sigue = await new Promise(ok => { glo.querySelector('.si').onclick = () => ok(true); const n = glo.querySelector('.no'); if (n) n.onclick = () => ok(false); }); if (!sigue) return fin(true);
    }
    fin(true); if (!vistos) setTimeout(() => { burbuja('Ahora no encuentro ese botón en tu pantalla, puede que hoy no tengas datos ahí. Seguí los pasos que te dejé.'); abajo(); }, 500);
  }
  window.IA = {boton, abrir, preguntar, _pausa: pausa};

  // TR1: el botón aparece con la app. TM2: cuando la persona entra.
  const iniciar = () => { if (TM2()){ let n = 0; const t = setInterval(() => { if (window.TM2 && window.TM2.sesion() && !$('portada')){ clearInterval(t); boton(); } else if (++n > 3600) clearInterval(t); }, 500); } else boton(); };
  if (document.readyState === 'complete') iniciar(); else window.addEventListener('load', iniciar);
})();

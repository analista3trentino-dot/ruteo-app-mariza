// =====================================================================
//  INTERACCIÓN (respuesta al tocar, deslizar entre secciones, transiciones)
// ---------------------------------------------------------------------
//  Archivo liviano, sin librerías. No cambia datos ni pantallas: solo
//  agrega movimiento y respuesta al tocar. Respeta "reducir movimiento"
//  del celular. No hace falta modificar este archivo.
// =====================================================================
(function () {
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vibrar = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch(e){} };

  // ---------- Estilos ----------
  const css = `
  :where(button,[role="button"],.tabbar-btn,.po-btn,.po-seguir){transition:transform .12s ease, filter .12s ease;-webkit-tap-highlight-color:transparent}
  :where(button,[role="button"],.tabbar-btn,.po-btn,.po-seguir):active{transform:scale(.96);filter:brightness(.96)}
  .tabbar-btn.ix-pop svg{animation:ixPop .35s ease}
  @keyframes ixPop{0%{transform:scale(1)}40%{transform:scale(1.22) translateY(-2px)}100%{transform:scale(1)}}
  .ix-entra-izq{animation:ixIzq .26s ease both}
  .ix-entra-der{animation:ixDer .26s ease both}
  @keyframes ixIzq{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:none}}
  @keyframes ixDer{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:none}}
  .ix-guia{position:fixed;top:50%;z-index:60;width:38px;height:38px;margin-top:-19px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(12,26,46,.82);color:#fff;box-shadow:0 8px 20px -8px rgba(0,0,0,.5);opacity:0;pointer-events:none;transition:opacity .12s}
  .ix-guia.izq{left:10px}.ix-guia.der{right:10px}
  .vs{cursor:pointer}
  .ix-confeti{position:fixed;inset:0;z-index:80;pointer-events:none}

  .ix-onda{position:fixed;z-index:70;pointer-events:none;overflow:hidden}
  .ix-onda i{position:absolute;border-radius:50%;background:currentColor;opacity:.22;transform:scale(0);animation:ixOnda .5s ease-out forwards}
  @keyframes ixOnda{to{transform:scale(1);opacity:0}}
  .ix-sube{animation:ixSube .45s cubic-bezier(.2,.7,.2,1) both}
  @keyframes ixSube{from{opacity:0;transform:translateY(16px) scale(.98)}to{opacity:1;transform:none}}
  .ix-tip{position:fixed;left:50%;bottom:calc(150px + env(safe-area-inset-bottom));z-index:65;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:10px 16px;border-radius:999px;background:#0C1A2E;color:#fff;font-size:.86rem;font-weight:600;box-shadow:0 14px 30px -12px rgba(0,0,0,.55);white-space:nowrap;animation:ixTipIn .35s ease both}
  .ix-tip .ix-mano{display:inline-block;animation:ixMano 1.1s ease-in-out infinite}
  @keyframes ixTipIn{from{opacity:0;transform:translate(-50%,12px)}to{opacity:1;transform:translate(-50%,0)}}
  @keyframes ixMano{0%,100%{transform:translateX(-7px)}50%{transform:translateX(7px)}}
  @media (prefers-reduced-motion:reduce){.ix-sube,.ix-onda i,.ix-tip .ix-mano{animation:none}}
  @media (prefers-reduced-motion:reduce){.ix-entra-izq,.ix-entra-der,.tabbar-btn.ix-pop svg{animation:none}}`;
  try { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch(e){}

  // ---------- Vibración corta al tocar botones (solo celulares que la tienen) ----------
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.tabbar-btn,.po-btn,.po-seguir,button');
    if (b && !b.disabled) vibrar(6);
  }, true);

  // ---------- Secciones visibles en el orden de la barra ----------
  const VISTAS = { ruta: 'listView', top: 'topView', visitas: 'visitasView', compe: 'compeView', control: 'controlView', jefatura: 'jefaturaView', precios: 'preciosView', ventas: 'ventasView' };
  const botones = () => [...document.querySelectorAll('.tabbar-btn[data-sec]')].filter(b => !b.hidden && b.offsetParent !== null);
  const indice = s => botones().findIndex(b => b.dataset.sec === s);

  // ---------- Transición al cambiar de sección ----------
  let anterior = document.body.dataset.seccion || 'ruta';
  new MutationObserver(() => {
    const s = document.body.dataset.seccion; if (!s || s === anterior) return;
    const dir = indice(s) > indice(anterior) ? 'der' : 'izq';
    anterior = s;
    const btn = document.querySelector('.tabbar-btn[data-sec="' + s + '"]');
    if (btn && !reduce){ btn.classList.remove('ix-pop'); void btn.offsetWidth; btn.classList.add('ix-pop'); }
    const v = document.getElementById(VISTAS[s]);
    if (v && !reduce){ v.classList.remove('ix-entra-izq', 'ix-entra-der'); void v.offsetWidth; v.classList.add('ix-entra-' + dir); setTimeout(() => v.classList.remove('ix-entra-' + dir), 320); }
  }).observe(document.body, { attributes: true, attributeFilter: ['data-seccion'] });

  // ---------- Deslizar con el dedo para cambiar de sección ----------
  const guia = document.createElement('div'); guia.className = 'ix-guia';
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(guia));
  const FLECHA = d => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="${d === 'izq' ? '15 18 9 12 15 6' : '9 18 15 12 9 6'}"/></svg>`;

  function bloquea(el){   // no deslizar sobre mapas, campos, listas que se mueven de costado o ventanas abiertas
    for (let n = el; n && n !== document.body; n = n.parentElement){
      if (n.matches && n.matches('input,textarea,select,.leaflet-container,[data-no-swipe],#portada,dialog,[role="dialog"]')) return true;
      const cs = getComputedStyle(n);
      if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && n.scrollWidth > n.clientWidth + 4) return true;
      if (cs.position === 'fixed' && !n.classList.contains('tabbar')) return true;   // hojas y ventanas encima
    }
    return false;
  }

  let t0 = null;
  document.addEventListener('touchstart', e => {
    if (e.touches.length !== 1 || document.getElementById('portada') || bloquea(e.target)) { t0 = null; return; }
    const p = e.touches[0]; t0 = { x: p.clientX, y: p.clientY, t: Date.now(), dir: null };
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!t0) return;
    const p = e.touches[0], dx = p.clientX - t0.x, dy = p.clientY - t0.y;
    if (Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx)) { t0 = null; guia.style.opacity = 0; return; }
    if (Math.abs(dx) > 30 && Math.abs(dx) > 2 * Math.abs(dy)){
      const dir = dx < 0 ? 'der' : 'izq';
      if (t0.dir !== dir){ t0.dir = dir; guia.className = 'ix-guia ' + dir; guia.innerHTML = FLECHA(dir); }
      guia.style.opacity = Math.min(1, (Math.abs(dx) - 30) / 60);
    }
  }, { passive: true });
  document.addEventListener('touchend', e => {
    guia.style.opacity = 0;
    if (!t0) return;
    const p = e.changedTouches[0], dx = p.clientX - t0.x, dy = p.clientY - t0.y, ms = Date.now() - t0.t; t0 = null;
    if (Math.abs(dx) < 80 || Math.abs(dx) < 2 * Math.abs(dy) || ms > 700) return;
    const lista = botones(), i = lista.findIndex(b => b.dataset.sec === document.body.dataset.seccion);
    const j = i + (dx < 0 ? 1 : -1);
    if (i < 0 || j < 0 || j >= lista.length) return;
    lista[j].click();
  }, { passive: true });


  // ---------- Onda al tocar tarjetas y botones ----------
  const TOCABLES = '.cartera,.mes-t,.tp-dia,.tp-fila,.tp-ruta,.tabbar-btn,.po-btn,.po-seguir,.rz-g>summary,.rz>summary,.fx-card,.vs';
  document.addEventListener('pointerdown', e => {
    if (reduce || e.button > 0) return;
    const el = e.target.closest && e.target.closest(TOCABLES); if (!el) return;
    const r = el.getBoundingClientRect(); if (r.width < 20 || r.height < 20) return;
    const cs = getComputedStyle(el);
    const capa = document.createElement('div'); capa.className = 'ix-onda';
    Object.assign(capa.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: cs.borderRadius, color: /rgb\(255, 255, 255\)|#fff/.test(cs.backgroundColor) ? '#2E5BFF' : '#ffffff' });
    const d = Math.max(r.width, r.height) * 2.2, o = document.createElement('i');
    Object.assign(o.style, { width: d + 'px', height: d + 'px', left: (e.clientX - r.left - d / 2) + 'px', top: (e.clientY - r.top - d / 2) + 'px' });
    capa.appendChild(o); document.body.appendChild(capa); setTimeout(() => capa.remove(), 520);
  }, { passive: true });

  // ---------- Tarjetas que aparecen y números que cuentan al entrar en pantalla ----------
  const CONT = ['main', 'topView', 'visitasView', 'compeView', 'controlView', 'jefaturaView', 'preciosView', 'ventasView'];
  const TARJ = 'article,section,details.rz,.mes-t,.tp-dia,.tp-tabla,.tp-ruta,.rz-g';
  const vistos = new WeakSet();
  let cola = 0, ultimo = 0;
  const escribiendo = () => { const a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName); };

  const NUM = /^\s*([\d.]+(?:,\d+)?)\s*(%|M)?\s*$/;
  function contar(el){
    const txt = el.textContent, m = txt.match(NUM); if (!m) return;
    const crudo = m[1], dec = (crudo.split(',')[1] || '').length, conMiles = /\.\d{3}/.test(crudo);
    const fin = parseFloat(crudo.replace(/\./g, '').replace(',', '.')); if (!isFinite(fin) || fin === 0) return;
    const fmt = v => { let t = v.toFixed(dec); let [e, d] = t.split('.'); if (conMiles) e = e.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return txt.replace(crudo, d ? e + ',' + d : e); };
    const t0 = performance.now(), dur = 700; let ult = txt;
    (function paso(now){
      if (!el.isConnected || el.textContent !== ult) return;            // la app cambió el número: no tocar
      const k = Math.max(0, Math.min(1, (now - t0) / dur)), v = fin * (1 - Math.pow(1 - k, 3));
      ult = k < 1 ? fmt(v) : txt; el.textContent = ult;
      if (k < 1) requestAnimationFrame(paso);
    })(t0);
  }
  function barra(el){
    const w = el.style.width; if (!/%$/.test(w) || parseFloat(w) <= 0) return;
    try { el.animate([{ width: '0%' }, { width: w }], { duration: 800, easing: 'cubic-bezier(.2,.7,.2,1)' }); } catch(e){}
  }

  const io = 'IntersectionObserver' in window ? new IntersectionObserver(ents => {
    const ahora = performance.now(); if (ahora - ultimo > 250) cola = 0; ultimo = ahora;
    ents.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target; io.unobserve(el);
      if (el.dataset.ixT && !escribiendo()){ el.style.animationDelay = Math.min(cola++, 8) * 55 + 'ms'; el.classList.add('ix-sube'); setTimeout(() => { el.classList.remove('ix-sube'); el.style.animationDelay = ''; }, 1100); }
      if (el.dataset.ixN) contar(el);
      if (el.dataset.ixB) barra(el);
    });
  }, { threshold: .12 }) : null;

  function preparar(raiz){
    if (!io || reduce || !raiz) return;
    raiz.querySelectorAll(TARJ).forEach(el => {
      if (vistos.has(el) || (el.parentElement && el.parentElement.closest(TARJ))) return;   // solo la tarjeta de afuera
      if (el.getBoundingClientRect().height < 36) return;
      vistos.add(el); el.dataset.ixT = '1'; io.observe(el);
    });
    raiz.querySelectorAll('b,strong,.num,.n,[class*="-n"]').forEach(el => {
      if (vistos.has(el) || el.children.length || !NUM.test(el.textContent)) return;
      if (parseFloat(getComputedStyle(el).fontSize) < 14) return;
      vistos.add(el); el.dataset.ixN = '1'; io.observe(el);
    });
    raiz.querySelectorAll('[style*="width"]').forEach(el => {
      if (vistos.has(el) || !/%$/.test(el.style.width) || el.getBoundingClientRect().height > 14) return;
      vistos.add(el); el.dataset.ixB = '1'; io.observe(el);
    });
  }
  let pend = null;
  const programar = () => { if (pend) return; pend = setTimeout(() => { pend = null; CONT.forEach(id => { const r = document.getElementById(id); if (r && !r.hidden) preparar(r); }); preparar(document.querySelector('.vs')); }, 60); };
  document.addEventListener('DOMContentLoaded', () => {
    CONT.forEach(id => { const r = document.getElementById(id); if (r) new MutationObserver(programar).observe(r, { childList: true, subtree: true }); });
    const po = document.getElementById('portada'); if (po) new MutationObserver(programar).observe(po, { childList: true, subtree: true });
    programar();
  });
  new MutationObserver(programar).observe(document.body, { attributes: true, attributeFilter: ['data-seccion'] });

  // ---------- Aviso (una sola vez): se puede deslizar ----------
  function aviso(){
    try { if (localStorage.getItem('ruteoTR1_ixTip')) return; } catch(e){ return; }
    if (document.getElementById('portada') || document.getElementById('bienv') || botones().length < 2) { setTimeout(aviso, 1500); return; }
    try { localStorage.setItem('ruteoTR1_ixTip', '1'); } catch(e){}
    const t = document.createElement('div'); t.className = 'ix-tip'; t.innerHTML = '<span class="ix-mano">👆</span> Deslizá para cambiar de sección';
    document.body.appendChild(t); const quitar = () => t.remove(); t.onclick = quitar; setTimeout(quitar, 5000);
  }
  document.addEventListener('DOMContentLoaded', () => setTimeout(aviso, 2500));

  // ---------- Confeti al tocar la tarjeta del vendedor de la semana ----------
  function confeti(x, y){
    if (reduce) return;
    const cv = document.createElement('canvas'); cv.className = 'ix-confeti';
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; document.body.appendChild(cv);
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    const col = ['#E7C873', '#FFE29A', '#2E5BFF', '#5B86FF', '#0EA371', '#ffffff'];
    const ps = Array.from({ length: 70 }, () => ({ x, y, vx: (Math.random() - .5) * 9, vy: -Math.random() * 9 - 3, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3, w: 5 + Math.random() * 5, h: 3 + Math.random() * 4, c: col[(Math.random() * col.length) | 0] }));
    const fin = Date.now() + 1600;
    (function paso(){
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const a = Math.max(0, Math.min(1, (fin - Date.now()) / 500));
      ps.forEach(p => { p.vy += .28; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); });
      if (Date.now() < fin) requestAnimationFrame(paso); else cv.remove();
    })();
  }
  document.addEventListener('click', e => {
    const c = e.target.closest && e.target.closest('.vs');
    if (!c) return;
    const r = (c.querySelector('.vs-ilus') || c).getBoundingClientRect();
    confeti(r.left + r.width / 2, r.top + r.height / 2);
    vibrar([10, 40, 10]);
  });
})();

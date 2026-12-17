(function(){
  const DAY_LABELS = ["Lun","Mar","Mié","Jue","Vie","Sáb","S/Cal"];
  const WEEK = ["Lun","Mar","Mié","Jue","Vie","Sáb"];
  const WEEK_LETTER = {Lun:'L',Mar:'M','Mié':'X',Jue:'J',Vie:'V','Sáb':'S'};
  const GEN_DATE = APP_DATA.fecha || "";  // fecha del ruteo (del Excel del sistema)
  const sups = APP_DATA.sups;
  const MIX = (typeof APP_DATA_MIX !== 'undefined') ? APP_DATA_MIX : {codes:[], carteras:[]};
  const numOf = vc => String(vc).replace(/^\D+/, '');
  // Cada cartera AR queda justo después de su par TR
  const carteras = [];
  APP_DATA.carteras.forEach(c => { carteras.push(c); MIX.carteras.filter(m => numOf(m.vc) === numOf(c.vc)).forEach(m => carteras.push(m)); });
  MIX.carteras.forEach(m => { if (!carteras.includes(m)) carteras.push(m); });
  const isMixto = c => MIX.codes.includes(numOf(c.vc));
  const pairOf = c => carteras.find(o => o !== c && isMixto(o) && numOf(o.vc) === numOf(c.vc));
  // Un cliente de una cartera mixta (AR) es el mismo que en su par TR: se cuenta una sola vez
  const claveCli = (c, cl) => numOf(c.vc) + '|' + (cl[6] || cl[2]);

  // ---- Modo vendedor: el link ?c=TR1338 muestra solo esa cartera (y su par mixto) ----
  // También se puede elegir la cartera una vez: el celular la recuerda.
  const CLAVE_CARTERA = 'ruteoTR1_miCartera';
  const leerGuardada = () => { try { return localStorage.getItem(CLAVE_CARTERA) || ''; } catch(e){ return ''; } };
  const guardar = v => { try { if (v) localStorage.setItem(CLAVE_CARTERA, v); else localStorage.removeItem(CLAVE_CARTERA); } catch(e){} };
  const PARAM_C = (new URLSearchParams(location.search).get('c') || '').trim().toUpperCase();
  // Modo supervisor protegido con clave (config.js)
  // Cada supervisor tiene su clave (config.js) y ve solo su equipo
  const CLAVES_SUP = typeof CLAVES_SUPERVISORES !== 'undefined' ? CLAVES_SUPERVISORES : {};
  const claveSup = k => String(CLAVES_SUP[k] || '').trim();
  const huella = t => window.Claves.huellaDe(t);   // seguridad.js (config.js guarda huellas, no contraseñas)
  const CLAVE_OK = 'ruteoTR1_supOK';
  const supValidoDe = k => { const c = claveSup(k); if (!k || !c) return false; try { return localStorage.getItem(CLAVE_OK + '_' + k) === huella(c); } catch(e){ return false; } };
  const MISUP_GUARD = (() => { try { return localStorage.getItem('ruteoTR1_miSup') || ''; } catch(e){ return ''; } })();
  // Jefatura: otra clave (config.js)
  const CLAVE_J = (typeof CLAVE_JEFATURA !== 'undefined' ? String(CLAVE_JEFATURA) : '').trim();
  const CLAVE_A = (typeof CLAVE_ANALISTA !== 'undefined' ? String(CLAVE_ANALISTA) : '').trim();
  const CLAVE_JOK = 'ruteoTR1_jefOK';
  // Vendedores: cada uno con su contraseña (config.js). Las carteras vacantes entran sin contraseña.
  const CLAVES_V = typeof CLAVES_VENDEDOR !== 'undefined' ? CLAVES_VENDEDOR : {};
  const claveVend = vc => String(CLAVES_V[String(vc || '').toUpperCase()] || '').trim();
  const CLAVE_VOK = 'ruteoTR1_vendOK';
  const vendValido = vc => { const c = claveVend(vc); if (!c) return true; try { return localStorage.getItem(CLAVE_VOK + '_' + String(vc).toUpperCase()) === huella(c); } catch(e){ return false; } };
  const TEL = (typeof TELEFONO_CLAVES !== 'undefined' ? String(TELEFONO_CLAVES) : '').replace(/\D/g, '');
  const TEL_LINDO = TEL.replace(/^(\d{4})(\d{3})(\d+)$/, '$1 $2 $3');
  const TEL_WA = TEL ? 'https://wa.me/595' + TEL.replace(/^0/, '') + '?text=' + encodeURIComponent('Hola Mariza, necesito mi contraseña de la app Ruteo TR1. Mi cartera es: ') : '';
  const TEL_SOP = TEL ? 'https://wa.me/595' + TEL.replace(/^0/, '') + '?text=' + encodeURIComponent('Hola Mariza, tengo una consulta sobre la app Ruteo TR1: ') : '';
  const ICO_WA = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';
  const soporteBtn = () => TEL_SOP ? `<a class="po-soporte" href="${TEL_SOP}" target="_blank" rel="noopener" aria-label="Soporte por WhatsApp"><span class="po-sop-i">${ICO_WA}</span><span class="po-sop-t"><small>¿Dudas con la app?</small><b>Soporte</b></span></a>` : '';
  const ayudaTel = (corto) => TEL ? `<div class="po-tel${corto ? ' corto' : ''}"><span class="po-tel-i">📞</span><span>${corto ? '¿No tenés tu contraseña?' : '¿Sos vendedor y no tenés tu contraseña?'} Pedila a la analista <b>Mariza</b></span><a href="${TEL_WA}" target="_blank" rel="noopener">${esc(TEL_LINDO)}</a></div>` : '';
  const jefValido = () => { if (!CLAVE_J) return true; try { return localStorage.getItem(CLAVE_JOK) === huella(CLAVE_J); } catch(e){ return false; } };
  let GUARDADA = leerGuardada();
  if (GUARDADA === 'TODAS' && !supValidoDe(MISUP_GUARD)) GUARDADA = '';      // sin la clave de su equipo vuelve a preguntar
  if (GUARDADA === 'JEFATURA' && !jefValido()) GUARDADA = '';
  const ESPECIAL = GUARDADA === 'TODAS' || GUARDADA === 'JEFATURA';
  const ELEGIDA = PARAM_C || (ESPECIAL ? '' : GUARDADA);
  const MI_CARTERA = carteras.find(c => c.vc.toUpperCase() === ELEGIDA) || null;
  const MODO_VENDEDOR = !!MI_CARTERA;
  // Cartera elegida (o link ?c=) sin la contraseña puesta en este celular: la portada la pide
  const VEND_PIDE = !!MI_CARTERA && !/VACANTE/i.test(MI_CARTERA.vn) && !vendValido(MI_CARTERA.vc);
  const MODO_JEFATURA = !MODO_VENDEDOR && GUARDADA === 'JEFATURA';
  // Primera vez en este celular: la portada pide elegir (no se puede cerrar sin elegir)
  const PREGUNTAR = !MI_CARTERA && !ESPECIAL;

  const PALETA = ['#2E5BFF','#E08700','#0EA371','#D6336C','#7048E8','#E8590C'];
  const supColor = {}, supLabel = {};
  sups.forEach((s,i) => { supColor[s.k] = PALETA[i % PALETA.length]; supLabel[s.k] = s.p; });

  const ICON = {
    pin:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M21 10c0 6-9 12-9 12s-9-6-9-12a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    search:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    nav:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>',
    chev:'<svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 6 15 12 9 18"/></svg>',
    map:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/></svg>',
    star:'<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.5L12 17.3l-5.9 3.2 1.3-6.5L2.5 9.4l6.6-.8z"/></svg>',
    gps:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M21 10c0 6-9 12-9 12s-9-6-9-12a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>'
  };

  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const daysOf = cl => String(cl[3]).split(',').map(s => s.trim());
  const hasGps = cl => typeof cl[4] === 'number' && typeof cl[5] === 'number';
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Supervisor: cuál es su equipo (lo elige una vez en la portada)
  const CLAVE_MISUP = 'ruteoTR1_miSup';
  const NOMBRE_SUP = k => { const L = typeof SUPERVISORES !== 'undefined' ? SUPERVISORES : {}; const n = L[k] || ''; return /vacante/i.test(n) ? '' : n.toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase()); };
  const MI_SUP = (() => { if (MODO_VENDEDOR || MODO_JEFATURA || PREGUNTAR) return ''; return sups.some(s => s.k === MISUP_GUARD) ? MISUP_GUARD : ''; })();
  const SUP_FIJO = !!MI_SUP;   // el supervisor solo ve su equipo
  const state = { spv: MI_SUP || 'TODOS', query:'', days:new Set(), openId:null, vista:'lista', soloTop:false, seccion:'ruta', topDay:null };

  // ---- Hoy ----
  const now = new Date();
  const TODAY_LBL = [null,'Lun','Mar','Mié','Jue','Vie','Sáb'][now.getDay()];
  // Limpieza: borra las marcas de visita que guardaba la versión anterior
  try { Object.keys(localStorage).forEach(k => { if (k.indexOf('ruteoTR1_visitas_') === 0) localStorage.removeItem(k); }); } catch(e) {}
  const FECHA_TXT = now.toLocaleDateString('es-PY', {weekday:'long', day:'numeric', month:'short'});
  $('todayBadge').textContent = FECHA_TXT.charAt(0).toUpperCase() + FECHA_TXT.slice(1);

  // ---- Filtros ----
  function matchQuery(cl){ return !state.query || (cl[2] + ' ' + cl[0] + ' ' + (cl[6] || '')).toLowerCase().includes(state.query); }
  function matches(cl){
    if (!matchQuery(cl)) return false;
    if (state.soloTop && !cl._top) return false;
    if (state.days.size){ const d = daysOf(cl); if (![...state.days].some(x => d.includes(x))) return false; }
    return true;
  }
  const filtering = () => !!(state.query || state.days.size || state.soloTop);
  const searching = () => state.query.length >= 2;
  const bySpv = () => MODO_VENDEDOR ? carteras.filter(c => numOf(c.vc) === numOf(MI_CARTERA.vc))
    : state.spv === 'MIXTOS' ? carteras.filter(isMixto) : carteras.filter(c => state.spv === 'TODOS' || c.sup === state.spv);
  function visibleCarteras(){
    return bySpv().map(c => {
      const idx = []; c.cl.forEach((cl,i) => { if (matches(cl)) idx.push(i); });
      return {c, idx};
    }).filter(v => !filtering() || v.idx.length > 0);
  }

  // ---- Toast ----
  let toastT = null;
  function toast(msg){
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1600);
  }

  // ---- Supervisores (se construyen una sola vez: no se pierde el desplazamiento) ----
  function buildPills(){
    const wrap = $('spvScroll');
    const sum = arr => { const k = new Set(); arr.forEach(c => c.cl.forEach(cl => k.add(claveCli(c, cl)))); return k.size; };
    const items = [{k:'TODOS', p:'Todos', n:sum(carteras), color:'#FFFFFF'}, {k:'MIXTOS', p:'⇄ Mixtos', n:sum(carteras.filter(isMixto)), color:'#A78BFA'}]
      .concat(sups.map(s => ({k:s.k, p:s.p, n:sum(carteras.filter(c => c.sup === s.k)), color:supColor[s.k]})))
      .filter(it => it.k !== 'MIXTOS' || it.n);   // sin carteras mixtas no se muestra ese botón
    wrap.innerHTML = items.map(it =>
      `<button type="button" class="spv-pill" data-k="${esc(it.k)}" style="--dot:${it.color}"><i></i>${esc(it.p)}<small>${it.n.toLocaleString('es-PY')}</small></button>`
    ).join('');
    wrap.querySelectorAll('.spv-pill').forEach(b => b.onclick = () => {
      if (state.spv === b.dataset.k) return;
      state.spv = b.dataset.k; state.openId = null; $('main').classList.remove('una');
      while (PILA.length && PILA[PILA.length - 1].clave === 'cartera') PILA.pop();
      $('vendedorSelect').value = 'TODOS';
      syncPills(); refresh(true); renderTop();
      if (window.Visitas) window.Visitas.refrescar();
    });
    syncPills();
  }
  function syncPills(){
    document.querySelectorAll('.spv-pill').forEach(b => {
      const on = b.dataset.k === state.spv; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on);
    });
  }

  // ---- Días (se construyen una vez y solo se actualizan) ----
  function buildDays(){
    const wrap = $('dayChips');
    let h = '';
    if (TODAY_LBL) h += `<button type="button" class="day-chip today" data-today="1"><i></i>Hoy</button>`;
    h += `<button type="button" class="day-chip topchip" id="topChip" aria-pressed="false">${ICON.star}Top<small>0</small></button>`;
    h += DAY_LABELS.map(d => `<button type="button" class="day-chip" data-d="${d}"><span>${d}</span><small>0</small></button>`).join('');
    h += `<button type="button" class="day-chip clear" id="clearDays">Limpiar</button>`;
    wrap.innerHTML = h;
    wrap.querySelectorAll('[data-d]').forEach(b => b.onclick = () => {
      const d = b.dataset.d; state.days.has(d) ? state.days.delete(d) : state.days.add(d); refresh(true);
    });
    const t = wrap.querySelector('[data-today]');
    if (t) t.onclick = () => {
      const only = state.days.size === 1 && state.days.has(TODAY_LBL);
      state.days.clear(); if (!only) state.days.add(TODAY_LBL); refresh(true);
    };
    $('clearDays').onclick = () => { state.days.clear(); state.soloTop = false; refresh(true); };
    $('topChip').onclick = () => {
      if (topEstado !== 'ok'){ toast(topEstado === 'error' ? 'No se pudo cargar la lista de clientes top' : 'Cargando clientes top…'); return; }
      state.soloTop = !state.soloTop; refresh(true);
    };
  }
  function syncDays(){
    const base = bySpv();
    const counts = {}; DAY_LABELS.forEach(d => counts[d] = 0);
    let nTop = 0; const vistos = {}; DAY_LABELS.forEach(d => vistos[d] = new Set());
    base.forEach(c => c.cl.forEach(cl => {
      if (!matchQuery(cl)) return;
      if (cl._top && (!state.days.size || daysOf(cl).some(d => state.days.has(d)))) nTop++;
      if (state.soloTop && !cl._top) return;
      const k = claveCli(c, cl);
      daysOf(cl).forEach(d => { if (d in counts && !vistos[d].has(k)){ vistos[d].add(k); counts[d]++; } });
    }));
    const tc = $('topChip');
    tc.querySelector('small').textContent = topEstado === 'ok' ? nTop : '…';
    tc.classList.toggle('active', state.soloTop); tc.setAttribute('aria-pressed', state.soloTop);
    document.querySelectorAll('.day-chip[data-d]').forEach(b => {
      const d = b.dataset.d, on = state.days.has(d);
      b.querySelector('small').textContent = counts[d];
      b.classList.toggle('active', on); b.classList.toggle('zero', counts[d] === 0); b.setAttribute('aria-pressed', on);
      b.hidden = (d === 'Sáb' || d === 'S/Cal') && counts[d] === 0 && !on;   // sábado y sin calendario: solo si hay clientes
    });
    const t = document.querySelector('.day-chip.today');
    if (t) t.classList.toggle('active', state.days.size === 1 && state.days.has(TODAY_LBL));
    $('clearDays').classList.toggle('show', state.days.size > 0 || state.soloTop);
  }

  // ---- KPIs con animación ----
  function setNum(id, to){
    const el = $(id); const from = +el.dataset.v || 0; el.dataset.v = to;
    if (from === to || reduceMotion){ el.textContent = to.toLocaleString('es-PY'); return; }
    const t0 = performance.now(), dur = 450;
    (function step(t){
      const p = Math.max(0, Math.min(1, (t - t0) / dur)), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (to - from) * e).toLocaleString('es-PY');
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  function renderKPIs(vis){
    if (!$('kCli')) return;
    let top = 0; const ciud = new Set(), unicos = new Set();
    vis.forEach(v => v.idx.forEach(i => { const cl = v.c.cl[i]; unicos.add(claveCli(v.c, cl)); ciud.add(cl[0]); if (cl._top) top++; }));
    const cli = unicos.size;
    setNum('kCli', cli); setNum('kCar', vis.length); setNum('kCiu', ciud.size);
    if (topEstado === 'ok') setNum('kTop', top); else $('kTop').textContent = topEstado === 'error' ? '–' : '…';
  }

  // ---- Potencial (lo que el cliente puede comprar en el mes) ----
  const POT = () => window.Potencial && window.Potencial.listo ? window.Potencial : null;
  const mill = n => { const v = (n || 0) / 1e6; return v >= 100 ? Math.round(v).toLocaleString('es-PY') + ' M' : v >= 1 ? v.toLocaleString('es-PY', {maximumFractionDigits: 1}) + ' M' : Math.round((n || 0) / 1000).toLocaleString('es-PY') + ' mil'; };
  const gsN = n => 'Gs. ' + Math.round(n || 0).toLocaleString('es-PY');
  const DIA_UNO = () => state.days.size === 1 ? [...state.days][0] : null;
  // Suma del potencial de los clientes que se ven (cada cliente una vez)
  let POT_LISTAS = null;
  document.addEventListener('click', e => { const b = e.target.closest('[data-potl]'); if (!b || !POT_LISTAS || !window.Resumen) return; const k = b.dataset.potl; window.Resumen.abrirLista(POT_LISTAS, k, k === 'nunca' ? 'Clientes sin compras recientes' : 'Todavía no compraron este mes', POT_LISTAS.varias); });
  function sumaPot(vis){
    const P = POT(); if (!P) return null;
    const vistos = new Set(); let pot = 0, ven = 0, n = 0, sin = 0;
    const L = {sin: [], nunca: []};
    vis.forEach(v => v.idx.forEach(i => {
      const cl = v.c.cl[i], k = claveCli(v.c, cl); if (vistos.has(k) || !cl[6]) return; vistos.add(k);
      if (P.sinHistorial(cl[6]) && window.Ultima && window.Ultima.reciente(cl[6], cl[9])){ sin++; L.sin.push({cl, c: v.c, p: 0}); return; }
      if (P.sinHistorial(cl[6])){ L.nunca.push({cl, c: v.c}); return; }
      if (!P.tiene(cl[6])) return;
      const p = P.potDe(cl[6]), s = P.ventaDe(cl[6]); pot += p; ven += s; n++; if (s <= 0 && p > 0){ sin++; L.sin.push({cl, c: v.c, p}); }
    }));
    L.sin.sort((a, b) => b.p - a.p); L.nunca.sort((a, b) => String(a.cl[2]).localeCompare(String(b.cl[2]), 'es'));
    POT_LISTAS = {sin: L.sin, nunca: L.nunca, mes: P.mes(), fuente: P.fuente(), varias: vis.length > 1, soloDia: state.days.size === 1 ? 'del ' + ([...state.days][0] === TODAY_LBL ? 'día de hoy' : [...state.days][0]) : state.days.size ? 'de los días elegidos' : ''};
    return {pot, ven, n, sin, nunca: L.nunca.length};
  }
  // Resumen del día anterior arriba de la Ruta (solo supervisores, sin búsqueda ni cartera abierta)
  const ayerHtml = () => !MODO_VENDEDOR && !MODO_JEFATURA && window.Resumen && !state.query ? '<div id="rzAyer" class="rz-ayer"></div>' : '';
  function llenarAyer(){ const b = $('rzAyer'); if (b && window.Resumen) window.Resumen.ayer(b, 'supervisor'); }
  function potDiaHtml(vis){
    const d = DIA_UNO(); if (!d || d === 'S/Cal' || state.soloTop || state.query) return '';
    if (window.Potencial && !window.Potencial.listo){
      return window.Potencial.error ? '' : `<div class="pot-dia cargando"><div class="pot-t"><span>Compras ${d === TODAY_LBL ? 'de hoy' : 'del ' + DIA_LARGO_[d]}</span></div><div class="esqueleto"></div><div class="esqueleto corto"></div></div>`;
    }
    const s = sumaPot(vis); if (!s || !s.pot) return '';
    const P = POT(), a = Math.round(s.ven / s.pot * 100), falta = Math.max(0, s.pot - s.ven), q = P.quedan(d);
    const ton = a >= 90 ? 'good' : a >= 60 ? 'mid' : 'bad', PR = P.esPromedio && P.esPromedio();
    return `<div class="pot-dia">
      <div class="pot-t"><span>${PR ? 'Compras' : 'Potencial'} ${d === TODAY_LBL ? 'de hoy' : 'del ' + DIA_LARGO_[d]}</span><small>${esc(P.fuente())}</small></div>
      <div class="pot-nums">
        <div><small>${PR ? 'Promedio 3 meses' : 'Pueden comprar en ' + esc(P.mes())}</small><b>${gsN(s.pot)}</b></div>
        <div><small>${PR ? 'Ya compraron en ' + esc(P.mes()) : 'Ya compraron'}</small><b>${gsN(s.ven)}</b></div>
      </div>
      <div class="pot-bar"><i class="${ton}" style="width:${Math.min(100, a)}%"></i></div>
      <p class="pot-linea"><b class="${ton}">${a}%</b> ${PR ? 'del promedio' : 'del potencial'}${falta ? ` · faltan <b>${gsN(falta)}</b>` : ' · <b class="good">¡completo!</b>'}${falta && q ? ` <span>(${q === 1 ? 'queda 1 ' + DIA_LARGO_[d] : 'quedan ' + q + ' ' + DIA_LARGO_[d] + (d === 'Sáb' ? 's' : '')} en el mes)</span>` : ''}</p>
      ${s.sin || s.nunca ? `<div class="pot-ls">${s.sin ? `<button type="button" class="pot-l" data-potl="sin"><span>🛒</span><span><b>${s.sin}</b> ${s.sin === 1 ? 'cliente todavía no compró' : 'clientes todavía no compraron'} este mes</span><i>Ver lista ›</i></button>` : ''}${s.nunca ? `<button type="button" class="pot-l" data-potl="nunca"><span>🚫</span><span><b>${s.nunca}</b> ${s.nunca === 1 ? 'cliente' : 'clientes'} sin compras en los últimos 3 meses</span><i>Ver lista ›</i></button>` : ''}</div>` : ''}
    </div>`;
  }
  const DIA_LARGO_ = {Lun:'lunes', Mar:'martes', 'Mié':'miércoles', Jue:'jueves', Vie:'viernes', 'Sáb':'sábado'};

  // ---- Lista de carteras ----
  let current = [];
  const findV = id => current.find(v => v.c.vc === id);
  const isVacante = c => /VACANTE/i.test(c.vn);
  function initials(c){ if (isVacante(c)) return '—'; return c.vn.split(/\s+/).filter(Boolean).slice(0,2).map(w => w[0]).join(''); }
  function shortName(c){
    if (isVacante(c)) return 'Vacante';
    const p = c.vn.split(/\s+/).filter(Boolean);
    return p[0].charAt(0) + p[0].slice(1).toLowerCase() + (p[1] ? ' ' + p[1].charAt(0) + '.' : '');
  }

  function cardHtml(v, k){
    const c = v.c, n = v.idx.length;
    const nTop = v.idx.reduce((a,i) => a + (c.cl[i]._top ? 1 : 0), 0);
    return `<article class="cartera ${isVacante(c) ? 'vacante' : ''}" id="c-${esc(c.vc)}" data-id="${esc(c.vc)}" style="--c:${supColor[c.sup] || '#2E5BFF'}; animation-delay:${Math.min(k, 12) * 25}ms">
      <div class="head" role="button" tabindex="0" aria-expanded="false">
        <div class="avatar">${esc(initials(c))}</div>
        <div class="info">
          <div class="toprow"><span class="code">${esc(c.vc)}</span>${(state.spv === 'TODOS' || state.spv === 'MIXTOS') && !MODO_VENDEDOR ? `<span class="spvtag">${esc(supLabel[c.sup] || c.sup)}</span>` : ''}${isVacante(c) ? '<span class="vac">Vacante</span>' : ''}${isMixto(c) ? `<span class="mixtag">⇄ Mixto · ${esc((pairOf(c) || {}).vc || '')}</span>` : ''}${nTop ? `<span class="toptag">${ICON.star}${nTop} top</span>` : ''}</div>
          <div class="name">${esc(c.vn)}</div>
          <div class="zone">${esc(c.vz)}</div>
          ${(() => { if (!DIA_UNO() || !POT()) return ''; const s = sumaPot([v]); if (!s || !s.pot) return ''; const a = Math.round(s.ven / s.pot * 100); return `<div class="cpot-head"><span class="cpot-bar"><i class="${a >= 90 ? 'good' : a >= 60 ? 'mid' : 'bad'}" style="width:${Math.min(100, a)}%"></i></span><span>${a}% de ${mill(s.pot)}</span></div>`; })()}
        </div>
        <div class="right">
          <div class="count"><b>${n}</b><span>${n === 1 ? 'cliente' : 'clientes'}</span></div>
        </div>
        ${ICON.chev}
      </div>
      <div class="body"></div>
    </article>`;
  }

  function hl(s){
    s = String(s); const q = state.query;
    if (!q) return esc(s);
    const i = s.toLowerCase().indexOf(q);
    if (i < 0) return esc(s);
    return esc(s.slice(0,i)) + '<mark>' + esc(s.slice(i, i + q.length)) + '</mark>' + esc(s.slice(i + q.length));
  }
  function potCliHtml(codigo){
    const P = POT(); if (!P || !codigo || !P.tiene(codigo)) return '';
    const p = P.potDe(codigo), s = P.ventaDe(codigo); if (!p && !s) return '';
    const a = p ? Math.min(100, Math.round(s / p * 100)) : 100, ton = s <= 0 ? 'bad' : a >= 90 ? 'good' : a >= 60 ? 'mid' : 'bad';
    return `<div class="cpot"><span class="cpot-bar"><i class="${ton}" style="width:${s <= 0 ? 0 : Math.max(4, a)}%"></i></span><span class="cpot-txt">${P.esPromedio && P.esPromedio() ? 'Prom. 3M' : 'Puede'} <b>${mill(p)}</b> · ${P.esPromedio && P.esPromedio() ? 'en ' + esc(P.mes().slice(0, 3)) + '.' : 'compró'} <b class="${s <= 0 ? 'bad' : ''}">${s <= 0 ? 'nada' : mill(s)}</b></span>${p >= P.destacado ? '<span class="cpot-2mm">+2MM</span>' : ''}</div>`;
  }
  function rowHtml(c, i){
    const cl = c.cl[i];
    const [ciudad, , nombre, dias, lat, lon, codigo, lp, pm] = cl;
    const dd = daysOf(cl).map(d => d === TODAY_LBL ? `<b class="hoy">${esc(d)}</b>` : esc(d)).join(', ');
    const go = hasGps(cl)
      ? `<a class="go" href="https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}" target="_blank" rel="noopener" aria-label="Cómo llegar a ${esc(nombre)}">${ICON.nav}<span>Ir</span></a>`
      : `<span class="nogps">Sin GPS</span>`;
    const lpBtn = `<button type="button" class="lpbtn ${lp ? '' : 'nolp'}" data-lpi="${i}" aria-label="Lista de precios de ${esc(nombre)}"><b>LP</b><span>${esc(lp || '—')}</span></button>`;
    const PP = POT(), sinHist = PP && codigo && PP.sinHistorial(codigo), sinCompra = PP && codigo && !sinHist && PP.tiene(codigo) && PP.potDe(codigo) > 0 && PP.ventaDe(codigo) <= 0;
    const U = window.Ultima, ult = U && codigo ? U.de(codigo, cl[9]) : null, dU = U ? U.dias(ult) : null, recien = sinHist && U && U.reciente(codigo, cl[9]);
    const marcaC = recien ? `<span class="sc-tag">Sin compra en ${esc(PP.mes())}</span>` : sinHist ? `<span class="sc-tag">${ult ? dU === null ? 'Sin compras recientes' : dU < 720 ? `Sin compra hace ${Math.floor(dU / 30)} meses` : 'Sin compra hace 2 años' : esc(U && U.listo ? U.nada(c.vc) : 'Sin historial')}</span>` : sinCompra ? `<span class="sc-tag">Sin compra en ${esc(PP.mes())}</span>` : '';
    const bj = window.Bajas ? window.Bajas.tag(c, cl) : '';
    return `<div class="client ${cl._top ? 'is-top' : ''} ${sinHist || sinCompra ? 'sincompra' : ''}${bj ? ' cerrado' : ''}">
      <div class="cbody"><div class="cname">${cl._top ? `<span class="topbadge" title="Cliente top">${ICON.star}TOP</span>` : ''}<span class="cnom">${hl(nombre)}</span>${codigo ? ` <span class="ccode">${hl(codigo)}</span>` : ''}</div>
        ${bj ? `<div class="bj-fila">${bj}<small>Compensá su visita con un cliente de otro día</small></div>` : ''}<div class="meta">${marcaC}${hl(ciudad)}<span class="sep"></span>${dd}${pm ? `<span class="sep"></span><span class="pmtag">PM ${esc(pm)}</span>` : ''}${window.Tacticos ? window.Tacticos.chip(cl) : ''}</div>
      </div><div class="acts">${lpBtn}${go}</div>${U ? U.html(codigo, cl[9], c.vc, sinHist) : ''}${potCliHtml(codigo)}${cl._top && window.Fotos ? window.Fotos.filaCli(cl, c) : ''}</div>`;
  }
  function bodyHtml(v){
    const c = v.c;
    return `<div class="inner">
      <div class="btools">${isMixto(c) && pairOf(c) ? `<button class="mini mixbtn" type="button" data-pair="${esc(pairOf(c).vc)}">⇄ Ver ${esc(pairOf(c).vc)}</button>` : '<span></span>'}<button class="mini" type="button" data-act="map">${ICON.map} Ver en el mapa</button></div>
      ${v.idx.map(i => rowHtml(c, i)).join('')}
      ${MODO_VENDEDOR ? '' : `<button class="card-close" type="button" data-act="close">Cerrar cartera</button>`}</div>`;
  }
  function wireBody(el, v){
    const cerrar = el.querySelector('[data-act="close"]');
    if (cerrar) cerrar.onclick = () => cerrarCartera(v.c.vc);
    el.querySelector('[data-act="map"]').onclick = () => verZonaDe(v.c.vc);
    el.querySelectorAll('[data-lpi]').forEach(b => b.onclick = () => {
      const cl = v.c.cl[+b.dataset.lpi];
      if (window.Precios && window.Precios.abrirCliente) window.Precios.abrirCliente({nombre: cl[2], codigo: cl[6], alias: cl[9], lp: cl[7], pm: cl[8]});
    });
    const pb = el.querySelector('[data-pair]');
    if (pb) pb.onclick = () => {
      const id = pb.dataset.pair;
      if (findV(id)) openCartera(id);
      else toast(`${id} no tiene clientes con este filtro`);
    };
  }

  function expand(id, scroll){
    const el = $('c-' + id), v = findV(id); if (!el || !v) return;
    el.classList.add('open'); el.querySelector('.head').setAttribute('aria-expanded', 'true');
    el.querySelector('.body').innerHTML = bodyHtml(v); wireBody(el, v);
    if (window.Fotos) window.Fotos.enlazar(el);
    if (scroll) scrollToCard(id);
  }
  function collapse(id){
    const el = $('c-' + id); if (!el) return;
    el.classList.remove('open'); el.querySelector('.head').setAttribute('aria-expanded', 'false');
    el.querySelector('.body').innerHTML = '';
  }
  // ---- Volver atrás: botón "‹" flotante y el "atrás" del celular ----
  const PILA = [];
  let conHist = true;
  function apilar(etq, fn, oculto, clave){
    PILA.push({etq, fn, oculto, clave});
    try { history.pushState({ruteo: PILA.length}, ''); } catch(e){ conHist = false; }
    pintarVolver();
  }
  function volver(){
    if (!PILA.length) return;
    if (conHist) history.back(); else { const p = PILA.pop(); p.fn(); pintarVolver(); }
  }
  window.addEventListener('popstate', e => {
    const p = PILA.pop();
    if (p) p.fn();
    else if (e.state && e.state.ruteo){ try { history.back(); } catch(err){} return; }   // pasos que quedaron de antes de recargar: se saltean solos
    pintarVolver();
  });
  const tope = () => PILA.length ? (PILA[PILA.length - 1].clave || '') : '';
  function pintarVolver(){
    const b = $('btnVolver'); if (!b) return;
    const p = PILA[PILA.length - 1], ok = !!p && !p.oculto && state.seccion === 'ruta';
    b.hidden = !ok; if (ok) b.querySelector('span').textContent = p.etq;
  }
  const modoUna = () => !MODO_VENDEDOR && !searching();
  function cerrarAbierta(){
    const id = state.openId; state.openId = null;
    $('main').classList.remove('una');
    if (id){ collapse(id); scrollToCard(id); }
  }
  function cerrarCartera(id){
    if (tope() === 'cartera') volver();
    else { collapse(id); if (state.openId === id) state.openId = null; $('main').classList.remove('una'); scrollToCard(id); }
  }

  function openCartera(id, sinPila){
    if (state.vista !== 'lista') setVista('lista');
    if (modoUna()){
      $('main').classList.add('una');
      if (!sinPila && tope() !== 'cartera') apilar('Todas las carteras', cerrarAbierta, false, 'cartera');
    }
    // Una sola cartera abierta a la vez (salvo en búsqueda): la lista queda corta y fácil de recorrer
    if (!searching()) document.querySelectorAll('.cartera.open').forEach(o => { if (o.dataset.id !== id) collapse(o.dataset.id); });
    state.openId = id; expand(id, true);
  }
  function toggle(id){
    const el = $('c-' + id);
    if (el.classList.contains('open')){ cerrarCartera(id); return; }
    openCartera(id);
  }
  function stickyH(){ return $('stickyBar').offsetHeight; }
  // Sin animación de entrada en lo que se vuelve a dibujar por un dato nuevo
  let refrescarPend = false;
  const quieto = el => { if (el) el.querySelectorAll('.cartera, .client, .pot-dia').forEach(x => { x.style.animation = 'none'; }); };
  function scrollToCard(id){
    requestAnimationFrame(() => {
      const el = $('c-' + id); if (!el) return;
      const y = el.getBoundingClientRect().top + window.scrollY - stickyH() - 10;
      window.scrollTo({top:y, behavior: reduceMotion ? 'auto' : 'smooth'});
    });
  }

  // Fotos de clientes top: aviso arriba de la ruta (vendedor: sus fotos de hoy; supervisor: las del equipo)
  const filaMes = () => {
    if (state.query) return '';
    const f = window.Foco && window.Foco.mini ? window.Foco.mini() : '', t = window.Tacticos ? window.Tacticos.mini(current.map(v => v.c || v), TODAY_LBL) : '';
    return f || t ? `<div class="mes-fila ${f && t ? '' : 'uno'}">${f}${t}</div>` : '';
  };
  const bannerFotos = () => filaMes() + ((window.Encuesta && !state.query) ? window.Encuesta.banner() : '') + ((window.Fotos && !state.query) ? window.Fotos.bannerRuta(current, DIA_UNO(), TODAY_LBL) : '') + ((window.Bajas && !state.query) ? window.Bajas.banner() : '') + ((window.Anuncio && !state.query) ? window.Anuncio.franja() : '');
  function renderList(){
    current = visibleCarteras();
    renderKPIs(current);
    const main = $('main');
    if (!current.length){
      const soloDias = !state.query && !state.soloTop && state.days.size > 0;
      const DL = {Lun:'el lunes', Mar:'el martes', 'Mié':'el miércoles', Jue:'el jueves', Vie:'el viernes', 'Sáb':'el sábado', 'S/Cal':'sin día fijo'};
      const diaTxt = state.days.size === 1 ? (state.days.has(TODAY_LBL) ? 'hoy' : DL[[...state.days][0]]) : 'esos días';
      main.innerHTML = soloDias
        ? `<div class="empty"><div class="big">${ICON.search}</div><b>No hay clientes para ${diaTxt}</b><span>${MODO_VENDEDOR ? 'Tu cartera no tiene visitas programadas ese día.' : 'Ninguna cartera tiene visitas ese día.'}</span><button class="clear-btn" id="clearBtn" type="button">Ver todos los días</button></div>`
        : `<div class="empty"><div class="big">${ICON.search}</div><b>No hay clientes con estos filtros</b><span>Probá con otro nombre, otra ciudad u otro día.</span><button class="clear-btn" id="clearBtn" type="button">Limpiar filtros</button></div>`;
      $('clearBtn').onclick = () => { state.query = ''; state.days.clear(); state.soloTop = false; $('searchInput').value = ''; refresh(true); };
      return;
    }
    const unicos = new Set(); let nTop = 0;
    current.forEach(v => v.idx.forEach(i => { const cl = v.c.cl[i]; unicos.add(claveCli(v.c, cl)); if (cl._top) nTop++; }));
    const DIA_LARGO = {Lun:'lunes', Mar:'martes', 'Mié':'miércoles', Jue:'jueves', Vie:'viernes', 'Sáb':'sábado', 'S/Cal':'sin día fijo'};
    const cuando = state.days.size === 1 ? (state.days.has(TODAY_LBL) ? 'Hoy' : 'El ' + DIA_LARGO[[...state.days][0]]) : state.days.size ? 'Esos días' : 'En total';
    const hint = `<div class="hint"><span>${cuando}: <b>${unicos.size.toLocaleString('es-PY')}</b> ${unicos.size === 1 ? 'cliente' : 'clientes'}${MODO_VENDEDOR ? '' : ` en <b>${current.length}</b> ${current.length === 1 ? 'cartera' : 'carteras'}`}${topEstado === 'ok' && nTop ? `, <b class="hint-top">${nTop} top</b>` : ''}</span></div>`;
    // Jefatura: primero los supervisores; al tocar uno, sus vendedores
    if (MODO_JEFATURA && state.spv === 'TODOS' && !searching()){
      main.innerHTML = ayerHtml() + hint + potDiaHtml(current) + bannerFotos() + `<div class="vs-lista-h">Tocá un supervisor para ver sus vendedores</div>` + sups.map((s, k) => {
        const vs = current.filter(v => v.c.sup === s.k); if (!vs.length) return '';
        const cl = new Set(); vs.forEach(v => v.idx.forEach(i => cl.add(claveCli(v.c, v.c.cl[i]))));
        const sp = DIA_UNO() && POT() ? sumaPot(vs) : null, a = sp && sp.pot ? Math.round(sp.ven / sp.pot * 100) : null;
        const activos = vs.filter(v => !isVacante(v.c)).length, nom = NOMBRE_SUP(s.k);
        return `<button type="button" class="jf-grupo" data-grupo="${esc(s.k)}" style="--c:${supColor[s.k]}; animation-delay:${k * 40}ms">
          <span class="jf-g-av">${esc(s.k)}</span>
          <span class="jf-g-info"><b>${esc(s.p)}</b><small>${nom ? esc(nom) + ' · ' : ''}${activos} ${activos === 1 ? 'vendedor' : 'vendedores'}</small>
            ${a !== null ? `<span class="cpot-head"><span class="cpot-bar"><i class="${a >= 90 ? 'good' : a >= 60 ? 'mid' : 'bad'}" style="width:${Math.min(100, a)}%"></i></span><span>${a}% de ${mill(sp.pot)}</span></span>` : ''}</span>
          <span class="jf-g-n"><b>${cl.size.toLocaleString('es-PY')}</b><small>clientes</small></span>${ICON.chev}
        </button>`;
      }).join('');
      main.querySelectorAll('[data-grupo]').forEach(b => b.onclick = () => { apilar('Todos los supervisores', () => window.RUTEO.setSpv('TODOS'), false, 'sup'); window.RUTEO.setSpv(b.dataset.grupo); });
      if (window.Fotos) window.Fotos.enlazar(main); if (window.Bajas) window.Bajas.enlazar(main); if (window.Encuesta) window.Encuesta.enlazar(main); if (window.Foco) window.Foco.enlazar(main);
      return;
    }
    const volver = MODO_JEFATURA && state.spv !== 'TODOS' ? `<button type="button" class="pt-volver jf-volver" id="jfVolver">‹ Todos los supervisores</button>` : '';
    main.innerHTML = volver + ayerHtml() + hint + potDiaHtml(current) + bannerFotos() + current.map(cardHtml).join('');
    if (window.Fotos) window.Fotos.enlazar(main); if (window.Bajas) window.Bajas.enlazar(main); if (window.Encuesta) window.Encuesta.enlazar(main); if (window.Foco) window.Foco.enlazar(main);
    if (volver) $('jfVolver').onclick = () => { if (PILA.some(p => p.clave === 'sup')){ while (tope() && tope() !== 'sup') PILA.pop(); volver(); } else window.RUTEO.setSpv('TODOS'); };
    main.querySelectorAll('.cartera').forEach(el => {
      const h = el.querySelector('.head');
      h.onclick = () => toggle(el.dataset.id);
      h.onkeydown = e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); toggle(el.dataset.id); } };
    });
    if (searching() || MODO_VENDEDOR) current.forEach(v => expand(v.c.vc, false));
    else if (state.openId && findV(state.openId)) expand(state.openId, false);
    else state.openId = null;
    main.classList.toggle('una', !!state.openId && modoUna());
  }

  // Al cambiar un filtro, la lista vuelve a empezar justo debajo de la barra (sin saltos raros)
  function keepTop(){
    const anchor = state.vista === 'lista' ? $('main') : $('mapView');
    const y = anchor.getBoundingClientRect().top + window.scrollY - stickyH() - 4;
    if (window.scrollY > y) window.scrollTo({top:y});
  }

  // ---- Mapa ----
  let leafletMap = null, markersLayer = null, meMarker = null, lastBounds = [];
  function initMap(){
    if (leafletMap) return;
    const paraguayBounds = L.latLngBounds([-27.7,-63.7], [-19.2,-53.6]);
    leafletMap = L.map('leafletMap', {maxBounds: paraguayBounds.pad(0.15), minZoom:6}).setView([-25.35, -57.25], 9);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      maxZoom:19, attribution:'&copy; Esri &mdash; Source: Esri, HERE, Garmin, USGS, NGA, EPA, NPS'
    }).addTo(leafletMap);
    markersLayer = L.layerGroup().addTo(leafletMap);
  }
  // El mapa (Leaflet) se baja recién cuando alguien abre el mapa: la app abre más rápido y gasta menos datos y batería
  let leafletP = null;
  function cargarLeaflet(){
    if (window.L) return Promise.resolve();
    if (!leafletP) leafletP = new Promise((ok, mal) => {
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css'; document.head.appendChild(css);
      const js = document.createElement('script'); js.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js';
      js.onload = () => ok(); js.onerror = () => { leafletP = null; mal(new Error('mapa')); }; document.head.appendChild(js);
    });
    return leafletP;
  }
  function renderMap(){
    if (!window.L){ cargarLeaflet().then(() => { if (state.vista === 'mapa') renderMap(); }, () => toast('No se pudo abrir el mapa. Revisá la señal.')); return; }
    initMap(); markersLayer.clearLayers();
    const vendedorSel = $('vendedorSelect').value;
    const mixSel = vendedorSel.startsWith('MIX:');
    const base = vendedorSel === 'TODOS' ? bySpv()
      : mixSel ? carteras.filter(c => isMixto(c) && numOf(c.vc) === vendedorSel.slice(4))
      : carteras.filter(c => c.vc === vendedorSel);
    const MIXCOL = ['#2E5BFF', '#E08700'];
    const colorDe = c => mixSel ? MIXCOL[base.indexOf(c) % 2] : (supColor[c.sup] || '#2E5BFF');
    let conUbic = 0, total = 0; lastBounds = [];
    const supsEnMapa = new Set();
    base.forEach(c => {
      c.cl.forEach(cl => {
        if (!matches(cl)) return;
        total++;
        if (!hasGps(cl)) return;
        const [ciudad, , nombre, dias, lat, lon, codigo, lp, pm] = cl;
        conUbic++; supsEnMapa.add(c.sup);
        const m = L.circleMarker([lat, lon], {
          radius: (vendedorSel === 'TODOS' ? 7 : 9) + (cl._top ? 2 : 0), color: cl._top ? '#0C1A2E' : '#fff', weight: cl._top ? 3 : 2, fillColor: colorDe(c), fillOpacity:.92
        });
        m.bindPopup(`${cl._top ? '<span class="ptop">★ Cliente top</span><br>' : ''}<b>${esc(nombre)}</b>${codigo ? ` <span class="pcode">${esc(codigo)}</span>` : ''}<br>${esc(ciudad)}<br>Vendedor: ${esc(c.vc)} · ${esc(c.vn)}<br>Días: ${esc(dias)}${lp ? `<br>LP ${esc(lp)} · PM ${esc(pm || '—')}` : ''}${window.Ultima && window.Ultima.txt(codigo, cl[9]) ? '<br><b>' + esc(window.Ultima.txt(codigo, cl[9]).replace('últ.', 'Última')) + '</b>' : ''}<br>` +
          `<a class="pgo" href="https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}" target="_blank" rel="noopener">Cómo llegar</a>`);
        m.addTo(markersLayer); lastBounds.push([lat, lon]);
      });
    });
    $('mapLegend').innerHTML = mixSel
      ? base.map(c => `<span style="--c:${colorDe(c)}"><i></i>${esc(c.vc)} · ${esc(c.vz)}</span>`).join('')
      : sups.filter(s => supsEnMapa.has(s.k)).map(s => `<span style="--c:${supColor[s.k]}"><i></i>${esc(s.p)}</span>`).join('');
    if (topEstado === 'ok') $('mapLegend').innerHTML += `<span class="lg-top"><i></i>Cliente top (borde oscuro)</span>`;
    if (lastBounds.length) leafletMap.fitBounds(lastBounds, {padding:[28,28], maxZoom: vendedorSel === 'TODOS' ? 15 : 16});
    const diaTxt = state.days.size ? [...state.days].join(', ') : 'todos los días';
    const quien = vendedorSel === 'TODOS' ? '' : ' · ' + (mixSel ? base.map(c => c.vc).join(' + ') : vendedorSel);
    $('mapNote').textContent = conUbic
      ? `Mostrando ${conUbic} de ${total} clientes con ubicación cargada (${diaTxt}${quien}).`
      : `Ninguno de los ${total} clientes filtrados tiene ubicación cargada todavía (${diaTxt}${quien}).`;
    setTimeout(() => leafletMap.invalidateSize(), 60);
  }
  const vendedorSelect = $('vendedorSelect');
  carteras.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.vc; opt.textContent = `${c.vc} — ${c.vn} (${c.vz})`;
    vendedorSelect.appendChild(opt);
  });
  if (MIX.codes.length){
    const og = document.createElement('optgroup'); og.label = 'Vendedores mixtos (ambas carteras)';
    MIX.codes.forEach(n => {
      const par = carteras.filter(c => isMixto(c) && numOf(c.vc) === n); if (!par.length) return;
      const opt = document.createElement('option'); opt.value = 'MIX:' + n;
      opt.textContent = `⇄ ${par.map(c => c.vc).join(' + ')} — ${par[0].vn}`;
      og.appendChild(opt);
    });
    vendedorSelect.appendChild(og);
  }
  vendedorSelect.addEventListener('change', renderMap);
  $('btnFit').onclick = () => { if (leafletMap && lastBounds.length) leafletMap.fitBounds(lastBounds, {padding:[28,28]}); };
  $('btnLocate').onclick = () => {
    if (!navigator.geolocation || !leafletMap){ toast('Ubicación no disponible'); return; }
    toast('Buscando tu ubicación…');
    navigator.geolocation.getCurrentPosition(p => {
      const ll = [p.coords.latitude, p.coords.longitude];
      if (meMarker) meMarker.setLatLng(ll);
      else meMarker = L.circleMarker(ll, {radius:10, color:'#fff', weight:3, fillColor:'#E5484D', fillOpacity:1}).addTo(leafletMap).bindPopup('Estás aquí');
      leafletMap.flyTo(ll, 15);
    }, () => toast('No se pudo obtener tu ubicación'), {enableHighAccuracy:true, timeout:10000, maximumAge:60000});   // una sola lectura del GPS (si hay una de hace 1 minuto, se usa esa)
  };

  // ---- Clientes top: los de los PM elegidos en config.js (PM_TOP) ----
  let topEstado = 'cargando', topFecha = null, topError = '';
  const PM_TOP_SET = new Set((typeof PM_TOP !== 'undefined' && PM_TOP.length ? PM_TOP : ['13.1','13.2','13.5','21.1','12.1','12.2']).map(x => String(x).trim().replace(',', '.')));
  function cargarTop(){
    const fuera = new Set(typeof TOP_EXCLUIR !== 'undefined' ? TOP_EXCLUIR.map(x => String(x).trim()) : []);
    carteras.forEach(c => c.cl.forEach(cl => { cl._top = PM_TOP_SET.has(String(cl[8] == null ? '' : cl[8]).trim().replace(',', '.')) && !fuera.has(String(cl[6])); }));
    // Un solo criterio para contar clientes top en toda la app (Ruta, Top, fichas, Control):
    //  - las carteras vacantes no cuentan (no hay vendedor que lo visite)
    //  - el mismo local cargado dos veces ("12485-494 SAN VICENTE (3111-1)" y "3111-1 SAN VICENTE") cuenta una sola vez
    carteras.forEach(c => {
      if (isVacante(c)){ c.cl.forEach(cl => { cl._top = false; }); return; }
      const por6 = new Map(); c.cl.forEach(cl => { if (cl[6] && !por6.has(cl[6])) por6.set(cl[6], cl); });
      c.cl.forEach(cl => { const otro = cl[9] && cl[9] !== cl[6] ? por6.get(cl[9]) : null; if (otro && otro !== cl && cl._top) otro._top = false; });
    });
    topEstado = 'ok';
  }

  function renderTop(){
    const box = $('topView'); if (!box) return;
    if (state.seccion !== 'top') return;
    if (!state.topDay) state.topDay = TODAY_LBL || 'Lun';
    const day = state.topDay, F = window.Fotos;
    const DIA_LARGO = {Lun:'lunes', Mar:'martes', 'Mié':'miércoles', Jue:'jueves', Vie:'viernes', 'Sáb':'sábado'};
    const base = bySpv();
    const tiene = (cl, d) => daysOf(cl).includes(d);
    const porDia = {}; WEEK.forEach(d => porDia[d] = 0);
    let totCli = 0;
    base.forEach(c => c.cl.forEach(cl => { if (!cl._top) return; totCli++; WEEK.forEach(d => { if (tiene(cl, d)) porDia[d]++; }); }));
    const quien = MODO_VENDEDOR ? 'Tenés' : state.spv === 'TODOS' ? 'Todos los equipos:' : (supLabel[state.spv] || state.spv) + ':';
    const SEMANA = WEEK.filter(d => d !== 'Sáb' || porDia[d] || day === d);   // el sábado solo si hay clientes top ese día
    const dias = `<div class="tp-dias" role="tablist" aria-label="Día">${SEMANA.map(d => `<button type="button" class="tp-dia${d === day ? ' on' : ''}${d === TODAY_LBL ? ' hoy' : ''}" data-day="${d}" aria-pressed="${d === day}"><em>${d === TODAY_LBL ? 'Hoy' : d}</em><b>${porDia[d]}</b></button>`).join('')}</div>`;
    const ir = `<button type="button" class="tp-ruta" id="tpRuta">${ICON.map}Ver en la ruta del ${DIA_LARGO[day]}</button>`;
    let lista = '';
    if (MODO_VENDEDOR){
      const cls = [];
      base.forEach(c => c.cl.forEach((cl, i) => { if (cl._top && tiene(cl, day)) cls.push({c, cl, i}); }));
      lista = cls.length ? cls.map(o => {
        const cl = o.cl, gps = hasGps(cl) ? `<a class="go" href="https://www.google.com/maps/dir/?api=1&destination=${cl[4]},${cl[5]}" target="_blank" rel="noopener" aria-label="Cómo llegar">${ICON.nav}<span>Ir</span></a>` : '';
        return `<article class="tp-cli"><div class="tp-cli-top"><div class="tp-cli-n"><b>${esc(cl[2])}</b><small>${esc(cl[6])} · ${esc(cl[0])} · PM ${esc(cl[8])}</small>${window.Ultima ? window.Ultima.html(cl[6], cl[9], o.c.vc) : ''}</div>${gps}</div>${F ? F.filaCli(cl, o.c) : ''}</article>`;
      }).join('') : `<div class="tp-vacio">No tenés clientes top el ${DIA_LARGO[day]}.</div>`;
    } else if (true){
      // Supervisor / jefatura: todos los clientes top de una vez, agrupados por cartera (sin elegir día)
      const DC = {Lun:'Lun', Mar:'Mar', 'Mié':'Mié', Jue:'Jue', Vie:'Vie', 'Sáb':'Sáb'};
      const grupos = base.filter(c => c.cl.some(cl => cl._top)).map(c => ({c, cls: c.cl.filter(cl => cl._top).sort((x, y) => String(x[2]).localeCompare(String(y[2])))}));
      lista = grupos.length ? grupos.map(g => {
        const sem = F ? F.semanaDe(g.c.vc) : null, hechos = sem ? Math.min(sem.size, g.cls.length) : null;
        return `<section class="tp-grupo" style="--c:${supColor[g.c.sup] || '#2E5BFF'}">
          <button type="button" class="tp-gcab" data-vc="${esc(g.c.vc)}"><span class="tp-gav">${esc(initials(g.c))}</span>
            <span class="tp-fn"><em>Vendedor</em><b>${esc(g.c.vc)} <span>${esc(isVacante(g.c) ? 'Vacante' : shortName(g.c))}</span></b><small>${ICON.star}${g.cls.length} ${g.cls.length === 1 ? 'cliente top' : 'clientes top'}</small></span>
            ${hechos !== null ? `<span class="tp-foto${hechos >= g.cls.length ? ' full' : hechos ? '' : ' cero'}" title="Clientes top con foto esta semana">${F.icono}${hechos}/${g.cls.length}</span>` : ''}
            ${ICON.chev}</button>
          ${g.cls.map(cl => {
            const gps = hasGps(cl) ? `<a class="go" href="https://www.google.com/maps/dir/?api=1&destination=${cl[4]},${cl[5]}" target="_blank" rel="noopener" aria-label="Cómo llegar">${ICON.nav}<span>Ir</span></a>` : '';
            const ds = daysOf(cl).filter(d => d !== 'S/Cal').map(d => `<i class="tp-d${d === TODAY_LBL ? ' hoy' : ''}">${DC[d] || d}</i>`).join('');
            return `<article class="tp-cli"><div class="tp-cli-top"><div class="tp-cli-n"><b>${esc(cl[2])}</b><small>${esc(cl[6])} · ${esc(cl[0])} · PM ${esc(cl[8])}</small>${window.Ultima ? window.Ultima.html(cl[6], cl[9], g.c.vc) : ''}${ds ? `<span class="tp-ds">${ds}</span>` : ''}</div>${gps}</div>${F ? F.filaCli(cl, g.c) : ''}</article>`;
          }).join('')}
        </section>`;
      }).join('') : `<div class="tp-vacio">No hay clientes top en esta selección.</div>`;
    } else {
      const filas = base.filter(c => !isVacante(c)).map(c => ({c, n: c.cl.filter(cl => cl._top && tiene(cl, day)).length, tot: c.cl.filter(cl => cl._top).length})).filter(r => r.n);
      lista = filas.length ? `<div class="tp-tabla">${filas.map(r => {
        const sem = F ? F.semanaDe(r.c.vc) : null, hechos = sem ? Math.min(sem.size, r.tot) : null;
        return `<button type="button" class="tp-fila" data-vc="${esc(r.c.vc)}">
          <span class="tv-dot" style="--c:${supColor[r.c.sup] || '#2E5BFF'}"></span>
          <span class="tp-fn"><b>${esc(r.c.vc)} <span>${esc(isVacante(r.c) ? 'Vacante' : shortName(r.c))}</span></b><small>${r.n} ${r.n === 1 ? 'cliente top' : 'clientes top'} el ${DIA_LARGO[day]}</small></span>
          ${hechos !== null ? `<span class="tp-foto${hechos >= r.tot ? ' full' : hechos ? '' : ' cero'}" title="Clientes top con foto esta semana">${F.icono}${hechos}/${r.tot}</span>` : ''}
          ${ICON.chev}</button>`;
      }).join('')}</div>` : `<div class="tp-vacio">Ningún cliente top el ${DIA_LARGO[day]} en esta selección.</div>`;
    }
    box.innerHTML = `<div class="tv-wrap">
      <div class="tv-head">
        <h2>${MODO_VENDEDOR ? 'Tus clientes top' : 'Clientes top'}</h2>
        <p>${esc(quien)} <b>${totCli}</b> ${totCli === 1 ? 'cliente top' : 'clientes top'}. ${MODO_VENDEDOR ? 'Cada semana: <b>reposición con foto</b> de cada cliente, siguiendo el <b>plan de acción</b> de tu supervisor.' : 'Cada semana, una ficha por cliente: <b>ampliación</b>, <b>reposición</b> con foto e <b>ingreso</b>. El vendedor hace su reposición con foto y lee tu <b>plan de acción</b>.'}</p>
      </div>
      <div id="fotosTop"></div>
      <h3 class="tp-h">${MODO_VENDEDOR ? 'Tu semana' : 'Todos los clientes top'}</h3>
      ${MODO_VENDEDOR ? dias : ''}
      <div class="tp-lista">${lista}</div>
      ${MODO_VENDEDOR && porDia[day] ? ir : ''}
    </div>`;
    box.querySelectorAll('.tp-dia').forEach(b => b.onclick = () => { state.topDay = b.dataset.day; renderTop(); });
    const irRuta = vc => {
      const antes = {soloTop: state.soloTop, days: new Set(state.days), y: window.scrollY};
      state.soloTop = true; state.days = new Set([day]); state.query = ''; $('searchInput').value = '';
      state.openId = null;
      setSeccion('ruta'); setVista('lista'); refresh(true);
      apilar('Volver a Top', () => {
        if (state.openId) collapse(state.openId); state.openId = null; $('main').classList.remove('una');
        state.soloTop = antes.soloTop; state.days = antes.days; refresh(false);
        setSeccion('top'); window.scrollTo(0, antes.y);
      }, false, 'top');
      if (vc) openCartera(vc, true);
    };
    function irRutaTodos(vc){
      const antes = {soloTop: state.soloTop, days: new Set(state.days), y: window.scrollY};
      state.soloTop = true; state.days = new Set(); state.query = ''; $('searchInput').value = '';
      state.openId = null;
      setSeccion('ruta'); setVista('lista'); refresh(true);
      apilar('Volver a Top', () => {
        if (state.openId) collapse(state.openId); state.openId = null; $('main').classList.remove('una');
        state.soloTop = antes.soloTop; state.days = antes.days; refresh(false);
        setSeccion('top'); window.scrollTo(0, antes.y);
      }, false, 'top');
      if (vc) openCartera(vc, true);
    }
    const cta = $('tpRuta'); if (cta) cta.onclick = () => irRuta(null);
    box.querySelectorAll('.tp-fila').forEach(b => b.onclick = () => irRuta(b.dataset.vc));
    box.querySelectorAll('.tp-gcab').forEach(b => b.onclick = () => { state.topDay = null; irRutaTodos(b.dataset.vc); });
    if (F){ F.enlazar(box); if ($('fotosTop')) F.enTop($('fotosTop')); }
    if (window.TopFoco && $('tfAnalisis')) window.TopFoco.analisis($('tfAnalisis'), base.filter(c => !isVacante(c)));
  }

  // ---- Bienvenida: saludo con el día y la fecha (en la portada y al entrar) ----
  const MESES_L = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','setiembre','octubre','noviembre','diciembre'];
  const DIAS_L = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  const FECHA_LARGA = `${DIAS_L[now.getDay()]} ${now.getDate()} de ${MESES_L[now.getMonth()]}`;
  const SALUDO = () => { const h = new Date().getHours(); return h < 12 ? '¡Buen día' : h < 19 ? '¡Buenas tardes' : '¡Buenas noches'; };
  // Frase del día: una distinta cada día, en un orden mezclado (no se repite por semana).
  // Con más de 120 frases, la misma no vuelve a salir hasta dentro de 4 meses.
  const FRASES = [
    'Que sea un gran día de ventas.', 'Cada visita suma: ¡vamos por todas!', 'Un cliente bien atendido vuelve siempre.',
    'Hoy es un buen día para superar la meta.', 'Paso a paso se llega lejos.', 'Tu ruta, tu oportunidad. ¡Éxitos!',
    'Gracias por el esfuerzo de todos los días.', 'Lo que se mide, se mejora.', 'Una buena exhibición vende sola.',
    'Hoy sumamos clientes y sonrisas.', 'El equipo somos todos. ¡A la cancha!', 'Constancia: el secreto de los mejores.',
    'Cada góndola completa es una venta más.', 'Arrancamos con todo. ¡Buena jornada!', 'La primera visita marca el ritmo del día.',
    'Un buen saludo abre más puertas que una oferta.', 'Escuchar al cliente también es vender.', 'Hoy alguien está esperando tu visita.',
    'Las ventas grandes empiezan con pedidos chicos.', 'Ordená la góndola y la venta llega sola.', 'El que llega temprano elige el mejor lugar.',
    'Cada «no» te acerca a un «sí».', 'Volvé a ofrecer: hoy puede ser el día.', 'Un cliente contento es tu mejor publicidad.',
    'Hacé que cada visita valga la pena.', 'La meta del mes se gana día a día.', 'Lo difícil hoy es costumbre mañana.',
    'Conocer a tu cliente es tu mejor herramienta.', 'Hoy es un día para sumar, no para restar.', 'Tu sonrisa también se nota en la venta.',
    'Detrás de cada pedido hay confianza ganada.', 'Mirá la góndola con ojos de cliente.', 'Un producto que no se ve no se vende.',
    'Hoy probá ofrecer algo nuevo.', 'Lo que hacés hoy se ve en el cierre del mes.', 'Pequeñas mejoras, grandes resultados.',
    'Visitar es sembrar; vender es cosechar.', 'El mejor momento para empezar es ahora.', 'Cumplir la ruta es cumplir con el cliente.',
    'Ninguna visita es de rutina si la hacés bien.', 'Hoy, una cara más en la góndola.', 'La constancia le gana al talento que no trabaja.',
    'Un pedido más por día hace la diferencia.', 'Preguntá qué le falta al cliente: ahí está la venta.', 'Cada cliente es un mundo. Conocelo.',
    'Las marcas foco son tu mejor aliado.', 'Dejá cada punto de venta mejor de lo que lo encontraste.', 'Tu trabajo mueve al país. ¡Gracias!',
    'Hoy salimos a ganar.', 'La actitud es la mitad de la venta.', 'No vendas productos, resolvé necesidades.',
    'Un día bien planificado rinde el doble.', 'Las cosas buenas llegan a los que insisten.', 'Tu ruta de hoy es tu mejor oportunidad.',
    'Pensá en grande, empezá por la próxima visita.', 'Hoy es un gran día para abrir un cliente nuevo.', 'La confianza se gana visita tras visita.',
    'Una buena relación vale más que un descuento.', 'Cada día es una página nueva. Escribila bien.', 'El éxito es la suma de pequeños esfuerzos.',
    'Hoy, más presencia en cada góndola.', 'Ser puntual también es vender.', 'Cuidá a tus clientes y ellos cuidan tus ventas.',
    'Hacelo bien, aunque nadie esté mirando.', 'Lo que no se ofrece, no se vende.', 'Una buena pregunta vale más que mil argumentos.',
    'Hoy vas a sorprender a alguien. ¡Dale!', 'La energía con la que arrancás marca el día.', 'Mejor que ayer: ese es el plan de hoy.',
    'Que nadie se quede sin su visita hoy.', 'Cada visita bien hecha suma al resultado del mes.', 'El esfuerzo de hoy es el resultado de mañana.',
    'Detalles que venden: precio visible y góndola llena.', 'Hoy cerramos con algo más que ayer.', 'Equipo que se apoya, equipo que gana.',
    'Tu cliente recuerda cómo lo hiciste sentir.', 'No hay día flojo para un buen vendedor.', 'Cada visita es una oportunidad de aprender.',
    'Vendé con ganas, que se contagia.', 'Hoy es un día ideal para ampliar el surtido.', 'El cliente fiel se construye con cumplimiento.',
    'Si se puede soñar, se puede vender.', 'Hagamos que hoy cuente.', 'Ganar es un hábito. Empezá hoy.',
    'Un buen día empieza con una buena primera visita.', 'Lo importante no es llegar, es volver.', 'Mantené el foco y el resto llega.',
    'Cada cliente top merece tu mejor versión.', 'Hoy salimos con la ruta y con ganas.', 'Una góndola ordenada habla bien de vos.',
    'Las metas se cumplen con pasos firmes.', 'Hoy dejá huella en cada cliente.', 'Ofrecé siempre una cosa más.',
    'El trabajo bien hecho no tiene apuro.', 'Tu esfuerzo se nota. ¡Seguí así!', 'El cliente compra a quien le da confianza.',
    'Cada visita cuenta, incluso las difíciles.', 'Hoy toca dar lo mejor.', 'Planificá, visitá, vendé, repetí.',
    'Que el cansancio no le gane a las ganas.', 'Hoy es un buen día para romperla.', 'Nadie vende como vos cuando lo hacés con ganas.',
    'Sumá un cliente nuevo esta semana.', 'La diferencia está en los detalles.', 'Buenas ventas empiezan con buenas visitas.',
    'Cada día tiene su oportunidad: encontrala.', 'Ser constante es ser confiable.', 'Hoy, ruta completa y clientes felices.',
    'Tu palabra es tu mejor contrato.', 'El que persevera, vende.', 'Hoy cada pedido suma para el equipo.',
    'Lo simple bien hecho es lo que funciona.', 'Ponele corazón a cada visita.', 'Hoy la meta está más cerca que ayer.',
    'Que tu cliente te espere con gusto.', 'Visitá como si fuera tu mejor cliente.', 'Un buen vendedor nunca deja de aprender.',
    'Hoy hay que ir por más.', 'Gran equipo, grandes resultados.', 'El mejor argumento es un buen servicio.',
    'Hoy la góndola tiene que brillar.', 'Cerrá el día sabiendo que diste todo.'
  ];
  const diaDelAnio = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 864e5);
  const FRASE_DIA = (() => {
    // mezcla fija para cada año (todos ven la misma frase el mismo día)
    let x = now.getFullYear() * 9301 + 49297; const azar = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
    const orden = FRASES.map((_, i) => i);
    for (let i = orden.length - 1; i > 0; i--){ const j = Math.floor(azar() * (i + 1)); [orden[i], orden[j]] = [orden[j], orden[i]]; }
    return FRASES[orden[diaDelAnio % orden.length]];
  })();
  const NOMBRE_PILA = () => {
    const t = s => String(s || '').trim().split(/\s+/)[0] || '';
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
    if (MODO_VENDEDOR) return isVacante(MI_CARTERA) ? '' : cap(t(MI_CARTERA.vn));
    if (MODO_JEFATURA) return '';
    return MI_SUP && NOMBRE_SUP(MI_SUP) ? cap(t(NOMBRE_SUP(MI_SUP))) : '';
  };
  function bienvenida(){
    if ($('bienv')) return;
    const n = NOMBRE_PILA();
    // lo de hoy: clientes de la ruta y cuántos son top
    let linea = '';
    if (!TODAY_LBL) linea = 'Hoy no hay ruta. ¡Buen descanso!';
    else if (MODO_JEFATURA) linea = 'El Control del día ya te espera con lo que hay que revisar.';
    else {
      const cs = MODO_VENDEDOR ? [MI_CARTERA] : carteras.filter(c => !isVacante(c) && !/^AR/.test(c.vc) && (!MI_SUP || c.sup === MI_SUP));
      let cli = 0, top = 0; cs.forEach(c => c.cl.forEach(cl => { if (daysOf(cl).includes(TODAY_LBL)){ cli++; if (cl._top) top++; } }));
      linea = cli ? `${MODO_VENDEDOR ? 'Hoy tenés' : 'Hoy tu equipo tiene'} <b>${cli}</b> ${cli === 1 ? 'cliente' : 'clientes'} en la ruta${top ? ` · <b>${top}</b> top ★` : ''}.` : 'Hoy no hay clientes en la ruta.';
    }
    const box = document.createElement('div');
    box.id = 'bienv'; box.className = 'bienv'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Bienvenida');
    box.innerHTML = `<div class="bv-card">
      <span class="bv-sol" aria-hidden="true">${new Date().getHours() < 19 ? '☀️' : '🌙'}</span>
      <h2>${MODO_JEFATURA ? '¡Bienvenido a Jefatura!' : `¡Bienvenido${n ? ', ' + esc(n) : ''}!`}</h2>
      <p class="bv-fecha">${esc(FECHA_LARGA.charAt(0).toUpperCase() + FECHA_LARGA.slice(1))}</p>
      <p class="bv-linea">${linea}</p>
      <p class="bv-frase">${esc(FRASE_DIA)}</p>
      <button type="button" class="bv-btn">Empezar</button>
      <i class="bv-tiempo" aria-hidden="true"></i>
    </div>`;
    document.body.appendChild(box);
    const fuera = () => { if (!box.isConnected) return; box.classList.add('fuera'); setTimeout(() => box.remove(), 350); };
    box.onclick = fuera;
    setTimeout(fuera, 5000);
  }

  // ---- "¿Cuál es tu cartera?" ----
  // ---- Portada: se muestra cada vez que se abre la app ----
  const SALTAR = 'ruteoTR1_saltarPortada';
  // Recarga sin volver a mostrar la portada (al cambiar de cartera o de rol)
  function entrarComo(v){
    guardar(v);
    try { sessionStorage.setItem(SALTAR, '1'); sessionStorage.setItem('ruteoTR1_recienEntro', '1'); } catch(e){}
    if (PARAM_C) location.href = location.pathname; else location.reload();
  }
  const ICO_P = {
    vend: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H16a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h7.5"/></svg>',
    sup: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    ana: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7.5 15h9"/></svg>',
    jef: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3 6 6 .9-4.5 4.3 1 6.3L12 16.6 6.5 19.5l1-6.3L3 8.9 9 8z"/></svg>',
    flecha: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>'
  };
  let rol = '';   // qué opción eligió en la portada
  function mostrarPortada(){
    if ($('portada')) return;
    const titulo = s => String(s).toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase());
    let seguir = '';
    if (MODO_VENDEDOR) seguir = `<span class="po-av">${esc(initials(MI_CARTERA))}</span><span class="po-txt"><small>Continuar como</small><b>${esc(isVacante(MI_CARTERA) ? 'Cartera ' + MI_CARTERA.vc : titulo(MI_CARTERA.vn))}</b><em>Vendedor · ${esc(MI_CARTERA.vc)}</em></span>`;
    else if (MODO_JEFATURA) seguir = `<span class="po-av j">${ICO_P.jef}</span><span class="po-txt"><small>Continuar como</small><b>Jefatura</b><em>Control de supervisores</em></span>`;
    else if (!PREGUNTAR) seguir = `<span class="po-av s">${ICO_P.sup}</span><span class="po-txt"><small>Continuar como</small><b>${MI_SUP && NOMBRE_SUP(MI_SUP) ? esc(NOMBRE_SUP(MI_SUP)) : 'Supervisor'}</b><em>Supervisor · ${MI_SUP ? esc(supLabel[MI_SUP] || MI_SUP) : 'todas las carteras'}</em></span>`;
    const box = document.createElement('div');
    box.id = 'portada'; box.className = 'portada'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Inicio');
    box.innerHTML = `
      <div class="po-fondo" aria-hidden="true">
        <svg class="po-ruta" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
          <path class="po-camino" d="M-20 690 C 80 640, 120 560, 210 560 S 360 470, 300 380 S 90 300, 150 200 S 330 120, 430 60"/>
          <path class="po-camino dos" d="M-30 300 C 60 330, 120 250, 190 240 S 300 180, 420 210"/>
          <circle class="po-punto" r="6"><animateMotion dur="9s" repeatCount="3" path="M-20 690 C 80 640, 120 560, 210 560 S 360 470, 300 380 S 90 300, 150 200 S 330 120, 430 60"/></circle>
          <circle class="po-pin" cx="210" cy="560" r="5"/><circle class="po-pin" cx="300" cy="380" r="5"/><circle class="po-pin" cx="150" cy="200" r="5"/>
        </svg>
        <div class="po-brillo"></div>
      </div>
      <div class="po-cont">
        <div class="po-arriba"><div class="po-logo"><img src="imagenes/logo-trentino.png" alt="Trentino S.A." /></div>${soporteBtn()}</div>
        <p class="po-app">Ruteo <span>TR1</span></p>
        <h1 class="po-tit">${esc(SALUDO())}${NOMBRE_PILA() ? ', ' + esc(NOMBRE_PILA()) : ''}!</h1>
        <p class="po-fecha">Hoy es ${esc(FECHA_LARGA)}</p>
        <p class="po-frase">${esc(FRASE_DIA)}</p>
        ${window.Anuncio ? window.Anuncio.html() : ''}
        ${window.VendedorSemana ? window.VendedorSemana.html(MI_CARTERA ? MI_CARTERA.vc : '') : ''}
        ${seguir ? `<button type="button" class="po-seguir" id="poSeguir">${seguir}<span class="po-ir">${ICO_P.flecha}</span></button>
        <button type="button" class="po-o po-otro" id="poOtro" aria-expanded="false">¿No sos vos? <b>Entrar con otro usuario</b><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg></button>` : `<p class="po-o">¿Cómo querés entrar?</p>`}
        <div class="po-opc${seguir ? ' plegada' : ''}">
          <button type="button" class="po-btn" data-rol="vend"><span class="po-ic">${ICO_P.vend}</span><span><b>Soy vendedor</b><small>Elegí tu cartera</small></span></button>
          <button type="button" class="po-btn" data-rol="sup"><span class="po-ic">${ICO_P.sup}</span><span><b>Soy supervisor</b><small>Todas las carteras</small></span></button>
          <button type="button" class="po-btn" data-rol="jef"><span class="po-ic">${ICO_P.jef}</span><span><b>Jefatura</b><small>Control de supervisores</small></span></button>
          ${CLAVE_A && window.LabIA ? `<button type="button" class="po-btn po-ana" data-rol="ana"><span class="po-ic">${ICO_P.ana}</span><span><b>Analista</b><small>Cambios de precios · Clientes cerrados · Laboratorio de IA</small></span></button>` : ''}
        </div>
        <form class="po-clave" id="poClave" hidden autocomplete="off">
          <label for="poClaveIn" id="poClaveLbl">Clave</label>
          <div class="po-clave-row"><input id="poClaveIn" type="password" autocomplete="off" enterkeyhint="go" /><button type="submit">Entrar</button></div>
          <p class="po-err" id="poErr" hidden>La clave no es correcta.</p>
          <div id="poTel" hidden>${ayudaTel(true)}</div>
        </form>
        <p class="po-pie">Ruteo actualizado al ${esc(GEN_DATE)} · Trentino S.A.</p>
      </div>`;
    document.body.appendChild(box);
    document.documentElement.classList.add('cat-abierto');
    requestAnimationFrame(() => box.classList.add('in'));
    const cerrar = () => {
      box.classList.add('fuera'); document.documentElement.classList.remove('cat-abierto');
      setTimeout(() => box.remove(), 420);
    };
    // Con usuario guardado, las otras formas de entrar quedan escondidas detrás de un enlace (portada más limpia)
    const otro = $('poOtro'); if (otro) otro.onclick = () => {
      const o = box.querySelector('.po-opc'), abrir = o.classList.contains('plegada');
      o.classList.toggle('plegada', !abrir); o.classList.toggle('abre', abrir); otro.setAttribute('aria-expanded', String(abrir)); otro.classList.toggle('abierto', abrir);
      if (abrir) setTimeout(() => o.scrollIntoView({block: 'nearest', behavior: 'smooth'}), 60);
      else $('poClave').hidden = true;
    };
    const s = $('poSeguir'); if (s) s.onclick = () => {
      if (VEND_PIDE){ pedirClaveVend(MI_CARTERA.vc); return; }
      cerrar(); setTimeout(bienvenida, 380);
    };
    const pedirClaveVend = vc => {
      rol = 'vend:' + vc;
      const c = carteras.find(x => x.vc === vc);
      $('poClaveLbl').textContent = 'Contraseña de ' + (c ? titulo(c.vn).split(' ').slice(0, 2).join(' ') : vc);
      $('poErr').hidden = true; $('poTel').hidden = false; const tg = box.querySelector('.po-cont > .po-tel'); if (tg) tg.hidden = true; $('poClave').hidden = false; $('poClaveIn').value = ''; $('poClaveIn').focus();
      $('poClave').scrollIntoView({block: 'center', behavior: 'smooth'});
    };
    rol = '';
    const opcHTML = box.querySelector('.po-opc').innerHTML;
    // volver de la lista de equipos a las tres opciones (botón "‹ Volver" o el "atrás" del celular)
    volverOpc = () => {
      const o = box.querySelector('.po-opc'); if (!o) return;
      o.innerHTML = opcHTML; $('poClave').hidden = true; rol = '';
      enlazarOpc();
    };
    const enlazarOpc = () => box.querySelectorAll('.po-opc .po-btn').forEach(b => b.onclick = () => {
      rol = b.dataset.rol;
      box.querySelectorAll('.po-btn').forEach(x => x.classList.toggle('on', x === b));
      if (rol === 'vend'){ $('poClave').hidden = true; elegirCartera(); return; }
      $('poTel').hidden = true;
      if (rol === 'sup'){ $('poClave').hidden = true; elegirEquipo(); return; }
      if (rol === 'ana'){
        let ok = false; try { ok = localStorage.getItem('ruteoTR1_anaOK') === huella(CLAVE_A); } catch(e){}
        if (ok){ $('poClave').hidden = true; window.LabIA.abrir(); return; }
        $('poClaveLbl').textContent = 'Clave de analista';
        $('poErr').hidden = true; $('poClave').hidden = false; $('poClaveIn').value = ''; $('poClaveIn').focus();
        $('poClave').scrollIntoView({block: 'center', behavior: 'smooth'});
        return;
      }
      if (jefValido() || !CLAVE_J){ entrarComo('JEFATURA'); return; }
      $('poClaveLbl').textContent = 'Clave de jefatura';
      $('poErr').hidden = true; $('poClave').hidden = false; $('poClaveIn').value = ''; $('poClaveIn').focus();
    });
    enlazarOpc();
    $('poClave').onsubmit = e => {
      e.preventDefault();
      if (rol.indexOf('vend:') === 0){
        const vc = rol.slice(5), cv = claveVend(vc);
        if (cv && window.Claves.coincide($('poClaveIn').value, cv, true)){
          try { localStorage.setItem(CLAVE_VOK + '_' + vc, huella(cv)); } catch(err){}
          if (window.Ingresos) window.Ingresos.marcarLogin(vc);
          entrarComo(vc);
        } else { $('poErr').hidden = false; $('poClaveIn').select(); box.querySelector('.po-clave').classList.remove('tiembla'); void box.offsetWidth; box.querySelector('.po-clave').classList.add('tiembla'); }
        return;
      }
      if (rol === 'ana'){
        if (window.Claves.coincide($('poClaveIn').value, CLAVE_A)){
          try { localStorage.setItem('ruteoTR1_anaOK', huella(CLAVE_A)); } catch(err){}
          $('poClave').hidden = true; window.LabIA.abrir();
        } else { $('poErr').hidden = false; $('poClaveIn').select(); box.querySelector('.po-clave').classList.remove('tiembla'); void box.offsetWidth; box.querySelector('.po-clave').classList.add('tiembla'); }
        return;
      }
      const clave = rol === 'jef' ? CLAVE_J : claveSup(rol);
      if (clave && window.Claves.coincide($('poClaveIn').value, clave)){
        try {
          if (rol === 'jef') localStorage.setItem(CLAVE_JOK, huella(clave));
          else { localStorage.setItem(CLAVE_OK + '_' + rol, huella(clave)); localStorage.setItem(CLAVE_MISUP, rol); if (window.Ingresos) window.Ingresos.marcarLogin(rol); }
        } catch(err){}
        entrarComo(rol === 'jef' ? 'JEFATURA' : 'TODAS');
      } else { $('poErr').hidden = false; $('poClaveIn').select(); box.querySelector('.po-clave').classList.remove('tiembla'); void box.offsetWidth; box.querySelector('.po-clave').classList.add('tiembla'); }
    };
  }
  // El supervisor elige su equipo (así recibe solo sus avisos)
  let volverOpc = null;
  function elegirEquipo(){
    const box = $('portada'); if (!box) return;
    $('poClave').hidden = true;
    const opc = box.querySelector('.po-opc');
    const atras = () => { if (tope() === 'portada-eq') volver(); else if (volverOpc) volverOpc(); };
    if (tope() !== 'portada-eq') apilar('', () => { if (volverOpc) volverOpc(); }, true, 'portada-eq');
    opc.innerHTML = `<button type="button" class="po-volver" id="poVolver"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>Volver</button><p class="po-o" style="margin-top:0">¿Cuál es tu equipo?</p>` + sups.map(s => `<button type="button" class="po-btn" data-sup="${esc(s.k)}"><span class="po-ic" style="color:${supColor[s.k]}">${ICO_P.sup}</span><span><b>${esc(s.p)}</b><small>${esc(NOMBRE_SUP(s.k) || 'Supervisor')}</small></span></button>`).join('');
    $('poVolver').onclick = atras;
    opc.querySelectorAll('[data-sup]').forEach(b => b.onclick = () => {
      const k = b.dataset.sup;
      opc.querySelectorAll('[data-sup]').forEach(x => x.classList.toggle('on', x === b));
      if (supValidoDe(k)){ try { localStorage.setItem(CLAVE_MISUP, k); } catch(e){} entrarComo('TODAS'); return; }
      // cada equipo tiene su clave
      rol = k;
      $('poClaveLbl').textContent = 'Clave de ' + (supLabel[k] || k);
      $('poErr').hidden = true; $('poClave').hidden = false; $('poClaveIn').value = ''; $('poClaveIn').focus();
      $('poClave').scrollIntoView({block: 'center', behavior: 'smooth'});
    });
  }
  // Lista para que el vendedor elija su cartera
  function elegirCartera(){
    const box = document.createElement('div');
    box.id = 'elegir'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'elTit');
    const grupos = sups.map(sp => ({sp, cs: carteras.filter(c => c.sup === sp.k && !/^AR/.test(c.vc))})).filter(g => g.cs.length);
    const item = c => `<button type="button" class="el-item" data-vc="${esc(c.vc)}" data-busca="${esc((c.vc + ' ' + c.vn + ' ' + c.vz).toLowerCase())}" style="--c:${supColor[c.sup] || '#2E5BFF'}">
        <span class="el-av">${esc(initials(c))}</span>
        <span class="el-txt"><b>${esc(isVacante(c) ? 'Cartera vacante' : c.vn)}</b><small>${esc(c.vc)} · ${esc(c.vz)}</small></span>
      </button>`;
    box.innerHTML = `
      <div class="el-head">
        <button type="button" class="lp-volver el-volver" id="elVolver" aria-label="Volver"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg></button>
        <h2 id="elTit">¿Cuál es tu cartera?</h2>
        <p>La app la va a recordar en este celular.</p>
        <div class="search-wrap el-search">
          <svg class="ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input id="elBuscar" type="text" placeholder="Tu nombre o código (ej. TR1338)" autocomplete="off" aria-label="Buscar tu cartera" enterkeyhint="search" />
        </div>
      </div>
      <div class="el-body" id="elBody">
        ${grupos.map(g => `<section class="el-grupo"><h3><span class="tv-dot" style="--c:${supColor[g.sp.k]}"></span>${esc(g.sp.p)}</h3>${g.cs.map(item).join('')}</section>`).join('')}
        <p class="el-vacio" id="elVacio" hidden>No encontramos esa cartera. Probá con tu apellido o el código.</p>
      </div>`;
    document.body.appendChild(box);
    const buscar = $('elBuscar');
    buscar.addEventListener('input', () => {
      const q = buscar.value.trim().toLowerCase(); let alguno = false;
      box.querySelectorAll('.el-grupo').forEach(g => {
        let n = 0; g.querySelectorAll('.el-item').forEach(b => { const ok = !q || b.dataset.busca.includes(q); b.hidden = !ok; if (ok) n++; });
        g.hidden = !n; if (n) alguno = true;
      });
      $('elVacio').hidden = alguno;
    });
    box.querySelectorAll('.el-item').forEach(b => b.onclick = () => {
      const vc = b.dataset.vc, c = carteras.find(x => x.vc === vc);
      if (!c || isVacante(c) || vendValido(vc)) return entrarComo(vc);
      claveEnLista(c);
    });
    // contraseña del vendedor (ventanita sobre la lista)
    const claveEnLista = c => {
      let m = $('elClave'); if (m) m.remove();
      m = document.createElement('div'); m.id = 'elClave'; m.className = 'el-clave';
      m.innerHTML = `<form class="el-clave-in" autocomplete="off">
        <span class="el-av" style="--c:${supColor[c.sup] || '#2E5BFF'}">${esc(initials(c))}</span>
        <b>${esc(String(c.vn).toLowerCase().replace(/(^|\s)\S/g, x => x.toUpperCase()))}</b><small>${esc(c.vc)} · ${esc(c.vz)}</small>
        <label for="elClaveIn">Tu contraseña</label>
        <input id="elClaveIn" type="password" autocomplete="off" enterkeyhint="go" autocapitalize="none">
        <p class="po-err" id="elErr" hidden>La contraseña no es correcta.</p>
        <div class="el-clave-bt"><button type="button" class="sec" data-no>Cancelar</button><button type="submit">Entrar</button></div>
        ${ayudaTel(true)}
      </form>`;
      box.appendChild(m);
      const f = m.querySelector('form'), inp = $('elClaveIn');
      setTimeout(() => inp.focus(), 60);
      m.querySelector('[data-no]').onclick = () => m.remove();
      m.onclick = e => { if (e.target === m) m.remove(); };
      f.onsubmit = e => {
        e.preventDefault();
        const cv = claveVend(c.vc);
        if (cv && window.Claves.coincide(inp.value, cv, true)){
          try { localStorage.setItem(CLAVE_VOK + '_' + c.vc, huella(cv)); } catch(err){}
          if (window.Ingresos) window.Ingresos.marcarLogin(c.vc);
          entrarComo(c.vc);
        } else { $('elErr').hidden = false; inp.select(); f.classList.remove('tiembla'); void f.offsetWidth; f.classList.add('tiembla'); }
      };
    };
    $('elVolver').onclick = () => { box.remove(); document.querySelectorAll('.po-btn').forEach(x => x.classList.remove('on')); };
  }

  // ---- Secciones: Ruta, Top y Precios (barra inferior) ----
  function setSeccion(s){
    state.seccion = s;
    document.body.dataset.seccion = s;
    document.querySelectorAll('.tabbar-btn[data-sec]').forEach(b => {
      const on = b.dataset.sec === s; b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    $('topView').hidden = s !== 'top';
    if ($('preciosView')) $('preciosView').hidden = s !== 'precios';
    $('visitasView').hidden = s !== 'visitas';
    if ($('ventasView')) $('ventasView').hidden = s !== 'ventas';
    if ($('jefaturaView')) $('jefaturaView').hidden = s !== 'jefatura';
    if ($('controlView')) $('controlView').hidden = s !== 'control';
    if (s === 'control' && window.Control) window.Control.mostrar();
    if ($('compeView')) $('compeView').hidden = s !== 'compe';
    if (s === 'compe' && window.Fotos) window.Fotos.mostrarCompe();
    if (s === 'visitas' && window.Visitas) window.Visitas.mostrar();
    if (s === 'ventas' && window.Ventas) window.Ventas.mostrar();
    if (s === 'jefatura' && window.Jefatura) window.Jefatura.mostrar();
    if (s === 'top') renderTop();
    if (s === 'precios' && window.Precios) window.Precios.mostrar();
    if (s === 'ruta' && state.vista === 'mapa') renderMap();
    pintarVolver();
    window.scrollTo({top:0});
  }
  document.querySelectorAll('.tabbar-btn[data-sec]').forEach(b => b.onclick = () => { if (state.seccion !== b.dataset.sec) setSeccion(b.dataset.sec); else window.scrollTo({top:0, behavior: reduceMotion ? 'auto' : 'smooth'}); });
  const navCat = $('navCatalogo');
  if (navCat) navCat.onclick = () => { if (window.abrirCatalogo) window.abrirCatalogo(); };
  window.RUTEO = {
    setSeccion, carteras, sups, supLabel, supColor, isMixto, isVacante,
    vendedor: MODO_VENDEDOR ? MI_CARTERA : null,
    modo: MODO_VENDEDOR ? 'vendedor' : MODO_JEFATURA ? 'jefatura' : 'supervisor', miSup: MI_SUP, nombreSup: NOMBRE_SUP, hoy: TODAY_LBL,
    getSpv: () => state.spv,
    apilar, volver, tope,
    // Llega un dato nuevo (fotos, bajas, encuestas…): se redibuja la lista SIN la animación de entrada,
    // y si llegan varios juntos se dibuja una sola vez (antes la página "titilaba").
    refrescar: () => {
      if (refrescarPend) return; refrescarPend = true;
      requestAnimationFrame(() => {
        refrescarPend = false;
        if (state.seccion === 'ruta' && state.vista === 'lista'){ const y = window.scrollY; refresh(false); quieto($('main')); window.scrollTo(0, y); }
        else if (state.seccion === 'top'){ renderTop(); quieto($('topView')); }
      });
    },
    verTopHoy: () => { state.topDay = TODAY_LBL || state.topDay; setSeccion('top'); },
    soloTopHoy: () => { state.soloTop = true; state.days = new Set([TODAY_LBL]); state.query = ''; $('searchInput').value = ''; setVista('lista'); refresh(true); },
    setSpv: k => { if (SUP_FIJO && k !== MI_SUP) return; state.spv = k; state.openId = null; $('main').classList.remove('una'); while (PILA.length && PILA[PILA.length - 1].clave === 'cartera') PILA.pop(); pintarVolver(); syncPills(); refresh(false); renderTop(); if (window.Visitas) window.Visitas.refrescar(); if (window.Fotos && state.seccion === 'compe') window.Fotos.mostrarCompe(); window.scrollTo({top:0}); }
  };

  // ---- Lista / Mapa ----
  function setVista(v){
    state.vista = v;
    $('btnViewLista').classList.toggle('active', v === 'lista');
    $('btnViewMapa').classList.toggle('active', v === 'mapa');
    $('listView').classList.toggle('hide', v === 'mapa');
    $('mapView').classList.toggle('show', v === 'mapa');
    $('stickyBar').classList.toggle('map-mode', v === 'mapa');
    if (v === 'mapa') renderMap();
    keepTop();
  }
  $('btnViewLista').onclick = () => setVista('lista');
  $('btnViewMapa').onclick = () => setVista('mapa');
  function verZonaDe(vc){ vendedorSelect.value = vc; setVista('mapa'); renderMap(); }

  // ---- Búsqueda ----
  const searchInput = $('searchInput');
  let debT = null;
  searchInput.addEventListener('input', e => {
    clearTimeout(debT);
    const v = e.target.value;
    debT = setTimeout(() => { state.query = v.trim().toLowerCase(); refresh(true); }, 160);
  });
  $('clearSearch').onclick = () => { searchInput.value = ''; state.query = ''; refresh(true); searchInput.focus(); };

  function refresh(resetScroll){
    syncDays();
    $('clearSearch').classList.toggle('show', !!state.query);
    renderList();
    llenarAyer();
    if (state.vista === 'mapa') renderMap();
    if (resetScroll) keepTop();
  }

  // ---- Scroll: botón arriba, sombra de la barra y cartera activa ----
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      $('toTop').classList.toggle('show', window.scrollY > 600);
      const sb = $('stickyBar'); sb.classList.toggle('stuck', sb.getBoundingClientRect().top <= 0 && window.scrollY > 50);
    });
  }, {passive:true});
  $('toTop').onclick = () => window.scrollTo({top:0, behavior: reduceMotion ? 'auto' : 'smooth'});

  $('footerNote').innerHTML = `Ruteo actualizado al ${GEN_DATE}<br>Elaborado por Mariza Cañiza, Analista Trentino`;

  buildPills();
  buildDays();
  if (TODAY_LBL) state.days.add(TODAY_LBL);   // la app abre mostrando los clientes de hoy
  const btnCambiar = $('btnCambiar');
  if (btnCambiar){ btnCambiar.textContent = 'Inicio'; btnCambiar.onclick = mostrarPortada; }
  if (!MODO_VENDEDOR) document.body.classList.add('modo-supervisor');
  if (SUP_FIJO) document.body.classList.add('sup-fijo');
  if (MI_SUP){
    const n = NOMBRE_SUP(MI_SUP);
    if (n) $('tituloApp').textContent = 'Hola, ' + n.split(' ')[0];
    $('subtituloApp').textContent = 'Supervisor · ' + (supLabel[MI_SUP] || MI_SUP);
    requestAnimationFrame(() => { const b = document.querySelector('.spv-pill.active'); if (b) b.scrollIntoView({inline: 'center', block: 'nearest'}); });
  }
  if (MODO_JEFATURA){ document.body.classList.add('modo-jefatura'); $('tituloApp').innerHTML = 'Jefatura <span>TR1</span>'; $('subtituloApp').textContent = 'Carteras, visitas y control de supervisores'; }
  if (MODO_VENDEDOR){
    document.body.classList.add('modo-vendedor');
    const nom = isVacante(MI_CARTERA) ? 'Cartera ' + MI_CARTERA.vc : MI_CARTERA.vn.split(/\s+/)[0];
    $('tituloApp').textContent = isVacante(MI_CARTERA) ? nom : 'Hola, ' + nom.charAt(0) + nom.slice(1).toLowerCase();
    $('subtituloApp').textContent = MI_CARTERA.vc + ' · ' + MI_CARTERA.vz;
    document.title = MI_CARTERA.vc + ' | Ruteo TR1';
  }
  if ($('btnVolver')) $('btnVolver').onclick = volver;
  cargarTop();
  // ---- Seguir donde estaba: si el celular cierra la app en segundo plano (otra app, otra pestaña, salió sin querer),
  //      al volver se abre en la misma pestaña, con los mismos filtros, el cliente abierto y la misma posición ----
  const KP = 'ruteoTR1_pantalla', VIG_P = 4 * 3600e3, MODO_P = MODO_JEFATURA ? 'J' : MODO_VENDEDOR ? 'V:' + (MI_CARTERA ? MI_CARTERA.vc : '') : 'S:' + MI_SUP;
  const guardarPantalla = () => { try {
    const o = JSON.stringify({t: Date.now(), m: MODO_P, sec: state.seccion, spv: state.spv, days: [...state.days], openId: state.openId, vista: state.vista, soloTop: state.soloTop, topDay: state.topDay, query: state.query, y: window.scrollY});
    sessionStorage.setItem(KP, o); localStorage.setItem(KP, o); } catch(e){} };
  document.addEventListener('visibilitychange', () => { if (document.hidden) guardarPantalla(); });
  window.addEventListener('pagehide', guardarPantalla);
  let PANT = null; try { PANT = JSON.parse(sessionStorage.getItem(KP) || localStorage.getItem(KP) || 'null'); } catch(e){}
  if (PANT && (Date.now() - (PANT.t || 0) > VIG_P || PANT.m !== MODO_P || VEND_PIDE || PREGUNTAR)) PANT = null;
  if (PANT){
    if (PANT.spv && (!SUP_FIJO || PANT.spv === MI_SUP) && (PANT.spv === 'TODOS' || sups.some(x => x.k === PANT.spv))) state.spv = PANT.spv;
    if (Array.isArray(PANT.days)) state.days = new Set(PANT.days);
    state.openId = PANT.openId || null; state.soloTop = !!PANT.soloTop; state.topDay = PANT.topDay || null;
    if (PANT.query){ state.query = PANT.query; $('searchInput').value = PANT.query; }
  }
  const secOk = s => s && document.querySelector('.tabbar-btn[data-sec="' + s + '"]') && !document.querySelector('.tabbar-btn[data-sec="' + s + '"]').hidden;
  setSeccion(PANT && secOk(PANT.sec) ? PANT.sec : MODO_JEFATURA && $('controlView') && window.Control ? 'control' : 'ruta');
  if (PANT && PANT.vista && PANT.vista !== state.vista && typeof setVista === 'function') try { setVista(PANT.vista); } catch(e){}
  refresh(false);
  if (PANT && PANT.y) [300, 1200, 2500].forEach(ms => setTimeout(() => { if (Math.abs(window.scrollY - PANT.y) > 40 && !document.documentElement.classList.contains('cat-abierto')) window.scrollTo(0, PANT.y); }, ms));
  if (window.Fotos) window.Fotos.iniciar();
  // Si la app estuvo mucho tiempo en segundo plano, al volver se recarga (trae lo último subido) y sigue donde estaba
  let oculto = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden){ oculto = Date.now(); return; }
    // después de mucho tiempo (más de 3 horas) se recarga para traer lo último, pero vuelve a la misma pantalla
    if (oculto && Date.now() - oculto > 3 * 3600e3){ guardarPantalla(); try { sessionStorage.setItem(SALTAR, '1'); } catch(e){} location.reload(); }
  });
  // Portada al abrir (salvo recargas internas de la app)
  let saltar = false; try { saltar = sessionStorage.getItem(SALTAR) === '1'; sessionStorage.removeItem(SALTAR); } catch(e){}
  // al volver de la cámara (si el celular recargó la app) se sigue donde estaba, sin portada
  const RET = window.Retomar ? window.Retomar.leer() : null;
  if (RET && !VEND_PIDE && !PREGUNTAR) saltar = true;
  if (PANT) saltar = true;   // el celular cerró la app en segundo plano: sin portada, sigue donde estaba
  if (PREGUNTAR || !saltar || VEND_PIDE) mostrarPortada();
  else { let recien = false; try { recien = sessionStorage.getItem('ruteoTR1_recienEntro') === '1'; sessionStorage.removeItem('ruteoTR1_recienEntro'); } catch(e){} if (recien) setTimeout(bienvenida, 500); }
  if (RET && !VEND_PIDE && !PREGUNTAR && window.Retomar) setTimeout(() => window.Retomar.seguir(RET), 600);
  const spl = $('splash'); if (spl){ spl.classList.add('fuera'); setTimeout(() => spl.remove(), 600); }
  // Potencial de cada cliente (se carga sin frenar la app)
  if (window.Ultima) window.Ultima.cargar().then(ok => { if (ok) refresh(false); });
  if (window.Potencial) window.Potencial.cargar().then(() => refresh(false));
})();

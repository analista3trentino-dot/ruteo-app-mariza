// =====================================================================
//  ANALISTA
//  · Cambios de precios: compara la lista de precios nueva con la anterior
//    (informe + Excel de cambios). Ver app/cambiosprecios.js
//  · Laboratorio de IA: sacás (o elegís) dos fotos de cualquier cosa, ANTES
//    y AHORA, y la IA de Google (Gemini, en el script de fotos) dice si mejoró.
//    No se guarda nada en Drive ni en la planilla: es solo para probar.
// =====================================================================
(function () {
  const URL_F = typeof FOTOS_URL !== 'undefined' ? FOTOS_URL : '';
  const CLAVE_F = typeof FOTOS_CLAVE !== 'undefined' ? FOTOS_CLAVE : '';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const VER = {mejoro: ['▲', 'Mejoró', 'bien'], igual: ['=', 'Se mantiene igual', 'igual'], empeoro: ['▼', 'Empeoró', 'mal'], no_comparable: ['?', 'No se puede comparar', 'ojo']};
  const IC = {bien: '🟢', mal: '🔴', ojo: '🟡'};
  const CAM = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';

  // Achica la foto (máx. 1280 px) para que viaje rápido
  function achicar(file){
    return new Promise((ok, mal) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const k = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        const d = c.toDataURL('image/jpeg', 0.82);
        ok({url: d, b64: d.split(',')[1]});
      };
      img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('No se pudo leer la foto')); };
      img.src = url;
    });
  }

  let st = {antes: null, ahora: null, foco: '', ia: null, cargando: false, t: 0};
  let box = null, scriptListo = null;

  function versionScript(){
    if (scriptListo) return scriptListo;
    scriptListo = fetch(URL_F + '?' + new URLSearchParams({clave: CLAVE_F, accion: 'version'})).then(r => r.json())
      .then(j => ({ia: !!(j && j.ia), libre: !!(j && j.libre), v: (j && j.version) || ''})).catch(() => { scriptListo = null; return {ia: false, libre: false, v: '', red: true}; });
    return scriptListo;
  }

  const caja = (k, titulo) => {
    const f = st[k];
    return `<div class="la-foto ${f ? 'con' : ''}">
      <div class="la-ftit"><b>${titulo}</b>${f ? `<button type="button" data-otra="${k}">Cambiar</button>` : ''}</div>
      ${f ? `<img src="${f.url}" alt="${titulo}">` : `<button type="button" class="la-sacar" data-sacar="${k}">${CAM}<span>Sacar o elegir foto</span></button>`}
    </div>`;
  };
  function resultado(){
    const ia = st.ia;
    if (st.cargando) return `<div class="tf-ia carga"><span class="tf-ia-spin"></span><div><b>Analizando con IA…</b><small>Comparando las dos fotos (unos segundos)</small></div></div>`;
    if (!ia) return '';
    if (ia.error) return `<div class="tf-ia err"><div><b>No se pudo analizar</b><small>${esc(ia.error)}</small></div><button type="button" data-comparar>Reintentar</button></div>`;
    const v = VER[ia.veredicto] || VER.no_comparable;
    const caras = ia.caras_antes != null && ia.caras_ahora != null ? `<li><span>${ia.caras_ahora > ia.caras_antes ? '🟢' : ia.caras_ahora < ia.caras_antes ? '🔴' : '⚪'}</span>Caras: <b>${ia.caras_antes} → ${ia.caras_ahora}</b></li>` : '';
    return `<div class="tf-ia ${v[2]}"><div class="tf-ia-t"><b>${v[0]} ${esc(ia.titulo || v[1])}</b><span>✨ Análisis IA</span></div>
      <ul>${caras}${(ia.puntos || []).slice(0, 4).map(p => `<li><span>${IC[p.tipo] || '•'}</span>${esc(p.texto)}</li>`).join('')}</ul>
      ${ia.sugerencia ? `<div class="tf-ia-sug">💡 ${esc(ia.sugerencia)}</div>` : ''}
      <div class="tf-ia-nota">Respondió en ${(st.t / 1000).toFixed(1)} s · modelo ${esc(ia.modelo || '—')}</div></div>`;
  }
  // ---------------- menú de la analista ----------------
  let vista = 'menu', precios = {cargando: false, res: null, error: '', abierto: ''};
  const gs = n => n == null ? '—' : Math.round(n).toLocaleString('es-PY');
  const pc = n => n == null ? '' : (n > 0 ? '+' : '') + n.toFixed(1).replace('.', ',') + '%';
  const VISTO = 'ruteoTR1_anaPreciosVisto';
  const firma = res => res.map(r => r.id + ':' + r.nueva.archivo).join('|');
  function pintarMenu(){
    const r = precios.res, nuevo = r && r.some(x => x.ant && x.cambios) && (() => { try { return localStorage.getItem(VISTO) !== firma(r); } catch(e){ return true; } })();
    const sub = precios.cargando ? 'Revisando las listas…' : r ? r.map(x => `${x.nombre}: ${x.ant ? (x.cambios ? x.cambios + ' cambios' : 'sin cambios') : 'primera versión'} · ${window.CambiosPrecios.fechaCorta(x.nueva.fecha)}`).join('<br>') : precios.error ? 'No se pudieron leer las listas' : 'Compará la lista nueva con la anterior';
    box.querySelector('.la-cab h2').textContent = 'Mi panel';
    box.querySelector('.la-cuerpo').innerHTML = `
      <p class="la-intro">Elegí qué querés revisar.</p>
      <button type="button" class="an-op" data-ir="precios">${nuevo ? '<span class="an-nuevo">Nuevo</span>' : ''}<span class="an-ic pr">💲</span><span class="an-tx"><b>Cambios de precios</b><small>${sub}</small></span><span class="an-fl">›</span></button>
      ${window.Bajas ? `<button type="button" class="an-op" data-ir="bajas"><span class="an-ic bj">🚫</span><span class="an-tx"><b>Clientes cerrados / bajas</b><small>Los que marcan los vendedores y aprueban los supervisores · Excel</small></span><span class="an-fl">›</span></button>` : ''}
      <button type="button" class="an-op" data-ir="lab"><span class="an-ic ia">✨</span><span class="an-tx"><b>Laboratorio de IA</b><small>Comparar dos fotos, antes y ahora</small></span><span class="an-fl">›</span></button>`;
  }
  const filaP = p => {
    const t = p.tipo, n = t === 'Nuevo', q = t === 'Quitado';
    const precio = n ? `<b>${gs(p.u)}</b>` : q ? `<s>${gs(p.u)}</s>` : `${gs(p.u0)} → <b>${gs(p.u1)}</b>`;
    const tag = n ? '<em class="an-t nu">Nuevo</em>' : q ? '<em class="an-t qu">Quitado</em>' : t === 'Cambió precio caja' ? `<em class="an-t ig">Caja ${gs(p.c0)} → ${gs(p.c1)}</em>` : `<em class="an-t ${p.du > 0 ? 'su' : 'ba'}">${pc(p.pu)}</em>`;
    return `<li><div><b>${esc(p.desc)}</b><small>Cód. ${esc(p.cod)}${p.ref ? ' · ' + esc(p.ref) : ''}</small></div><div class="an-pr">${precio}${tag}</div></li>`;
  };
  function pintarPrecios(){
    box.querySelector('.la-cab h2').textContent = 'Cambios de precios';
    const C = box.querySelector('.la-cuerpo'), CP = window.CambiosPrecios;
    const volver = '<button type="button" class="an-volver" data-ir="menu">‹ Volver</button>';
    if (precios.cargando || (!precios.res && !precios.error)){ C.innerHTML = volver + '<div class="tf-ia carga"><span class="tf-ia-spin"></span><div><b>Comparando las listas…</b><small>Leyendo la lista nueva y la anterior</small></div></div>'; return; }
    if (precios.error){ C.innerHTML = volver + `<p class="la-warn">${esc(precios.error)}</p><button type="button" class="la-sec" data-recargar>Reintentar</button>`; return; }
    const res = precios.res;
    try { localStorage.setItem(VISTO, firma(res)); } catch(e){}
    const bloque = (r, k, tit, cls) => {
      const xs = r[k]; if (!xs.length) return '';
      const id = r.id + k, ab = precios.abierto === id;
      return `<div class="an-grupo"><button type="button" class="an-gcab ${cls}" data-abrir="${id}" aria-expanded="${ab}"><span>${tit}</span><b>${xs.length}</b><i>${ab ? '▾' : '▸'}</i></button>${ab ? `<ul class="an-lista">${xs.map(filaP).join('')}</ul>` : ''}</div>`;
    };
    C.innerHTML = volver + `<p class="la-intro">Se compara el archivo <b>más nuevo</b> de cada lista con el <b>anterior</b>. Se actualiza solo cada vez que subís una lista nueva.</p>` +
      res.map(r => `<section class="an-lp">
        <div class="an-lpcab"><b>${esc(r.nombre)}</b><small>${CP.fechaCorta(r.nueva.fecha)}${r.ant ? ' · antes ' + CP.fechaCorta(r.ant.fecha) : ''}</small></div>
        ${!r.ant ? '<p class="an-nada">Es la primera versión cargada de esta lista: todavía no hay con qué comparar.</p>' : !r.cambios ? '<p class="an-nada">Sin cambios respecto a la lista anterior.</p>' : `
        <div class="an-kpis"><div class="su"><b>${r.sube.length}</b><small>▲ Subieron</small></div><div class="ba"><b>${r.baja.length}</b><small>▼ Bajaron</small></div><div class="nu"><b>${r.nuevos.length}</b><small>＋ Nuevos</small></div><div class="qu"><b>${r.quitados.length}</b><small>✕ Quitados</small></div></div>
        <p class="an-ig">${gs(r.iguales)} artículos sin cambio · ${gs(r.total)} en la lista nueva</p>
        ${bloque(r, 'sube', 'Subieron de precio', 'su')}${bloque(r, 'baja', 'Bajaron de precio', 'ba')}${bloque(r, 'soloCaja', 'Cambió solo el precio de la caja', 'ig')}${bloque(r, 'nuevos', 'Artículos nuevos', 'nu')}${bloque(r, 'quitados', 'Ya no están en la lista', 'qu')}`}
        <p class="an-arch">Nuevo: ${esc(r.nueva.archivo)}${r.ant ? '<br>Anterior: ' + esc(r.ant.archivo) : ''}</p>
      </section>`).join('') + `
      <button type="button" class="la-btn an-xls" data-xls>⬇ Descargar Excel de cambios</button>
      <button type="button" class="la-sec" data-copiar>📋 Copiar informe para WhatsApp</button>`;
  }
  function cargarPrecios(forzar){
    if (!window.CambiosPrecios) { precios.error = 'Falta el módulo de cambios de precios.'; return; }
    precios.cargando = true; precios.error = '';
    window.CambiosPrecios.calcular(forzar).then(r => { precios.res = r; }).catch(e => { precios.error = 'No se pudieron leer las listas de precios. Revisá la señal. (' + (e && e.message || e) + ')'; })
      .finally(() => { precios.cargando = false; pintar(); });
  }
  function pintar(){
    if (!box) return;
    if (vista === 'menu') return pintarMenu();
    if (vista === 'precios') return pintarPrecios();
    if (vista === 'bajas' && window.Bajas){ box.querySelector('.la-cab h2').textContent = 'Clientes cerrados'; return window.Bajas.analista(box.querySelector('.la-cuerpo'), '<button type="button" class="an-volver" data-ir="menu">‹ Volver</button>', pintar); }
    box.querySelector('.la-cab h2').textContent = 'Laboratorio de IA';
    const listo = st.antes && st.ahora && !st.cargando;
    box.querySelector('.la-cuerpo').innerHTML = `
      <button type="button" class="an-volver" data-ir="menu">‹ Volver</button>
      <p class="la-intro">Sacale foto a <b>cualquier cosa</b> dos veces (antes y ahora) y mirá qué dice la IA. <b>No se guarda nada</b>: es solo para probar.</p>
      <div class="la-par">${caja('antes', 'Antes')}${caja('ahora', 'Ahora')}</div>
      <label class="la-lbl" for="laFoco">¿En qué querés que se fije? <small>(opcional)</small></label>
      <input id="laFoco" class="la-in" type="text" maxlength="140" placeholder="Ej: Menoyo vinagres, la heladera, el orden del estante" value="${esc(st.foco)}">
      <button type="button" class="la-btn" data-comparar ${listo ? '' : 'disabled'}>✨ Comparar con IA</button>
      <div id="laAviso"></div>
      ${resultado()}
      ${st.ia && !st.cargando ? '<button type="button" class="la-sec" data-nuevo>Probar con otras fotos</button>' : ''}`;
    box.querySelector('#laFoco').oninput = e => { st.foco = e.target.value; };
    versionScript().then(v => {
      const a = box && box.querySelector('#laAviso'); if (!a) return;
      a.innerHTML = v.red ? '<p class="la-warn">Sin conexión con el script de fotos. Revisá la señal.</p>'
        : !v.ia ? '<p class="la-warn">La IA no está activada en el script de Google (falta la clave de Gemini).</p>'
        : !v.libre ? '<p class="la-warn">Falta actualizar el script de Google para usar el laboratorio (pegar la versión nueva e implementar).</p>' : '';
    });
  }
  async function comparar(){
    if (!st.antes || !st.ahora || st.cargando) return;
    st.cargando = true; st.ia = null; pintar();
    const t0 = Date.now(), ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 90000);
    try {
      const r = await fetch(URL_F, {method: 'POST', redirect: 'follow', signal: ctl.signal,
        body: JSON.stringify({clave: CLAVE_F, comparar: true, antes64: st.antes.b64, imagen: st.ahora.b64, libre: st.foco || ''})});
      const j = await r.json();
      if (!j.ok) throw new Error(j.error === 'sin-clave' ? 'La IA todavía no está activada en el script de Google' : (j.error || 'La IA no respondió'));
      st.ia = j;
    } catch (e){ st.ia = {error: e.name === 'AbortError' ? 'La IA tardó demasiado. Probá de nuevo.' : (/antes|semana pasada/i.test(e.message) ? 'Falta actualizar el script de Google para el laboratorio.' : e.message)}; }
    finally { clearTimeout(to); st.t = Date.now() - t0; st.cargando = false; pintar(); }
    const r = box && box.querySelector('.tf-ia'); if (r) r.scrollIntoView({block: 'center', behavior: 'smooth'});
  }
  function elegir(k){
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = async () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      try { st[k] = await achicar(f); st.ia = null; pintar(); } catch (e){ alert(e.message); }
    };
    inp.click();
  }
  function abrir(){
    if (box) return;
    box = document.createElement('div'); box.className = 'la-capa'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Laboratorio de IA');
    box.innerHTML = `<div class="la-hoja"><header class="la-cab"><div><small>Analista</small><h2>Mi panel</h2></div><button type="button" class="la-x" aria-label="Cerrar">✕</button></header><div class="la-cuerpo"></div></div>`;
    document.body.appendChild(box);
    requestAnimationFrame(() => box.classList.add('in'));
    box.querySelector('.la-x').onclick = cerrar;
    box.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.ir){ vista = t.dataset.ir; if (vista === 'precios' && !precios.res && !precios.cargando) cargarPrecios(); pintar(); box.querySelector('.la-hoja').scrollTop = 0; return; }
      if (t.dataset.abrir){ precios.abierto = precios.abierto === t.dataset.abrir ? '' : t.dataset.abrir; pintar(); return; }
      if (t.hasAttribute('data-recargar')){ cargarPrecios(true); pintar(); return; }
      if (t.hasAttribute('data-xls')){ t.disabled = true; window.CambiosPrecios.excel(precios.res).catch(e => alert('No se pudo armar el Excel: ' + e.message)).finally(() => { t.disabled = false; }); return; }
      if (t.hasAttribute('data-copiar')){ const tx = window.CambiosPrecios.texto(precios.res); const ok = () => { t.textContent = '✓ Copiado'; setTimeout(() => { t.textContent = '📋 Copiar informe para WhatsApp'; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(tx).then(ok).catch(() => prompt('Copiá el informe:', tx)); else prompt('Copiá el informe:', tx); return; }
      if (t.dataset.sacar || t.dataset.otra) elegir(t.dataset.sacar || t.dataset.otra);
      else if (t.hasAttribute('data-comparar')) comparar();
      else if (t.hasAttribute('data-nuevo')){ st = {antes: null, ahora: null, foco: st.foco, ia: null, cargando: false, t: 0}; pintar(); box.querySelector('.la-hoja').scrollTop = 0; }
    });
    vista = 'menu'; pintar(); cargarPrecios();
  }
  function cerrar(){ if (!box) return; const b = box; box = null; b.classList.remove('in'); setTimeout(() => b.remove(), 250); }
  window.LabIA = {abrir, cerrar};
})();

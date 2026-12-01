// =====================================================================
//  ANALISTA · LABORATORIO DE IA
//  Sacás (o elegís) dos fotos de cualquier cosa, ANTES y AHORA, y la IA
//  de Google (Gemini, en el script de fotos) dice si mejoró o no.
//  No se guarda nada en Drive ni en la planilla: es solo para probar.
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
  function pintar(){
    if (!box) return;
    const listo = st.antes && st.ahora && !st.cargando;
    box.querySelector('.la-cuerpo').innerHTML = `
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
    box.innerHTML = `<div class="la-hoja"><header class="la-cab"><div><small>Analista</small><h2>Laboratorio de IA</h2></div><button type="button" class="la-x" aria-label="Cerrar">✕</button></header><div class="la-cuerpo"></div></div>`;
    document.body.appendChild(box);
    requestAnimationFrame(() => box.classList.add('in'));
    box.querySelector('.la-x').onclick = cerrar;
    box.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.sacar || t.dataset.otra) elegir(t.dataset.sacar || t.dataset.otra);
      else if (t.hasAttribute('data-comparar')) comparar();
      else if (t.hasAttribute('data-nuevo')){ st = {antes: null, ahora: null, foco: st.foco, ia: null, cargando: false, t: 0}; pintar(); box.querySelector('.la-hoja').scrollTop = 0; }
    });
    pintar();
  }
  function cerrar(){ if (!box) return; const b = box; box = null; b.classList.remove('in'); setTimeout(() => b.remove(), 250); }
  window.LabIA = {abrir, cerrar};
})();

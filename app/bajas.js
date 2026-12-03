// =====================================================================
//  CLIENTES A DAR DE BAJA (clientes cerrados)
// ---------------------------------------------------------------------
//  · El VENDEDOR elige el cliente de su ruteo que cerró, completa la ficha
//    (motivo, foto del local y comentario) y lo envía. Desde ese momento
//    en su ruteo aparece como CERRADO.
//  · El SUPERVISOR lo aprueba (confirmando que ya lo dio de baja en Apolo)
//    o lo rechaza (vuelve a ser un cliente normal).
//  · La ANALISTA ve todos en su panel y los baja en Excel.
//  · Visitas: las visitas que le tocaban a un cliente cerrado se compensan
//    con visitas a clientes de otro día (o fuera de ruta) de la misma semana.
//  Los datos quedan en la planilla de fotos, hoja "Bajas". No hace falta
//  modificar este archivo.
// =====================================================================
(function () {
  const URL_F = typeof FOTOS_URL !== 'undefined' ? FOTOS_URL : '';
  const CLAVE_F = typeof FOTOS_CLAVE !== 'undefined' ? FOTOS_CLAVE : '';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const R = () => window.RUTEO || {};
  const nom = s => String(s || '').toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase());
  const corto = f => { const m = String(f || '').match(/(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '/' + m[2] : ''; };
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const MOTIVOS = ['Cerró el local', 'Se mudó', 'Cambió de rubro', 'Cliente repetido', 'Otro'];
  const CACHE = 'ruteoTR1_bajas';

  let datos = null, pend = null, error = '';
  const locales = [];   // lo enviado en esta sesión (se ve al instante)
  try { const c = JSON.parse(localStorage.getItem(CACHE) || 'null'); if (c && Array.isArray(c.b)) datos = c.b; } catch(e){}

  function parametros(){
    const r = R(), q = new URLSearchParams({clave: CLAVE_F, accion: 'bajas'});
    if (r.modo === 'vendedor' && r.vendedor) q.set('vendedor', r.vendedor.vc);
    else if (r.modo === 'supervisor' && r.miSup) q.set('sup', r.miSup);
    return q;
  }
  function cargar(forzar){
    if (!URL_F) return Promise.resolve([]);
    if (pend) return pend;
    if (datos && !forzar && cargar.t && Date.now() - cargar.t < 90000) return Promise.resolve(datos);
    pend = fetch(URL_F + '?' + parametros()).then(r => r.json()).then(j => {
      if (!j || !j.ok) throw new Error((j && j.error) || 'sin respuesta');
      datos = j.bajas || []; error = ''; cargar.t = Date.now();
      try { localStorage.setItem(CACHE, JSON.stringify({b: datos})); } catch(e){}
      for (let i = locales.length - 1; i >= 0; i--) if (datos.some(x => x.ID === locales[i].ID)) locales.splice(i, 1);
      avisar(); return datos;
    }).catch(e => { error = e.message || 'sin conexión'; avisar(); return datos || []; }).finally(() => { pend = null; });
    return pend;
  }
  // Cuando llegan los datos: repintar ruteo, visitas y el panel abierto
  function avisar(){
    if (R().refrescar) R().refrescar();
    if (window.Visitas && window.Visitas.refrescar) window.Visitas.refrescar();
    if (capa) pintarCapa();
  }
  const todas = () => {
    const ids = new Set(locales.map(x => x.ID));
    return locales.concat((datos || []).filter(x => !ids.has(x.ID)));
  };
  const clave = (x, y) => (x.Fecha + ' ' + (x.Hora || '')).localeCompare(y.Fecha + ' ' + (y.Hora || ''));
  // Último registro de un cliente de una cartera
  function ultimo(vc, cod){
    if (!cod) return null; let m = null;
    todas().forEach(x => { if (x.Vendedor === vc && String(x['Código']) === String(cod) && (!m || clave(x, m) > 0)) m = x; });
    return m;
  }
  // Desde qué fecha está cerrado (para las visitas). Rechazado = no está cerrado.
  function cerradoDesde(vc, cod){ const x = ultimo(vc, cod); return x && x.Estado !== 'Rechazado' ? x.Fecha : ''; }
  function estadoDe(vc, cod){ const x = ultimo(vc, cod); return x && x.Estado !== 'Rechazado' ? x : null; }

  // Etiqueta para el ruteo
  function tag(c, cl){
    const x = estadoDe(c.vc, cl[6]); if (!x) return '';
    return x.Estado === 'Aprobado' ? `<span class="bj-tag ok" title="Baja aprobada por el supervisor">CERRADO · baja en Apolo</span>` : `<span class="bj-tag" title="Esperando que el supervisor apruebe la baja">CERRADO · falta aprobar</span>`;
  }
  const cerrado = (c, cl) => !!estadoDe(c.vc, cl[6]);

  // ---------------- Pantalla (vendedor / supervisor / jefatura) ----------------
  let capa = null, ui = {paso: 'lista', filtro: 'pen', busca: '', cli: null, motivo: '', com: '', foto: null, enviando: false, vc: ''};
  const ICO = {x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><polyline points="15 6 9 12 15 18"/></svg>',
    cam: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>'};
  const misCarteras = () => {
    const r = R();
    if (r.modo === 'vendedor' && r.vendedor) return (r.carteras || []).filter(c => c.vc === r.vendedor.vc);
    if (r.modo === 'supervisor' && r.miSup) return (r.carteras || []).filter(c => c.sup === r.miSup);
    const spv = r.getSpv ? r.getSpv() : 'TODOS';
    return (r.carteras || []).filter(c => spv === 'TODOS' || spv === 'MIXTOS' || c.sup === spv);
  };
  const visibles = () => { const vcs = new Set(misCarteras().map(c => c.vc)); return todas().filter(x => vcs.has(x.Vendedor)).sort((a, b) => clave(b, a)); };

  function abrir(){
    cargar(true);
    if (!capa){
      capa = document.createElement('div'); capa.className = 'bj-capa'; capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true'); capa.setAttribute('aria-label', 'Clientes a dar de baja');
      document.body.appendChild(capa); document.body.classList.add('fx-bloq');
      capa.addEventListener('click', clic); capa.addEventListener('input', escribir);
      if (R().apilar) R().apilar('', cerrarYa, true, 'bajas');
    }
    ui = {paso: 'lista', filtro: R().modo === 'vendedor' ? 'todos' : 'pen', busca: '', cli: null, motivo: '', com: '', foto: null, enviando: false, vc: ''};
    pintarCapa();
  }
  function cerrarYa(){ if (!capa) return; capa.remove(); capa = null; document.body.classList.remove('fx-bloq'); }
  function cerrar(){ if (R().tope && R().tope() === 'bajas') R().volver(); else cerrarYa(); }

  const estadoHtml = x => x.Estado === 'Aprobado' ? `<em class="bj-st ok">✓ Aprobado${x['En Apolo'] === 'Sí' ? ' · baja en Apolo' : ''}</em>` : x.Estado === 'Rechazado' ? '<em class="bj-st no">✕ Rechazado</em>' : '<em class="bj-st pen">Falta aprobar</em>';
  function item(x, acciones){
    const m = String(x['Enlace foto'] || '').match(/\/d\/([\w-]+)/);
    return `<article class="bj-it">
      <div class="bj-it-t"><div><b>${esc(x.Cliente)}</b><small>${esc(x['Código'])} · ${esc(x.Vendedor)} ${esc(nom(x['Nombre vendedor']).split(' ').slice(0, 2).join(' '))}${x['Días de visita'] ? ' · ' + esc(x['Días de visita']) : ''}</small></div>${estadoHtml(x)}</div>
      <div class="bj-it-m"><span>🚫 ${esc(x.Motivo || '—')}</span><span>📅 Marcado el ${esc(corto(x.Fecha))}${x.Hora ? ' ' + esc(x.Hora) : ''}</span></div>
      ${x.Comentario ? `<p class="bj-com">“${esc(x.Comentario)}”</p>` : ''}
      ${m ? `<a class="bj-foto" href="${esc(x['Enlace foto'])}" target="_blank" rel="noopener"><img loading="lazy" alt="Foto del local" src="https://drive.google.com/thumbnail?id=${esc(m[1])}&sz=w600"><span>Ver foto del local</span></a>` : x._local ? `<span class="bj-foto"><img alt="Foto del local" src="${esc(x._local)}"></span>` : ''}
      ${x.Estado !== 'Pendiente' && x['Revisó'] ? `<p class="bj-rev">${x.Estado === 'Aprobado' ? 'Aprobó' : 'Rechazó'} ${esc(String(x['Revisó']).replace(/^Sup\.\s*/i, 'SPV '))} · ${esc(corto(x['Fecha revisión']))}${x['Comentario supervisor'] ? ` — “${esc(x['Comentario supervisor'])}”` : ''}</p>` : ''}
      ${acciones || ''}
    </article>`;
  }

  function pintarCapa(){
    if (!capa) return;
    const r = R(), modo = r.modo, xs = visibles();
    const cab = (t, s, atras) => `<div class="bj-cab"><button type="button" class="tf-x" ${atras ? 'data-paso="lista"' : 'data-cerrar'} aria-label="Volver">${ICO.x}</button><div><b>${t}</b><small>${s}</small></div></div>`;
    let h = '';
    if (ui.paso === 'elegir'){
      const ya = new Set(xs.filter(x => x.Estado !== 'Rechazado').map(x => x.Vendedor + '|' + x['Código']));
      const cs = misCarteras(), q = norm(ui.busca);
      const lista = [];
      cs.forEach(c => c.cl.forEach((cl, i) => { if (!cl[6] || ya.has(c.vc + '|' + cl[6])) return; if (q && !norm(cl[2] + ' ' + cl[6] + ' ' + cl[0]).includes(q)) return; lista.push({c, cl, i}); }));
      lista.sort((a, b) => String(a.cl[2]).localeCompare(String(b.cl[2]), 'es'));
      h = cab('Elegí el cliente cerrado', modo === 'vendedor' ? 'Clientes de tu ruteo' : 'Clientes de tu equipo', true) + `<div class="bj-cuerpo">
        <input type="search" class="bj-busca" data-busca placeholder="Buscar por nombre, código o ciudad" value="${esc(ui.busca)}" autocomplete="off">
        <div class="bj-clis">${lista.slice(0, 80).map(o => `<button type="button" class="bj-cli" data-cli="${esc(o.c.vc)}|${o.i}"><b>${esc(o.cl[2])}</b><small>${esc(o.cl[6])} · ${esc(o.cl[0])} · ${esc(o.cl[3] || '')}${modo !== 'vendedor' ? ' · ' + esc(o.c.vc) : ''}</small></button>`).join('') || '<p class="bj-nada">No hay clientes con ese nombre.</p>'}
        ${lista.length > 80 ? `<p class="bj-nada">Hay ${lista.length} clientes: escribí parte del nombre para encontrarlo.</p>` : ''}</div></div>`;
    } else if (ui.paso === 'ficha'){
      const {c, cl} = ui.cli;
      const listo = ui.motivo && (ui.motivo !== 'Otro' || ui.com.trim());
      h = cab('Ficha de baja', 'Cliente cerrado', true) + `<div class="bj-cuerpo">
        <div class="bj-elegido"><b>${esc(cl[2])}</b><small>${esc(cl[6])} · ${esc(cl[0])} · visita ${esc(cl[3] || '—')}${R().modo !== 'vendedor' ? ' · ' + esc(c.vc) : ''}</small><button type="button" class="bj-link" data-paso="elegir">Cambiar</button></div>
        <div class="bj-lbl">1 · ¿Por qué se da de baja?</div>
        <div class="bj-motivos">${MOTIVOS.map(m => `<button type="button" data-motivo="${esc(m)}" aria-pressed="${ui.motivo === m}">${esc(m)}</button>`).join('')}</div>
        <div class="bj-lbl">2 · Foto del local <small>(recomendada)</small></div>
        ${ui.foto ? `<div class="bj-fotook"><img src="${esc(ui.foto.url)}" alt="Foto del local"><button type="button" data-foto>Sacar otra</button></div>` : `<button type="button" class="bj-btnfoto" data-foto>${ICO.cam}Sacar foto del local cerrado</button>`}
        <div class="bj-lbl">3 · Comentario ${ui.motivo === 'Otro' ? '<small>(obligatorio)</small>' : '<small>(opcional)</small>'}</div>
        <textarea class="bj-txt" data-com rows="3" maxlength="400" placeholder="Ej.: El local está cerrado hace 2 semanas, el dueño se fue a otra ciudad.">${esc(ui.com)}</textarea>
        <div class="bj-aviso">Desde que lo envíes, en tu ruteo va a aparecer como <b>CERRADO</b>. Las visitas que le tocaban las compensás visitando <b>clientes de otro día</b> (o fuera de ruta) en la misma semana. Tu supervisor aprueba la baja y la carga en Apolo.</div>
        <button type="button" class="tf-btn" data-enviar ${listo && !ui.enviando ? '' : 'disabled'}>${ui.enviando ? 'Enviando…' : 'Enviar ficha de baja'}</button></div>`;
    } else {
      const puede = modo === 'vendedor';
      const esSup = modo === 'supervisor' && r.miSup;
      const F = {pen: x => x.Estado === 'Pendiente', ok: x => x.Estado === 'Aprobado', no: x => x.Estado === 'Rechazado', todos: () => true};
      const n = k => xs.filter(F[k]).length;
      const ver = xs.filter(F[ui.filtro] || F.todos);
      const sub = modo === 'vendedor' ? 'Tus clientes cerrados' : esSup ? 'Tu equipo' : (r.getSpv && r.getSpv() !== 'TODOS' ? (r.supLabel || {})[r.getSpv()] || '' : 'Todos los equipos');
      const acc = x => esSup && x.Estado === 'Pendiente' ? `<div class="bj-acc"><button type="button" class="tf-btn sec" data-rechazar="${esc(x.ID)}">Rechazar</button><button type="button" class="tf-btn" data-aprobar="${esc(x.ID)}">Aprobar baja</button></div>` : '';
      h = cab('Clientes a dar de baja', sub) + `<div class="bj-cuerpo">
        ${puede ? `<p class="bj-intro">Si un cliente de tu ruteo <b>cerró</b>, marcalo acá. Va a aparecer como <b>CERRADO</b> y sus visitas las compensás visitando clientes de otro día.</p>
          <button type="button" class="tf-btn" data-paso="elegir">+ Marcar un cliente cerrado</button>` : esSup ? `<p class="bj-intro">Tus vendedores marcan los clientes cerrados. Revisá la ficha y la foto, dalo de baja en <b>Apolo</b> y aprobalo acá.</p>
          <button type="button" class="bj-link bj-mas" data-paso="elegir">+ Marcar yo un cliente cerrado</button>` : `<p class="bj-intro">Clientes que los vendedores marcaron como cerrados y lo que decidió cada supervisor.</p>`}
        <div class="bj-filtros" role="tablist">${[['pen', 'Falta aprobar'], ['ok', 'Aprobados'], ['no', 'Rechazados'], ['todos', 'Todos']].map(([k, t]) => `<button type="button" data-filtro="${k}" aria-pressed="${ui.filtro === k}">${t} <b>${n(k)}</b></button>`).join('')}</div>
        ${!datos && !locales.length ? (error ? `<p class="bj-nada">No se pudo traer la lista (${esc(error)}). <button type="button" class="bj-link" data-recargar>Reintentar</button></p>` : '<div class="fx-cargando"><span class="fx-spin"></span>Trayendo clientes…</div>') : ''}
        ${ver.length ? ver.map(x => item(x, acc(x))).join('') : (datos || locales.length) ? `<p class="bj-nada">${ui.filtro === 'pen' ? 'No hay bajas esperando aprobación.' : 'No hay clientes en esta lista.'}</p>` : ''}
      </div>`;
    }
    capa.innerHTML = `<div class="bj-hoja">${h}</div>`;
    if (ui.paso === 'elegir'){ const b = capa.querySelector('[data-busca]'); if (b && ui.foco){ b.focus(); b.setSelectionRange(b.value.length, b.value.length); } }
  }

  function escribir(e){
    const t = e.target;
    if (t.dataset.busca !== undefined){ ui.busca = t.value; ui.foco = true; pintarCapa(); return; }
    if (t.dataset.com !== undefined){ ui.com = t.value; const b = capa.querySelector('[data-enviar]'); if (b) b.disabled = !(ui.motivo && (ui.motivo !== 'Otro' || ui.com.trim())) || ui.enviando; }
  }
  async function clic(e){
    const t = e.target.closest('button'); if (!t || t.disabled) return;
    ui.foco = false;
    if (t.hasAttribute('data-cerrar')) return cerrar();
    if (t.dataset.paso){ ui.paso = t.dataset.paso; if (ui.paso === 'lista'){ ui.cli = null; ui.motivo = ''; ui.com = ''; ui.foto = null; } pintarCapa(); capa.scrollTop = 0; return; }
    if (t.dataset.filtro){ ui.filtro = t.dataset.filtro; pintarCapa(); return; }
    if (t.hasAttribute('data-recargar')){ error = ''; cargar(true); pintarCapa(); return; }
    if (t.dataset.cli){ const [vc, i] = t.dataset.cli.split('|'), c = (R().carteras || []).find(x => x.vc === vc); if (!c) return; ui.cli = {c, cl: c.cl[+i]}; ui.paso = 'ficha'; pintarCapa(); capa.scrollTop = 0; return; }
    if (t.dataset.motivo){ ui.motivo = t.dataset.motivo; pintarCapa(); return; }
    if (t.hasAttribute('data-foto')){
      const Fo = window.Fotos; if (!Fo || !Fo.tomarFoto) return;
      const {c, cl} = ui.cli;
      const fo = await Fo.tomarFoto({titulo: 'Cliente cerrado', sub: cl[2], lineas: d => [cl[2] + ' · ' + cl[6], {t: 'CLIENTE CERRADO · BAJA', color: '#FF8A8A'}, c.vc + '  ·  ' + d.toLocaleDateString('es-PY') + ' ' + d.toTimeString().slice(0, 5)]});
      if (fo){ ui.foto = fo; pintarCapa(); }
      return;
    }
    if (t.hasAttribute('data-enviar')) return enviar();
    if (t.dataset.aprobar) return revisar(t.dataset.aprobar, 'Aprobado');
    if (t.dataset.rechazar) return revisar(t.dataset.rechazar, 'Rechazado');
  }

  async function post(cuerpo, detalle){
    const txt = JSON.stringify(Object.assign({clave: CLAVE_F}, cuerpo));
    if (window.Salida) return window.Salida.enviar(URL_F, txt, {tipo: 'Baja de cliente', detalle});
    const r = await fetch(URL_F, {method: 'POST', body: txt, redirect: 'follow'}); const j = await r.json();
    if (!j.ok) throw new Error(j.error || 'no se pudo'); return j;
  }
  const aB64 = blob => new Promise((ok, mal) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(',')[1]); fr.onerror = () => mal(fr.error); fr.readAsDataURL(blob); });
  function quien(){
    const r = R();
    if (r.modo === 'vendedor' && r.vendedor) return 'Vend. ' + nom(r.vendedor.vn).split(' ').slice(0, 2).join(' ');
    const n = r.nombreSup ? r.nombreSup(r.miSup) : ''; return 'Sup. ' + (n ? n.split(' ').slice(0, 2).join(' ') : (r.miSup || ''));
  }
  async function enviar(){
    const {c, cl} = ui.cli; ui.enviando = true; pintarCapa();
    const ahora = new Date(), p2 = n => String(n).padStart(2, '0');
    const m = {baja: true, fecha: ahora.toISOString(), sup: c.sup, vendedor: c.vc, nomVendedor: nom(c.vn).split(' ').slice(0, 2).join(' '), cliente: cl[2], codigo: cl[6], dias: cl[3] || '', motivo: ui.motivo, comentario: (ui.com.trim() + (R().modo !== 'vendedor' ? ' (lo marcó ' + quien() + ')' : '')).trim()};
    try {
      if (ui.foto && ui.foto.blob) m.imagen = await aB64(ui.foto.blob);
      const j = await post(m, cl[2]) || {};
      locales.unshift({ID: j.id || 'local-' + Date.now(), Fecha: ahora.getFullYear() + '-' + p2(ahora.getMonth() + 1) + '-' + p2(ahora.getDate()), Hora: p2(ahora.getHours()) + ':' + p2(ahora.getMinutes()), Supervisor: m.sup, Vendedor: m.vendedor, 'Nombre vendedor': m.nomVendedor, Cliente: m.cliente, 'Código': m.codigo, 'Días de visita': m.dias, Motivo: m.motivo, Comentario: m.comentario, 'Enlace foto': j.enlace || '', _local: ui.foto ? ui.foto.url : '', Estado: 'Pendiente'});
      toast(j.pendiente ? 'Sin señal: quedó guardado y se envía solo cuando vuelva la señal.' : 'Listo: el cliente quedó como CERRADO. Tu supervisor lo aprueba.');
      ui = Object.assign(ui, {paso: 'lista', filtro: R().modo === 'vendedor' ? 'todos' : 'pen', cli: null, motivo: '', com: '', foto: null, enviando: false});
      avisar(); pintarCapa();
    } catch (e){ ui.enviando = false; pintarCapa(); toast('No se pudo enviar. Revisá la señal y probá de nuevo.'); }
  }
  function revisar(id, estado){
    const x = todas().find(y => y.ID === id); if (!x) return;
    const ok = estado === 'Aprobado';
    const v = document.createElement('div'); v.className = 'tf-velo';
    v.innerHTML = `<div class="tf-dlg" role="dialog" aria-modal="true" aria-labelledby="bjDT"><h3 id="bjDT">${ok ? 'Aprobar la baja' : 'Rechazar la baja'}</h3>
      <p class="tf-intro"><b>${esc(x.Cliente)}</b> · ${esc(x['Código'])} · ${esc(x.Vendedor)}</p>
      ${ok ? `<label class="bj-check"><input type="checkbox" id="bjApolo"> Ya lo di de baja en <b>Apolo</b></label>` : '<p class="tf-intro">El cliente vuelve a ser normal en el ruteo del vendedor y sus visitas se cuentan como siempre.</p>'}
      <textarea class="bj-txt" id="bjCom" rows="2" maxlength="300" placeholder="${ok ? 'Comentario (opcional)' : 'Por qué se rechaza (obligatorio)'}"></textarea>
      <div class="tf-dos"><button type="button" class="tf-btn sec" id="bjNo">Cancelar</button><button type="button" class="tf-btn" id="bjSi" disabled>${ok ? 'Aprobar' : 'Rechazar'}</button></div></div>`;
    document.body.appendChild(v);
    const si = v.querySelector('#bjSi'), com = v.querySelector('#bjCom'), ap = v.querySelector('#bjApolo');
    const chequear = () => { si.disabled = ok ? !ap.checked : !com.value.trim(); };
    if (ap) ap.onchange = chequear; com.oninput = chequear;
    v.querySelector('#bjNo').onclick = () => v.remove();
    si.onclick = async () => {
      si.disabled = true; si.textContent = 'Guardando…';
      const cambio = {Estado: estado, 'Revisó': quien(), 'Fecha revisión': new Date().toISOString().slice(0, 16).replace('T', ' '), 'En Apolo': ok ? 'Sí' : '', 'Comentario supervisor': com.value.trim()};
      try {
        const j = await post({bajaRevisar: true, id, estado, reviso: cambio['Revisó'], apolo: cambio['En Apolo'], comentario: cambio['Comentario supervisor']}, x.Cliente) || {};
        const i = locales.findIndex(y => y.ID === id); if (i >= 0) Object.assign(locales[i], cambio); else locales.unshift(Object.assign({}, x, cambio));
        v.remove(); toast(j.pendiente ? 'Sin señal: se guarda cuando vuelva la señal.' : ok ? 'Baja aprobada.' : 'Baja rechazada: el cliente vuelve a la ruta.'); avisar();
      } catch (e){ si.disabled = false; si.textContent = ok ? 'Aprobar' : 'Rechazar'; toast('No se pudo guardar. Probá de nuevo.'); }
    };
  }
  function toast(t){ const el = document.createElement('div'); el.className = 'tf-toast'; el.textContent = t; document.body.appendChild(el); setTimeout(() => el.remove(), 3200); }

  // Botón arriba de la ruta (vendedor y supervisor)
  function banner(){
    const r = R(); if (!URL_F || r.modo === 'jefatura' || !(r.modo === 'vendedor' || r.miSup)) return '';
    const xs = visibles(), pen = xs.filter(x => x.Estado === 'Pendiente').length, act = xs.filter(x => x.Estado !== 'Rechazado').length;
    const sub = r.modo === 'vendedor' ? (act ? `${act} ${act === 1 ? 'cliente cerrado' : 'clientes cerrados'}${pen ? ' · ' + pen + ' sin aprobar' : ''}` : '¿Cerró algún cliente? Marcalo acá') : (pen ? `<b class="bj-alerta">${pen} para aprobar</b>` : act ? `${act} ${act === 1 ? 'cliente cerrado' : 'clientes cerrados'} en tu equipo` : 'Sin clientes cerrados');
    return `<button type="button" class="bj-banner${pen && r.modo !== 'vendedor' ? ' alerta' : ''}" data-bajas><span class="bj-ic">🚫</span><span class="bj-bt"><b>Clientes a dar de baja</b><small>${sub}</small></span><span class="bj-fl">›</span></button>`;
  }
  function enlazar(root){ if (root) root.querySelectorAll('[data-bajas]').forEach(b => b.onclick = abrir); }

  // ---------------- Panel de la analista ----------------
  let ana = {filtro: 'todos', datos: null, cargando: false, error: ''};
  function cargarTodo(){
    ana.cargando = true; ana.error = '';
    return fetch(URL_F + '?' + new URLSearchParams({clave: CLAVE_F, accion: 'bajas'})).then(r => r.json()).then(j => { if (!j.ok) throw new Error(j.error || 'sin respuesta'); ana.datos = (j.bajas || []).sort((a, b) => clave(b, a)); })
      .catch(e => { ana.error = e.message; }).finally(() => { ana.cargando = false; });
  }
  function analista(C, volver, repintar){
    if (!ana.datos && !ana.cargando && !ana.error){ cargarTodo().then(repintar); }
    if (ana.cargando || (!ana.datos && !ana.error)){ C.innerHTML = volver + '<div class="tf-ia carga"><span class="tf-ia-spin"></span><div><b>Trayendo clientes cerrados…</b><small>De la hoja «Bajas» de la planilla</small></div></div>'; return; }
    if (ana.error){ C.innerHTML = volver + `<p class="la-warn">No se pudo leer la lista (${esc(ana.error)}).</p><button type="button" class="la-sec" data-bj-recargar>Reintentar</button>`; enl(); return; }
    const xs = ana.datos, F = {pen: x => x.Estado === 'Pendiente', ok: x => x.Estado === 'Aprobado', no: x => x.Estado === 'Rechazado', todos: () => true};
    const n = k => xs.filter(F[k]).length, ver = xs.filter(F[ana.filtro]);
    const sl = (R().supLabel || {});
    const porSup = {}; xs.filter(x => x.Estado !== 'Rechazado').forEach(x => { const k = x.Supervisor || '—'; (porSup[k] || (porSup[k] = {ok: 0, pen: 0})); porSup[k][x.Estado === 'Aprobado' ? 'ok' : 'pen']++; });
    C.innerHTML = volver + `<p class="la-intro">Clientes que los vendedores marcaron como <b>cerrados</b>. El supervisor aprueba cuando ya los dio de baja en <b>Apolo</b>.</p>
      <div class="bj-kpis"><span><b>${n('ok')}</b><small>aprobados</small></span><span><b class="pen">${n('pen')}</b><small>falta aprobar</small></span><span><b class="no">${n('no')}</b><small>rechazados</small></span></div>
      ${Object.keys(porSup).length ? `<div class="bj-sups">${Object.entries(porSup).sort((a, b) => (b[1].ok + b[1].pen) - (a[1].ok + a[1].pen)).map(([k, v]) => `<div><b>${esc(sl[k] || k)}</b><span>${v.ok} aprobados${v.pen ? ` · <em>${v.pen} sin aprobar</em>` : ''}</span></div>`).join('')}</div>` : ''}
      <button type="button" class="la-sec bj-xls" data-bj-xls ${xs.length ? '' : 'disabled'}>⬇ Descargar Excel de clientes cerrados</button>
      <div class="bj-filtros">${[['todos', 'Todos'], ['ok', 'Aprobados'], ['pen', 'Falta aprobar'], ['no', 'Rechazados']].map(([k, t]) => `<button type="button" data-bj-filtro="${k}" aria-pressed="${ana.filtro === k}">${t} <b>${n(k)}</b></button>`).join('')}</div>
      ${ver.length ? ver.map(x => item(x)).join('') : '<p class="bj-nada">No hay clientes en esta lista.</p>'}`;
    enl();
    function enl(){
      C.querySelectorAll('[data-bj-filtro]').forEach(b => b.onclick = () => { ana.filtro = b.dataset.bjFiltro; repintar(); });
      C.querySelectorAll('[data-bj-recargar]').forEach(b => b.onclick = () => { ana.error = ''; ana.datos = null; repintar(); });
      C.querySelectorAll('[data-bj-xls]').forEach(b => b.onclick = () => excel(xs));
    }
  }
  async function excel(xs){
    let XLSX; try { XLSX = window.cargarExcelLib ? await window.cargarExcelLib() : window.XLSX; } catch(e){}
    if (!XLSX){ toast('No se pudo armar el Excel'); return; }
    const sl = R().supLabel || {};
    const filas = xs.map(x => ({'Fecha marcado': x.Fecha, 'Hora': x.Hora, 'Supervisor': sl[x.Supervisor] || x.Supervisor, 'Cartera': x.Vendedor, 'Vendedor': x['Nombre vendedor'], 'Código cliente': x['Código'], 'Cliente': x.Cliente, 'Días de visita': x['Días de visita'], 'Motivo': x.Motivo, 'Comentario': x.Comentario, 'Estado': x.Estado, 'Baja en Apolo': x['En Apolo'], 'Revisó': x['Revisó'], 'Fecha revisión': x['Fecha revisión'], 'Comentario supervisor': x['Comentario supervisor'], 'Foto': x['Enlace foto']}));
    const ws = XLSX.utils.json_to_sheet(filas);
    ws['!cols'] = [12, 7, 18, 10, 20, 12, 34, 16, 20, 40, 11, 12, 18, 16, 34, 40].map(w => ({wch: w}));
    ws['!autofilter'] = {ref: ws['!ref']};
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Clientes cerrados');
    const d = new Date(), p2 = n => String(n).padStart(2, '0');
    XLSX.writeFile(wb, `Clientes_cerrados_TR1_${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}.xlsx`);
  }

  window.Bajas = {cargar, cerradoDesde, estadoDe, cerrado, tag, banner, enlazar, abrir, analista, todas};
  // primera carga cuando la app ya sabe quién es
  const ini = () => { if (window.RUTEO && window.RUTEO.carteras) cargar(); else setTimeout(ini, 600); };
  if (URL_F) setTimeout(ini, 800);
})();

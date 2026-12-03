// =====================================================================
//  FOTOS (Ampliación / Reposición en clientes top) y COMPETENCIA
// ---------------------------------------------------------------------
//  Las fotos y los comentarios se guardan en Google Drive (ver config.js:
//  FOTOS_URL y FOTOS_CLAVE). El vendedor saca la foto en la pestaña Top,
//  la revisa y confirma. El supervisor ve solo su equipo; jefatura todo.
//  No hace falta modificar este archivo.
// =====================================================================
(function () {
  // Nombre del cliente con su código original, sin repetirlo si ya viene en el nombre
  const nomCli = cl => String(cl[2] || '') + (cl[9] && !String(cl[2] || '').includes('(' + cl[9] + ')') ? ' (' + cl[9] + ')' : '');
  const URL_F = (typeof FOTOS_URL !== 'undefined' ? String(FOTOS_URL) : '').trim();
  const CLAVE_F = typeof FOTOS_CLAVE !== 'undefined' ? String(FOTOS_CLAVE) : '';
  const MAX_LADO = 1280, CALIDAD = .75, MIN_VIEJA = 10;   // fotos más livianas (se ven bien y gastan menos datos al enviar)   // foto de hace más de 10 min = de la galería
  const TIPOS = ['Ampliación', 'Reposición'];
  const TIPOS_C = ['Precio', 'Promoción', 'Producto nuevo', 'Exhibición', 'Otro'];
  const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const R = () => window.RUTEO || {};
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const p2 = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const deIso = s => { const m = String(s).match(/(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const fechaTxt = d => `${DIAS[d.getDay()]} ${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()} · ${p2(d.getHours())}:${p2(d.getMinutes())}`;
  const diaTxt = s => { const d = deIso(s); return d ? `${DIAS[d.getDay()]} ${p2(d.getDate())}/${p2(d.getMonth() + 1)}` : s; };
  const lunes = (d, sem) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7) - 7 * (sem || 0)); return iso(x); };
  const nombreCorto = vn => { const p = String(vn || '').split(/\s+/).filter(Boolean); if (!p.length) return ''; const t = w => w.charAt(0) + w.slice(1).toLowerCase(); return t(p[0]) + (p[1] ? ' ' + t(p[1]) : ''); };
  const vendDe = vc => (R().carteras || []).find(c => c.vc === vc);
  const nomVend = vc => { const c = vendDe(vc); return c ? nombreCorto(c.vn) : ''; };
  const img = (id, w) => `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w${w}`;
  const imgAlt = (id, w) => `https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}=w${w}`;
  const bajarUrl = id => `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`;
  const idDe = r => r.ID || (String(r['Enlace foto'] || r.Enlace || '').match(/\/d\/([\w-]+)/) || [])[1] || '';
  const IC = {
    cam: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    ok: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    otra: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    sube: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    baja: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12M6 10l6 6 6-6M5 20h14"/></svg>'
  };

  // ------------------------------------------------------------------
  //  Datos (Google Drive)
  // ------------------------------------------------------------------
  const esIngreso = r => (r.Tipo === 'Entró con contraseña' || r.Tipo === 'Abrió la app') && !r.Enlace;
  let datos = null, datosT = 0, pend = null, errorCarga = '';
  const locales = [];   // lo subido en esta sesión (se ve al instante)
  function parametros(){
    const r = R(), q = new URLSearchParams({clave: CLAVE_F, dias: r.modo === 'vendedor' ? '28' : '42'});   // el vendedor: lo reciente (fotos de antes y plan de acción)
    if (r.modo === 'vendedor' && r.vendedor) q.set('vendedor', r.vendedor.vc);
    else if (r.modo === 'supervisor' && r.miSup) q.set('sup', r.miSup);
    else q.set('sup', 'TODOS');
    return q;
  }
  function cargar(forzar){
    if (!URL_F) return Promise.reject(new Error('Falta FOTOS_URL en config.js'));
    if (!forzar && datos && Date.now() - datosT < 90000) return Promise.resolve(datos);
    if (pend) return pend;
    const claveC = 'ruteoTR1_fotosCache_' + parametros().toString().replace(/clave=[^&]*&?/, '');
    pend = fetch(URL_F + '?' + parametros().toString(), {redirect: 'follow'})
      .then(r => { if (!r.ok) throw new Error('Google respondió ' + r.status); return r.json(); })
      .then(j => {
        if (!j || !j.ok) throw new Error(j && j.error === 'clave' ? 'La clave de fotos no coincide (FOTOS_CLAVE)' : 'Respuesta inválida');
        j.fotos = (j.fotos || []).filter(r => !esIngreso(r));   // un script viejo pudo guardar ingresos a la app en Fotos
        datos = j; datosT = Date.now(); errorCarga = '';
        try { localStorage.setItem(claveC, JSON.stringify(j)); } catch(e){}   // para ver lo último aunque no haya señal
        // lo que ya llegó a Drive deja de ser "local"
        for (let i = locales.length - 1; i >= 0; i--){ const L = locales[i]; if (L.anom){ if ((j.anomalias || []).some(r => r.ID === L.ID && r.Actualizado >= L.Actualizado)) locales.splice(i, 1); continue; } if (L.gest){ if ((j.gestion || []).some(r => r.ID === L.ID)) locales.splice(i, 1); continue; } if ((L.compe ? j.compe : j.fotos).some(r => idDe(r) && idDe(r) === L.ID)) locales.splice(i, 1); }
        return j;
      })
      .catch(e => {
        // sin señal: se muestra lo último que se trajo
        let c = null; try { c = JSON.parse(localStorage.getItem(claveC) || 'null'); } catch(x){}
        if (c && c.ok && !datos){ c.fotos = (c.fotos || []).filter(r => !esIngreso(r)); datos = c; datosT = Date.now() - 60000; errorCarga = ''; return c; }
        errorCarga = e.message || String(e); throw e;
      })
      .finally(() => { pend = null; });
    return pend;
  }
  const fotos = () => locales.filter(l => !l.compe && !l.gest && !l.anom).concat(datos ? datos.fotos : []);
  const compe = () => locales.filter(l => l.compe).concat(datos ? datos.compe : []);
  // Anomalías (las carga el supervisor): lo de esta sesión reemplaza a lo de Drive con el mismo ID
  const anomalias = () => { const loc = locales.filter(l => l.anom), ids = new Set(loc.map(l => l.ID)); return loc.concat((datos && datos.anomalias ? datos.anomalias : []).filter(r => !ids.has(r.ID))); };
  async function enviarAnomalia(m){
    const j = await enviar(Object.assign({anomalia: true}, m));
    for (let i = locales.length - 1; i >= 0; i--) if (locales[i].anom && locales[i].ID === j.id) locales.splice(i, 1);
    const ahora = new Date(), reg = iso(ahora) + ' ' + p2(ahora.getHours()) + ':' + p2(ahora.getMinutes());
    locales.unshift({anom: true, ID: j.id, Fecha: m.dia, Supervisor: m.sup, Vendedor: m.vendedor, 'Nombre vendedor': m.nomVendedor, 'Anomalía': m.tipo, Motivo: m.motivo, 'Justificó': m.justifico, Comentario: m.comentario, 'Enlace adjunto': j.enlace || m.enlaceAnterior || '', _local: m._local || '', Registrado: m.registrado || reg, Actualizado: reg, 'Cargado por': m.cargadoPor});
    return j;
  }
  const gestion = () => locales.filter(l => l.gest).concat(datos && datos.gestion ? datos.gestion : []);
  // Fichas TOP enviadas esta semana (por vendedor|código): fecha de la última
  // (la del supervisor; la reposición del vendedor se cuenta aparte en repVendDe)
  const deVend = r => /^Vend\./i.test(String(r['Cargado por'] || ''));
  function fichasSemana(vend){
    const desde = lunes(new Date()), m = new Map();
    gestion().forEach(r => { if (r.Fecha < desde || deVend(r) !== !!vend || /^Plan /.test(r['Acción'] || '')) return; const k = r.Vendedor + '|' + r['Código']; if (!m.has(k) || m.get(k) < r.Fecha) m.set(k, r.Fecha); });
    return m;
  }
  const fichaDe = (vc, cod) => (datos || locales.length) ? (fichasSemana().get(vc + '|' + cod) || '') : null;
  const repVendDe = (vc, cod) => (datos || locales.length) ? (fichasSemana(true).get(vc + '|' + cod) || '') : null;

  function aBase64(blob){
    return new Promise((ok, mal) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(',')[1]); fr.onerror = () => mal(fr.error); fr.readAsDataURL(blob); });
  }
  // Si no hay señal, queda en la bandeja de salida (salida.js) y se envía solo al volver la señal
  async function enviar(payload){
    const cuerpo = JSON.stringify(Object.assign({clave: CLAVE_F}, payload));
    const tipo = payload.gestion ? 'Ficha TOP' : payload.compe ? 'Competencia' : payload.anomalia ? 'Anomalía' : payload.imagen ? 'Foto' : 'Envío';
    if (window.Salida) return window.Salida.enviar(URL_F, cuerpo, {tipo, detalle: payload.cliente || payload.nomVendedor || ''});
    const r = await fetch(URL_F, {method: 'POST', body: cuerpo, redirect: 'follow'});
    if (!r.ok) throw new Error('Google respondió ' + r.status);
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || 'No se pudo guardar');
    return j;
  }
  // cuando la bandeja de salida logra enviar algo guardado, lo local toma el código real de Google
  window.addEventListener('salida:enviado', e => {
    const d = e.detail || {}, j = d.respuesta || {};
    locales.forEach(l => { if (l.ID === d.local){ l.ID = j.id || ''; if (j.enlace){ if ('Enlace' in l) l.Enlace = j.enlace; if ('Enlace foto' in l) l['Enlace foto'] = j.enlace; } } });
    datosT = 0;
  });

  // ------------------------------------------------------------------
  //  Foto: achicar y grabar los datos en la imagen
  // ------------------------------------------------------------------
  async function cargarImagen(file){
    if (window.createImageBitmap){ try { return await createImageBitmap(file, {imageOrientation: 'from-image'}); } catch(e){} }
    return await new Promise((ok, mal) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => mal(new Error('img')); im.src = URL.createObjectURL(file); });
  }
  function grabarDatos(ctx, W, H, lineas){
    const fs = Math.round(Math.max(W, H) / 44), pad = Math.round(fs * .8), lh = Math.round(fs * 1.35);
    const alto = pad * 2 + lh * lineas.length;
    const g = ctx.createLinearGradient(0, H - alto - fs * 2, 0, H);
    g.addColorStop(0, 'rgba(8,16,30,0)'); g.addColorStop(.35, 'rgba(8,16,30,.72)'); g.addColorStop(1, 'rgba(8,16,30,.88)');
    ctx.fillStyle = g; ctx.fillRect(0, H - alto - fs * 2, W, alto + fs * 2);
    ctx.textBaseline = 'top'; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = fs / 4;
    lineas.forEach((l, k) => {
      const txt = typeof l === 'string' ? l : l.t;
      ctx.font = `${k === 0 ? 700 : 500} ${k === 0 ? Math.round(fs * 1.1) : fs}px Inter, system-ui, sans-serif`;
      ctx.fillStyle = k === 0 ? '#FFFFFF' : (l.color || '#D4DEEE');
      let t = txt; while (ctx.measureText(t).width > W - pad * 2 && t.length > 4) t = t.slice(0, -2);
      if (t !== txt) t = t.slice(0, -1) + '…';
      ctx.fillText(t, pad, H - pad - lh * (lineas.length - k));
    });
    ctx.shadowBlur = 0;
  }
  async function procesar(fuente, lineas){
    const k = Math.min(1, MAX_LADO / Math.max(fuente.width, fuente.height));
    const W = Math.round(fuente.width * k), H = Math.round(fuente.height * k);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d'); ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(fuente, 0, 0, W, H);
    grabarDatos(ctx, W, H, lineas);
    const blob = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', CALIDAD));
    return {blob, url: URL.createObjectURL(blob), w: W, h: H, kb: Math.round(blob.size / 1024)};
  }
  const miVend = () => { const v = R().vendedor; return v ? {vc: v.vc, nom: nombreCorto(v.vn), sup: v.sup} : null; };
  const lineasCli = (cl, tipo, d) => { const v = miVend(); return [
    nomCli(cl),
    {t: tipo.toUpperCase() + '  ·  ' + cl[6] + '  ·  PM ' + cl[8], color: tipo === 'Ampliación' ? '#9DB4FF' : '#7BE3B6'},
    v.vc + ' ' + v.nom + '  ·  ' + fechaTxt(d)]; };
  const lineasCompe = (f, d) => { const v = miVend(); return [
    (f.marca || 'Competencia') + (f.producto ? ' · ' + f.producto : ''),
    {t: 'COMPETENCIA  ·  ' + f.queVio.toUpperCase() + (f.cliente ? '  ·  ' + f.cliente : ''), color: '#FFCF70'},
    v.vc + ' ' + v.nom + '  ·  ' + fechaTxt(d)]; };

  // ------------------------------------------------------------------
  //  Elementos compartidos: cámara, hoja de foto, confirmación, visor
  // ------------------------------------------------------------------
  let armado = false;
  function armar(){
    if (armado) return; armado = true;
    const d = document.createElement('div');
    d.innerHTML = `
      <input type="file" id="fxIn" accept="image/*" capture="environment" hidden>
      <div class="fx-hoja" id="fxHoja" hidden>
        <div class="fx-hcab"><button type="button" class="fx-x" id="fxHojaX" aria-label="Cerrar">${IC.x}</button><div><b id="fxHTit"></b><small id="fxHSub"></small></div></div>
        <div class="fx-hin">
          <div class="fx-seg" id="fxTipo" role="group" aria-label="Tipo de foto">${TIPOS.map(t => `<button type="button" data-t="${t}">${t}</button>`).join('')}</div>
          <label class="fx-cam" id="fxCam" for="fxIn"><span class="fx-camic">${IC.cam}</span><b>Sacar foto</b><small>Se abre la cámara. La foto lleva grabados el cliente, la fecha y la hora.</small></label>
          <div id="fxPrev" hidden class="fx-col">
            <div class="fx-vista"><img id="fxPrevImg" alt="Vista previa de la foto"></div>
            <div class="fx-meta"><span id="fxPrevMed"></span><span id="fxPrevPeso"></span></div>
            <label class="fx-lbl" for="fxCom">Comentario · opcional<textarea id="fxCom" placeholder="Ej.: Se amplió la góndola de limpieza a 3 estantes."></textarea></label>
            <div class="fx-fila"><button type="button" class="fx-btn sec" id="fxOtra">${IC.otra}Sacar otra</button><button type="button" class="fx-btn pri" id="fxSubir">${IC.sube}Subir</button></div>
          </div>
          <div id="fxErr" class="fx-aviso" hidden></div>
          <div id="fxProc" class="fx-proc" hidden><span class="fx-spin"></span><b id="fxProcTxt">Preparando la foto…</b></div>
        </div>
      </div>
      <div class="fx-velo" id="fxConf" hidden>
        <div class="fx-dlg" role="dialog" aria-modal="true" aria-labelledby="fxCTit">
          <h3 id="fxCTit">¿Subir esta foto?</h3>
          <div class="fx-dres"><img id="fxCImg" alt=""><div id="fxCTxt"></div></div>
          <div class="fx-fila"><button type="button" class="fx-btn sec" id="fxCNo">No, revisar</button><button type="button" class="fx-btn ok" id="fxCSi">Sí, subir</button></div>
        </div>
      </div>
      <div class="fx-hoja" id="fxVisor" hidden>
        <div class="fx-hcab"><button type="button" class="fx-x" id="fxVisorX" aria-label="Cerrar">${IC.x}</button><div><b id="fxVTit"></b><small id="fxVSub"></small></div></div>
        <div class="fx-hin" id="fxVIn"></div>
      </div>
      <div class="fx-toast" id="fxToast" hidden>${IC.ok}<span></span></div>`;
    document.body.appendChild(d);
    $('fxHojaX').onclick = cerrarHoja;
    $('fxVisorX').onclick = cerrarVisor;
    $('fxOtra').onclick = () => $('fxIn').click();
    $('fxTipo').querySelectorAll('button').forEach(b => b.onclick = async () => {
      setTipo(b.dataset.t);
      if (H && H.fuente){ H.foto = await procesar(H.fuente, lineasCli(H.cl, H.tipo, H.fecha)); verPrevia(); }
    });
    $('fxIn').onchange = alElegirFoto;
    $('fxCNo').onclick = () => { $('fxConf').hidden = true; conf = null; };
    $('fxCSi').onclick = () => { $('fxConf').hidden = true; const f = conf; conf = null; if (f) f(); };
  }
  const bloquear = si => { document.body.classList.toggle('fx-bloq', si); };
  function toast(t){ const el = $('fxToast'); el.querySelector('span').textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, 2800); }
  let conf = null;
  function confirmar(titulo, imgUrl, html, fn){
    $('fxCTit').textContent = titulo; $('fxCImg').hidden = !imgUrl; if (imgUrl) $('fxCImg').src = imgUrl;
    $('fxCTxt').innerHTML = html; conf = fn; $('fxConf').hidden = false; $('fxCSi').focus();
  }

  // Hoja de foto. H = {modo:'cli'|'compe', cl, tipo, fuente, foto, fecha}
  let H = null, alListo = null;
  function abrirHoja(o){
    armar(); H = Object.assign({foto: null, fuente: null}, o);
    $('fxHTit').textContent = o.titulo; $('fxHSub').textContent = o.sub;
    $('fxTipo').hidden = o.modo !== 'cli'; if (o.modo === 'cli') setTipo(o.tipo);
    $('fxCom').value = ''; paso('cam');
    $('fxHoja').hidden = false; bloquear(true);
    apilarCapa('hoja', cerrarHojaYa);
  }
  function cerrarHojaYa(){ $('fxHoja').hidden = true; bloquear(false); H = null; }
  function cerrarHoja(){ if ($('fxHoja').hidden) return; if (R().tope && R().tope() === 'hoja') R().volver(); else cerrarHojaYa(); }
  function cerrarVisorYa(){ $('fxVisor').hidden = true; bloquear(false); }
  function cerrarVisor(){ if (R().tope && R().tope() === 'visor') R().volver(); else cerrarVisorYa(); }
  const apilarCapa = (clave, fn) => { if (R().apilar && R().tope() !== clave) R().apilar('', fn, true, clave); };
  function setTipo(t){ if (H) H.tipo = t; $('fxTipo').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === t))); }
  function paso(p, txt){
    $('fxCam').hidden = p !== 'cam'; $('fxPrev').hidden = p !== 'prev'; $('fxProc').hidden = p !== 'proc'; $('fxErr').hidden = true;
    if (txt) $('fxProcTxt').textContent = txt;
  }
  function error(t){ $('fxErr').innerHTML = t; $('fxErr').hidden = false; }
  async function alElegirFoto(e){
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f || !H) return;
    if (f.lastModified && Date.now() - f.lastModified > MIN_VIEJA * 60000){
      paso(H.foto ? 'prev' : 'cam');
      error('Esa foto es de antes. Tiene que ser una foto sacada ahora con la cámara.'); return;
    }
    paso('proc', 'Preparando la foto…');
    try {
      H.fuente = await cargarImagen(f); H.fecha = new Date();
      H.foto = await procesar(H.fuente, H.modo === 'cli' ? lineasCli(H.cl, H.tipo, H.fecha) : H.modo === 'libre' ? H.lineas(H.fecha) : lineasCompe(H.form, H.fecha));
      if (H.modo === 'compe' || H.modo === 'libre'){ const fo = H.foto; fo.fecha = H.fecha; const fn = alListo; cerrarHoja(); if (fn) fn(fo); return; }
      verPrevia();
    } catch(err){ paso('cam'); error('No se pudo leer la foto. Probá sacarla de nuevo.'); }
  }
  function verPrevia(){
    $('fxPrevImg').src = H.foto.url; $('fxPrevMed').textContent = H.foto.w + ' × ' + H.foto.h + ' px'; $('fxPrevPeso').textContent = H.foto.kb + ' KB';
    paso('prev');
    $('fxSubir').onclick = () => {
      const cl = H.cl, com = $('fxCom').value.trim();
      confirmar('¿Subir esta foto?', H.foto.url, `<b>${esc(H.tipo)} · ${esc(cl[2])}</b>${esc(fechaTxt(H.fecha))}${com ? '<br>Con comentario' : ''}`, () => subirFoto(com));
    };
  }
  async function subirFoto(com){
    const h = H, v = miVend(), cl = h.cl;
    paso('proc', 'Subiendo la foto…');
    try {
      const j = await enviar({imagen: await aBase64(h.foto.blob), fecha: h.fecha.toISOString(), sup: v.sup, vendedor: v.vc, nomVendedor: v.nom,
        cliente: nomCli(cl), codigo: cl[6], pm: cl[8], tipo: h.tipo, comentario: com});
      locales.unshift({_local: h.foto.url, Fecha: iso(h.fecha), Hora: p2(h.fecha.getHours()) + ':' + p2(h.fecha.getMinutes()), Supervisor: v.sup, Vendedor: v.vc, 'Nombre vendedor': v.nom,
        Cliente: nomCli(cl), 'Código': cl[6], PM: cl[8], Tipo: h.tipo, Comentario: com, Enlace: j.enlace || '', ID: j.id || ''});
      if (H === h) cerrarHoja();
      toast(j.pendiente ? 'Sin señal: la foto quedó guardada y se sube sola cuando vuelva la señal.' : 'Foto subida. Tu supervisor ya la puede ver.');
      if (R().refrescar) R().refrescar(); else pintarTop();
      punto();
    } catch(err){
      if (H !== h) return;
      paso('prev');
      error('No se pudo subir (' + esc(err.message || err) + '). Revisá la señal y tocá <b>Subir</b> otra vez. La foto no se pierde.');
    }
  }

  // Visor (supervisor / jefatura / vendedor)
  function abrirVisor(r, esCompe){
    armar();
    const id = idDe(r), conFoto = r._local || (esCompe ? r['Enlace foto'] : r.Enlace);
    const d = deIso(r.Fecha), cuando = (d ? diaTxt(r.Fecha) + '/' + d.getFullYear() : r.Fecha) + ' · ' + r.Hora;
    $('fxVTit').textContent = esCompe ? (r['Empresa/Marca'] + (r.Producto ? ' · ' + r.Producto : '')) : r.Cliente;
    $('fxVSub').textContent = (esCompe ? 'Competencia · ' + r['Qué vio'] : r.Tipo) + ' · ' + cuando;
    const precio = esCompe && r['Precio Gs.'] ? (+String(r['Precio Gs.']).replace(/\D/g, '')).toLocaleString('es-PY') : '';
    $('fxVIn').innerHTML = `
      ${conFoto ? `<div class="fx-vista"><img id="fxVImg" alt="Foto" src="${r._local || img(id, 1600)}"></div>` : ''}
      <div class="fx-coment"><small>Comentario de ${esCompe ? esc(r['Nombre vendedor'] || r.Vendedor) : esc(quienFoto(r))}</small><p>${r.Comentario ? esc(r.Comentario) : '<span class="fx-tenue">Sin comentario</span>'}</p></div>
      <dl class="fx-datos">
        ${esCompe ? `<dt>Vendedor</dt><dd>${esc(r.Vendedor)} · ${esc(r['Nombre vendedor'] || nomVend(r.Vendedor))}</dd>` : `<dt>Envió</dt><dd>${esc(quienFoto(r))}</dd><dt>Cartera</dt><dd>${esc(r.Vendedor)} · ${esc(r['Nombre vendedor'] || nomVend(r.Vendedor))}</dd>`}
        <dt>Supervisor</dt><dd>${esc((R().supLabel || {})[r.Supervisor] || r.Supervisor)}</dd>
        ${esCompe ? `<dt>Qué vio</dt><dd>${esc(r['Qué vio'])}</dd>${r.Producto ? `<dt>Producto</dt><dd>${esc(r.Producto)}</dd>` : ''}${precio ? `<dt>Precio</dt><dd>Gs. ${precio}</dd>` : ''}${r.Cliente ? `<dt>Dónde</dt><dd>${esc(r.Cliente)}</dd>` : ''}`
                  : `<dt>Cliente</dt><dd>${esc(r.Cliente)} · ${esc(r['Código'])}</dd><dt>PM</dt><dd>${esc(r.PM)}</dd>`}
        <dt>Fecha</dt><dd>${esc(cuando)}</dd>
      </dl>
      ${conFoto && id ? `<a class="fx-btn pri" href="${bajarUrl(id)}" target="_blank" rel="noopener">${IC.baja}Descargar foto</a>` : ''}`;
    const im = $('fxVImg'); if (im && id) im.onerror = () => { if (!im.dataset.alt){ im.dataset.alt = '1'; im.src = imgAlt(id, 1600); } };
    $('fxVisor').hidden = false; $('fxVisor').scrollTop = 0; bloquear(true);
    apilarCapa('visor', cerrarVisorYa);
  }
  const quienFoto = r => r['Cargado por'] ? String(r['Cargado por']).replace(/^Sup\.\s*/i, 'SPV ') : 'SPV ' + nombreCorto((R().nombreSup && R().nombreSup(r.Supervisor)) || r.Supervisor);
  const miniatura = (r, esCompe) => {
    const id = idDe(r), conFoto = r._local || (esCompe ? r['Enlace foto'] : r.Enlace);
    if (!conFoto) return '';
    return `<img loading="lazy" alt="" src="${r._local || img(id, 600)}" data-alt="${id ? imgAlt(id, 600) : ''}" onerror="if(this.dataset.alt){this.src=this.dataset.alt;this.dataset.alt=''}">`;
  };

  // ------------------------------------------------------------------
  //  Pestaña Top
  // ------------------------------------------------------------------
  let topBox = null;
  const filtro = {sem: 0, tipo: 'Todo', vend: ''};
  function enTop(box){
    topBox = box;
    if (!URL_F){ box.innerHTML = ''; return; }
    pintarTop();
    cargar().then(pintarTop, pintarTop);
  }
  function pintarTop(){
    const box = topBox; if (!box || !document.body.contains(box)) return;
    if (R().modo === 'vendedor') pintarVendedor(box); else box.innerHTML = '';   // las fotos se ven desde cada cliente (botón «Fotos»)
  }
  function estadoCarga(){
    if (datos) return '';
    if (errorCarga) return `<div class="fx-aviso">No se pudieron traer las fotos (${esc(errorCarga)}). <button type="button" class="fx-link" data-reint>Reintentar</button></div>`;
    return '<div class="fx-cargando"><span class="fx-spin"></span>Trayendo fotos…</div>';
  }
  function enlazarReintento(box){ box.querySelectorAll('[data-reint]').forEach(b => b.onclick = () => { errorCarga = ''; pintarTop(); cargar(true).then(pintarTop, pintarTop); }); }

  // Estado de la semana: códigos con foto, por vendedor y tipo
  function semana(){
    const desde = lunes(new Date()), m = new Map();
    fotos().forEach(r => { if (r.Fecha < desde) return; const k = r.Vendedor + '|' + r['Código']; if (!m.has(k)) m.set(k, []); m.get(k).push(r); });
    return m;
  }
  const fotosCli = (vc, cod) => datos || locales.length ? (semana().get(vc + '|' + cod) || []) : null;
  function semanaDe(vc){
    if (!datos) return null;
    const desde = lunes(new Date());
    return new Set(fotos().filter(r => r.Vendedor === vc && r.Fecha >= desde).map(r => r['Código']).concat(gestion().filter(r => r.Vendedor === vc && r.Fecha >= desde).map(r => r['Código'])));
  }

  // Botones / estado dentro de cada cliente top (Ruta y Top)
  const diaC = f => { const d = deIso(f); return d ? DIAS[d.getDay()].toLowerCase() + ' ' + p2(d.getDate()) + '/' + p2(d.getMonth() + 1) : ''; };
  function filaCli(cl, c){
    if (!cl || !cl[6]) return '';
    const T = window.TopFoco, rs = T ? T.resumen(cl) : null, f = URL_F ? fichaDe(c.vc, cl[6]) : null;
    const attrs = `data-fx-vc="${esc(c.vc)}" data-fx-cod="${esc(cl[6])}"`;
    const chips = rs ? `<span class="fx-fchips"><span class="fx-fc amp">${rs.amp} ampliar</span><span class="fx-fc rep">${rs.rep} reposición</span><span class="fx-fc ing">${rs.ing} ingresar</span></span>` : '';
    const est = f ? `<span class="fx-fok">${IC.ok}Ficha enviada ${diaC(f)}</span>` : f === '' ? `<span class="fx-fpend">Ficha pendiente esta semana</span>` : '';
    // El vendedor solo hace Reposición (foto + IA) siguiendo el plan de acción de su supervisor
    const rv = URL_F ? repVendDe(c.vc, cl[6]) : null, plan = T && T.planDe && datos ? T.planDe(cl) : null;
    if (R().modo === 'vendedor'){
      const pl = plan ? (plan.leido ? `<span class="fx-plan ok">📋 Plan de acción leído</span>` : `<span class="fx-plan nuevo">📋 Tenés un plan de acción</span>`) : '';
      const ev = rv ? `<span class="fx-fok">${IC.ok}Reposición enviada ${diaC(rv)}</span>` : rv === '' ? `<span class="fx-fpend">Reposición pendiente esta semana</span>` : '';
      return `<div class="fx-ficha" ${attrs}><button type="button" class="fx-fbtn${rv ? ' hecho' : ''}" data-tf-abrir>${rv ? IC.ok : IC.cam}<span>${rv ? 'Reposición enviada · abrir' : 'Hacer reposición con foto'}</span></button>${pl}${ev}</div>`;
    }
    const evs = rv ? `<span class="fx-fok vend">${IC.ok}Vendedor: reposición ${diaC(rv)}</span>` : '';
    const nf = datos ? fotosDelCli(c.vc, cl[6]).length : 0;
    const bFotos = nf ? `<button type="button" class="fx-fotosbtn" data-fx-fotos>${IC.cam}<span>Fotos</span><b>${nf}</b></button>` : '';
    if (R().modo === 'supervisor') return `<div class="fx-ficha" ${attrs}><button type="button" class="fx-fbtn${f ? ' hecho' : ''}" data-tf-abrir>${f ? IC.ok : '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.5L12 17.3l-5.9 3.2 1.3-6.5L2.5 9.4l6.6-.8z"/></svg>'}<span>${f ? 'Ficha enviada · abrir' : 'Completar ficha TOP'}</span></button>${bFotos}${chips}${est}${evs}</div>`;
    return `<div class="fx-ficha ver" ${attrs}>${est || chips}${evs}<button type="button" class="fx-vermb" data-tf-abrir>Ver ficha</button>${bFotos}</div>`;
  }

  // Todas las fotos cargadas de un cliente (las últimas semanas), de la más nueva a la más vieja
  const fotosDelCli = (vc, cod) => fotos().filter(r => r.Vendedor === vc && r['Código'] === cod && (r._local || r.Enlace));
  function verFotosCli(vc, cod){
    const fs = fotosDelCli(vc, cod); if (!fs.length) return;
    armar();
    const hoyL = lunes(new Date()), pasL = lunes(new Date(), 1);
    const semTxt = f => { const l = lunes(deIso(f) || new Date()); if (l === hoyL) return 'Esta semana'; if (l === pasL) return 'Semana pasada'; const d = deIso(l); return 'Semana del ' + p2(d.getDate()) + '/' + p2(d.getMonth() + 1); };
    const grupos = new Map(); fs.forEach(r => { const k = semTxt(r.Fecha); if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(r); });
    let k = 0; const orden = [];
    $('fxVTit').textContent = 'Fotos · ' + (fs[0].Cliente || cod); $('fxVSub').textContent = vc + ' ' + nomVend(vc) + ' · ' + fs.length + (fs.length === 1 ? ' foto' : ' fotos');
    $('fxVIn').innerHTML = [...grupos.entries()].map(([t, g]) => `<div class="fx-dia">${esc(t)} · ${g.length} ${g.length === 1 ? 'foto' : 'fotos'}</div>
      <div class="fx-grid">${g.map(r => { orden.push(r); return `<button type="button" class="fx-ft" data-k="${k++}">${miniatura(r, false)}
        <span class="fx-fti"><span class="fx-tag ${r.Tipo === 'Ampliación' ? 'amp' : 'rep'}">${esc(r.Tipo)}</span><b>${esc(String(r.Comentario || '').split(' · ').slice(0, 2).join(' · ') || r.Tipo)}</b><small>${esc(diaTxt(r.Fecha))} · ${esc(r.Hora)} · 📤 ${esc(quienFoto(r))}</small></span></button>`; }).join('')}</div>`).join('');
    enlazarGaleria($('fxVIn'), orden, false, true);
    $('fxVisor').hidden = false; $('fxVisor').scrollTop = 0; bloquear(true);
    apilarCapa('visor', cerrarVisorYa);
  }

  // ---- IA: compara la foto de hoy con la de la semana pasada (en el script de Google, con Gemini) ----
  let iaInfo = null;
  function iaDisponible(){
    if (!URL_F) return Promise.resolve(false);
    if (iaInfo) return iaInfo;
    iaInfo = fetch(URL_F + '?' + new URLSearchParams({clave: CLAVE_F, accion: 'version'})).then(r => r.json()).then(j => !!(j && j.ia)).catch(() => { iaInfo = null; return false; });
    return iaInfo;
  }
  async function compararIA(antesId, foto, info){
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 90000);
    try {
      const r = await fetch(URL_F, {method: 'POST', redirect: 'follow', signal: ctl.signal, body: JSON.stringify({clave: CLAVE_F, comparar: true, solo: info.solo || undefined, antes: info.solo ? undefined : antesId, imagen: await aBase64(foto.blob), marca: info.marca, categoria: info.categoria, criterio: info.criterio || ''})});
      const j = await r.json();
      if (!j.ok) throw new Error(j.error === 'sin-clave' ? 'La IA todavía no está activada en el script de Google' : (j.error || 'La IA no respondió'));
      return j;
    } catch (e){ throw new Error(e.name === 'AbortError' ? 'La IA tardó demasiado. Probá de nuevo.' : e.message); }
    finally { clearTimeout(t); }
  }

  // Aviso arriba de la ruta
  let tiraLista = [];
  function bannerRuta(current, dia, hoy){
    if (!URL_F) return '';
    const r = R();
    if (r.modo === 'vendedor') return '';   // las fichas TOP son del supervisor
    if (r.modo === 'nunca'){
      const v = r.vendedor; if (!v) return '';
      const d = dia && dia !== 'S/Cal' ? dia : null;
      const tops = v.cl.filter(cl => cl._top && (!d || String(cl[3]).split(',').map(x => x.trim()).includes(d)));
      if (!tops.length) return '';
      const st = cl => !!fichaDe(v.vc, cl[6]);
      const n = tops.filter(st).length, tot = tops.length, listo = n >= tot;
      const cuando = !d ? 'de la semana' : d === hoy ? 'de hoy' : 'del ' + ({Lun:'lunes', Mar:'martes', 'Mié':'miércoles', Jue:'jueves', Vie:'viernes', 'Sáb':'sábado'})[d];
      return `<section class="fx-mision${listo ? ' listo' : ''}">
        <div class="fx-m-top"><span class="fx-m-ic">${listo ? IC.ok : IC.cam}</span>
          <div class="fx-m-t"><b>Clientes top ${cuando}</b><small>${listo ? '¡Listo! Enviaste todas las fichas.' : `${tot} ${tot === 1 ? 'ficha' : 'fichas'}: ampliación, reposición con foto e ingreso`}</small></div>
          <span class="fx-m-n">${datos ? n : '…'}<small>/${tot}</small></span></div>
        <div class="fx-m-bar"><i style="width:${datos ? Math.round(n / tot * 100) : 0}%"></i></div>
        <div class="fx-m-clis">${tops.map(cl => `<button type="button" class="fx-m-cli" data-fx-ir="${esc(cl[6])}"><span class="fx-m-dots"><i class="${st(cl) ? 'ok' : ''}"></i></span>${esc(cl[2])}</button>`).join('')}</div>
      </section>`;
    }
    // Supervisor / jefatura: últimas fotos del equipo visible
    const vcs = new Set((current || []).map(x => x.c.vc));
    const desde = lunes(new Date()), hoyIso = iso(new Date());
    const fs = fotos().filter(x => vcs.has(x.Vendedor) && x.Fecha >= desde);
    tiraLista = fs;
    const nHoy = fs.filter(x => x.Fecha === hoyIso).length;
    if (!datos) return `<section class="fx-tira"><div class="fx-t-top"><b>${IC.cam}Fotos del equipo</b><span class="fx-t-c"><span class="fx-spin"></span></span></div></section>`;
    const topsEq = []; (current || []).forEach(x => x.c.cl.forEach(cl => { if (cl._top && !(r.isVacante && r.isVacante(x.c))) topsEq.push([x.c.vc, cl[6]]); }));
    const nF = topsEq.filter(([vc, cod]) => fichaDe(vc, cod)).length;
    return `<section class="fx-tira">
      <div class="fx-t-top"><b>${IC.cam}Fichas TOP</b><span class="fx-t-c"><b>${nF}</b> de <b>${topsEq.length}</b> esta semana · <b>${fs.length}</b> fotos</span></div>
      ${topsEq.length ? `<div class="fx-m-bar fx-t-bar"><i style="width:${Math.round(nF / topsEq.length * 100)}%"></i></div>` : ''}
      ${fs.length ? `<div class="fx-t-fotos">${fs.slice(0, 12).map((x, k) => `<button type="button" class="fx-t-f" data-fx-tira="${k}">${miniatura(x, false)}<span>${esc(x.Vendedor)}</span></button>`).join('')}</div>` : '<p class="fx-t-vacio">Todavía no hay fotos esta semana.</p>'}
      <button type="button" class="fx-t-mas" data-fx-todas>Ver todas y cumplimiento ›</button>
    </section>`;
  }

  // Un solo lugar que conecta todos los botones de fotos (Ruta y Top)
  function enlazar(root){
    if (!root) return;
    root.querySelectorAll('[data-tf-abrir]').forEach(b => b.onclick = e => {
      e.stopPropagation();
      const w = b.closest('[data-fx-cod]'), c = vendDe(w.dataset.fxVc), cl = c && c.cl.find(x => x[6] === w.dataset.fxCod);
      if (cl && window.TopFoco) window.TopFoco.abrir(c, cl, R().modo !== 'supervisor' && R().modo !== 'vendedor');
    });
    root.querySelectorAll('[data-fx-t]').forEach(b => b.onclick = e => {
      e.stopPropagation();
      const w = b.closest('[data-fx-cod]'), c = vendDe(w.dataset.fxVc), cl = c && c.cl.find(x => x[6] === w.dataset.fxCod);
      if (cl) abrirHoja({modo: 'cli', cl, tipo: b.dataset.fxT, titulo: cl[2], sub: cl[6] + ' · PM ' + cl[8]});
    });
    root.querySelectorAll('[data-fx-fotos]').forEach(b => b.onclick = e => {
      e.stopPropagation();
      const w = b.closest('[data-fx-cod]'); verFotosCli(w.dataset.fxVc, w.dataset.fxCod);
    });
    root.querySelectorAll('[data-fx-ver]').forEach(b => b.onclick = e => {
      e.stopPropagation();
      const w = b.closest('[data-fx-cod]'), fs = fotosCli(w.dataset.fxVc, w.dataset.fxCod) || [];
      if (fs.length === 1) abrirVisor(fs[0], false); else verLista(fs[0] ? fs[0].Cliente : 'Fotos', fs, false);
    });
    root.querySelectorAll('[data-fx-ir]').forEach(b => b.onclick = () => {
      const el = document.querySelector(`#main [data-fx-cod="${CSS.escape(b.dataset.fxIr)}"]`);
      const card = el && (el.closest('.client') || el);
      if (card){ const y = card.getBoundingClientRect().top + window.scrollY - (($('stickyBar') || {}).offsetHeight || 0) - 12; window.scrollTo({top: y, behavior: 'smooth'}); card.classList.add('fx-brilla'); setTimeout(() => card.classList.remove('fx-brilla'), 1600); }
    });
    const tira = root.querySelector('.fx-tira');
    if (tira){
      tira.querySelectorAll('[data-fx-tira]').forEach(b => b.onclick = () => { const f = tiraLista[+b.dataset.fxTira]; if (f) abrirVisor(f, false); });
      const m = tira.querySelector('[data-fx-todas]'); if (m) m.onclick = () => R().verTopHoy();
    }
  }

  // Vendedor, pestaña Top: avance de la semana
  function pintarVendedor(box){
    box.innerHTML = ''; return;   // las fichas TOP son del supervisor
    const v = R().vendedor; if (!v) return;
    const tops = v.cl.filter(cl => cl._top);
    if (!tops.length){ box.innerHTML = ''; return; }
    const desde = lunes(new Date()), sem = fotos().filter(r => r.Vendedor === v.vc && r.Fecha >= desde);
    const n = tops.filter(cl => fichaDe(v.vc, cl[6])).length, tot = tops.length;
    box.innerHTML = `<section class="fx-card fx-avance">
      <div class="fx-chead"><div><h3>Fichas TOP de esta semana</h3><p>${datos ? (n >= tot ? '¡Completaste todas!' : `Te faltan <b>${tot - n}</b>`) : 'Cargando…'}</p></div><b class="fx-num">${datos ? n + '<small>/' + tot + '</small>' : '…'}</b></div>
      <div class="fx-barra"><i style="width:${datos ? Math.round(n / tot * 100) : 0}%"></i></div>
      ${estadoCarga()}
      ${sem.length ? `<button type="button" class="fx-link fx-mias" id="fxMias">Ver mis fotos (${sem.length})</button>` : ''}
    </section>`;
    const mias = $('fxMias'); if (mias) mias.onclick = () => verLista('Mis fotos de la semana', sem, false);
    enlazarReintento(box);
  }
  // Lista de fotos en el visor (para el vendedor)
  function verLista(titulo, filas, esCompe){
    armar();
    $('fxVTit').textContent = titulo; $('fxVSub').textContent = filas.length + (filas.length === 1 ? ' envío' : ' envíos');
    $('fxVIn').innerHTML = filas.length ? galeriaHtml(filas, esCompe) : '<div class="fx-vacio">Todavía no subiste fotos esta semana.</div>';
    enlazarGaleria($('fxVIn'), filas, esCompe, true);
    $('fxVisor').hidden = false; bloquear(true);
    apilarCapa('visor', cerrarVisorYa);
  }

  function galeriaHtml(filas, esCompe){
    const grupos = new Map();
    filas.forEach(r => { if (!grupos.has(r.Fecha)) grupos.set(r.Fecha, []); grupos.get(r.Fecha).push(r); });
    let k = 0;
    return [...grupos.entries()].map(([f, g]) => `<div class="fx-dia">${esc(diaTxt(f))} · ${g.length} ${g.length === 1 ? 'foto' : 'fotos'}</div>
      <div class="fx-grid">${g.map(r => `<button type="button" class="fx-ft" data-k="${k++}">
        ${miniatura(r, esCompe) || `<span class="fx-ftxt">“${esc(r.Comentario)}”</span>`}
        <span class="fx-fti"><span class="fx-tag ${r.Tipo === 'Ampliación' ? 'amp' : r.Tipo === 'Reposición' ? 'rep' : 'com'}">${esc(esCompe ? r['Qué vio'] : r.Tipo)}</span>
        <b>${esc(esCompe ? r['Empresa/Marca'] : r.Cliente)}</b><small>${esCompe ? esc(r.Vendedor) + ' ' + esc(nombreCorto(r['Nombre vendedor'])) : '📤 ' + esc(quienFoto(r)) + ' · cartera ' + esc(r.Vendedor)} · ${esc(r.Hora)}</small>${r.Comentario ? `<span class="fx-ftc">💬 ${esc(r.Comentario)}</span>` : ''}</span></button>`).join('')}</div>`).join('');
  }
  function enlazarGaleria(box, filas, esCompe, enVisor){
    box.querySelectorAll('.fx-ft').forEach(b => b.onclick = () => { const r = filas[+b.dataset.k]; if (enVisor) $('fxVisor').hidden = true; abrirVisor(r, esCompe); });
  }

  // Supervisor / jefatura: fotos del equipo
  function equipoVisible(){
    const r = R(), spv = r.getSpv ? r.getSpv() : 'TODOS';
    return (r.carteras || []).filter(c => !(r.isVacante && r.isVacante(c)) && /^TR/i.test(c.vc) && (spv === 'TODOS' || spv === 'MIXTOS' || c.sup === spv));
  }
  function pintarEquipo(box){
    const eq = equipoVisible(), vcs = new Set(eq.map(c => c.vc));
    const conTop = eq.map(c => ({c, n: c.cl.filter(cl => cl._top).length})).filter(x => x.n);
    const desde = filtro.sem === 2 ? '' : lunes(new Date(), filtro.sem), hasta = filtro.sem === 1 ? lunes(new Date()) : '9999';
    const base = fotos().filter(r => vcs.has(r.Vendedor) && (!desde || r.Fecha >= desde) && r.Fecha < hasta);
    if (filtro.vend && !vcs.has(filtro.vend)) filtro.vend = '';
    const lst = base.filter(r => (filtro.tipo === 'Todo' || r.Tipo === filtro.tipo) && (!filtro.vend || r.Vendedor === filtro.vend));
    const cumple = conTop.map(x => {
      const fs = base.filter(r => r.Vendedor === x.c.vc);
      const clis = new Set(fs.map(r => r['Código']));
      return {c: x.c, nTop: x.n, fotos: fs.length, clis: Math.min(clis.size, x.n)};
    }).sort((a, b) => a.clis / a.nTop - b.clis / b.nTop);
    const SEMS = ['Esta semana', 'Semana pasada', 'Últimas 6 semanas'];
    box.innerHTML = `<section class="fx-card">
      <div class="fx-chead"><div><h3>Fotos del equipo</h3><p>${datos ? `<b>${base.length}</b> ${base.length === 1 ? 'foto' : 'fotos'} · ${SEMS[filtro.sem].toLowerCase()}` : 'Ampliación y reposición en clientes top'}</p></div>
        <button type="button" class="fx-link" id="fxRecargar">Actualizar</button></div>
      <div class="fx-chips" role="group" aria-label="Semana">${SEMS.map((s, i) => `<button type="button" data-sem="${i}" aria-pressed="${filtro.sem === i}">${s}</button>`).join('')}</div>
      ${estadoCarga()}
      ${datos && conTop.length ? `<details class="fx-cumple"><summary>Cumplimiento por vendedor</summary>
        <div class="fx-ctab">${cumple.map(x => `<button type="button" class="fx-crow${filtro.vend === x.c.vc ? ' on' : ''}" data-vc="${esc(x.c.vc)}">
          <span class="fx-cvc">${esc(x.c.vc)}</span><span class="fx-cvn">${esc(nombreCorto(x.c.vn))}</span>
          <span class="fx-cbar"><i style="width:${Math.round(x.clis / x.nTop * 100)}%" class="${x.clis >= x.nTop ? 'full' : x.clis ? '' : 'cero'}"></i></span>
          <span class="fx-cnum"><b>${x.clis}</b>/${x.nTop}</span></button>`).join('')}</div>
        <p class="fx-nota">Clientes top con al menos una foto · tocá un vendedor para ver solo sus fotos.</p></details>` : ''}
      ${datos ? `<div class="fx-chips fx-tipos" role="group" aria-label="Tipo">${['Todo'].concat(TIPOS).map(t => `<button type="button" data-tipo="${t}" aria-pressed="${filtro.tipo === t}">${t}</button>`).join('')}
        ${filtro.vend ? `<button type="button" class="fx-quitar" id="fxQuitarV">${esc(filtro.vend)} ${IC.x}</button>` : ''}</div>
      ${lst.length ? galeriaHtml(lst, false) : '<div class="fx-vacio">No hay fotos en esta selección.</div>'}` : ''}
    </section>`;
    box.querySelectorAll('[data-sem]').forEach(b => b.onclick = () => { filtro.sem = +b.dataset.sem; pintarTop(); });
    box.querySelectorAll('[data-tipo]').forEach(b => b.onclick = () => { filtro.tipo = b.dataset.tipo; pintarTop(); });
    box.querySelectorAll('.fx-crow').forEach(b => b.onclick = () => { filtro.vend = filtro.vend === b.dataset.vc ? '' : b.dataset.vc; pintarTop(); });
    const q = $('fxQuitarV'); if (q) q.onclick = () => { filtro.vend = ''; pintarTop(); };
    $('fxRecargar').onclick = () => { pintarTop(); cargar(true).then(pintarTop, pintarTop); };
    enlazarGaleria(box, lst, false, false);
    enlazarReintento(box);
  }

  // ------------------------------------------------------------------
  //  Pestaña Competencia
  // ------------------------------------------------------------------
  // borrador de Competencia: queda guardado aunque la app se recargue (por ejemplo al abrir la cámara)
  const KC = 'ruteoTR1_compeBorrador';
  let fC = (() => { try { const o = JSON.parse(sessionStorage.getItem(KC) || localStorage.getItem(KC) || 'null'); if (o && Date.now() - (o.t || 0) < 6 * 3600e3) return Object.assign(o, {foto: null}); } catch(e){} return {queVio: 'Promoción', foto: null}; })(), filtroC = 'Todo';
  const guardarC = () => { try { const o = JSON.stringify(Object.assign({}, fC, {foto: null, t: Date.now()})); sessionStorage.setItem(KC, o); localStorage.setItem(KC, o); } catch(e){} };
  let fotoCBuscada = false;
  const VISTO = 'ruteoTR1_compeVisto';
  function mostrarCompe(){
    const box = $('compeView'); if (!box) return;
    marcarVisto();
    pintarCompe();
    cargar().then(() => { pintarCompe(); marcarVisto(); }, pintarCompe);
  }
  function pintarCompe(){
    const box = $('compeView'); if (!box || box.hidden) return;
    if (R().modo === 'vendedor') pintarCompeVend(box); else pintarCompeEquipo(box);
  }
  function pintarCompeVend(box){
    const v = R().vendedor;
    const mias = compe().slice(0, 20);
    const clientes = v.cl.map(cl => cl[2] + ' · ' + cl[6]).filter((x, i, a) => a.indexOf(x) === i).sort();
    box.innerHTML = `<div class="fx-wrap">
      <div class="fx-phead"><h2>Competencia</h2><p>Lo que ves de la competencia llega a tu supervisor y a jefatura.</p></div>
      <form class="fx-card fx-form" id="fxForm" novalidate>
        <div class="fx-lbl">Qué viste<div class="fx-chips" id="fxQue" role="group" aria-label="Qué viste">${TIPOS_C.map(t => `<button type="button" data-q="${t}" aria-pressed="${fC.queVio === t}">${t}</button>`).join('')}</div></div>
        <label class="fx-lbl" for="fxMarca">Empresa o marca<input type="text" id="fxMarca" placeholder="Ej.: Savora, Unilever…" autocomplete="off"></label>
        <label class="fx-lbl" for="fxProd">Producto<input type="text" id="fxProd" placeholder="Ej.: Mostaza 250 g" autocomplete="off"></label>
        <label class="fx-lbl" for="fxPrecio">Precio que viste (Gs.) · opcional<input type="number" id="fxPrecio" inputmode="numeric" placeholder="Ej.: 12500"></label>
        <label class="fx-lbl" for="fxCli">Dónde lo viste · opcional<select id="fxCli"><option value="">Sin cliente</option>${clientes.map(c => `<option>${esc(c)}</option>`).join('')}</select></label>
        <label class="fx-lbl" for="fxTxt">Comentario<textarea id="fxTxt" placeholder="Ej.: Están con 2x1 hasta fin de mes y pusieron exhibidor en la entrada."></textarea></label>
        <button type="button" class="fx-btn sec" id="fxCFoto">${IC.cam}<span>${fC.foto ? 'Cambiar foto' : 'Agregar foto (opcional)'}</span></button>
        ${fC.foto ? `<div class="fx-vista"><img src="${fC.foto.url}" alt="Foto de competencia"></div>` : ''}
        <div id="fxCErr" class="fx-aviso" hidden></div>
        <button type="submit" class="fx-btn pri" id="fxEnviar">Enviar a supervisor</button>
      </form>
      <h3 class="fx-sub">Tus envíos recientes</h3>
      ${estadoCompe()}
      ${mias.length ? galeriaCompe(mias) : (datos ? '<div class="fx-vacio">Todavía no enviaste información de competencia.</div>' : '')}
    </div>`;
    // conservar lo escrito
    ['fxMarca', 'fxProd', 'fxPrecio', 'fxCli', 'fxTxt'].forEach(id => { const el = $(id); if (fC[id] != null) el.value = fC[id]; el.oninput = el.onchange = () => { fC[id] = el.value; guardarC(); }; });
    // la foto que quedó guardada en el celular (si la app se recargó al abrir la cámara)
    if (!fC.foto && !fotoCBuscada && window.Retomar){ fotoCBuscada = true; window.Retomar.leerFoto('compe').then(fo => { if (fo && !fC.foto){ fC.foto = fo; pintarCompe(); } }); }
    $('fxQue').querySelectorAll('button').forEach(b => b.onclick = () => { fC.queVio = b.dataset.q; guardarC(); $('fxQue').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
    const leer = () => ({queVio: fC.queVio, marca: $('fxMarca').value.trim(), producto: $('fxProd').value.trim(), precio: $('fxPrecio').value.trim(), cliente: $('fxCli').value, comentario: $('fxTxt').value.trim()});
    $('fxCFoto').onclick = () => {
      guardarC(); if (window.Retomar) window.Retomar.marcar({k: 'compe'});
      alListo = fo => { fC.foto = fo; if (window.Retomar){ window.Retomar.guardarFoto('compe', fo); window.Retomar.limpiar(); } pintarCompe(); };
      abrirHoja({modo: 'compe', form: leer(), titulo: 'Foto de competencia', sub: 'Se adjunta a tu comentario'});
      $('fxIn').click();
    };
    $('fxForm').onsubmit = e => {
      e.preventDefault();
      const f = leer();
      if (!f.marca || !f.comentario){ const er = $('fxCErr'); er.textContent = 'Completá la empresa o marca y el comentario.'; er.hidden = false; return; }
      armar();
      confirmar('¿Enviar a tu supervisor?', fC.foto ? fC.foto.url : '', `<b>${esc(f.queVio)} · ${esc(f.marca)}</b>${esc(f.producto)}${f.precio ? ' · Gs. ' + (+f.precio).toLocaleString('es-PY') : ''}`, () => enviarCompe(f));
    };
    enlazarCompe(box, mias);
  }
  async function enviarCompe(f){
    const v = miVend(), btn = $('fxEnviar'), foto = fC.foto, d = foto ? foto.fecha : new Date();
    if (btn){ btn.disabled = true; btn.textContent = 'Enviando…'; }
    try {
      const j = await enviar(Object.assign({compe: true, fecha: d.toISOString(), sup: v.sup, vendedor: v.vc, nomVendedor: v.nom, imagen: foto ? await aBase64(foto.blob) : ''}, f));
      locales.unshift({compe: true, _local: foto ? foto.url : '', Fecha: iso(d), Hora: p2(d.getHours()) + ':' + p2(d.getMinutes()), Supervisor: v.sup, Vendedor: v.vc, 'Nombre vendedor': v.nom,
        'Qué vio': f.queVio, 'Empresa/Marca': f.marca, Producto: f.producto, 'Precio Gs.': f.precio, Cliente: f.cliente, Comentario: f.comentario, 'Enlace foto': j.enlace || '', ID: j.id || ''});
      fC = {queVio: f.queVio, foto: null};
      try { sessionStorage.removeItem(KC); localStorage.removeItem(KC); } catch(e){}
      if (window.Retomar){ window.Retomar.borrarFotos('compe'); window.Retomar.limpiar(); }
      armar(); toast(j.pendiente ? 'Sin señal: quedó guardado y se envía solo cuando vuelva la señal.' : 'Enviado a tu supervisor y a jefatura.');
      pintarCompe();
    } catch(err){
      if (btn){ btn.disabled = false; btn.textContent = 'Enviar a supervisor'; }
      const er = $('fxCErr'); if (er){ er.textContent = 'No se pudo enviar (' + (err.message || err) + '). Revisá la señal y probá de nuevo; lo escrito no se pierde.'; er.hidden = false; }
    }
  }
  function estadoCompe(){
    if (datos) return '';
    if (errorCarga) return `<div class="fx-aviso">No se pudo traer la información (${esc(errorCarga)}).</div>`;
    return '<div class="fx-cargando"><span class="fx-spin"></span>Cargando…</div>';
  }
  function galeriaCompe(lst){
    return `<div class="fx-clist">${lst.map((r, k) => {
      const precio = r['Precio Gs.'] ? 'Gs. ' + (+String(r['Precio Gs.']).replace(/\D/g, '')).toLocaleString('es-PY') : '';
      return `<button type="button" class="fx-citem" data-k="${k}">
        ${miniatura(r, true) ? `<span class="fx-cimg">${miniatura(r, true)}</span>` : ''}
        <span class="fx-ctx"><span class="fx-tag com">${esc(r['Qué vio'])}</span>
          <b>${esc(r['Empresa/Marca'])}${r.Producto ? ' · ' + esc(r.Producto) : ''}${precio ? ' <em>' + precio + '</em>' : ''}</b>
          <span class="fx-cq">${esc(r.Comentario)}</span>
          <small>${esc(r.Vendedor)} ${esc(nombreCorto(r['Nombre vendedor']))} · ${esc(diaTxt(r.Fecha))} ${esc(r.Hora)}${r.Cliente ? ' · ' + esc(String(r.Cliente).split(' · ')[0]) : ''}</small></span></button>`;
    }).join('')}</div>`;
  }
  function enlazarCompe(box, lst){ box.querySelectorAll('.fx-citem').forEach(b => b.onclick = () => abrirVisor(lst[+b.dataset.k], true)); }
  function pintarCompeEquipo(box){
    const vcs = new Set(equipoVisible().map(c => c.vc));
    const base = compe().filter(r => vcs.has(r.Vendedor));
    const lst = base.filter(r => filtroC === 'Todo' || r['Qué vio'] === filtroC);
    const spv = R().getSpv ? R().getSpv() : 'TODOS';
    box.innerHTML = `<div class="fx-wrap">
      <div class="fx-phead"><h2>Competencia</h2><p>${spv === 'TODOS' ? 'Todos los equipos' : esc((R().supLabel || {})[spv] || spv)} · últimas 6 semanas${datos ? ` · <b>${base.length}</b> ${base.length === 1 ? 'envío' : 'envíos'}` : ''}</p></div>
      <div class="fx-chips" role="group" aria-label="Qué vio">${['Todo'].concat(TIPOS_C).map(t => `<button type="button" data-fc="${t}" aria-pressed="${filtroC === t}">${t}</button>`).join('')}</div>
      ${estadoCompe()}
      ${lst.length ? galeriaCompe(lst) : (datos ? '<div class="fx-vacio">No hay información de competencia en esta selección.</div>' : '')}
    </div>`;
    box.querySelectorAll('[data-fc]').forEach(b => b.onclick = () => { filtroC = b.dataset.fc; pintarCompe(); });
    enlazarCompe(box, lst);
  }

  // Puntito en la pestaña Competencia cuando hay envíos nuevos (supervisor y jefatura)
  function marcarVisto(){ try { localStorage.setItem(VISTO, String(Date.now())); } catch(e){} punto(); }
  function punto(){
    const top = document.querySelector('.tabbar-btn[data-sec="top"]');
    if (top){
      let n = 0;
      const v = R().vendedor, hoy = R().hoy;
      if (false && R().modo === 'vendedor' && v && datos && hoy){
        n = v.cl.filter(cl => cl._top && String(cl[3]).split(',').map(x => x.trim()).includes(hoy) && !fichaDe(v.vc, cl[6])).length;
      }
      let b = top.querySelector('.fx-badge'); if (!b && n){ b = document.createElement('span'); b.className = 'fx-badge'; top.appendChild(b); }
      if (b){ b.textContent = n; b.hidden = !n; }
    }
    const tab = document.querySelector('.tabbar-btn[data-sec="compe"]'); if (!tab) return;
    if (R().modo === 'vendedor' || !datos){ tab.classList.remove('fx-nuevo'); return; }
    let visto = 0; try { visto = +localStorage.getItem(VISTO) || 0; } catch(e){}
    const vcs = new Set(equipoVisible().map(c => c.vc));
    const ultimo = compe().filter(r => vcs.has(r.Vendedor)).map(r => { const d = deIso(r.Fecha); const h = String(r.Hora).split(':'); return d ? d.getTime() + ((+h[0] || 0) * 60 + (+h[1] || 0)) * 60000 : 0; });
    tab.classList.toggle('fx-nuevo', document.body.dataset.seccion !== 'compe' && ultimo.some(t => t > visto));
  }

  function iniciar(){
    if (!URL_F){ document.body.classList.add('fx-sin'); return; }
    if (R().modo === 'vendedor' && !R().vendedor) return;
    cargar().then(() => { punto(); if (R().refrescar) R().refrescar(); pintarCompe(); }, () => {});
  }

  // ---- Para la ficha TOP (top.js) ----
  // Saca una foto con datos grabados; devuelve la foto lista (sin subir) o null si se cancela
  function tomarFoto(o){
    return new Promise(ok => {
      let hecho = false;
      alListo = fo => { hecho = true; ok(fo); };
      abrirHoja({modo: 'libre', lineas: o.lineas, titulo: o.titulo, sub: o.sub});
      $('fxIn').click();
      const mirar = setInterval(() => { if ($('fxHoja').hidden){ clearInterval(mirar); if (!hecho) ok(null); } }, 400);
    });
  }
  async function subirFotoApi(foto, m){
    const j = await enviar({imagen: await aBase64(foto.blob), fecha: (foto.fecha || new Date()).toISOString(), sup: m.sup, vendedor: m.vendedor, nomVendedor: m.nomVendedor, cliente: m.cliente, codigo: m.codigo, pm: m.pm, tipo: m.tipo || 'Reposición', comentario: m.comentario || ''});
    const d = foto.fecha || new Date();
    locales.unshift({_local: foto.url, Fecha: iso(d), Hora: p2(d.getHours()) + ':' + p2(d.getMinutes()), Supervisor: m.sup, Vendedor: m.vendedor, 'Nombre vendedor': m.nomVendedor, Cliente: m.cliente, 'Código': m.codigo, PM: m.pm, Tipo: m.tipo || 'Reposición', Comentario: m.comentario || '', Enlace: j.enlace || '', ID: j.id || ''});
    return j;
  }
  async function enviarGestion(m, filas){
    const d = new Date();
    const j = await enviar(Object.assign({gestion: true, fecha: d.toISOString(), filas}, m));
    filas.forEach(x => locales.unshift({gest: true, ID: j.id, Fecha: iso(d), Hora: p2(d.getHours()) + ':' + p2(d.getMinutes()), Supervisor: m.sup, Vendedor: m.vendedor, 'Nombre vendedor': m.nomVendedor, Cliente: m.cliente, 'Código': m.codigo, PM: m.pm,
      'Acción': x.accion, Marca: x.marca, 'Categoría': x.categoria, Producto: x.producto || '', 'Cód. artículo': x.art || '', Respuesta: x.resp, 'Caras tenemos': __nz(x.tenemos, ''), 'Caras faltan': __nz(x.faltan, ''), Comentario: x.com || '', 'Enlace foto': x.enlace || '', 'Análisis IA': x.ia || '', 'Stock PDV': __nz(x.stock, ''), 'Cargado por': m.cargadoPor || ''}));
    punto();
    return j;
  }

  const compeSemana = () => { const desde = lunes(new Date()); return compe().filter(r => r.Fecha >= desde); };
  window.Fotos = {enTop, mostrarCompe, iniciar, cargar, filaCli, bannerRuta, enlazar, semanaDe, icono: IC.cam, tomarFoto, subirFoto: subirFotoApi, enviarGestion, gestion, todasFotos: () => fotos(), todasCompe: () => compe(), fichaDe, repVendDe, compeSemana, anomalias, enviarAnomalia, base64: aBase64, listo: () => !!datos, compararIA, iaDisponible, verFotosCli};
})();

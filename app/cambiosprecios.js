// =====================================================================
//  ANALISTA · CAMBIOS DE PRECIOS
//  Cada vez que se sube una lista de precios nueva (25, 35...), compara
//  el archivo más nuevo de cada lista con el anterior y arma:
//   - el informe (subieron, bajaron, nuevos, quitados) para la pantalla
//     de Analista y para copiar por WhatsApp,
//   - un Excel con todos los cambios para descargar.
//  No hay que configurar nada: usa los mismos archivos que la pantalla de precios.
// =====================================================================
(function () {
  const COLS = ['cod_articulo', 'desc_articulo', 'precio_unitario', 'precio_caja'];
  const LISTAS_CONOCIDAS = ['25', '35'];
  const num = v => {
    const t = String(v == null ? '' : v).trim(); if (!t) return null;
    if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
    const n = Number(t.replace(/[^\d,-]/g, '').replace(',', '.'));
    return isNaN(n) ? null : n;
  };
  // número de lista a partir del nombre de la hoja o del archivo (ej. "LP 25 02 12" -> 25)
  function deNombre(n){
    const s = String(n || '').replace(/\.xlsx?$/i, '');
    const k = LISTAS_CONOCIDAS.find(k => new RegExp('(^|\\D)' + k + '(\\D|$)').test(s)) || LISTAS_CONOCIDAS.find(k => s.includes(k));
    if (k) return k;
    const m = s.match(/(\d{2,3})(?!.*\d)/); return m ? m[1] : '';
  }
  const fechaCorta = d => d ? String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear() : 'sin fecha';

  // Lee los archivos de precios (del más nuevo al más viejo) y junta, por lista, las dos versiones más nuevas
  async function versiones(){
    const A = window.Archivos;
    if (!A || !A.buscar) throw new Error('No se pudo leer la lista de archivos.');
    const fs = await A.buscar('precios', 12);
    const porLista = new Map();   // id -> [{archivo, fecha, filas}]
    for (const f of fs){
      let x;
      try { x = await window.leerExcel(f.url, COLS, A.bajar ? await A.bajar(f) : undefined); } catch(e){ continue; }
      const grupos = new Map();
      x.filas.forEach(r => {
        const id = String(r['cod lista precio'] || deNombre(x.hoja) || deNombre(f.nombre) || 'Lista').trim();
        if (!grupos.has(id)) grupos.set(id, []);
        grupos.get(id).push(r);
      });
      grupos.forEach((filas, id) => {
        if (!porLista.has(id)) porLista.set(id, []);
        const vs = porLista.get(id);
        if (vs.length < 2) vs.push({archivo: f.nombre, fecha: f.fecha || null, filas});
      });
      if ([...porLista.values()].length && [...porLista.values()].every(v => v.length >= 2) && LISTAS_CONOCIDAS.every(k => porLista.has(k))) break;
    }
    return porLista;
  }

  // Compara dos versiones de una lista
  function comparar(id, nueva, ant){
    const mapa = filas => { const m = new Map(); filas.forEach(r => { const c = String(r['cod articulo'] || '').trim(); if (c && !m.has(c)) m.set(c, {cod: c, desc: String(r['desc articulo'] || '').replace(/\s+/g, ' ').replace(/^\s*-\s*/, '').trim(), ref: String(r['referencia'] || '').trim(), u: num(r['precio unitario']), c: num(r['precio caja'])}); }); return m; };
    const N = mapa(nueva.filas), V = ant ? mapa(ant.filas) : new Map();
    const sube = [], baja = [], nuevos = [], quitados = [], soloCaja = []; let iguales = 0;
    N.forEach((p, cod) => {
      const v = V.get(cod);
      if (!v){ if (ant) nuevos.push(Object.assign({tipo: 'Nuevo'}, p)); return; }
      const fila = {cod, desc: p.desc, ref: p.ref, u0: v.u, u1: p.u, c0: v.c, c1: p.c};
      fila.du = (p.u || 0) - (v.u || 0); fila.pu = v.u ? fila.du / v.u * 100 : null; fila.dc = (p.c || 0) - (v.c || 0);
      if (fila.du > 0) sube.push(Object.assign({tipo: 'Subió'}, fila));
      else if (fila.du < 0) baja.push(Object.assign({tipo: 'Bajó'}, fila));
      else if (fila.dc !== 0) soloCaja.push(Object.assign({tipo: 'Cambió precio caja'}, fila));
      else iguales++;
    });
    V.forEach((v, cod) => { if (!N.has(cod)) quitados.push(Object.assign({tipo: 'Quitado'}, v)); });
    sube.sort((a, b) => b.pu - a.pu); baja.sort((a, b) => a.pu - b.pu);
    const nom = s => s.desc;
    nuevos.sort((a, b) => nom(a).localeCompare(nom(b))); quitados.sort((a, b) => nom(a).localeCompare(nom(b)));
    return {id, nombre: 'Lista ' + id, nueva: {archivo: nueva.archivo, fecha: nueva.fecha}, ant: ant ? {archivo: ant.archivo, fecha: ant.fecha} : null,
      total: N.size, sube, baja, nuevos, quitados, soloCaja, iguales, cambios: sube.length + baja.length + nuevos.length + quitados.length + soloCaja.length};
  }

  let memo = null;
  function calcular(forzar){
    if (memo && !forzar) return memo;
    memo = versiones().then(pl => [...pl.keys()].sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0))
      .map(id => { const v = pl.get(id); return comparar(id, v[0], v[1] || null); }));
    memo.catch(() => { memo = null; });
    return memo;
  }

  // ---------- Informe en texto (para copiar y mandar por WhatsApp) ----------
  const gs = n => n == null ? '—' : Math.round(n).toLocaleString('es-PY');
  const pc = n => n == null ? '' : (n > 0 ? '+' : '') + n.toFixed(1).replace('.', ',') + '%';
  function texto(res){
    const l = ['*Cambios en las listas de precios*'];
    res.forEach(r => {
      l.push('', `*${r.nombre}* · ${fechaCorta(r.nueva.fecha)}${r.ant ? ' (antes: ' + fechaCorta(r.ant.fecha) + ')' : ''}`);
      if (!r.ant){ l.push('Es la primera versión cargada: no hay con qué comparar.'); return; }
      if (!r.cambios){ l.push('Sin cambios.'); return; }
      l.push(`▲ Subieron: ${r.sube.length}   ▼ Bajaron: ${r.baja.length}`, `＋ Nuevos: ${r.nuevos.length}   ✕ Quitados: ${r.quitados.length}   = Sin cambio: ${r.iguales}`);
      if (r.soloCaja.length) l.push(`Cambió solo el precio de la caja: ${r.soloCaja.length}`);
      r.sube.slice(0, 5).forEach(p => l.push(`  ▲ ${p.desc} ${p.ref}: ${gs(p.u0)} → ${gs(p.u1)} (${pc(p.pu)})`));
      r.baja.slice(0, 5).forEach(p => l.push(`  ▼ ${p.desc} ${p.ref}: ${gs(p.u0)} → ${gs(p.u1)} (${pc(p.pu)})`));
    });
    l.push('', 'El detalle completo está en el Excel de cambios.');
    return l.join('\n');
  }

  // ---------- Excel de cambios ----------
  async function excel(res){
    const XLSX = await window.cargarExcelLib();
    const wb = XLSX.utils.book_new();
    // Hoja 1: resumen
    const R = [['Cambios en las listas de precios', '', '', '', '', '', '', '', ''], ['Generado el ' + fechaCorta(new Date()), '', '', '', '', '', '', '', ''], [],
      ['Lista', 'Archivo nuevo', 'Fecha', 'Archivo anterior', 'Fecha anterior', 'Subieron', 'Bajaron', 'Nuevos', 'Quitados', 'Solo cambió la caja', 'Sin cambio', 'Total artículos']];
    res.forEach(r => R.push([r.nombre, r.nueva.archivo, fechaCorta(r.nueva.fecha), r.ant ? r.ant.archivo : '—', r.ant ? fechaCorta(r.ant.fecha) : '—', r.sube.length, r.baja.length, r.nuevos.length, r.quitados.length, r.soloCaja.length, r.iguales, r.total]));
    const ws0 = XLSX.utils.aoa_to_sheet(R);
    ws0['!cols'] = [10, 30, 12, 30, 14, 10, 10, 10, 10, 18, 11, 14].map(w => ({wch: w}));
    XLSX.utils.book_append_sheet(wb, ws0, 'Resumen');
    // Una hoja por lista con todos los cambios; las diferencias son fórmulas
    const ENC = ['Cambio', 'Código', 'Descripción', 'Referencia', 'Precio unitario anterior', 'Precio unitario nuevo', 'Diferencia Gs', 'Diferencia %', 'Precio caja anterior', 'Precio caja nuevo', 'Diferencia caja Gs'];
    res.forEach(r => {
      if (!r.ant) return;
      const filas = [].concat(r.sube, r.baja, r.soloCaja, r.nuevos, r.quitados);
      const aoa = [ENC];
      filas.forEach(p => {
        const n = p.tipo === 'Nuevo', q = p.tipo === 'Quitado';
        aoa.push([p.tipo, +p.cod || p.cod, p.desc, p.ref, n ? null : (q ? p.u : p.u0), q ? null : (n ? p.u : p.u1), null, null, n ? null : (q ? p.c : p.c0), q ? null : (n ? p.c : p.c1), null]);
      });
      const ws = XLSX.utils.aoa_to_sheet(aoa);
      filas.forEach((p, i) => {
        const f = i + 2, cambio = p.tipo !== 'Nuevo' && p.tipo !== 'Quitado';
        if (!cambio) return;
        ws['G' + f] = {t: 'n', f: `F${f}-E${f}`, v: (p.u1 || 0) - (p.u0 || 0), z: '#,##0;-#,##0;0'};
        ws['H' + f] = {t: 'n', f: `IF(E${f}=0,0,(F${f}-E${f})/E${f})`, v: p.u0 ? ((p.u1 || 0) - p.u0) / p.u0 : 0, z: '0.0%'};
        ws['K' + f] = {t: 'n', f: `J${f}-I${f}`, v: (p.c1 || 0) - (p.c0 || 0), z: '#,##0;-#,##0;0'};
      });
      ['E', 'F', 'I', 'J'].forEach(c => filas.forEach((p, i) => { const cel = ws[c + (i + 2)]; if (cel && cel.t === 'n') cel.z = '#,##0'; }));
      ws['!cols'] = [18, 9, 44, 18, 14, 14, 13, 12, 14, 14, 14].map(w => ({wch: w}));
      ws['!autofilter'] = {ref: 'A1:K' + (filas.length + 1)};
      XLSX.utils.book_append_sheet(wb, ws, ('Cambios ' + r.nombre).slice(0, 31));
    });
    const hoy = new Date(), f = hoy.getFullYear() + '-' + String(hoy.getMonth() + 1).padStart(2, '0') + '-' + String(hoy.getDate()).padStart(2, '0');
    XLSX.writeFile(wb, 'Cambios_listas_de_precios_' + f + '.xlsx');
  }

  window.CambiosPrecios = {calcular, texto, excel, fechaCorta, comparar};
})();

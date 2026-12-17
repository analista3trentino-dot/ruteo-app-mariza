// =====================================================================
//  IA DE CLIENTES · datos
// ---------------------------------------------------------------------
//  Junta en un solo lugar todo lo que la app ya sabe de cada cliente:
//  ruteo, GPS, PM, LP, compras por producto y mes, visitas, precios,
//  stock, marcas foco, fichas, fotos, bajas y contacto.
//  Usa los mismos Excel que subís a "datos": cuando subís uno nuevo, la IA
//  lo toma sola. Sirve igual para TR1 y TM2. No hace falta modificarlo.
//  Cada persona solo tiene los clientes que le tocan: el vendedor los
//  suyos, el supervisor los de su equipo y jefatura todos.
// =====================================================================
(function () {
  const sinAc = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const nrm = s => sinAc(s).replace(/[^a-z0-9]+/g, ' ').trim();
  const p2 = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const DN = {Lun: 1, Mar: 2, 'Mié': 3, Jue: 4, Vie: 5, 'Sáb': 6};
  const titulo = s => String(s || '').toLowerCase().replace(/(^|[\s.(/-])([a-záéíóúñü])/g, (a, b, c) => b + c.toUpperCase());
  const conTope = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), new Promise(ok => setTimeout(() => ok(null), ms))]);

  // ---------- Guardado en el celular (lo ya leído no se vuelve a leer) ----------
  let idb = null;
  const abrirIDB = () => idb || (idb = new Promise((ok, no) => { try { const r = indexedDB.open('ia-clientes', 1); r.onupgradeneeded = () => r.result.createObjectStore('l'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e){ no(e); } }));
  const idbGet = k => abrirIDB().then(d => new Promise(ok => { const q = d.transaction('l').objectStore('l').get(k); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); })).catch(() => null);
  const idbPut = (k, v) => abrirIDB().then(d => { const st = d.transaction('l', 'readwrite').objectStore('l'); const q = st.getAllKeys(); q.onsuccess = () => { const pre = k.split('|')[0] + '|'; q.result.forEach(x => { if (String(x).startsWith(pre) && x !== k) st.delete(x); }); st.put(v, k); }; }).catch(() => {});

  // ---------- Lector de Excel en segundo plano ----------
  // Esta función corre dentro del hilo aparte: lee la base de ventas y la devuelve resumida.
  function trabajo(XLSX, buf, que){
    const nm = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    let hojas = XLSX.read(buf, {type: 'array', bookSheets: true}).SheetNames;
    hojas = hojas.filter(n => /data|base|datos/i.test(n)).concat(hojas.filter(n => !/data|base|datos/i.test(n)));
    for (const sn of hojas){
      const wb = XLSX.read(buf, {type: 'array', sheets: [sn], cellHTML: false, cellText: false, cellFormula: false}), ws = wb.Sheets[sn]; if (!ws) continue;
      const rows = XLSX.utils.sheet_to_json(ws, {header: 1, raw: true, defval: null, blankrows: false});
      for (let i = 0; i < Math.min(rows.length, 30); i++){
        const h = (rows[i] || []).map(nm), col = f => h.findIndex(f);
        if (que === 'maestro'){
          const cS = col(x => x === 'subcliente'), cP = col(x => x === 'pm'), cL = col(x => x === 'lp'); if (cS < 0 || cP < 0 || cL < 0) continue;
          const c = {tel1: col(x => /^telefono( 1)?$/.test(x)), tel2: col(x => x === 'telefono 2'), dir: col(x => /^direccion/.test(x)), ruc: col(x => x === 'ruc'), correo: col(x => /^(correo|email|e mail)/.test(x)), canal: col(x => x === 'subcanal'), zona: col(x => x === 'zona reparto'), razon: col(x => x === 'cliente'), ciudad: col(x => x === 'ciudad')};
          const out = {};
          rows.slice(i + 1).forEach(r => {
            const m = String(r[cS] == null ? '' : r[cS]).match(/^\s*(\d+)\s*-\s*(\d+)/); if (!m) return;
            const o = {}; Object.keys(c).forEach(k => { const v = c[k] >= 0 ? r[c[k]] : null; if (v != null && String(v).trim()) o[k] = String(v).trim(); });
            if (Object.keys(o).length) out[m[1] + '-' + m[2]] = o;
          });
          return out;
        }
        const cS = col(x => x.includes('subcliente')), cA = col(x => /^articulo/.test(x)), cV = col(x => x === 'ventas' || x === 'venta'), cM = col(x => /desc mes|^mes$/.test(x)), cY = col(x => /^(ano|anio|a o)$/.test(x));
        if (cS < 0 || cA < 0 || cV < 0 || cM < 0) continue;
        const cVe = col(x => x === 'vendedor'), cMa = col(x => /marca/.test(x)), cP = col(x => x === 'pm'), cC = col(x => x === 'ciudad');
        const arts = [], iA = new Map(), clis = [], iC = new Map(), meses = [], iM = new Map(), vends = [], iV = new Map(), f = [];
        const idx = (mapa, lista, k, hacer) => { let j = mapa.get(k); if (j === undefined){ j = lista.length; mapa.set(k, j); lista.push(hacer()); } return j; };
        const anioHoy = new Date().getFullYear();
        for (let k = i + 1; k < rows.length; k++){
          const r = rows[k]; if (!r || r[cS] == null) continue;
          const v = typeof r[cV] === 'number' ? r[cV] : parseFloat(String(r[cV] || '').replace(/[^\d,-]/g, '').replace(',', '.')); if (!v) continue;
          const tm = nm(r[cM]).replace('setiembre', 'septiembre'), m = MES.findIndex(x => tm === x || (tm.length >= 3 && x.startsWith(tm.slice(0, 4)))); if (m < 0) continue;
          const ym = (cY >= 0 && r[cY] ? parseInt(r[cY]) : anioHoy) + '-' + String(m + 1).padStart(2, '0');
          const sub = String(r[cS]).trim(), ms = sub.match(/^(\d+)\s*-\s*(\d+)\s*-?\s*(.*)$/); if (!ms) continue;
          const art = String(r[cA] || '').trim(), ma = art.match(/^(\d+)\s*-\s*(.*)$/); if (!ma) continue;
          const vt = cVe >= 0 ? String(r[cVe] || '') : '', mv = vt.match(/^([A-Z]{2}\d{4})/);
          const a = idx(iA, arts, ma[1], () => ({c: ma[1], d: ma[2], m: cMa >= 0 && r[cMa] ? String(r[cMa]).trim() : ''}));
          const c = idx(iC, clis, ms[1] + '-' + ms[2], () => ({c: ms[1] + '-' + ms[2], n: ms[3], pm: cP >= 0 ? String(r[cP] || '') : '', ciu: cC >= 0 ? String(r[cC] || '') : '', vc: mv ? mv[1] : ''}));
          const q = idx(iM, meses, ym, () => ym), w = idx(iV, vends, mv ? mv[1] : '', () => mv ? mv[1] : '');
          f.push(c, a, q, w, Math.round(v));
        }
        if (f.length) return {arts, clis, meses, vends, f: Int32Array.from(f)};
      }
    }
    return null;
  }
  function enSegundoPlano(buf, que){
    const url = new URL('app/xlsx.mini.min.js?v=0.18.5', location.href).href;
    const local = async () => { if (!(window.XLSX && window.XLSX.read) && window.cargarExcelLib) await window.cargarExcelLib(); return trabajo(window.XLSX, buf, que); };
    return new Promise((ok, no) => {
      let w;
      try {
        const code = `importScripts(${JSON.stringify(url)});const trabajo=${trabajo.toString()};onmessage=e=>{try{postMessage({ok:trabajo(XLSX,new Uint8Array(e.data.b),e.data.q)})}catch(x){postMessage({err:String(x&&x.message||x)})}}`;
        w = new Worker(URL.createObjectURL(new Blob([code], {type: 'application/javascript'})));
      } catch (e){ no(e); return; }
      w.onmessage = e => { w.terminate(); e.data.err ? no(new Error(e.data.err)) : ok(e.data.ok); };
      w.onerror = () => { w.terminate(); no(new Error('hilo')); };
      w.postMessage({b: buf, q: que});
    }).catch(local);
  }
  async function leerGuardado(clave, traer, que){
    const c = await idbGet(clave); if (c) return c;
    const buf = await traer(); if (!buf) return null;
    const r = await enSegundoPlano(buf, que); if (r) idbPut(clave, r);
    return r;
  }

  // ---------- Modelo común ----------
  const nuevo = () => ({cli: new Map(), vis: new Map(), visS: new Map(), avisos: [], vendedores: [], sups: {}, precios: {}, stock: null, gestion: [], fotos: [], compe: [], anom: [], meses: [], arts: [], ven: new Map(), porVend: new Map(), pen: {}});
  const limpiar = n => String(n || '').replace(/\s*\(\d+\s*-\s*\d+\)\s*$/, '').replace(/\s+/g, ' ').trim();

  // Compras por cliente (solo de los clientes que le tocan a esta persona) y qué compran los clientes del mismo PM
  function sumarVentas(M, V, entra, soloMeses){
    if (!V) return;
    const base = M.arts.length, mi = V.meses.map(ym => { if (soloMeses && !soloMeses(ym)) return -1; let j = M.meses.indexOf(ym); if (j < 0){ j = M.meses.length; M.meses.push(ym); } return j; });
    const mapa = V.arts.map(a => { let j = M.arts.findIndex(x => x.c === a.c); if (j < 0){ j = M.arts.length; M.arts.push(a); } return j; });
    const quien = V.clis.map(c => {
      let x = M.porCod.get(c.c);
      if (!x && entra(c)){
        x = {id: c.c, n: limpiar(c.n), cod: c.c, ciu: titulo(c.ciu), pm: (c.pm.match(/^[\d.]+/) || [''])[0], lp: '', v: [{vc: c.vc, dias: []}], vc: c.vc, sinRuta: true};
        M.cli.set(x.id, x); M.porCod.set(c.c, x);
      }
      if (x && !x.pm && c.pm) x.pm = (c.pm.match(/^[\d.]+/) || [''])[0];
      if (x && c.pm && !x.pmD) x.pmD = c.pm.replace(/^[\d.]+\s*-\s*/, '');
      if (x && !x.ciu && c.ciu) x.ciu = titulo(c.ciu);
      return x || null;
    });
    const ult = V.meses.slice().sort().slice(-4), f = V.f, vistos = new Map();
    for (let i = 0; i < f.length; i += 5){
      const ym = mi[f[i + 2]]; if (ym < 0) continue;
      const a = mapa[f[i + 1]], x = quien[f[i]], vc = V.vends[f[i + 3]], v = f[i + 4];
      if (x){ if (!M.ven.has(x.id)) M.ven.set(x.id, []); M.ven.get(x.id).push([a, ym, v]); }
      if (M.vcs.has(vc)) { const k = vc + '|' + ym; M.porVend.set(k, (M.porVend.get(k) || 0) + v); }
      if (v > 0 && ult.includes(V.meses[f[i + 2]])){ const c = V.clis[f[i]], pm = (c.pm.match(/^[\d.]+/) || [''])[0]; if (pm){ if (!vistos.has(pm)) vistos.set(pm, {c: new Set(), a: new Map()}); const o = vistos.get(pm); o.c.add(f[i]); if (!o.a.has(a)) o.a.set(a, new Set()); o.a.get(a).add(f[i]); } }
    }
    vistos.forEach((o, pm) => { if (o.c.size < 5) return; M.pen[pm] = {n: o.c.size, a: [...o.a].map(([a, s]) => [a, s.size]).filter(x => x[1] >= Math.max(3, o.c.size * .12)).sort((x, y) => y[1] - x[1]).slice(0, 80)}; });
  }
  // Compras por día (carpeta base-dia: un archivo liviano por cartera). Cada uno baja solo lo suyo.
  async function cargarDias(M){
    let ix = null; try { const x = await fetch('base-dia/indice.json', {cache: 'no-cache'}); if (x.ok) ix = await x.json(); } catch (e){}
    if (!ix) return; const vcs = ix.carteras.filter(v => M.vcs.has(v)); if (!vcs.length) return;
    const bajo = await Promise.all(vcs.map(v => fetch('base-dia/' + v + '.json?v=' + ix.hasta).then(x => x.ok ? x.json() : null).catch(() => null)));
    M.dia = new Map(); M.diaInfo = {hasta: ix.hasta, sinBesel: ix.unidades.indexOf('07') < 0, cubre: vcs.filter((v, i) => bajo[i] && ix.cubre.indexOf(v) >= 0)}; M.diaInfo.completa = M.diaInfo.cubre.length === vcs.length; M.diaInfo.faltan = vcs.filter(v => M.diaInfo.cubre.indexOf(v) < 0);
    M._bajo = bajo.map((b, i) => [vcs[i], b]).filter(x => x[1]);
    if (M.diaInfo.completa){   // base completa: todos los meses (dos años) salen de acá
      const V = {arts: [], clis: [], meses: [], vends: [], f: []}, iA = new Map(), iM = new Map(), ac = new Map();
      M._bajo.forEach(([vc, b]) => { const w = V.vends.push(vc) - 1, c0 = V.clis.length; b.cli.forEach(c => V.clis.push({c: c[0], n: c[1], pm: c[2], ciu: '', vc})); const a = b.art.map(x => { let j = iA.get(x[0]); if (j === undefined){ j = V.arts.push({c: x[0], d: x[1], m: x[2]}) - 1; iA.set(x[0], j); } return j; });
        for (let i = 0; i < b.f.length; i += 4){ const d = String(b.dias[b.f[i + 2]]), ym = d.slice(0, 4) + '-' + d.slice(4, 6); let m = iM.get(ym); if (m === undefined){ m = V.meses.push(ym) - 1; iM.set(ym, m); } const k = (c0 + b.f[i]) + ',' + a[b.f[i + 1]] + ',' + m + ',' + w; ac.set(k, (ac.get(k) || 0) + b.f[i + 3]); } });
      ac.forEach((v, k) => { k.split(',').forEach(x => V.f.push(+x)); V.f.push(v); });
      sumarVentas(M, V, c => M.vcs.has(c.vc));
    }
  }
  function ponerDias(M){   // después de tener clientes y productos: compras de cada cliente por fecha
    if (!M._bajo) return; const ia = new Map(M.arts.map((a, i) => [a.c, i]));
    M._bajo.forEach(([vc, b]) => { const a = b.art.map(x => { let j = ia.get(x[0]); if (j === undefined){ j = M.arts.push({c: x[0], d: x[1], m: x[2]}) - 1; ia.set(x[0], j); } if (!M.arts[j].m) M.arts[j].m = x[2]; return j; }), c = b.cli.map(x => { let o = M.porCod.get(x[0]); if (!o && M.diaInfo.cubre.indexOf(vc) >= 0){ o = {id: x[0], n: limpiar(x[1]), cod: x[0], ciu: titulo(x[3] || ''), pm: (x[2].match(/^[\d.]+/) || [''])[0], lp: '', v: [{vc, dias: []}], vc, sinRuta: true}; M.cli.set(o.id, o); M.porCod.set(x[0], o); } return o; }), f = b.dias.map(d => { d = String(d); return d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6); });
      for (let i = 0; i < b.f.length; i += 4){ const x = c[b.f[i]]; if (!x) continue; if (!M.dia.has(x.id)) M.dia.set(x.id, []); M.dia.get(x.id).push([f[b.f[i + 2]], a[b.f[i + 1]], b.f[i + 3]]); } });
    // mes en curso (TR1): lo facturado por día es más nuevo que el Excel de promedio
    const ym = M.hoy.slice(0, 7), mi = M.meses.indexOf(ym);
    if (M.app === 'TR1' && !M.diaInfo.completa && mi >= 0){
      M.dia.forEach((l, id) => { const cl = M.cli.get(id), parcial = !cl || !cl.v.some(v => M.diaInfo.cubre.indexOf(v.vc) >= 0), s = new Map(); l.forEach(x => { if (x[0].startsWith(ym)) s.set(x[1], (s.get(x[1]) || 0) + x[2]); }); if (!s.size) return; if (!M.ven.has(id)) M.ven.set(id, []); const f = M.ven.get(id); s.forEach((v, a) => { const viejas = f.filter(y => y[0] === a && y[1] === mi); if (parcial) v = Math.max(v, viejas.reduce((t, y) => t + y[2], 0)); viejas.forEach(y => f.splice(f.indexOf(y), 1)); f.push([a, mi, v]); }); });
      M.sumaDia = true;
    }
    delete M._bajo;
  }
  function ordenarMeses(M){
    const ord = M.meses.map((m, i) => [m, i]).sort((a, b) => a[0] < b[0] ? -1 : 1), de = []; ord.forEach(([, i], j) => de[i] = j);
    M.meses = ord.map(x => x[0]); M.ven.forEach(r => r.forEach(x => x[1] = de[x[1]]));
    const pv = new Map(); M.porVend.forEach((v, k) => { const [vc, i] = k.split('|'); pv.set(vc + '|' + M.meses[de[+i]], v); }); M.porVend = pv;
  }
  function ponerMaestro(M, mae){ if (!mae) return; Object.keys(mae).forEach(k => { const x = M.porCod.get(k); if (!x) return; const o = mae[k]; ['dir', 'ruc', 'correo', 'canal', 'zona', 'razon'].forEach(q => { if (o[q]) x[q] = q === 'razon' ? o[q].replace(/^\d+\s*-\s*/, '') : o[q]; }); x.tel = [o.tel1, o.tel2].filter((t, i, a) => t && /\d{6}/.test(t) && a.indexOf(t) === i); }); }

  // =====================================================================
  //  TR1
  // =====================================================================
  async function cargarTR1(paso){
    const R = window.RUTEO, M = nuevo(), hoy = new Date();
    M.app = 'TR1'; M.rol = R.modo; M.hoy = iso(hoy); M.persona = ['vendedor', 'vendedores']; M.porCod = new Map();
    const num = vc => String(vc).replace(/\D/g, '');
    const mias = R.carteras.filter(c => R.modo === 'vendedor' ? (c.vc === R.vendedor.vc || (num(c.vc) === num(R.vendedor.vc) && R.isMixto(c))) : R.modo === 'supervisor' ? c.sup === R.miSup || R.carteras.some(o => o.sup === R.miSup && num(o.vc) === num(c.vc)) : true);
    M.quien = R.modo === 'vendedor' ? titulo(R.vendedor.vn) : R.modo === 'supervisor' ? titulo(R.nombreSup(R.miSup)) : '';
    M.vcs = new Set(mias.map(c => c.vc));
    R.sups.forEach(s => { if (mias.some(c => c.sup === s.k)) M.sups[s.k] = {n: titulo(R.nombreSup(s.k) || ''), z: s.p}; });
    mias.forEach(c => {
      if (/^AR/.test(c.vc) && mias.some(o => o !== c && /^T/.test(o.vc) && num(o.vc) === num(c.vc))) c = Object.assign({}, c, {vc: mias.find(o => /^T/.test(o.vc) && num(o.vc) === num(c.vc)).vc, _ar: true});
      if (!c._ar) M.vendedores.push({vc: c.vc, n: titulo(c.vn), z: titulo(c.vz), sup: c.sup, vac: R.isVacante(c)});
      c.cl.forEach((cl, i) => {
        const cod = cl[6] || '', ali = cl[9] || '', dias = String(cl[3] || '').split(',').map(d => DN[d.trim()]).filter(Boolean);
        let x = (ali && M.porCod.get(ali)) || (cod && M.porCod.get(cod));
        if (!x && !cod) x = [...M.cli.values()].find(o => nrm(o.n) === nrm(limpiar(cl[2])) && o.vc === c.vc);
        if (!x){
          x = {id: ali || cod || 'n:' + c.vc + nrm(cl[2]), n: limpiar(cl[2]), cod, ali, ciu: titulo(cl[0]), pm: String(cl[8] || ''), lp: String(cl[7] || ''), gps: cl[4] && cl[5] ? [cl[4], cl[5]] : null, top: !!cl._top, v: [], vc: c.vc, _cl: cl, _c: c};
          M.cli.set(x.id, x);
        }
        if (cod) M.porCod.set(cod, x); if (ali) M.porCod.set(ali, x);
        if (!x.gps && cl[4] && cl[5]) x.gps = [cl[4], cl[5]]; if (!x.pm && cl[8]) x.pm = String(cl[8]); if (!x.lp && cl[7]) x.lp = String(cl[7]); if (cl._top) x.top = true;
        let v = x.v.find(o => o.vc === c.vc); if (!v){ v = {vc: c.vc, dias: []}; x.v.push(v); }
        dias.forEach(d => { if (!v.dias.includes(d)) v.dias.push(d); }); v.dias.sort();
      });
    });
    const A = window.Archivos, buscar = (t, n) => conTope(A.buscar(t, n), 40000).then(x => x || []);
    paso('Leyendo las compras de cada cliente…', .12);
    const [fp] = await buscar('promedio', 1), [fv] = await buscar('ventas', 1);
    const entra = c => M.vcs.has(c.vc) || (R.modo === 'jefatura');
    const fs = [fp, fv].filter(Boolean).sort((a, b) => (b.fecha || 0) - (a.fecha || 0));
    await conTope(cargarDias(M), 60000);
    for (const f of M.meses.length ? [] : fs){
      if (f !== fs[0] && f.fecha && fs[0].fecha && M.meses.length) continue;   // el más nuevo ya trajo los meses
      try { const V = await leerGuardado('ventas|' + f.sha, () => A.bajar(f), 'ventas'); if (V){ sumarVentas(M, V, entra); M.archVentas = f.nombre; M.fVentas = f.fecha && iso(f.fecha); } } catch (e){ console.warn('IA ventas', e); }
    }
    ordenarMeses(M); ponerDias(M); if (!M.meses.length) M.avisos.push('No pude leer las compras por producto.');
    paso('Sumando visitas y pedidos…', .5);
    await conTope(window.Visitas.asegurar(), 60000);
    if (window.Potencial){ await conTope(window.Potencial.cargar(), 60000); if (window.Potencial.listo){ M.fuenteMes = window.Potencial.fuente(); M.mesHoy = M.hoy.slice(0, 7); M.cli.forEach(x => { const c = x.cod || x.ali; if (c) x.mes = window.Potencial.ventaDe(x.ali && !window.Potencial.ventaDe(c) ? x.ali : c); }); } }
    const fe = window.Visitas.fechas();
    if (fe.length){
      M.visDesde = fe[0]; M.visHasta = fe[fe.length - 1];
      const cs = R.carteras.filter(c => M.vcs.has(c.vc) && !/^AR/.test(c.vc)), ex = window.Visitas.exportar(cs, fe[0], fe[fe.length - 1]);
      M.visDias = ex.dias;
      ex.det.forEach(r => {
        const x = M.porCod.get(r.cl[6]); if (!x) return;
        const e = r.est === 'Visitado' ? 'V' : r.est === 'No visitado' ? 'N' : /otro/.test(r.est) ? 'O' : /^Fuera/.test(r.est) ? 'F' : 'C';
        if (!M.vis.has(x.id)) M.vis.set(x.id, []); M.vis.get(x.id).push([r.d, e, r.h1 || '', r.h2 || '', r.venta || 0, r.c.vc]);
      });
    } else M.avisos.push('No pude leer las visitas.');
    if (R.modo !== 'vendedor' && A.porMes && window.filasLibro){
      const leer = async buf => {
        const L = await window.filasLibro(buf), out = [];
        for (const sn of L.SheetNames){ const rows = L.filas[sn] || []; for (let i = 0; i < Math.min(rows.length, 30); i++){
          const h = (rows[i] || []).map(nrm), cP = h.indexOf('spv'), cS = h.findIndex(x => x.includes('subcliente')), cD = h.findIndex(x => x === 'date' || x === 'fecha'), cI = h.findIndex(x => /fecha ini|^primera/.test(x)); if (cP < 0 || cS < 0 || cD < 0) continue;
          rows.slice(i + 1).forEach(r => { const m = String(r[cS] || '').match(/^\s*(\d+)\s*-\s*(\d+)/), s = String(r[cP] || '').match(/\(([A-Z]{2}\d{2})\)/); if (!m || !s || typeof r[cD] !== 'number') return; const d = new Date(Math.round((Math.floor(r[cD]) - 25569) * 864e5)); const t = cI >= 0 && typeof r[cI] === 'number' ? Math.round((r[cI] % 1) * 1440) : null; out.push({d: d.toISOString().slice(0, 10), c: m[1] + '-' + m[2], s: s[1], h: t == null ? '' : p2(Math.floor(t / 60)) + ':' + p2(t % 60)}); });
          return out; } }
        return out;
      };
      const r = await conTope(A.porMes('supervisores', leer, 3, 'ia1'), 40000);
      if (r) r.regs.forEach(g => { const x = M.porCod.get(g.c); if (!x) return; if (!M.visS.has(x.id)) M.visS.set(x.id, []); const l = M.visS.get(x.id); if (!l.some(y => y[0] === g.d && y[1] === g.s)) l.push([g.d, g.s, g.h]); });
    }
    paso('Precios y stock…', .78);
    if (window.Precios && window.Precios.lista){ await conTope(window.Precios.asegurar(), 60000); (window.Precios.lista() || []).forEach(p => M.precios[p.cod] = {d: p.desc, r: p.ref, b: p.barra, m: p.marca || '', p: p.precios}); }
    if (window.Stock){ await conTope(window.Stock.cargar(), 30000); if (window.Stock.listo){ M.stock = {}; Object.keys(window.Stock.actual).forEach(k => M.stock[k] = window.Stock.actual[k][0]); M.stockMin = window.Stock.minimo; M.fStock = window.Stock.fecha && iso(window.Stock.fecha); } }
    if (!Object.keys(M.precios).length) M.avisos.push('No pude leer las listas de precios.'); if (!M.stock) M.avisos.push('No pude leer el stock.');
    paso('Fichas, fotos y bajas…', .92);
    const F = window.Fotos;
    if (F && F.cargar){ await conTope(F.cargar(), 12000); M.gestion = F.gestion() || []; M.fotos = F.todasFotos() || []; M.compe = F.todasCompe() || []; M.anom = (F.anomalias() || []).filter(r => M.vcs.has(r.Vendedor)); if (!F.listo()) M.avisos.push('No pude traer las fichas y fotos de Google (sin conexión).'); }
    if (window.Bajas){ await conTope(window.Bajas.cargar(), 10000); M.cli.forEach(x => { if (!x._cl) return; const b = window.Bajas.estadoDe(x.vc, x.cod); if (b) x.baja = {e: b.Estado, f: b.Fecha, m: b.Motivo, com: b.Comentario || ''}; }); }
    // marcas foco: surtido que le corresponde por PM
    if (window.MARCAS_FOCO){ const MF = window.MARCAS_FOCO; M.foco = MF.cats.map(c => ({m: c.m, n: c.n, ubic: c.ubic, part: c.part, crit: c.crit, skus: c.skus.map(s => ({c: s, d: (MF.sku[s] || {}).d || '', pm: (MF.sku[s] || {}).pm || {}, g: (MF.sku[s] || {}).g || {}}))})); M.focoAntes = {}; M.cli.forEach(x => { const d = MF.cli[x.cod] || MF.cli[x.ali]; if (d) M.focoAntes[x.id] = d.b; }); }
    // datos de contacto (si el padrón los trae)
    const [fm] = await buscar('padron', 1); if (fm) try { ponerMaestro(M, await leerGuardado('maestro|' + fm.sha, () => A.bajar(fm), 'maestro')); } catch (e){}
    paso('Listo', 1);
    return M;
  }

  // =====================================================================
  //  TM2
  // =====================================================================
  async function cargarTM2(paso){
    const T = window.TM2, S = T.sesion(), D = T.datos(), reps = T.visibles(), M = nuevo();
    M.app = 'TM2'; M.hoy = iso(new Date()); M.rol = S.rol === 'rep' ? 'vendedor' : S.rol === 'sup' ? 'supervisor' : 'jefatura'; M.persona = ['repositor', 'repositores']; M.porCod = new Map(); M.quien = S.rol === 'gen' ? '' : T.nombre();
    M.vcs = new Set(reps.map(p => p.vc));
    Object.keys(SUPERVISORAS).forEach(k => { if (reps.some(p => p.sup === k)) M.sups[k] = {n: SUPERVISORAS[k].nombre, z: SUPERVISORAS[k].zona}; });
    const codDe = k => (String(k).match(/^c:(.*)$/) || [])[1];
    reps.forEach(p => {
      M.vendedores.push({vc: p.vc, n: p.nombre, z: p.zona, sup: p.sup, vac: /vacante/i.test(p.nombre)});
      p.cl.forEach(c => {
        const cods = c.k.map(codDe).filter(Boolean); let x = cods.map(k => M.porCod.get(k)).find(Boolean);
        if (!x){ x = {id: cods[cods.length - 1] || c.k[0], n: limpiar(c.nombre), cod: c.cod || cods[0] || '', ali: cods[1] || '', ciu: c.ciudad, pm: c.pm || '', lp: c.lp || '', gps: c.gps, v: [], vc: p.vc, _r: c, _p: p}; M.cli.set(x.id, x); }
        cods.concat(c.cod || []).forEach(k => M.porCod.set(k, x));
        if (!x.gps && c.gps) x.gps = c.gps; if (!x.lp && c.lp) x.lp = c.lp; if (!x.pm && c.pm) x.pm = c.pm;
        let v = x.v.find(o => o.vc === p.vc); if (!v){ v = {vc: p.vc, dias: []}; x.v.push(v); } c.dias.forEach(d => { if (d && !v.dias.includes(d)) v.dias.push(d); }); v.dias.sort();
      });
      // visitas
      const hm = m => m == null ? '' : p2(Math.floor(m / 60)) + ':' + p2(m % 60);
      p.dias.forEach((dm, f) => {
        const wd = new Date(+f.slice(0, 4), +f.slice(5, 7) - 1, +f.slice(8)).getDay(), curso = f === M.hoy && new Date().getHours() < 17;
        dm.forEach((v, k) => { const x = v.c && M.porCod.get(v.c.k.map(codDe).filter(Boolean).pop()) || (v.c && M.cli.get(v.c.k[0])); if (!x) return; if (!M.vis.has(x.id)) M.vis.set(x.id, []); M.vis.get(x.id).push([f, v.c.dias.has(wd) ? 'V' : 'O', hm(v.e), v.s != null ? hm(v.s) : '', 0, p.vc]); });
        if (!curso) p.cl.forEach(c => { if (!c.dias.has(wd) || dm.has(c.sub)) return; const x = M.porCod.get(c.k.map(codDe).filter(Boolean).pop()); if (!x) return; if (!M.vis.has(x.id)) M.vis.set(x.id, []); M.vis.get(x.id).push([f, 'N', '', '', 0, p.vc]); });
      });
    });
    const fs = [...new Set(D.marcas.map(m => m.f))].sort(); M.visDias = fs; M.visDesde = fs[0]; M.visHasta = fs[fs.length - 1];
    M.vis.forEach(l => l.sort((a, b) => a[0] < b[0] ? -1 : 1));
    const baja = n => async () => { let r = await fetch('datos/' + encodeURIComponent(n), {cache: 'force-cache'}); if (!r.ok) r = await fetch('datos/' + encodeURIComponent(n), {cache: 'reload'}); return r.ok ? r.arrayBuffer() : null; };
    const sello = n => { try { const l = JSON.parse(localStorage.getItem('tm2_lista') || '[]').find(x => x.name === n); return l ? l.sha : n; } catch (e){ return n; } };
    paso('Leyendo las compras de cada cliente…', .15);
    await conTope(cargarDias(M), 60000);
    if (D.archivos.ventas && !M.meses.length) try { const V = await leerGuardado('ventas|' + sello(D.archivos.ventas), baja(D.archivos.ventas), 'ventas'); sumarVentas(M, V, c => M.vcs.has(c.vc)); M.archVentas = D.archivos.ventas; } catch (e){ console.warn('IA ventas', e); }
    ordenarMeses(M); ponerDias(M); if (!M.meses.length) M.avisos.push('No pude leer las compras por producto.');
    if (D.archivos.clientes) try { ponerMaestro(M, await leerGuardado('maestro|' + sello(D.archivos.clientes), baja(D.archivos.clientes), 'maestro')); } catch (e){}
    paso('Precios y stock…', .7);
    const P = window.Precios;
    if (P && P.asegurar){ await conTope(P.asegurar(), 60000); (P.lista() || []).forEach(p => M.precios[p.cod] = {d: p.desc, r: p.ref, b: p.barra || '', m: p.marca || '', p: p.precios}); const s = P.stock(); await conTope(s.cargar(), 30000); if (s.listo){ M.stock = Object.assign({}, s.actual); M.stockMin = s.minimo; M.fStock = String(s.fecha || '').slice(0, 10); } }
    if (!Object.keys(M.precios).length) M.avisos.push('No pude leer las listas de precios.'); if (!M.stock) M.avisos.push('No pude leer el stock.');
    if (window.Ficha && window.Ficha.datosCliente) M.cli.forEach(x => { if (!x._r) return; const d = window.Ficha.datosCliente(x._r); if (!d) return; x.oferta = {amp: d.amp.map(g => ({n: g.nom, s: g.falta.map(a => a.cod)})), ing: d.ing.map(g => ({n: titulo(g.marca), s: g.skus.map(a => a.cod)}))}; (d.amp.concat(d.ing)).forEach(g => (g.req || g.skus).forEach(a => { if (!M.precios[a.cod]) M.precios[a.cod] = {d: a.desc, r: a.ref, b: a.barra, m: a.marca, p: {}}; })); });
    paso('Fichas y fotos…', .9);
    if (window.Ficha && window.Ficha.historial){ const par = S.rol === 'rep' ? {repositor: S.id} : {sup: 'TODOS'}; const g = await conTope(window.Ficha.historial(par), 12000); if (g) M.gestion = g.filter(r => M.vcs.has(r.Repositor)).map(r => Object.assign({Vendedor: r.Repositor}, r)); }
    if (window.Fotos && window.Fotos.cargar){ await conTope(window.Fotos.cargar(), 10000); M.anom = (window.Fotos.anomalias() || []).filter(r => M.vcs.has(r.Vendedor)); }
    paso('Listo', 1);
    return M;
  }

  window.IADatos = {cargar: paso => window.TM2 ? cargarTM2(paso) : cargarTR1(paso)};
})();

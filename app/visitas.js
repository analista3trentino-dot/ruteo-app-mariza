// =====================================================================
//  VISITAS (supervisores ven a su equipo; cada vendedor ve solo las suyas)
// ---------------------------------------------------------------------
//  Cada mañana: exportá del sistema el Excel de marcaciones de visitas
//  (desde el día 1 del mes hasta ayer) y subilo a GitHub (página principal,
//  Agregar archivo > Subir archivos) con el nombre que traiga.
//  La app reconoce sola cuál es el Excel de visitas más nuevo.
//
//  El Excel necesita las columnas: Cartera, Subcliente (o Cliente) y
//  Date (o Fecha). Opcionales: Nombre, Primera marcación, Última marcación.
// =====================================================================

const CARPETA_VISITAS = '';   // '' = página principal del repositorio
const ARCHIVO_VISITAS = 'datos/visitas.xlsx';   // respaldo: si no hay carpeta, busca este archivo


// ---------------------------------------------------------------------
//  NO MODIFICAR DESDE AQUÍ
// ---------------------------------------------------------------------
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const norm = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const CODE_RX = /^\s*(\d+)\s*-\s*(\d+)\s*-\s*/;
  const nameKey = s => norm(String(s || '').replace(CODE_RX, '')).replace(/[^a-z0-9]+/g, ' ').trim();
  const pad = n => String(n).padStart(2, '0');
  const toISO = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const fromISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const wday = s => fromISO(s).getDay();
  const fmt = n => Number(n).toLocaleString('es-PY');
  const pct = (a, b) => b ? Math.round(a / b * 100) : null;
  const tono = p => p === null ? '' : p >= 90 ? 'good' : p >= 70 ? 'mid' : 'bad';
  const DIAS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  const DIAS_C = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
  const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','setiembre','octubre','noviembre','diciembre'];
  const DAYMAP = {Lun:1, Mar:2, 'Mié':3, Jue:4, Vie:5, 'Sáb':6};
  const TODAY = toISO(new Date());
  const largo = d => { const x = fromISO(d); return `${DIAS[x.getDay()]} ${x.getDate()} de ${MESES[x.getMonth()]}`; };
  const corto = d => d.slice(8, 10) + '/' + d.slice(5, 7);
  // Semanas: de lunes a sábado. lunesDe('2026-10-29') = '2026-10-26'; semNum = número de semana del año
  const lunesDe = d => { const x = fromISO(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return toISO(x); };
  const semNum = d => { const x = fromISO(d); x.setDate(x.getDate() + 3 - ((x.getDay() + 6) % 7)); const e = new Date(x.getFullYear(), 0, 4); return 1 + Math.round(((x - e) / 864e5 - 3 + ((e.getDay() + 6) % 7)) / 7); };
  const diasSem = l => DATES.filter(d => lunesDe(d) === l);

  // Semana completa de lunes a sábado (aunque todavía no haya datos de todos los días)
  const finSemC = l => { const x = fromISO(l); x.setDate(x.getDate() + 5); return toISO(x); };
  const dmC = s => +s.slice(8) + '/' + +s.slice(5, 7);
  const rangoSemC = l => { const a = fromISO(l), b = fromISO(finSemC(l)); return a.getMonth() === b.getMonth() ? `lunes ${a.getDate()} al sábado ${b.getDate()} de ${MESES[b.getMonth()]}` : `lunes ${a.getDate()} de ${MESES[a.getMonth()]} al sábado ${b.getDate()} de ${MESES[b.getMonth()]}`; };
  const rangoSem = l => { const ds = diasSem(l); if (!ds.length) return ''; const a = fromISO(ds[0]), b = fromISO(ds[ds.length - 1]); return a.getMonth() === b.getMonth() ? `${a.getDate()} al ${b.getDate()} de ${MESES[b.getMonth()]}` : `${a.getDate()} de ${MESES[a.getMonth()]} al ${b.getDate()} de ${MESES[b.getMonth()]}`; };
  const mesNombre = m => { const n = MESES[+m.slice(5, 7) - 1]; return n.charAt(0).toUpperCase() + n.slice(1); };

  // --- Lectura del Excel ---
  function aISO(v){
    if (v == null || v === '') return null;
    if (typeof v === 'number'){ const dt = new Date(Math.round((Math.floor(v) - 25569) * 86400000)); return dt.getUTCFullYear() + '-' + pad(dt.getUTCMonth() + 1) + '-' + pad(dt.getUTCDate()); }
    if (v instanceof Date) return toISO(v);
    const s = String(v).trim();
    let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return m[1] + '-' + pad(m[2]) + '-' + pad(m[3]);
    m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/); if (m){ const y = m[3].length === 2 ? '20' + m[3] : m[3]; return y + '-' + pad(m[2]) + '-' + pad(m[1]); }
    return null;
  }
  function aHora(v){
    if (v == null || v === '') return '';
    if (typeof v === 'number'){ const s = Math.round((v - Math.floor(v)) * 86400); return pad(Math.floor(s / 3600) % 24) + ':' + pad(Math.floor(s % 3600 / 60)); }
    const m = String(v).match(/(\d{1,2}):(\d{2})/); return m ? pad(m[1]) + ':' + m[2] : '';
  }
  async function procesar(XLSX, buf){
    const L = await window.filasLibro(buf);   // se lee en segundo plano: la pantalla no se congela
    for (const sn of L.SheetNames){
      const rows = L.filas[sn] || [];
      for (let i = 0; i < Math.min(rows.length, 40); i++){
        const h = (rows[i] || []).map(x => norm(x).replace(/[^a-z0-9]+/g, ' ').trim());
        let cS = h.findIndex(x => x === 'subcliente' || x === 'cliente'); if (cS < 0) cS = h.findIndex(x => x.includes('subcliente'));
        let cC = h.indexOf('cartera'); if (cC < 0) cC = h.findIndex(x => /^cod vendedor/.test(x)); if (cC < 0) cC = h.findIndex(x => x === 'vendedor');
        const cD = h.findIndex(x => x === 'date' || x === 'fecha');
        if (cS < 0 || cC < 0 || cD < 0) continue;
        const c1 = h.findIndex(x => x.startsWith('primera') || x.startsWith('minhora')), c2 = h.findIndex(x => x.startsWith('ultima') || x.startsWith('maxhora'));
        const cP = h.findIndex(x => x === 'cod persona'), cN = h.findIndex(x => x === 'nombre' || x === 'nombre vendedor');
        const cM = h.findIndex(x => x.startsWith('monto venta')), cV = h.findIndex(x => x.startsWith('cant clientes con ventas'));
        const out = [];
        for (let k = i + 1; k < rows.length; k++){
          const r = rows[k]; if (!r) continue;
          const vtxt = String(r[cC] == null ? '' : r[cC]).trim().toUpperCase(), sub = String(r[cS] == null ? '' : r[cS]).trim(), d = aISO(r[cD]);
          const vc = (vtxt.match(/\b((?:TR|TM|AR)\d{4})\b/) || [])[1] || vtxt;
          if (!vc || !sub || !d) continue;
          const m = sub.match(CODE_RX);
          out.push({vc, emp: /^AR/.test(vc) ? 'A' : 'T', nom: cN >= 0 && r[cN] != null ? String(r[cN]).trim() : '', p: cP >= 0 && r[cP] != null ? String(r[cP]).trim() : '', code: m ? m[1] + '-' + m[2] : '', name: sub.replace(CODE_RX, '').trim(), d, h1: c1 >= 0 ? aHora(r[c1]) : '', h2: c2 >= 0 ? aHora(r[c2]) : '', v: cM >= 0 ? (+r[cM] || 0) : 0, cv: cV >= 0 ? (+r[cV] || 0) : 0});
        }
        if (out.length) return out;
      }
    }
    return null;
  }
  let usado = null, usadoApolo = null, usados = [], vacios = [];   // archivos de visitas que se están mostrando
  async function leer(){
    if (!window.cargarExcelLib) throw new Error('Falta excel.js');
    const XLSX = await window.cargarExcelLib();
    // 1) Los Excel de visitas (con cualquier nombre): cada mes del más nuevo que lo trae
    if (window.Archivos && window.Archivos.porMes){
      try {
        const r = await window.Archivos.porMes('visitas', buf => procesar(XLSX, buf), 3, 'v2');
        if (r.regs.length){
          usados = r.usados; usado = r.usados[0];
          // + marcaciones por Apolo de los vendedores mixtos (si se subió ese Excel)
          try {
            const ra = await window.Archivos.porMes('apolo', buf => procesar(XLSX, buf), 3, 'v2');
            if (ra.regs.length){ usadoApolo = ra.usados[0]; ra.regs.forEach(x => x.emp = 'A'); return r.regs.concat(ra.regs); }
          } catch(e){}
          return r.regs;
        }
      } catch(e){}
    }
    // 2) Respaldo: visitas.xlsx en la raíz
    const r = await fetch(ARCHIVO_VISITAS, {cache: 'no-cache'});
    if (!r.ok) throw new Error('Todavía no se subió ningún Excel de visitas');
    const regs = await procesar(XLSX, await r.arrayBuffer());
    if (!regs) throw new Error('El Excel de visitas no tiene las columnas Cartera, Subcliente y Date');
    return regs;
  }

  // --- Índice: visitas cruzadas con el ruteo por código (si no hay código, por nombre) ---
  let estado = 'sin-cargar', error = '', R = null;
  let DATES = [], porCartera = new Map(), fuera = new Map(), huerfanas = new Set(), VMES = null;
  const HOYV = (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();
  let EN_CURSO = '';                     // último día exportado a medias (todavía en curso)
  let marcasCartera = new Map();         // cartera -> Map(mes -> cantidad de marcaciones)
  let ULT_T = '', ULT_A = '';
  const NUEVO = '9999-12-31';
  let inicioCart = new Map();            // cartera -> primer día con marcaciones de su vendedor actual
  const inicioDe = c => inicioCart.get(c.vc) || (DATES[0] ? NUEVO : '');   // sin ninguna marcación: vendedor nuevo            // último día con marcaciones de Trentino / de Apolo
  let apoloMes = new Set();              // meses que traen marcaciones por Apolo (vendedores mixtos)
  let apoloCart = new Set();             // carteras con marcaciones por Apolo
  let gemelos = new Map();               // cartera -> {gem: Map(índice repetido -> índice que queda), dias: Map(índice -> días de visita)}
  const esGemelo = (c, i) => { const g = gemelos.get(c.vc); return !!(g && g.gem.has(i)); };
  const diasDe = (c, i, cl) => { const g = gemelos.get(c.vc); return g && g.dias.has(i) ? [...g.dias.get(i)] : sched(cl); };
  const isMix = c => (typeof MIXTOS !== 'undefined' && MIXTOS.includes(c.vc)) || apoloCart.has(c.vc);
  // Día todavía en curso: el de hoy antes de las 17 h, o un último día con muy pocas marcaciones
  const enCurso = d => (d === TODAY && new Date().getHours() < 17) || d === EN_CURSO;
  function indexar(regs){
    const RU = window.RUTEO;
    const carts = RU.carteras;
    const days = new Set(), porDia = new Map();
    porCartera = new Map(); fuera = new Map(); huerfanas = new Set(); marcasCartera = new Map(); apoloMes = new Set(); apoloCart = new Set(); gemelos = new Map();
    const rutaDe = new Map();
    carts.forEach(c => {
      const byCode = new Map(), byName = new Map();
      // Mismo local cargado dos veces en el ruteo (vendedores mixtos): "12485-494 COMERCIAL SAN VICENTE (3111-1)"
      // y "3111-1 COMERCIAL SAN VICENTE". Se toman como UN solo cliente: la visita a cualquiera de los dos cuenta.
      const por6 = new Map(), gem = new Map(), dias = new Map();
      c.cl.forEach((cl, i) => { if (cl[6] && !por6.has(cl[6])) por6.set(cl[6], i); });
      c.cl.forEach((cl, i) => { const j = cl[9] && cl[9] !== cl[6] ? por6.get(cl[9]) : undefined; if (j !== undefined && j !== i && !gem.has(i) && !gem.has(j)) gem.set(j, i); });
      const canon = i => gem.has(i) ? gem.get(i) : i;
      c.cl.forEach((cl, i) => { const k = canon(i), s = dias.get(k) || new Set(); sched(cl).forEach(w => s.add(w)); dias.set(k, s); });
      gemelos.set(c.vc, {gem, dias});
      c.cl.forEach((cl, i) => { const k = canon(i); if (cl[6] && !byCode.has(cl[6])) byCode.set(cl[6], k); if (cl[9] && !byCode.has(cl[9])) byCode.set(cl[9], k); const n = nameKey(cl[2]); if (!byName.has(n)) byName.set(n, k); });
      rutaDe.set(c.vc.toUpperCase(), {c, byCode, byName});
      porCartera.set(c.vc, new Map());   // índice de cliente -> Map(fecha -> [h1,h2])
      fuera.set(c.vc, new Map());        // clave -> {name, code, dias:Map}
    });
    // Vendedores mixtos: lo que marcan por Apolo (AR1933) va a su cartera de Trentino (TR1933), por Cod Persona o por número
    const porPersona = new Map(); regs.forEach(r => { if (r.emp === 'T' && r.p && rutaDe.has(r.vc)) porPersona.set(r.p, r.vc); });
    regs.forEach(r => {
      if (r.emp === 'A'){ const n = r.vc.replace(/\D/g, ''); r.vc = (r.p && porPersona.get(r.p)) || ['TR' + n, 'TM' + n].find(x => rutaDe.has(x)) || r.vc; }
      days.add(r.d); if (r.emp !== 'A') porDia.set(r.d, (porDia.get(r.d) || 0) + 1); else apoloMes.add(r.d.slice(0, 7));
      const ru = rutaDe.get(r.vc);
      if (!ru){ huerfanas.add(r.vc); return; }
      if (r.emp === 'A') apoloCart.add(ru.c.vc);
      const mc = marcasCartera.get(ru.c.vc) || new Map(); mc.set(r.d.slice(0, 7), (mc.get(r.d.slice(0, 7)) || 0) + 1); marcasCartera.set(ru.c.vc, mc);
      let i = r.code && ru.byCode.has(r.code) ? ru.byCode.get(r.code) : undefined;
      if (i === undefined && !r.code) i = ru.byName.get(nameKey(r.name));
      // Cada visita viene en dos filas (entrada y salida): se junta en una sola por cliente y día
      const guardar = (map, d) => {
        const p = map.get(d);
        // el monto de venta viene repetido en las filas de entrada y salida: se toma una sola vez (el mayor)
        if (!p) map.set(d, [r.h1, r.h2, r.cv || r.v > 0 ? 1 : 0, r.v || 0, r.emp]);
        else { if (r.h1 && (!p[0] || r.h1 < p[0])) p[0] = r.h1; if (r.h2 && (!p[1] || r.h2 > p[1])) p[1] = r.h2; if (!String(p[4] || '').includes(r.emp)) p[4] = (p[4] || '') + r.emp; if (r.cv || r.v > 0) p[2] = 1; if ((r.v || 0) > p[3]) p[3] = r.v; }
      };
      if (i !== undefined){
        const m = porCartera.get(ru.c.vc); if (!m.has(i)) m.set(i, new Map()); guardar(m.get(i), r.d);
      } else {
        const f = fuera.get(ru.c.vc), k = r.code || nameKey(r.name);
        if (!f.has(k)) f.set(k, {name: r.name, code: r.code, dias: new Map()}); guardar(f.get(k).dias, r.d);
      }
    });
    DATES = [...days].sort();
    // Desde qué día trabaja el vendedor ACTUAL de cada cartera (el nombre de vendedores.js aparece en las marcaciones).
    // Así un vendedor nuevo no figura como que "no visitó" los días anteriores a su ingreso.
    inicioCart = new Map();
    const VN = typeof VENDEDORES !== 'undefined' ? VENDEDORES : {}, palabras = t => new Set(norm(t).replace(/[^a-z ]+/g, ' ').split(/\s+/).filter(w => w.length >= 4));
    const primero = new Map(), conNombre = new Map();
    regs.forEach(r => {
      if (!rutaDe.has(r.vc)) return;
      if (!primero.has(r.vc) || r.d < primero.get(r.vc)) primero.set(r.vc, r.d);
      const nv = VN[r.vc]; if (!r.nom || typeof nv !== 'string' || !nv.trim() || /vacante/i.test(nv)) return;
      const a = palabras(nv); if (![...palabras(r.nom)].some(w => a.has(w))) return;
      if (!conNombre.has(r.vc) || r.d < conNombre.get(r.vc)) conNombre.set(r.vc, r.d);
    });
    // (si el nombre no coincide, por ejemplo por un apodo, se toma la primera marcación de la cartera)
    primero.forEach((d, vc) => inicioCart.set(vc, conNombre.get(vc) || d));
    // Hasta qué día llegan las marcaciones de Trentino y las de Apolo (vendedores mixtos)
    ULT_T = ''; ULT_A = '';
    regs.forEach(r => { if (r.emp === 'A'){ if (r.d > ULT_A) ULT_A = r.d; } else if (r.d > ULT_T) ULT_T = r.d; });
    // Si el Excel se exportó a media mañana, el último día trae muy pocas marcaciones: se muestra "en curso"
    EN_CURSO = '';
    if (DATES.length > 3){
      const u = DATES[DATES.length - 1], w = wday(u);
      const ref = DATES.slice(0, -1).filter(d => (w === 6 ? wday(d) === 6 : wday(d) !== 6 && wday(d) !== 0)).slice(-5).map(d => porDia.get(d)).sort((a, b) => a - b);
      if (ref.length && porDia.get(u) < ref[Math.floor(ref.length / 2)] * 0.25) EN_CURSO = u;
    }
  }
  // Mixtos: si el Excel de Apolo quedó atrás del de Trentino, se avisa (sus visitas por Apolo todavía no están)
  function avisoApolo(yo){
    const RU = window.RUTEO; if (yo && !(RU.vendedor && isMix(RU.vendedor))) return '';
    if (!ULT_A) return '';
    const corto = s => { const d = new Date(s + 'T12:00'); return ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1); };
    if (ULT_A >= ULT_T || (enCurso(ULT_T) && ULT_A >= DATES.filter(d => d < ULT_T).pop())) return `<p class="vs-apolo ok">Mixtos (Apolo): al día, hasta el ${corto(ULT_A)}</p>`;
    return `<p class="vs-apolo">⚠ Mixtos: el Excel de Apolo llega hasta el ${corto(ULT_A)}. Subí el de Apolo para ver sus visitas del ${corto(ULT_T)}.</p>`;
  }
  const sched = cl => String(cl[3] || '').split(',').map(s => DAYMAP[s.trim()]).filter(Boolean);

  // --- Cálculos ---
  // ---- Clientes cerrados (bajas.js): sus visitas se compensan con visitas a clientes de otro día
  //      (o fuera de ruta) de la MISMA semana. Cada visita "de más" tapa una visita del cerrado.
  const cerrDesde = (c, cl) => window.Bajas && cl && cl[6] ? window.Bajas.cerradoDesde(c.vc, cl[6]) : '';
  function compensa(c, ds){
    if (!window.Bajas) return null;
    const vis = porCartera.get(c.vc) || new Map(), cerr = new Map();
    c.cl.forEach((cl, i) => { if (esGemelo(c, i)) return; const f = cerrDesde(c, cl); if (f) cerr.set(i, f); });
    if (!cerr.size) return null;
    const res = {slots: new Map(), ok: new Set(), total: 0, pend: 0};
    const sem = new Map(); ds.forEach(d => { const l = lunesDe(d); if (!sem.has(l)) sem.set(l, []); sem.get(l).push(d); });
    sem.forEach((l_, lun) => {
      const dd = DATES.filter(d => lunesDe(d) === lun && d >= inicioDe(c));   // la semana entera (aunque el rango corte)
      const slots = [], libres = [];
      c.cl.forEach((cl, i) => {
        if (esGemelo(c, i)) return;
        const s = diasDe(c, i, cl), v = vis.get(i) || new Map(), f = cerr.get(i);
        if (f){ dd.forEach(d => { if (d >= f && s.includes(wday(d)) && !v.has(d) && !enCurso(d)) slots.push({i, d}); }); return; }
        const visD = dd.filter(d => v.has(d)), off = visD.filter(d => !s.includes(wday(d)));
        const falto = dd.filter(d => s.includes(wday(d)) && !v.has(d) && !enCurso(d)).length;
        off.slice(Math.min(off.length, falto)).forEach(d => libres.push(d));   // las que no tapan una falta del mismo cliente
      });
      (fuera.get(c.vc) || new Map()).forEach(o => dd.forEach(d => { if (o.dias.has(d)) libres.push(d); }));
      slots.sort((a, b) => a.d < b.d ? -1 : 1);
      slots.forEach(sl => {
        const ok = libres.length > 0; if (ok) libres.shift();
        if (!res.slots.has(sl.i)) res.slots.set(sl.i, []); res.slots.get(sl.i).push({d: sl.d, ok});
        if (ok){ res.ok.add(sl.i + '|' + sl.d); if (ds.includes(sl.d)) res.total++; } else if (ds.includes(sl.d)) res.pend++;
      });
    });
    return res;
  }
  function delDia(c, d){
    if (d < inicioDe(c)) return {si: [], no: [], otro: [], fuera: [], cerr: [], comp: 0, toca: 0, visitas: 0, conVenta: 0, monto: 0, nuevo: true};
    const w = wday(d), vis = porCartera.get(c.vc) || new Map();
    const si = [], no = [], otro = [], cerr = [];
    const CP = compensa(c, [d]);
    c.cl.forEach((cl, i) => {
      if (esGemelo(c, i)) return;
      const hit = vis.has(i) ? vis.get(i).get(d) : null, toca = diasDe(c, i, cl).includes(w), f = cerrDesde(c, cl);
      if (toca && !hit && f && d >= f) cerr.push({cl, ok: !!(CP && CP.ok.has(i + '|' + d))});
      else if (toca) (hit ? si : no).push({cl, hit}); else if (hit) otro.push({cl, hit});
    });
    const comp = cerr.filter(o => o.ok).length;
    const fu = []; (fuera.get(c.vc) || new Map()).forEach(f => { const h = f.dias.get(d); if (h) fu.push({cl: [ '', '', f.name, '', null, null, f.code ], hit: h, fuera: true}); });
    const visitas = si.concat(otro, fu);
    const conVenta = visitas.filter(o => o.hit[2]).length, monto = visitas.reduce((t, o) => t + (o.hit[3] || 0), 0);
    return {si, no, otro, fuera: fu, cerr, comp, toca: si.length + no.length + cerr.length, visitas: visitas.length, conVenta, monto};
  }
  function delMes(c, m){ return delRango(c, DATES.filter(d => d.startsWith(m))); }
  function delRango(c, ds){
    const ini = inicioDe(c); ds = ds.filter(d => d >= ini);
    const vis = porCartera.get(c.vc) || new Map();
    let prog = 0, hechas = 0, enDia = 0, cli = 0, cliVis = 0, otroDia = 0, visitas = 0, conVenta = 0, monto = 0;
    const lista = [];
    c.cl.forEach((cl, i) => {
      if (esGemelo(c, i)) return;
      const s = diasDe(c, i, cl), v = vis.get(i) || new Map();
      let p = 0, a = 0, e = 0; const falto = [];
      ds.forEach(d => {
        const toca = s.includes(wday(d)), hit = v.has(d);
        if (hit){ a++; const x = v.get(d); visitas++; if (x[2]) conVenta++; monto += x[3] || 0; }
        if (toca){
          if (hit){ p++; e++; }
          else if (!enCurso(d)){ p++; falto.push(d); }   // un día en curso no cuenta como falta
        }
      });
      if (!p && !a) return;
      const h = Math.min(a, p);
      prog += p; hechas += h; enDia += e; otroDia += a - e;
      if (p){ cli++; if (a) cliVis++; }
      lista.push({cl, p, a, e, h, falto});
    });
    const fu = []; (fuera.get(c.vc) || new Map()).forEach(f => {
      const ks = [...f.dias.keys()].filter(d => ds.includes(d)); if (!ks.length) return;
      fu.push({name: f.name, code: f.code, n: ks.length});
      ks.forEach(d => { const x = f.dias.get(d); visitas++; if (x[2]) conVenta++; monto += x[3] || 0; });
    });
    // clientes cerrados: las visitas compensadas cuentan como hechas (y el cliente como cubierto)
    let comp = 0, compPend = 0;
    const CP = compensa(c, ds.filter(d => !enCurso(d)));
    if (CP){
      lista.forEach(o => {
        const i = c.cl.indexOf(o.cl), sl = CP.slots.get(i), fc = cerrDesde(c, o.cl); if (!fc || fc > ds[ds.length - 1]) return;   // cerrado después del período: cuenta normal
        o.cerr = true; if (!sl) return;
        const k = sl.filter(x => x.ok && ds.includes(x.d)).length, pn = sl.filter(x => !x.ok && ds.includes(x.d)).length;
        o.comp = k; o.compPend = pn;
        const h2 = Math.min(o.p, o.h + k); hechas += h2 - o.h; comp += h2 - o.h; compPend += pn;
        if (!o.a && k) cliVis++;
        o.h = h2;
      });
    }
    return {prog, hechas, enDia, otroDia, cli, cliVis, lista, fuera: fu, dias: ds.length, visitas, conVenta, monto, comp, compPend};
  }

  // --- Pantalla ---
  const ui = {modo: 'dia', dia: '', mes: '', sem: '', abiertos: new Set()};
  function diaPorDefecto(){
    if (!DATES.length) return '';
    const u = DATES[DATES.length - 1];
    return enCurso(u) && DATES.length > 1 ? DATES[DATES.length - 2] : u;
  }
  const meses = () => [...new Set(DATES.map(d => d.slice(0, 7)))];

  function filaCliente(cl, der, cls, emp){
    return `<div class="vs-cli"><div class="vs-cli-n">${esc(cl[2])}${cl[6] ? ` <span class="ccode">${esc(cl[6])}</span>` : ''}${cl._top ? ' <span class="vs-top">★ top</span>' : ''}${emp && emp.includes('A') ? ` <span class="vs-apolo">${emp.includes('T') ? 'Trentino + Apolo' : 'Apolo'}</span>` : ''}${window.Ultima && window.Ultima.txt(cl[6], cl[9]) ? `<small class="vs-uc">${esc(window.Ultima.txt(cl[6], cl[9]).replace('últ.', 'Últ.'))}</small>` : ''}</div>${der ? `<span class="vs-h ${cls || ''}">${esc(der)}</span>` : ''}</div>`;
  }
  // Horas de un vendedor en un día: jornada (primera a última marcación) y tiempo dentro de clientes
  const aMin = h => { const m = String(h || '').match(/(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; };
  const hmin = m => { m = Math.max(0, Math.round(m)); const h = Math.floor(m / 60); return h ? `${h} h ${pad(m % 60)} min` : `${m} min`; };
  function horasDia(c, d){
    const hits = [];
    (porCartera.get(c.vc) || new Map()).forEach(f => { const x = f.get(d); if (x) hits.push(x); });
    (fuera.get(c.vc) || new Map()).forEach(o => { const x = o.dias.get(d); if (x) hits.push(x); });
    let ini = Infinity, fin = -Infinity, enCli = 0, apolo = 0;
    hits.forEach(x => { const a = aMin(x[0]), b = aMin(x[1]); if (a != null) ini = Math.min(ini, a); if (b != null) fin = Math.max(fin, b); if (a != null && b != null && b > a) enCli += b - a; if (String(x[4] || '').includes('A')) apolo++; });
    return {visitas: hits.length, apolo, ini: isFinite(ini) ? ini : null, fin: isFinite(fin) ? fin : null, jornada: isFinite(ini) && isFinite(fin) && fin > ini ? fin - ini : 0, enCli};
  }
  const hhmm = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
  function horasHtml(hd){
    if (!hd || !hd.visitas) return '';
    return `<div class="vs-horas"><span><b>${hd.ini != null ? hhmm(hd.ini) : '—'} a ${hd.fin != null ? hhmm(hd.fin) : '—'}</b><small>jornada</small></span><span><b>${hmin(hd.jornada)}</b><small>trabajadas</small></span><span><b>${hmin(hd.enCli)}</b><small>en clientes</small></span>${hd.apolo ? `<span><b>${hd.visitas - hd.apolo} + ${hd.apolo}</b><small>Trentino + Apolo</small></span>` : ''}</div>`;
  }
  // Detalle de un vendedor en un día: quién faltó y quién fue visitado
  function detalleDia(x){
    let h = horasHtml(x.horas);
    h += `<div class="vs-sec no">No visitados <b>${x.no.length}</b></div>`;
    h += x.no.length ? x.no.map(o => filaCliente(o.cl)).join('') : `<p class="vs-nada">Visitó a todos los clientes que le tocaban.</p>`;
    h += `<div class="vs-sec si">Visitados <b>${x.si.length}</b><small>Hora</small></div>`;
    // en el orden en que los visitó (del más temprano al más tarde)
    const porHora = (a, b) => String(a.hit[0] || a.hit[1] || '99').localeCompare(String(b.hit[0] || b.hit[1] || '99'));
    h += x.si.length ? x.si.slice().sort(porHora).map(o => filaCliente(o.cl, (o.hit[0] || '') + (o.hit[1] && o.hit[1] !== o.hit[0] ? '–' + o.hit[1] : ''), '', o.hit[4])).join('') : `<p class="vs-nada">Ninguno.</p>`;
    if (x.fuera.length) h += `<div class="vs-sec fu">Fuera de su ruteo <b>${x.fuera.length}</b><small>Hora</small></div>` + x.fuera.slice().sort(porHora).map(o => filaCliente(o.cl, o.hit[0] || '', '', o.hit[4])).join('');
    if (x.otro.length) h += `<p class="vs-nada">Además visitó ${x.otro.length} ${x.otro.length === 1 ? 'cliente' : 'clientes'} de otro día de su ruteo.</p>`;
    if (x.cerr && x.cerr.length){
      h += `<div class="vs-sec ce">Clientes cerrados <b>${x.cerr.length}</b><small>Visita</small></div>`;
      h += x.cerr.map(o => filaCliente(o.cl, o.ok ? 'Compensada' : 'Falta compensar', o.ok ? 'good' : 'mid')).join('');
      h += `<p class="vs-nada">La visita de un cliente cerrado se compensa con una visita a un cliente de otro día (o fuera de ruta) en la misma semana.</p>`;
    }
    return h;
  }
  // Detalle de un vendedor en el mes: clientes sin visita y clientes con visitas de menos
  function detalleMes(x){
    const hm_ = x.horasMes;
    const cab = hm_ && hm_.dias ? `<div class="vs-horas"><span><b>${hm_.dias}</b><small>días trabajados</small></span><span><b>${hmin(hm_.jor / hm_.dias)}</b><small>por día (promedio)</small></span><span><b>${Math.round(hm_.jor / 60)} h</b><small>${ui.modo === 'semana' ? 'en la semana' : 'en el mes'}</small></span><span><b>${hmin(hm_.en / hm_.dias)}</b><small>en clientes por día</small></span></div>` : '';
    return cab + detalleMes_(x);
  }
  function detalleMes_(x){
    const porNombre = (a, b) => String(a.cl[2]).localeCompare(String(b.cl[2]), 'es');
    const cerr = x.lista.filter(o => o.cerr).sort(porNombre), norm_ = x.lista.filter(o => !o.cerr);
    const nunca = norm_.filter(o => o.p && !o.a).sort(porNombre);
    const faltan = norm_.filter(o => o.a && o.h < o.p).sort((a, b) => (b.p - b.h) - (a.p - a.h) || porNombre(a, b));
    const ok = norm_.filter(o => o.p && o.h >= o.p).length;
    let h = `<div class="vs-sec no">Sin ninguna visita <b>${nunca.length}</b></div>`;
    h += nunca.length ? nunca.map(o => filaCliente(o.cl, `0 de ${o.p}`, 'bad')).join('') : `<p class="vs-nada">Todos sus clientes tuvieron al menos una visita.</p>`;
    if (faltan.length){
      h += `<div class="vs-sec ot">Con visitas de menos <b>${faltan.length}</b><small>Hechas</small></div>`;
      h += faltan.map(o => filaCliente(o.cl, `${o.h} de ${o.p}`, 'mid')).join('');
    }
    h += `<p class="vs-nada">${ok} ${ok === 1 ? 'cliente tuvo' : 'clientes tuvieron'} todas sus visitas.</p>`;
    if (cerr.length){
      h += `<div class="vs-sec ce">Clientes cerrados <b>${cerr.length}</b><small>Compensadas</small></div>`;
      h += cerr.map(o => filaCliente(o.cl, `${o.h} de ${o.p}`, o.h >= o.p ? 'good' : 'mid')).join('');
      h += `<p class="vs-nada">${x.comp ? `<b>${x.comp}</b> ${x.comp === 1 ? 'visita compensada' : 'visitas compensadas'} con clientes de otro día o fuera de ruta.` : ''}${x.compPend ? ` Le ${x.compPend === 1 ? 'falta compensar 1 visita' : 'faltan compensar ' + x.compPend + ' visitas'}.` : ''}</p>`;
    }
    return h;
  }

  function pintar(){
    const box = $('visitasView'); if (!box) return;
    const RU = window.RUTEO;
    if (estado !== 'ok'){
      box.innerHTML = `<div class="vs-wrap"><div class="tv-state">${estado === 'cargando' ? '<b>Cargando visitas…</b>'
        : `<b>Todavía no hay visitas para mostrar</b><span>Falta subir a GitHub el Excel de marcaciones.</span>`}</div></div>`;
      return;
    }
    if (!DATES.length){ box.innerHTML = `<div class="vs-wrap"><div class="tv-state"><b>El archivo de visitas está vacío</b></div></div>`; return; }
    // Al abrir: el mes más nuevo (si empezó un mes, se ve el mes nuevo) y su último día completo
    if (!ui.dia){ const ult = DATES[DATES.length - 1], ds = DATES.filter(d => d.startsWith(ult.slice(0, 7)) && !enCurso(d)); ui.dia = ds.length ? ds[ds.length - 1] : ult; }
    if (!ui.mes) ui.mes = ui.dia.slice(0, 7);
    // semanas del mes elegido (una semana que cruza de mes aparece en los dos)
    const SEMS = [...new Set(DATES.map(lunesDe))].slice(-10);   // todas las semanas (de lunes a sábado), sin cortar por mes
    if (!SEMS.includes(ui.sem)) ui.sem = SEMS.includes(lunesDe(ui.dia)) ? lunesDe(ui.dia) : SEMS[SEMS.length - 1] || '';
    const esSem = ui.modo === 'semana';
    const DSEM = esSem ? diasSem(ui.sem) : [];
    const spv = RU.getSpv(), yo = RU.vendedor;
    const delSup = yo ? RU.carteras.filter(c => c.vc === yo.vc)
      : RU.carteras.filter(c => !/^AR/i.test(c.vc) && (spv === 'TODOS' || spv === 'MIXTOS' || c.sup === spv));
    // Solo carteras con vendedor activo: las vacantes (según vendedores.js) no se muestran ni suman
    const vacantes = yo ? [] : delSup.filter(c => RU.isVacante(c));
    const carts = yo ? delSup : delSup.filter(c => !RU.isVacante(c));
    const esDia = ui.modo === 'dia';

    // Carteras sin ninguna marcación en el mes (vacantes) no se cuentan
    const mesesSem = [...new Set(DSEM.map(d => d.slice(0, 7)))];
    const conMarcas = c => { const mc = marcasCartera.get(c.vc) || new Map(); return esSem ? mesesSem.some(m => mc.get(m)) : !!mc.get(ui.mes); };
    const filas = carts.filter(conMarcas).map(c => {
      if (esDia){ const x = delDia(c, ui.dia); x.horas = horasDia(c, ui.dia); return {c, x, a: x.si.length + x.comp, b: x.toca}; }
      const x = esSem ? delRango(c, DSEM) : delMes(c, ui.mes);
      // horas del mes (o de la semana): días trabajados, horas de jornada y en clientes
      let dias = 0, jor = 0, en = 0; (esSem ? DSEM : DATES.filter(d => d.startsWith(ui.mes))).filter(d => !enCurso(d)).forEach(d => { const hd = horasDia(c, d); if (hd.visitas){ dias++; jor += hd.jornada; en += hd.enCli; } });
      x.horasMes = {dias, jor, en};
      return {c, x, a: x.cliVis, b: x.cli, va: x.hechas, vb: x.prog};
    }).filter(f => f.b);
    const tot = (fs, k1, k2) => pct(fs.reduce((t, f) => t + f[k1], 0), fs.reduce((t, f) => t + f[k2], 0));
    // Día: % de clientes visitados de los que tocaban. Mes: % de visitas hechas de las que tocaban.
    const pctDe = fs => esDia ? tot(fs, 'a', 'b') : tot(fs, 'va', 'vb');
    const A = filas.reduce((t, f) => t + f.a, 0), B = filas.reduce((t, f) => t + f.b, 0), P = pctDe(filas);

    const ultimoCompleto = enCurso(DATES[DATES.length - 1]) && DATES.length > 1 ? DATES[DATES.length - 2] : DATES[DATES.length - 1];
    const diasMes = DATES.filter(d => d.startsWith(ui.mes) && !enCurso(d));
    // también se muestra el día en curso (marcado), para ver cómo va hoy
    const chipsDias = DATES.filter(d => d.startsWith(ui.mes)).slice().reverse().map(d => `<button type="button" class="vs-dchip ${d === ui.dia ? 'on' : ''} ${enCurso(d) ? 'curso' : ''}" data-dia="${d}"><small>${enCurso(d) ? 'en curso' : DIAS_C[wday(d)]}</small><b>${+d.slice(8)}</b></button>`).join('');
    const ms = meses();

    const chipsSem = SEMS.slice().reverse().map(l => { const ds = diasSem(l); return `<button type="button" class="vs-dchip vs-schip ${l === ui.sem ? 'on' : ''}" data-sem="${l}"><small>${l === lunesDe(TODAY) ? 'Esta semana' : 'Semana'}</small><b>${dmC(l)} – ${dmC(finSemC(l))}</b></button>`; }).join('');
    const titulo = esDia ? largo(ui.dia).replace(/^./, s => s.toUpperCase()) + (enCurso(ui.dia) ? ' (en curso)' : '')
      : esSem ? (() => { const ok = DSEM.filter(d => !enCurso(d)), u = ok[ok.length - 1]; return `Semana del ${rangoSemC(ui.sem)}` + (u && u < finSemC(ui.sem) ? ` · datos hasta el ${DIAS[wday(u)]} ${+u.slice(8)}` : ''); })()
      : `${mesNombre(ui.mes)}, hasta el ${corto(diasMes[diasMes.length - 1] || ui.dia)}`;
    const VA = filas.reduce((t, f) => t + (f.va || 0), 0), VB = filas.reduce((t, f) => t + (f.vb || 0), 0);
    const linea = esDia ? `${fmt(A)} de ${fmt(B)} clientes visitados` : `${fmt(VA)} de ${fmt(VB)} visitas hechas · ${fmt(A)} de ${fmt(B)} clientes visitados`;

    // Supervisores (solo en "Todos")
    let supHtml = '';
    if (spv === 'TODOS' && !yo){
      supHtml = `<div class="vs-sups">` + RU.sups.map(s => {
        const fs = filas.filter(f => f.c.sup === s.k); if (!fs.length) return '';
        const q = pctDe(fs);
        return `<button type="button" class="vs-sup" data-sup="${esc(s.k)}"><span class="vs-sup-n">${esc(s.p)}</span><span class="vs-bar"><i class="${tono(q)}" style="width:${q || 0}%"></i></span><b class="${tono(q)}">${q === null ? '—' : q + '%'}</b></button>`;
      }).join('') + `</div>`;
    }

    // Vendedores, de menor a mayor cumplimiento
    const pv = f => esDia ? pct(f.a, f.b) : pct(f.va, f.vb);
    const ord = filas.slice().sort((x, y) => (__nz(pv(x), 101)) - (__nz(pv(y), 101)) || x.c.vc.localeCompare(y.c.vc));
    const vend = ord.map(f => {
      const q = pv(f), abierto = ui.abiertos.has(f.c.vc), vac = RU.isVacante(f.c);
      return `<article class="vs-v ${abierto ? 'open' : ''}" data-vc="${esc(f.c.vc)}">
        <button type="button" class="vs-v-head" aria-expanded="${abierto}">
          <span class="vs-v-info">
            <span class="vs-v-n ${vac ? 'vac' : ''}">${esc(vac ? 'Cartera vacante' : f.c.vn)}</span>
            <span class="vs-v-s">${esc(f.c.vc)}${spv === 'TODOS' ? ' · ' + esc(RU.supLabel[f.c.sup] || '') : ''} · ${esDia ? `${f.a} de ${f.b} clientes` : `${f.va} de ${f.vb} visitas`}${esDia && f.x.horas && f.x.horas.jornada ? ` · ${hmin(f.x.horas.jornada)} trabajadas` : ''}${esDia && f.x.horas && f.x.horas.apolo ? ` · ${f.x.horas.apolo} por Apolo` : ''}${isMix(f.c) ? ' · ⇄ mixto' : ''}</span>${esDia && window.Anomalias ? window.Anomalias.etiqueta(f.c.vc, ui.dia) : ''}
          </span>
          <b class="vs-v-p ${tono(q)}">${q === null ? '—' : q + '%'}</b>
        </button>
        <div class="vs-v-body">${abierto ? (esDia ? detalleDia(f.x) : detalleMes(f.x)) : ''}</div>
      </article>`;
    }).join('');

    // ---- Resumen del equipo (supervisores y jefatura) ----
    const resHtml = yo || !window.Resumen ? '' : resumenEquipo(carts.filter(conMarcas), esDia ? [ui.dia] : esSem ? DSEM : DATES.filter(d => d.startsWith(ui.mes)), esDia, esSem);
    box.innerHTML = `<div class="vs-wrap">
      <div class="vs-head">
        <div><h2>${yo ? 'Tus visitas' : 'Visitas'}</h2><p>Datos hasta el ${largo(ultimoCompleto)}</p>${barraArchivo()}${RU.modo === 'supervisor' && window.Exportar ? '<button type="button" class="vs-irexp" onclick="var e=document.getElementById(\'ctExportar\');if(e)e.scrollIntoView({behavior:\'smooth\',block:\'start\'})">📤 Exportar fotos y visitas ›</button>' : ''}</div>
        <div class="vs-seg" role="tablist"><button type="button" data-modo="dia" class="${esDia ? 'on' : ''}">Día</button><button type="button" data-modo="semana" class="${esSem ? 'on' : ''}">Semana</button><button type="button" data-modo="mes" class="${!esDia && !esSem ? 'on' : ''}">Mes</button></div>
      </div>
      ${avisoApolo(yo)}
      ${ms.length > 1 && !esSem ? `<div class="vs-meses">${ms.map(m => `<button type="button" class="${m === ui.mes ? 'on' : ''}" data-mes="${m}">${mesNombre(m)}</button>`).join('')}</div>` : ''}
      ${esDia ? `<div class="vs-dias">${chipsDias}</div>` : ''}
      ${esSem ? `<div class="vs-dias">${chipsSem}</div>` : ''}
      <div class="vs-res">
        <div class="vs-res-t">${esc(titulo)}</div>
        <div class="vs-big ${tono(P)}"><b>${P === null ? '—' : P + '%'}</b><span>${esDia ? 'cumplimiento del día' : esSem ? 'cumplimiento de la semana' : 'cumplimiento del mes'}</span></div>
        <div class="vs-bar big"><i class="${tono(P)}" style="width:${P || 0}%"></i></div>
        <p class="vs-linea">${linea}</p>
      </div>
      ${resHtml}
      ${yo || (RU.modo === 'jefatura' && window.Control) ? '' : '<div id="anVis"></div>'}
      ${supHtml}
      ${yo ? (filas[0] ? `<div class="vs-mis">${esDia ? detalleDia(filas[0].x) : detalleMes(filas[0].x)}</div>` : `<div class="tv-state"><b>${esDia ? 'No tenías clientes de ruteo este día' : (esSem ? 'Todavía no hay visitas tuyas esta semana' : 'Todavía no hay visitas tuyas este mes')}</b></div>`) : `
      <div class="vs-lista-h">${esDia ? 'Tocá un vendedor para ver a quién no visitó' : 'Tocá un vendedor para ver qué clientes le faltan'}</div>
      ${vend || `<div class="tv-state"><b>Ningún vendedor tenía ruteo ${esDia ? 'este día' : esSem ? 'esta semana' : 'este mes'}</b></div>`}`}
      ${RU.modo === 'supervisor' && window.Exportar ? '<div id="vsExp"></div>' : ''}
    </div>`;

    box.querySelectorAll('[data-modo]').forEach(b => b.onclick = () => { ui.modo = b.dataset.modo; ui.abiertos.clear(); pintar(); });
    box.querySelectorAll('[data-dia]').forEach(b => b.onclick = () => { ui.dia = b.dataset.dia; ui.abiertos.clear(); pintar(); });
    box.querySelectorAll('[data-sem]').forEach(b => b.onclick = () => { ui.sem = b.dataset.sem; ui.mes = (DATES.filter(d => lunesDe(d) === ui.sem).pop() || ui.mes).slice(0, 7); ui.abiertos.clear(); pintar(); });
    box.querySelectorAll('[data-mes]').forEach(b => b.onclick = () => { ui.mes = b.dataset.mes; const ds = DATES.filter(d => d.startsWith(ui.mes) && !enCurso(d)); ui.dia = ds[ds.length - 1] || ui.dia; ui.sem = ''; ui.abiertos.clear(); pintar(); });
    box.querySelectorAll('[data-sup]').forEach(b => b.onclick = () => RU.setSpv(b.dataset.sup));
    box.querySelectorAll('.vs-v-head').forEach(b => b.onclick = () => {
      const vc = b.closest('.vs-v').dataset.vc;
      ui.abiertos.has(vc) ? ui.abiertos.delete(vc) : ui.abiertos.add(vc);
      pintar();
    });
    if (window.Anomalias && $('anVis')) window.Anomalias.en($('anVis'));
    if (window.Resumen) window.Resumen.activar(box, irResumen);
    if (window.Exportar && $('vsExp')) window.Exportar.tarjeta($('vsExp'));
    const chipOn = box.querySelector('.vs-dchip.on'); if (chipOn) chipOn.scrollIntoView({inline: 'center', block: 'nearest'});
  }


  // Resumen: anomalías, llegadas tarde, salidas temprano, rutas incompletas y clientes sin compra
  const nomT = c => String(c.vn || '').toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase()).split(' ').filter(Boolean).slice(0, 2).join(' ');
  const diaC = d => DIAS_C[wday(d)] + ' ' + (+d.slice(8));
  let potPedido = false;
  function resumenEquipo(carts, dias, esDia, esSem, ops){
    ops = ops || {};
    const R = window.Resumen, L = R.LIM, G = {anom: [], tarde: [], temp: [], inc: [], sinm: [], comp: [], nunca: []};
    const vcs = new Set(carts.map(c => c.vc)), ds = new Set(dias);
    const F = window.Fotos && window.Fotos.anomalias ? window.Fotos.anomalias() || [] : [];
    F.filter(r => vcs.has(r.Vendedor) && ds.has(r.Fecha)).sort((a, b) => String(b.Fecha).localeCompare(String(a.Fecha))).forEach(r => {
      const c = carts.find(x => x.vc === r.Vendedor), e = window.Anomalias && window.Anomalias.estado ? window.Anomalias.estado(r).k : '';
      G.anom.push({n: c ? nomT(c) : r.Vendedor, s: `${r['Anomalía'] || ''}${e === 'pen' ? ' · pendiente' : e === 'si' ? ' · justificó' : e ? ' · no justificó' : ''}`, b: esDia ? '' : diaC(r.Fecha), go: 'v:' + r.Vendedor + ':' + r.Fecha});
    });
    carts.forEach(c => {
      const t = [], tp = [], inc = [], sm = [];
      dias.forEach(d => {
        const x = delDia(c, d); if (x.nuevo) return;
        const hd = horasDia(c, d), cur = enCurso(d);
        if (hd.visitas && hd.ini != null && hd.ini > L.tarde) t.push([d, hhmm(hd.ini)]);
        if (cur) return;
        if (hd.visitas && hd.fin != null && hd.fin < L.salida(d)) tp.push([d, hhmm(hd.fin)]);
        if (x.toca && !hd.visitas) sm.push([d, '']);
        else if (x.toca){ const q = pct(x.si.length + x.comp, x.toca); if (q < L.ruta) inc.push([d, q + '%']); }
      });
      const item = (xs, txt) => xs.length ? {n: nomT(c), s: c.vc + (esDia ? '' : ' · ' + xs.map(([d, h]) => diaC(d) + (h ? ' ' + h : '')).join(', ')), b: esDia ? (xs[0][1] || txt) : xs.length + (xs.length === 1 ? ' día' : ' días'), go: 'v:' + c.vc + ':' + xs[xs.length - 1][0]} : null;
      [[t, G.tarde], [tp, G.temp], [inc, G.inc], [sm, G.sinm]].forEach(([xs, g]) => { const it = item(xs, 'sin marcar'); if (it) g.push(it); });
    });
    const S = R.sinCompra(carts);
    if (S){
      const hoyC = R.hoyCorto();
      const por = (xs, k) => { const m = new Map(); xs.forEach(x => { if (!m.has(x.c.vc)) m.set(x.c.vc, {c: x.c, n: 0, h: 0, p: 0}); const o = m.get(x.c.vc); o.n++; if (R.diasDe(x.cl).includes(hoyC)) o.h++; o.p += x.p || 0; }); return [...m.values()].sort((a, b) => b.n - a.n).map(o => ({n: nomT(o.c), s: `${o.c.vc} · ${o.n} en la semana · ${o.h} de hoy` + (o.p ? ' · potencial ' + (o.p / 1e6).toLocaleString('es-PY', {maximumFractionDigits: 1}) + ' M' : ''), b: o.n + (o.n === 1 ? ' cliente' : ' clientes'), go: k + ':' + o.c.vc})); };
      G.comp = por(S.sin, 'sc'); G.nunca = por(S.nunca, 'sn');
    } else if (window.Potencial && !potPedido){ potPedido = true; window.Potencial.cargar().then(() => { if (estado === 'ok') pintar(); }); }
    const porT = g => g.sort((a, b) => (parseInt(b.b) || 0) - (parseInt(a.b) || 0));
    if (!esDia) [G.tarde, G.temp, G.inc, G.sinm].forEach(porT);
    const grupos = [
      {k: 'anom', ic: '⚠️', t: 'Anomalías', tono: 'bad', vacio: 'Sin anomalías', items: G.anom},
      {k: 'tarde', ic: '⏰', t: `Llegaron tarde (después de las ${HORA_LLEGADA_TARDE})`, tono: 'mid', vacio: 'Todos llegaron a horario', items: G.tarde},
      {k: 'temp', ic: '🏃', t: `Salieron temprano (antes de las ${HORA_SALIDA_MINIMA})`, tono: 'mid', vacio: 'Nadie salió temprano', items: G.temp},
      {k: 'inc', ic: '🚶', t: `No completaron la ruta (menos del ${RUTA_MINIMA}%)`, tono: 'mid', vacio: 'Todos completaron la ruta', items: G.inc},
      {k: 'sinm', ic: '📵', t: 'No marcaron visitas', tono: 'bad', vacio: 'Todos marcaron', items: G.sinm},
      {k: 'comp', ic: '🛒', t: `Todavía no compraron en ${window.Potencial && window.Potencial.listo ? window.Potencial.mes() : 'el mes'} (semana completa, por día)`, tono: 'info', vacio: S ? '¡Todos compraron!' : 'Cargando compras…', items: G.comp},
      {k: 'nunca', ic: '🚫', t: 'Clientes sin compras recientes', tono: 'info', vacio: S ? 'Ninguno' : 'Cargando compras…', items: G.nunca}
    ];
    // Sin potencial (apagado en potencial.js) no hay datos de compras: se ocultan esas dos listas
    if (!window.Potencial) for (let i = grupos.length - 1; i >= 0; i--) if (grupos[i].k === 'comp' || grupos[i].k === 'nunca') grupos.splice(i, 1);
    const tit = ops.titulo || (esDia ? 'Resumen del ' + largo(dias[0]) : esSem ? 'Resumen de la semana' : 'Resumen del mes');
    if (ops.sinCompras === false) grupos.splice(grupos.findIndex(g => g.k === 'comp'), 2);
    if (ops.soloGrupos) return grupos;
    return R.html(tit, `${carts.length} vendedores · tocá cada fila para ver los nombres`, grupos, {nota: 'Llegada = primera visita marcada · salida = última visita marcada. Las horas límite se cambian en resumen.js.'});
  }
  function irResumen(go){
    const [k, vc, d] = go.split(':'), RU = window.RUTEO;
    if (k === 'v'){ ui.modo = 'dia'; if (d){ ui.dia = d; ui.mes = d.slice(0, 7); } ui.abiertos = new Set([vc]); if (document.body.dataset.seccion !== 'visitas') RU.setSeccion('visitas'); else pintar();
      setTimeout(() => { const el = document.querySelector('#visitasView .vs-v.open'); if (el) el.scrollIntoView({block: 'start', behavior: 'smooth'}); }, 80); return; }
    const c = RU.carteras.find(x => x.vc === vc); if (!c || !window.Resumen) return;
    const S = window.Resumen.sinCompra([c]); if (!S) return;
    window.Resumen.abrirLista(S, k === 'sn' ? 'nunca' : 'sin', (k === 'sn' ? 'Sin compras recientes · ' : 'No compraron · ') + nomT(c), false);
  }

  function barraArchivo(){
    const A = window.Archivos;
    const vac = false ? `<span class="ar-vacio">⚠ ${vacios.length === 1 ? 'Un Excel subido' : vacios.length + ' Excel subidos'} después de este está${vacios.length === 1 ? '' : 'n'} <b>vacío${vacios.length === 1 ? '' : 's'}</b> (${esc(vacios.map(f => A.etiqueta(f)).join(', '))}): se exportó de Power BI con "conexión dinámica". Abrilo en Excel en la computadora, esperá que carguen los datos, guardalo y subilo de nuevo.</span>` : '';
    return vac + `<p class="ar-info">${A && A.fallo() ? '<span class="ar-aviso">sin conexión con GitHub, se muestra lo último guardado</span>' : ''} <button type="button" class="ar-act" data-actualizar>↻ Actualizar</button></p>`;
  }
  document.addEventListener('click', e => {
    if (!e.target.closest || !e.target.closest('#visitasView [data-actualizar]')) return;
    if (window.Archivos) window.Archivos.olvidar(); estado = 'sin-cargar'; cargar();
  });
  let cargaP = null;
  function cargar(){
    if (estado === 'ok' || estado === 'cargando') return cargaP;
    estado = 'cargando'; pintar();
    cargaP = leer().then(regs => { indexar(regs); estado = 'ok'; pintar();
        if (window.Archivos && window.Archivos.vaciosDesde) window.Archivos.vaciosDesde(usado && usado.fecha).then(v => { vacios = v; if (v.length) pintar(); }).catch(() => {}); })
      .catch(e => { estado = 'error'; error = e.message || String(e); pintar(); });
    return cargaP;
  }

  window.Visitas = {
    // Para los avisos: carga los datos sin abrir la pestaña
    asegurar(){ return cargar() || Promise.resolve(); },
    // Abre la pestaña Visitas con un vendedor desplegado
    abrirVendedor(vc, d){ ui.modo = 'dia'; if (d) { ui.dia = d; ui.mes = d.slice(0, 7); } ui.abiertos = new Set(vc ? [vc] : []); if (window.RUTEO) window.RUTEO.setSeccion('visitas');
      setTimeout(() => { const el = document.querySelector('#visitasView .vs-v.open'); if (el) el.scrollIntoView({block: 'start', behavior: 'smooth'}); }, 200); },
    // Último día completo y, por cartera, a quién no visitó
    // Marcaciones de una cartera en un día: [{code, nombre, h1, h2}] ordenadas por hora (para cruzar con supervisores)
    marcasDe(vc, d){
      if (estado !== 'ok') return null;
      const out = [], c = window.RUTEO.carteras.find(x => x.vc === vc);
      const m = porCartera.get(vc); if (m && c) m.forEach((fechas, i) => { const h = fechas.get(d); if (h) out.push({code: c.cl[i][6], nombre: c.cl[i][2], h1: h[0], h2: h[1]}); });
      const f = fuera.get(vc); if (f) f.forEach(o => { const h = o.dias.get(d); if (h) out.push({code: o.code, nombre: o.name, h1: h[0], h2: h[1]}); });
      return out.sort((a, b) => String(a.h1 || '99').localeCompare(String(b.h1 || '99')));
    },
    tieneDia(d){ return estado === 'ok' && DATES.includes(d); },
    // Para exportar a Excel: días con datos dentro del rango, resumen por vendedor y detalle por cliente y día
    // Ventas del mes (monto de los pedidos en visitas) por código de cliente: {por: {codigo: monto}, hasta: 'AAAA-MM-DD'}
    ventasMes(){
      if (estado !== 'ok') return null;
      const mes = HOYV.slice(0, 7);
      if (VMES && VMES.n === DATES.length && VMES.mes === mes) return VMES;
      const por = {}, ult = {}, RU = window.RUTEO, suma = (code, dias) => { if (!code) return; dias.forEach((x, d) => { if (!(x[3] > 0)) return; if (!ult[code] || d > ult[code][0]) ult[code] = [d, x[3]]; if (d.startsWith(mes)) por[code] = (por[code] || 0) + x[3]; }); };
      porCartera.forEach((m, vc) => { const c = RU.carteras.find(x => x.vc === vc); if (c) m.forEach((dias, i) => suma(c.cl[i] && c.cl[i][6], dias)); });
      fuera.forEach(m => m.forEach(o => suma(o.code, o.dias)));
      const ds = DATES.filter(d => d.startsWith(mes));
      VMES = {por, ult, hasta: ds[ds.length - 1] || '', n: DATES.length, mes};
      return VMES;
    },
    // Resumen del día anterior (para la pantalla principal)
    diaAnterior(){ if (estado !== 'ok') return ''; const ds = DATES.filter(d => d < HOYV); return ds[ds.length - 1] || ''; },
    resumenDe(carts, d, ops){
      if (estado !== 'ok' || !window.Resumen || !d) return '';
      const cs = carts.filter(c => !window.RUTEO.isVacante(c) && (marcasCartera.get(c.vc) || new Map()).get(d.slice(0, 7)));
      return resumenEquipo(cs, [d], true, false, ops || {});
    },
    largo: d => largo(d),

    irResumen: go => irResumen(go),
    fechas(){ return estado === 'ok' ? DATES.slice() : []; },
    exportar(carts, desde, hasta){
      if (estado !== 'ok') return null;
      const ds = DATES.filter(d => d >= desde && d <= hasta && !enCurso(d));
      const RU = window.RUTEO, res = [], det = [];
      carts.filter(c => !RU.isVacante(c)).forEach(c => {
        const x = delRango(c, ds);
        res.push({c, prog: x.prog, hechas: x.hechas, enDia: x.enDia, otroDia: x.otroDia, cli: x.cli, cliVis: x.cliVis, visitas: x.visitas, conVenta: x.conVenta, monto: x.monto, dias: x.dias});
        ds.forEach(d => {
          if (d < inicioDe(c)) return;
          const y = delDia(c, d);
          const fila = (o, toca, est) => det.push({d, c, cl: o.cl, toca, est, h1: o.hit ? o.hit[0] : '', h2: o.hit ? o.hit[1] : '', venta: o.hit ? (o.hit[3] || 0) : 0});
          y.si.forEach(o => fila(o, true, 'Visitado'));
          y.no.forEach(o => fila(o, true, 'No visitado'));
          y.otro.forEach(o => fila(o, false, 'Visitado (otro día)'));
          y.fuera.forEach(o => fila(o, false, 'Fuera de ruta'));
          (y.cerr || []).forEach(o => fila(o, true, o.ok ? 'Cerrado (compensado)' : 'Cerrado (falta compensar)'));
        });
      });
      return {dias: ds, res, det, largo, DIAS};
    },
    // Primer día con marcaciones del vendedor actual ('' = sin datos; '9999-12-31' = nuevo, todavía sin marcar)
    inicio(vc){ return estado === 'ok' ? (inicioCart.get(vc) || (DATES[0] ? NUEVO : '')) : ''; },
    resumenUltimoDia(carts){
      if (estado !== 'ok' || !DATES.length) return null;
      const d = diaPorDefecto();
      const filas = carts.filter(c => !window.RUTEO.isVacante(c) && (marcasCartera.get(c.vc) || new Map()).get(d.slice(0, 7))).map(c => { const x = delDia(c, d); return {c, si: x.si.length + x.comp, toca: x.toca, no: x.no.map(o => o.cl[2])}; }).filter(f => f.toca);
      return {dia: d, largo: largo(d), filas};
    },
    mostrar(){ cargar(); pintar(); },
    refrescar(){ if (estado === 'ok') { ui.abiertos.clear(); pintar(); } },
    repintar(){ if (estado === 'ok') pintar(); }   // dato nuevo: redibuja sin cerrar lo que está abierto
  };
})();

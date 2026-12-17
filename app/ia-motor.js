// =====================================================================
//  IA DE CLIENTES · cerebro
// ---------------------------------------------------------------------
//  Entiende la pregunta escrita en castellano (con errores de tipeo,
//  nombres incompletos y preguntas encadenadas) y arma la respuesta con
//  los datos de la app. Corre entera en el celular: no usa tokens, ni
//  claves, ni servicios pagos, y no tiene límite de preguntas.
//  Nunca inventa: si un dato no está cargado, lo dice.
//  Es el mismo archivo en TR1 y TM2. No hace falta modificarlo.
// =====================================================================
(function (raiz) {
  const sinAc = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const nrm = s => sinAc(s).replace(/[^a-z0-9]+/g, ' ').trim();
  const cap = s => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
  const tit = s => String(s || '').toLowerCase().replace(/(^|[\s.(/-])([a-záéíóúñü])/g, (a, b, c) => b + c.toUpperCase());
  const p2 = n => String(n).padStart(2, '0');
  const miles = n => String(Math.round(Math.abs(n || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const gs = n => (n < 0 ? '-' : '') + 'Gs.\u00a0' + miles(n);
  const nume = n => (n < 0 ? '-' : '') + miles(n);
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const fDe = s => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  const isoD = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const mas = (s, n) => { const d = fDe(s); d.setDate(d.getDate() + n); return isoD(d); };
  const lunes = s => mas(s, -((fDe(s).getDay() + 6) % 7));
  const dm = s => DIA[fDe(s).getDay()] + ' ' + (+s.slice(8, 10)) + '/' + (+s.slice(5, 7));
  const pl = (n, u, v) => nume(n) + ' ' + (n === 1 ? u : v);
  const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
  function lev(a, b, max){
    if (Math.abs(a.length - b.length) > max) return 9;
    let p = Array.from({length: b.length + 1}, (_, i) => i), pp = null;
    for (let i = 1; i <= a.length; i++){
      const q = [i]; let mn = i;
      for (let j = 1; j <= b.length; j++){
        let v = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, pp[j - 2] + 1);   // letras cambiadas de lugar
        q[j] = v; if (v < mn) mn = v;
      }
      if (mn > max) return 9; pp = p; p = q;
    }
    return p[b.length];
  }
  const singular = t => t.length > 4 ? t.replace(/(ces)$/, 'z').replace(/([^aeiou])es$/, '$1').replace(/s$/, '') : t;

  // Palabras de las preguntas (no son nombres de clientes)
  const VACIAS = new Set(('vendido vendidos vendida vendidas bastante poco poca mucha muchas fecha fechas semana semanas semanal semanales semanalmente diario diaria diarias diarios diariamente entre contra versus vs respecto comparado comparada comparame comparar compara comparacion interanual diferencia a al algo alguna alguno algun ahi aca alla ademas ahora asi aun aunque bien cada casi como con cual cuales cualquier cuando cuanta cuantas cuanto cuantos cuant de del desde donde dos e el ella ellas ellos en entonces entre era es esa esas ese eso esos esta estan estas este esto estos estoy fue fueron ha hace hacer hacia han has hasta hay he hoy la las le les lo los mas me mi mis mismo mucho muchos muy nada ni no nos nosotros o os otra otro otros para pero poco por porque pude puede puedo que quien quienes quiero querria quisiera saber se sea segun ser si sin sobre solo son su sus tal tambien tan tanto te tener tengo tenes ti tiene tienen toda todas todavia todo todos tu tus un una unas uno unos va van vas ver vos voy y ya yo favor porfa porfavor dame decime deci dime mostrame mostra muestra mostrar necesito pasame listame lista listado listar buscame busca buscar explicame contame conta cuentame che hola buenas buenos buen dia dias tarde tardes noche noches gracias ok dale genial perfecto listo info informacion dato datos detalle detalles ficha resumen completo completa general total totales cantidad numero nombre nombres codigo cliente clientes local locales negocio negocios comercio comercios tienda vendedor vendedora vendedores repositor repositora repositores supervisor supervisora supervisores cartera carteras equipo zona zonas ciudad ciudades ruta ruteo rutas compra compras compro compraron comprado compran comprar comprando comprador venta ventas vende vendio vendieron vendido vender vendemos factura facturo facturacion facturado facturaron pedido pedidos pidio piden pide pidieron monto montos plata guaranies gs lleva llevan llevo llevaron llevar marca marcas producto productos articulo articulos item items surtido precio precios cuesta cuestan vale valen costo sale salen stock existencia existencias disponible disponibles lp listas visita visitas visito visitado visitados visitan visitar visitaron visitaste visite marco marcaron marcacion marcaciones paso pasaron pasar ultima ultimas ultimo ultimos primera primer mes meses semana semanas ano anual pasado pasada anterior anteriores actual curso proximo proxima manana ayer enero febrero marzo abril mayo junio julio agosto setiembre septiembre octubre noviembre diciembre lunes martes miercoles jueves viernes sabado domingo promedio promedios evolucion historial historico historia tendencia comparar comparado comparacion versus vs top ranking mejor mejores peor peores principal principales mayor mayores menor menores mitad crecio crecieron creciendo crecen subio subieron bajo bajaron bajando cayo cayeron cayendo caen baja bajas cerrado cerrados cerro cerraron dejo dejaron falta faltan falto faltaron faltante ofrecer ofrezco ofrecerle ofrecemos recomendar recomendas recomendacion recomendaciones sugerir sugerido sugeris sugerencia oportunidad oportunidades vendo venderle telefono telefonos celular celulares whatsapp contacto llamar direccion direcciones ubicacion queda mapa llego llegar llegaron correo mail email ruc pm perfil mercadologico tipo canal quien atiende atienden toca tocan corresponde visitarse frecuencia foto fotos gondola gondolas exhibicion comentario comentarios plan accion fichas anomalia anomalias ausencia ausencias ausente tarde tardanza gps hora horas horario horarios tiempo permanencia estuvo entro salio duro positivacion positivado positivados cobertura efectividad cumplimiento cumplio cumplieron cumplir ponderado ponderados activos activo inactivo inactivos nunca jamas siempre respecto relacion diferencia porcentaje valor hizo hicieron hecho sido suele suelen viene vienen vengo venimos voy vamos ando andamos anda andan estado situacion tema parte lado aprox mandame podes podrias sabes ayuda ayudame preguntas preguntar usar uso rutina ritmo cada dias vuelve volver deberia abajo arriba debajo encima menos maximo minimo lejos cerca nuevo nuevos nueva nuevas').split(' '));

  function crear(M){
    // ---------------------------------------------------------------
    //  Preparación
    // ---------------------------------------------------------------
    const C = [...M.cli.values()], HOY = M.hoy, YM = HOY.slice(0, 7), PERS = M.persona[0], PERSS = M.persona[1], fem = false;
    const VEND = M.vendedores.map(v => Object.assign({}, v, {tk0: nrm(v.n || '').split(' ')})), vendDe = vc => VEND.find(v => v.vc === vc), nomV = vc => { const v = vendDe(vc); return v ? (v.vac ? 'Vacante (' + vc + ')' : v.n) : vc || '—'; };
    const ART = M.arts; ART.forEach(a => { a.t = ' ' + nrm(a.d) + ' '; });
    const iArt = new Map(ART.map((a, i) => [a.c, i]));
    // marcas (las que vienen juntas "A / B" se reconocen por separado)
    const CRUDAS = new Set(ART.map(a => a.m).filter(Boolean).concat(['Mesa', 'Rivoli', 'Piacere', 'Residence', 'Casaredo / My Bit', 'Listo', 'Luminous', 'Copacol', 'Chocobon', 'Menoyo', 'Hanilase', 'OKF', 'Santa Monica', 'Alma de Flores', 'Bakemate', '7 Colinas', 'Cuenca', 'La Farruca', 'Do Vale', 'Maguary', 'Urca', 'Baby Soft', 'Selky', 'Saadet', 'Novex', 'Anasol', 'Vitao', 'Vicenzi / Grisbi', 'Otro Loco Mas', 'Nampe', 'Uau / Ingleza', 'Lacasa', 'Beauty Color', 'Barkleys', 'Balbo', '8 PM', 'Resero', 'Ricola', 'Oettinger', 'Colosal', 'Biscolata / Ozmo', 'Sol de Chile', 'Canciller', 'Danubio', 'Natural Tea', 'Puro Coco', 'Fruit Shoot', 'Lacasitos', 'Piattelli', 'Soya', 'Danny Ball', 'Neo', 'Stock 84', 'Keglevich', 'Supra Clean', 'Fosforo Residence']));
    const OTRAS = {'santa monica': ['sta monica', 'santa monica'], chocobon: ['choco bon', 'chocobon'], saadet: ['saadet', 'baybalon'], 'categoria la farruca': ['farruca', 'la farruca'], 'copacol mortadela': ['copacol'], 'residence velas': ['residence vela'], 'listo aceites': ['listo aceite'], 'do vale': ['do vale', 'coco do vale'], 'beauty color': ['beauty color', 'beautycolor'], 'stock spirit': ['stock 84', 'stock vodka', 'stock fernet']};
    const MAR = new Map();
    const palabra = (t, k) => t.includes(' ' + k + ' ');
    CRUDAS.forEach(m => {
      const base = nrm(m), als = OTRAS[base] || String(m).split('/').map(nrm).filter(Boolean);
      als.forEach(k => {
        const s = MAR.get(k) || {k, n: tit(k === 'sta monica' ? 'santa monica' : k), a: new Set()};
        ART.forEach((a, i) => { if (palabra(a.t, k) || (nrm(a.m) === base && (als.length === 1 || OTRAS[base]))) s.a.add(i); });
        MAR.set(k, s);
      });
    });
    const sm = MAR.get('santa monica'), st = MAR.get('sta monica'); if (sm && st){ st.a.forEach(i => sm.a.add(i)); st.a = sm.a; }
    const marcaDeTxt = d => { const t = ' ' + nrm(d) + ' '; let b = null; MAR.forEach(x => { if (palabra(t, x.k) && (!b || x.k.length > b.k.length)) b = x; }); return b; };
    ART.forEach(a => { a.mn = a.m ? tit(String(a.m).replace(/^CATEGORIA /i, '')) : (marcaDeTxt(a.d) || {n: 'Otras'}).n; a.n = tit(a.d.replace(/-(CAJA|DISPLAY|PQT|UND|FARDO|PACK|BOLSA|PAQUETE)\b.*$/i, '').replace(/\s+/g, ' ')); a.ref = (a.d.match(/-((?:CAJA|DISPLAY|PQT|UND|FARDO|PACK|BOLSA|PAQUETE)\b.*)$/i) || [])[1] || ''; });
    const tam = t => { const m = nrm(String(t || '').replace(/[.,](?=\d)/g, '·')).replace(/·/g, ',') && String(t || '').match(/(\d+(?:[.,]\d+)?)\s*(GRS?|ML|LTS?|KG|CC|UND|G|L|MT?S?)\b\.?\s*$/i); return m ? ' ' + m[1] + ' ' + m[2].toLowerCase().replace(/^grs?$/, 'g').replace(/^lts?$/, 'l') : ''; };
    ART.forEach(a => { const t = tam(a.ref); if (t && !a.n.toLowerCase().includes(t.trim().split(' ')[0])) a.n += (/\d$/.test(a.n) ? ' x' : '') + t; });
    // productos de las listas de precios
    const PRE = Object.keys(M.precios).map(c => { const p = M.precios[c]; return {c, d: p.d, r: p.r, t: ' ' + nrm(p.d + ' ' + p.r + ' ' + c + ' ' + (p.b || '') + ' ' + (p.m || '')) + ' ', p: p.p || {}}; });
    const PMN = {}; C.forEach(c => { if (c.pm && c.pmD && !PMN[c.pm]) PMN[c.pm] = tit(c.pmD.replace(/^(TRAD|MOD)\.\s*/i, '')).replace(/Eess/g, 'EESS'); });
    const pmTxt = c => c.pm ? c.pm + (PMN[c.pm] ? ' · ' + PMN[c.pm] : '') : 'sin PM cargado';
    const NM = M.meses, nomM = ym => cap(MES[+ym.slice(5, 7) - 1]) + (ym.slice(0, 4) !== HOY.slice(0, 4) ? ' ' + ym.slice(0, 4) : '');
    const CERR = NM.filter(m => m < YM), TRI = CERR.filter(m => { const d = fDe(YM + '-01'); d.setMonth(d.getMonth() - 3); return m >= isoD(d).slice(0, 7); });
    const ULTM = M.mesHoy === YM || NM.includes(YM) ? YM : (CERR[CERR.length - 1] || YM), hayMes = ULTM === YM;
    const filas = c => M.ven.get(c.id) || [];
    const sumMes = (c, ym, set) => { const i = NM.indexOf(ym); let t = 0; filas(c).forEach(r => { if (r[1] === i && (!set || set.has(r[0]))) t += r[2]; }); return !set && ym === YM && c.mes != null ? Math.max(c.mes, t) : t; };
    const sumar = (c, yms, set) => yms.reduce((t, m) => t + sumMes(c, m, set), 0);
    C.forEach(c => { c.prom = TRI.length ? Math.max(0, TRI.reduce((t, m) => t + sumMes(c, m), 0) / TRI.length) : 0; c.hoyM = hayMes ? sumMes(c, YM) : null; c.nn = nrm(c.n); c.tk = [...new Set(c.nn.split(' '))]; c.b = c.baja && c.baja.e !== 'Rechazado'; });
    const RUTA = C.filter(c => !c.sinRuta);
    // índice de nombres
    const DF = new Map(); C.forEach(c => c.tk.forEach(t => DF.set(t, (DF.get(t) || 0) + 1)));
    const idf = t => Math.log(1 + C.length / (DF.get(t) || 1));
    const VOC = [...DF.keys()];
    const CIU = new Map(); C.forEach(c => { if (c.ciu) CIU.set(nrm(c.ciu), c.ciu); });
    const ALC = {'aregua': 'aregua', 'mra': 'mariano roque alonso', 'roque alonso': 'mariano roque alonso', 'mariano': 'mariano roque alonso', 'fdm': 'fernando de la mora', 'asu': 'asuncion', 'fernando': 'fernando de la mora', 'saldivar': 'j augusto saldivar', 'augusto saldivar': 'j augusto saldivar', 'sanber': 'san bernardino', 'quindy': 'quiindy', 'ayala': 'eusebio ayala', 'arroyos': 'arroyos y esteros'};
    const PALC = new Set(('mejor peor vendedores vendieron supervisores vendida quien quienes cuanto compro compra comprar compraron vendio visito visitar visita visitaron cliente clientes producto productos marca marcas precio stock promedio telefono direccion vendedor repositor supervisor ultima semana noviembre octubre setiembre septiembre diciembre agosto julio junio ayer manana pasado mejores ranking ofrecer bajaron cayeron crecieron dejaron factura facturacion evolucion despensas farmacias ponderados anomalias fotos ficha facturo').split(' '));

    // ---------------------------------------------------------------
    //  Entender la pregunta
    // ---------------------------------------------------------------
    function leer(txt){
      const q = {o: txt, s: ' ' + sinAc(txt).replace(/[^a-z0-9.\-/]+/g, ' ').replace(/(^|\s)[.\-/]+|[.\-/]+(\s|$)/g, ' ').replace(/\s+/g, ' ').trim() + ' '};
      // corrige palabras de la pregunta mal escritas ("cuanto conpro", "octuvre")
      q.s = ' ' + q.s.trim().split(' ').map(t => { if (t.length < 5 || /\d/.test(t) || VACIAS.has(t) || DF.has(t) || MAR.has(t)) return t; let b = null, bd = 9; PALC.forEach(p => { const d = lev(t, p, p.length > 7 ? 2 : 1); if (d < bd){ bd = d; b = p; } }); return b && bd <= (t.length > 7 ? 2 : 1) ? b : t; }).join(' ') + ' ';
      const quitar = re => { q.r = q.r.replace(re, ' '); };
      q.r = q.s;
      let m;
      // códigos
      if ((m = q.s.match(/ (\d{2,6}-\d{1,4}) /)) && M.porCod.get(m[1])){ q.cli = M.porCod.get(m[1]); q.cliFijo = true; quitar(m[0]); }
      if (!q.cli && (m = q.s.match(/ (\d{4,6}) /)) && !/ (precio|stock|cuesta|sale|vale|articulo|producto|20\d\d) /.test(q.s) && !/ 20\d\d /.test(q.s)){ const l = C.filter(c => [c.cod, c.ali].some(k => k && k.split('-')[0] === m[1])); if (l.length === 1){ q.cli = l[0]; q.cliFijo = true; quitar(m[0]); } else if (l.length > 1){ q.variosCod = l; quitar(m[0]); } }
      if ((m = q.s.match(/ ((?:tr|tm|ar)\d{4}) /))){ q.vend = VEND.filter(v => v.vc === m[1].toUpperCase() || v.vc.slice(2) === m[1].slice(2)); if (!q.vend.length){ q.vend = null; q.vNo = m[1].toUpperCase(); } quitar(m[0]); }
      else if ((m = q.s.match(/ ((?:tr|tm)\d{2}) /)) && M.sups[m[1].toUpperCase()]){ q.sup = m[1].toUpperCase(); quitar(m[0]); }
      if ((m = q.s.match(/ (?:pm )?(\d{2}\.\d{1,2}) /))){ q.pm = [m[1]]; quitar(m[0]); }
      if ((m = q.s.match(/ (?:lp|listas? de precios?|lista|listado) ?(\d{1,2}) /))){ q.lp = m[1]; quitar(m[0]); }
      // período
      const s0 = q.s;
      const ms = []; let mm; const rx = / (enero|febrero|marzo|abril|mayo|junio|julio|agosto|setiembre|septiembre|octubre|noviembre|diciembre)(?: (?:de |del )?(20\d\d))?(?= )/g;
      while ((mm = rx.exec(q.s))){ const i = MES.indexOf(mm[1].replace('septiembre', 'setiembre')); let y = mm[2] ? +mm[2] : +HOY.slice(0, 4); if (!mm[2] && / ano (pasado|anterior) /.test(q.s)) y--; else if (!mm[2] && y + '-' + p2(i + 1) > YM) y--; ms.push(y + '-' + p2(i + 1)); }
      if (ms.length){ q.meses = ms; quitar(/ (enero|febrero|marzo|abril|mayo|junio|julio|agosto|setiembre|septiembre|octubre|noviembre|diciembre)( (de |del )?20\d\d)?(?= )/g); }
      else if (/ (mes pasado|mes anterior|ultimo mes) /.test(q.s)){ const d = fDe(YM + '-01'); d.setMonth(d.getMonth() - 1); q.meses = [isoD(d).slice(0, 7)]; }
      else if (/ (este mes|mes actual|mes en curso|en el mes|del mes|el mes) /.test(q.s)) { q.meses = [YM]; q.esteMes = true; }
      else if ((m = q.s.match(/ ultimos (\d|dos|tres|cuatro|seis) meses /))){ const n = {dos: 2, tres: 3, cuatro: 4, seis: 6}[m[1]] || +m[1]; q.meses = CERR.slice(-n); q.rango = true; }
      else if ((m = q.s.match(/ (?:ano |en |del |de )(20\d\d) /)) || (/ este ano /.test(q.s) && (m = [0, HOY.slice(0, 4)])) || (/ ano (pasado|anterior) /.test(q.s) && (m = [0, String(+HOY.slice(0, 4) - 1)]))){ q.meses = NM.filter(x => x.startsWith(m[1])); q.anio = m[1]; q.rango = true; quitar(/ 20\d\d /); }
      if (/ hoy /.test(q.s)) q.dia = {d: HOY, n: 'hoy'}; else if (/ ayer /.test(q.s)) q.dia = {d: mas(HOY, -1), n: 'ayer'}; else if (/ (?!(?:por|de) la )manana /.test(q.s) && !/ (por|de|a) la manana /.test(q.s)) q.dia = {d: mas(HOY, 1), n: 'mañana'}; else if (/ anteayer | antes de ayer /.test(q.s)) q.dia = {d: mas(HOY, -2), n: 'anteayer'};
      if ((m = q.s.match(/ (\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))? /))) { const y = m[3] ? (m[3].length === 2 ? '20' + m[3] : m[3]) : HOY.slice(0, 4); if (+m[1] <= 31 && +m[2] <= 12){ q.dia = {d: y + '-' + p2(m[2]) + '-' + p2(m[1]), n: 'el ' + (+m[1]) + '/' + (+m[2])}; quitar(m[0]); } }
      else if (ms.length === 1 && (m = q.s.match(/ (?:el |dia )(\d{1,2}) de /))){ q.dia = {d: ms[0] + '-' + p2(m[1]), n: 'el ' + (+m[1]) + '/' + (+ms[0].slice(5))}; q.meses = null; quitar(m[0]); }
      if (/ semana (pasada|anterior) | ultima semana /.test(q.s)) q.sem = {a: mas(lunes(HOY), -7), b: mas(lunes(HOY), -1), n: 'la semana pasada'}; else if (/ (esta|la) semana | semana actual /.test(q.s)) q.sem = {a: lunes(HOY), b: HOY, n: 'esta semana'};
      // fechas sueltas: "del 1 al 15 de diciembre", "del 1/12 al 15/12", "semana del 7/12", "últimas 4 semanas", "por semana", "por día"
      const cor = d => (+d.slice(8)) + '/' + (+d.slice(5, 7)), MX = 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|setiembre|septiembre|octubre|noviembre|diciembre', aF = (d, me, y) => { const i = /^\d/.test(me) ? +me : MES.indexOf(me.replace('septiembre', 'setiembre')) + 1; let Y = y ? +(String(y).length === 2 ? '20' + y : y) : +HOY.slice(0, 4); if (!y && Y + '-' + p2(i) > YM) Y--; return Y + '-' + p2(i) + '-' + p2(d); };
      const ran = (a, b, n) => { if (a > b) [a, b] = [b, a]; q.sem = {a, b, n: n || 'del ' + cor(a) + ' al ' + cor(b), ran: true}; q.dia = null; q.meses = null; q.anio = null; q.rango = false; q.r = q.r.replace(/ \d{1,2}(\/\d{1,2}(\/\d{2,4})?)?(?= )/g, ' '); };
      if ((m = s0.match(/ (?:del|desde el|entre el|desde) (\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))? (?:al|hasta el|y el|a|hasta|y) (\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))? /)) && +m[2] <= 12 && +m[5] <= 12) ran(aF(m[1], m[2], m[3]), aF(m[4], m[5], m[6]));
      else if ((m = s0.match(new RegExp(' (?:del|desde el|entre el) (\\d{1,2})(?: de (' + MX + '))? (?:al|hasta el|y el) (\\d{1,2})(?: de (' + MX + ')(?: (?:de |del )?(20\\d\\d))?)? '))) && +m[1] < 32 && +m[3] < 32){ const me = m[4] || m[2] || HOY.slice(5, 7); ran(aF(m[1], m[2] || me, m[5]), aF(m[3], me, m[5])); }
      else if (/ semana del? /.test(s0) && ((m = s0.match(/ semana del? (\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))? /)) || (m = s0.match(new RegExp(' semana del? (\\d{1,2}) de (' + MX + ')(?: (?:de |del )?(20\\d\\d))? '))))){ const l = lunes(aF(m[1], m[2], m[3])); ran(l, mas(l, 6), 'en la semana del ' + cor(l) + ' al ' + cor(mas(l, 6))); }
      else if ((m = s0.match(/ ultim[oa]s (\d{1,2}|dos|tres|cuatro|cinco|seis|ocho|diez) (dias|semanas) /))){ const n = {dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, ocho: 8, diez: 10}[m[1]] || +m[1]; if (m[2] === 'dias') ran(mas(HOY, 1 - n), HOY, 'en los últimos ' + n + ' días'); else { ran(mas(lunes(HOY), -7 * (n - 1)), HOY, 'en las últimas ' + n + ' semanas'); q.grano = 'sem'; } }
      if (/ (por|cada|en que) semanas? | semana (a|por) semana | semanal(es|mente)? | que semanas? /.test(s0) && !/ (esta|la) semana /.test(s0)) q.grano = 'sem'; else if (/ (por|cada|en que) (dias?|fechas?) | dia (a|por) dia | diari[oa]s? | diariamente | (que|las|sus|con|ultimas) (dias|fechas?) /.test(s0)) q.grano = 'dia';
      if ((m = q.s.match(/ (?:los |el |del |de los |todos los )?(lunes|martes|miercoles|jueves|viernes|sabados?|domingos?) /))){ q.wd = DIA.findIndex(d => sinAc(d) === m[1].replace(/(sabado|domingo)s$/, '$1')); }
      if ((m = q.s.match(/ (?:top|mejores|principales|primeros|peores|ultimos) (\d{1,3}) | (\d{1,3}) (?:mejores|principales|primeros|peores|clientes|productos|articulos|marcas) /))) { q.n = +(m[1] || m[2]); quitar(/ \d{1,3} /); }
      // marcas
      const ks = [...MAR.values()].sort((a, b) => b.k.length - a.k.length);
      q.mar = []; for (const x of ks){ if (!q.r.includes(' ' + x.k + ' ')) continue; if (x.k === 'listo' && q.r.trim() === 'listo') continue; if (x.k === 'neo' || x.k === 'mesa' && / la mesa /.test(q.r)) continue; q.mar.push(x); q.r = q.r.split(' ' + x.k + ' ').join(' ~ '); }
      if (q.mar.length > 1 && (m = q.s.match(/ (pero no|y no|y nunca|excepto|menos|sin) /))){ const c = q.s.indexOf(m[0]), no = q.mar.filter(x => q.s.indexOf(' ' + x.k + ' ') > c); if (no.length && no.length < q.mar.length){ q.mar = q.mar.filter(x => !no.includes(x)); q.marNo = no; } }
      // tipos de cliente
      const TIP = [[/ despensas /, p => /DESPENSA/i.test(PMN[p] || '')], [/ farmacias /, p => /FARMACIA/i.test(PMN[p] || '')], [/ autoservi(cios|ces) /, p => /AUTOSERV/i.test(PMN[p] || '')], [/ (estaciones|eess|estaciones de servicio|petroleras?) /, p => /EESS|PETROL/i.test(PMN[p] || '')], [/ (restaurantes|hoteles) /, p => /RESTAU/i.test(PMN[p] || '')], [/ mayoristas /, p => /MAYORISTA|DISTRIBUID/i.test(PMN[p] || '')], [/ supermercados | supers /, p => /SUPER/i.test(PMN[p] || '')], [/ bodegas /, p => /BEBIDA/i.test(PMN[p] || '')]];
      if (!q.pm) for (const [re, f] of TIP) if (re.test(q.r)){ const ps = Object.keys(PMN).filter(f); if (ps.length){ q.pm = ps; q.pmN = q.r.match(re)[0].trim(); quitar(re); } break; }
      if (/ (ponderados?|clientes top|top clientes ponderados) /.test(q.s)) q.top = true;
      // ¿habla de muchos o de uno?
      q.grupo = !/ (quien|que \w+) (es |lo |la |le |los |se )+/.test(q.s) && / quien /.test(q.s) || !/ le /.test(q.s) && / (me falta|me faltan|vendimos|vendi|facturamos|facture|visitamos|visite|tenemos) /.test(q.s) || / (quienes|cuales|cuantos|clientes|locales|top|ranking|mejores|peores|principales|todos|todas|vendedores|repositores|cartera|equipo|ruta|ruteo|despensas|farmacias|autoservicios|supermercados|ponderados|zona|ciudades) /.test(q.s);
      q.tok = q.r.split(' ').filter(t => t && t !== '~' && !VACIAS.has(t) && (t.length > 1 || /\d/.test(t)) && (DF.has(t) || !/^(vend|compr|factur|visit|ofre|pedi|llev|positiv|marc[aoe]|recomi?end|suger|muest|contras|clave)/.test(t)));
      return q;
    }
    // personas (vendedor o supervisor por nombre)
    function persona(q){
      if (q.vend || q.sup) return;
      const tk = q.tok.filter(t => t.length > 2); if (!tk.length) return;
      const prob = (n) => { const p = nrm(n).split(' '); return tk.filter(t => p.some(x => x === t || (t.length > 4 && lev(t, x, 1) <= 1))); };
      let mejor = null;
      VEND.forEach(v => { if (v.vac) return; const h = prob(v.n); if (h.length && (!mejor || h.length > mejor.h.length)) mejor = {t: 'v', x: [v], h}; else if (h.length && mejor && mejor.t === 'v' && h.length === mejor.h.length) mejor.x.push(v); });
      Object.keys(M.sups).forEach(k => { const h = prob(M.sups[k].n); if (h.length && (!mejor || h.length > mejor.h.length)) mejor = {t: 's', x: [k], h}; else if (h.length && mejor && h.length === mejor.h.length) mejor.sup = (mejor.sup || []).concat(k); });
      return mejor;
    }
    const cerca = tk => { const t = tk.filter(x => (DF.get(x) || 0) <= Math.max(3, C.length * .04)); return t.length ? buscarCli(t).slice(0, 5) : []; };
    const P0 = q => !!persona(q) || q.mar.length;
    function ciudad(q){
      const t = ' ' + q.r.replace(/~/g, ' ').replace(/\s+/g, ' ').trim() + ' '; let b = null;
      CIU.forEach((n, k) => { if (t.includes(' ' + k + ' ') && (!b || k.length > b.k.length)) b = {k, n}; });
      if (!b) Object.keys(ALC).forEach(a => { if (!b && t.includes(' ' + a + ' ') && CIU.has(ALC[a])) b = {k: a, n: CIU.get(ALC[a])}; });
      if (!b) for (const x of q.tok) if (x.length > 4) CIU.forEach((n, k) => { if (!b && !k.includes(' ') && lev(x, k, 1) <= 1) b = {k: x, n}; });
      return b;
    }
    // cliente por nombre (aunque esté incompleto o mal escrito)
    const memoT = new Map();
    function parecidos(t){
      if (memoT.has(t)) return memoT.get(t);
      const o = new Map(); if (DF.has(t)) o.set(t, 1);
      else VOC.forEach(v => { if (v.length < 3) return; if (t.length >= 4 && v.startsWith(t)) o.set(v, .9); else { const mx = t.length >= 8 ? 2 : t.length >= 4 ? 1 : 0; if (mx && Math.abs(v.length - t.length) <= mx){ const d = lev(t, v, mx); if (d <= mx) o.set(v, Math.max(o.get(v) || 0, d === 1 ? .8 : .62)); } } });
      if (DF.has(t) && t.length >= 4){ const s = singular(t); VOC.forEach(v => { if (v !== t && singular(v) === s) o.set(v, .85); }); }
      memoT.set(t, o); return o;
    }
    function buscarCli(tk, todo){
      tk = [...new Set(tk)]; const ps = tk.map(t => [t, parecidos(t)]).filter(x => x[1].size); if (!ps.length) return [];
      const peso = ps.map(([t, o]) => Math.max(...[...o.keys()].map(idf))), tot = peso.reduce((a, b) => a + b, 0);
      const r = [];
      C.forEach(c => {
        let s = 0, n = 0; const us = new Set();
        ps.forEach(([t, o], i) => { let b = 0, w = ''; c.tk.forEach(x => { const v = o.get(x); if (v && v > b){ b = v; w = x; } }); if (b){ s += b * peso[i]; n++; us.add(w); } });
        if (!n) return; const cq = s / tot; if (cq < .6) return;
        const pc = c.tk.reduce((a, x) => a + idf(x), 0), cc = [...us].reduce((a, x) => a + idf(x), 0) / pc;
        r.push({c, s: cq * .8 + cc * .2 + (c.sinRuta ? -.03 : 0) + (todo ? .12 * c.tk.filter(x => VACIAS.has(x) && x.length > 3 && todo.includes(' ' + x + ' ')).length : 0), cq, cc, p: s});
      });
      r.sort((a, b) => b.s - a.s || b.c.prom - a.c.prom); return r;
    }
    function elegirCli(q, estricto){
      // se prueba con todas las palabras, incluso las que suelen ser de la pregunta si vienen entre comillas
      const com = q.o.match(/["“«]([^"”»]+)["”»]/); const tk = com ? nrm(com[1]).split(' ') : q.tok;
      if (!estricto && q.o){   // nombre completo escrito tal cual (también los de iniciales: "Comercial D & L")
        const t = ' ' + nrm(q.o) + ' ', l = C.filter(c => c.tk.length > 1 && c.nn.length > 4 && t.includes(' ' + c.nn + ' ')), mx = Math.max(0, ...l.map(c => c.nn.length)), z = l.filter(c => c.nn.length === mx);
        if (z.length && !z[0].tk.every(x => VACIAS.has(x)) && !tk.some(x => !z[0].tk.includes(x) && DF.has(x) && !MAR.has(x) && C.some(c => c.tk.includes(x) && z[0].tk.every(y => c.tk.includes(y))))) return z.length === 1 ? {c: z[0]} : {varios: z.sort((a, b) => b.prom - a.prom)};
      }
      if (!tk.length) return null;
      let r = buscarCli(tk, q.s); if (!r.length) return null;
      const b = r[0], raras = tk.filter(t => [...parecidos(t).keys()].some(x => (DF.get(x) || 0) <= Math.max(3, C.length * .04)));
      const sinDato = tk.some(t => t.length > 2 && !parecidos(t).size); if (!raras.length && (b.cq < .99 || sinDato) && !com) return null;
      if (sinDato && tk.filter(t => parecidos(t).size).length < tk.length / 2) return null;
      if (estricto && (b.cq < .85 || !raras.length)) return null;
      if (b.p < 1.2) return null;
      const mq = Math.max(...r.map(x => x.cq)); let emp = r.filter(x => x.cq >= mq - .02 && x.s >= b.s - .16);
      if (!raras.length && r.length > 60) return null; const ex = r.filter(x => x.cc > .995 && x.cq > .99 && (x.c.tk.length > 1 || raras.length)); if (ex.length) emp = ex;
      return emp.length === 1 ? {c: emp[0].c} : {varios: emp.map(x => x.c), tot: emp.length};
    }
    // productos por palabras ("mayonesa 500", "aceite girasol")
    function productos(tk, conj){
      const t = tk.filter(x => (x.length > 1 || /\d/.test(x)) && !VACIAS.has(x)); if (!t.some(x => /[a-z]{2}/.test(x)) && !conj) return null;
      const ok = (s) => t.every(x => /^\d+$/.test(x) ? new RegExp('(^|[x ])' + x + '(gr?s?|ml|lt?s?|kg|cc|und)?( |$)').test(s) : s.includes(' ' + x) || s.includes(x + ' ') || (x.length > 4 && s.includes(' ' + singular(x))));
      let a = ART.map((x, i) => i).filter(i => (!conj || conj.has(i)) && ok(ART[i].t));
      let p = PRE.filter(x => ok(x.t));
      if (!a.length && !p.length){   // con errores de tipeo
        const voc = new Set(); ART.forEach(x => x.t.trim().split(' ').forEach(w => w.length > 3 && voc.add(w))); PRE.forEach(x => x.t.trim().split(' ').forEach(w => w.length > 3 && voc.add(w)));
        const t2 = t.map(x => { if (x.length < 5) return x; let b = x, bd = 2; voc.forEach(w => { const d = lev(x, w, x.length > 7 ? 2 : 1); if (d < bd || (d === 2 && bd === 2 && b === x && x.length > 7)){ bd = d; b = w; } }); return b; });
        if (t2.join() !== t.join()) return productos(t2, conj);
        return null;
      }
      return {a: new Set(a), p, n: t.join(' ')};
    }

    // ---------------------------------------------------------------
    //  Intenciones
    // ---------------------------------------------------------------
    const INT = [
      ['gracias', / (gracias|genial|perfecto|buenisimo|excelente) /, q => q.s.trim().split(' ').length < 5],
      ['saludo', /^ (hola|buenas|buen dia|buenos dias|buenas tardes|buenas noches|que tal|como estas|como andas)( |$)/, q => q.s.trim().split(' ').length < 5],
      ['ayuda', / (todas las preguntas|(que|lista de|ver) preguntas|rejunte|ayuda|ayudame|que (mas )?(podes|puedes|sabes|puedo)|como (te )?(uso|usar|funciona)|que (te )?(puedo )?pregunt\w+|para que servis) /],
      ['anual', / (contra|vs|versus|respecto|compar\w+|crecimiento|crecimos|crecio|diferencia|que) .*(ano (pasado|anterior)|20\d\d) | ano (pasado|anterior) .*(contra|vs|versus|compar\w+) | interanual | ano contra ano /, q => / (contra|vs|versus|respecto|compar\w+|crec\w+|diferencia|interanual|mas que|menos que|mejor que|peor que) /.test(q.s)],
      ['plan', / plan(es)? de accion /],
      ['telefono', / (telefonos?|celular(es)?|numero de contacto|whatsapp|wasap|llamar(lo|la|le)?|llamo|contacto) /],
      ['correo', / (correo|mail|email) /], ['ruc', / (ruc|razon social) /],
      ['sinGps', / (sin|no tienen?) (gps|ubicacion|mapa) /],
      ['direccion', / (direccion|ubicacion|donde (queda|esta|es|se encuentra|lo encuentro)|como llego|llegar|mapa|gps) /],
      ['anomalia', / (anomalias?|ausencias?|ausentes?|se ausento|llegadas? tardias?|llego tarde|llegaron tarde) /],
      ['bajas', / (de baja|dados? de baja|cerrados?|cerro|cerraron|bajas) /],
      ['fotos', / (fotos?|gondolas?|exhibicion|reposicion|comentarios?|fichas (top|enviadas)|ultima ficha) /],
      ['sinStock', / (sin|no hay|falta de|quebrados? de|stock bajo|poco) stock | stock bajo /],
      ['stock', / (stock|existencias?|disponibles?|hay en deposito) /],
      ['precio', / (precios?|cuanto (cuesta|cuestan|vale|valen|sale|salen|esta)|a cuanto|a como) /, q => !/ (que|cual)( es)?( la| su)? lista /.test(q.s)],
      ['inactivos', / (hace|mas de|ultimos) (mas de )?(\d+) (dias|semanas|meses) /, q => / compr| pid| factur/.test(q.s)],
      ['frecuencia', / (cada cuanto|(hace )?cuanto (hace|tiempo hace)|hace cuanto|que dia(s)? (suele |suelen )?compra|cuando (suele|deberia|le toca|vuelve a) (volver a )?comprar?|frecuencia de compra|ritmo de compra) /, q => !/ visit/.test(q.s)],
      ['dejo', / (dej(o|aron|e) de (comprar|llevar|pedir|vender)|ya no (compra|compran|lleva|llevan|pide)|no volvi(o|eron) a comprar|que perdi(o|mos)) /],
      ['oferta', / (ofre[cz]\w+|ofertar\w*|recomi?end\w+|suger\w+|sugier\w+|que (le )?(puedo |podemos |podria )?(vendo|vender|vendemos)|venderle|oportunidad(es)?|que le falta( comprar)?|que no (me )?compra|ampliar|ampliacion) /],
      ['sinCompra', / (no|sin|nunca|ni) (me |le |nos |han |hayan? |tiene |tienen |hay |registra |registran )?(compr\w+|pid\w+|pedidos?|factur\w+|ventas?|lleva\w*|positiv\w+) | (faltan?|falto|faltaron) (de |por )?(comprar|positivar|facturar) | no positivados | inactivos /],
      ['falta', / como (vengo|voy|vamos|venimos|ando|andamos) /],
      ['falta', / (cuanto|que) (me |le |nos )?(falta|faltan|faltaria) | para llegar (a|al) | avance /],
      ['caen', / (cayo|cayeron|cayendo|caen|bajaron|bajo (la|su|las|sus)|bajando|bajan|disminuy\w+|en riesgo|perdiendo|por debajo|debajo del? promedio|menos que (antes|el mes|su)|peores) /],
      ['crecen', / (crec\w+|subieron|subio|subiendo|aument\w+|mejoraron|por encima|encima del? promedio) /],
      ['noVisita', / (no|sin|nunca|faltan?|falto|faltaron) (fue(ron)? |se |lo |los |le |les |fueron |por |de |han |sido )*(visit\w+|pas(o|aron|ar)|marc\w+) /],
      ['ultVisita', / ultimas? (visita|marcacion|vez que (lo |la |le )?(visit\w+|fue\w*|pas\w+)) | (cuando|que dia) (lo |la |le |fue |se |los )*(visito|visitaron|visitado|paso|pasaron|fue|fueron)(?! a comprar) /, q => !/ (compra|compras|pedido|pedidos) /.test(q.s)],
      ['horas', / (a que hora|hora|horas|horario|cuanto (tiempo|se quedo|estuvo)|permanencia) /],
      ['dias', / (que dias?( se| le| lo)? ?(visita|toca|corresponde|pasa|va)?|cuando (le |lo |se |me )?(toca|corresponde|visitan?|pasan?)|dias? de visita|frecuencia|proxima visita) /, q => !/ que dia (compro|fue) /.test(q.s)],
      ['rankVend', / quien(es)? (es el que |es la que )?(mas |menos )?(vendio|vende|vendieron|facturo|factura|visito|cumplio|cumple)( mas| menos| mejor)? /, q => / (mas|menos|mejor) /.test(q.s)],
      ['rankVend', / (ranking|mejor(es)?|peor(es)?|top|que|cual|cuales|por|cada) (de )?(los )?(\d+ )?(vendedor(a|es)?|repositor(a|es)?|supervisor(es|as)?) /, q => !/ que (vendedor|repositor)\w* (lo |la |le |tiene|atiende|visita|es) /.test(q.s)],
      ['atiende', / (quien (es|lo|la|le|los|visita|atiende|lleva|tiene|va)|que (vendedor|repositor|supervisor)\w*|(vendedor|repositor|supervisor)a? (de|del|tiene)|de quien es|quien (es )?(el|su) (vendedor|repositor|supervisor)) /, q => !/ quien (compr|vend|factur)/.test(q.s)],
      ['cumpl', / (cumplimiento|cumpli\w+|efectividad|cobertura|positiv\w+|porcentaje de visitas?) /],
      ['visitas', / (visit\w+|marcacion(es)?|marco|marcaron) /],
      ['ultCompra', / (ultimas? vez que (me |nos )?(compro|pidio)|(compro|pidio|llevo) la ultima vez|ultimas? compras?|ultimos? pedidos?|cuando (me |nos )?(compro|pidio|compraron)|que dia (compro|pidio)) /],
      ['evolucion', / (evolucion|historial|historico|historia|tendencia|mes a mes|por mes|cada mes|compar\w+|versus|vs|como (viene|va|anda|vienen|estan|esta)) /],
      ['promedio', / (promedios?|suele comprar|suelen comprar|en promedio) /],
      ['porCiudad', / (por|que|cada|cuales|en que) (ciudad(es)?|zonas?) /],
      ['porPm', / por (pm|perfil|tipo( de cliente)?|canal) /],
      ['marcas', / marcas? /], ['articulos', / (productos?|articulos?|items?|surtido|que (es lo que )?(mas )?(me |le |nos )?(compra|compro|compran|lleva|llevo|pide|pidio|vende|vendio|vendi|vendimos|se vende)) /, q => !/ (clientes|locales|quien|quienes|negocios|cuantos) (\w+ )?que /.test(q.s)],
      ['pm', / (pm|perfil|que tipo( de cliente)?|mercadologico) /], ['lp', / (lp|que lista|lista de precios?) /],
      ['cuantos', / cuantos (clientes|locales|son|hay|tengo|tiene|tenemos|atiende|negocios|despensas|farmacias) /],
      ['ranking', / (top|ranking|mejor(es)?|principales|mas (compr\w+|vend\w+|factur\w+|grandes?|importantes?)|mayor(es)?|que mas) /],
      ['compra', / (compr\w+|vend\w+|ventas?|factur\w+|pedidos?|pidio|montos?|llev\w+|plata|guaranies|total) /],
      ['ciudad', / (que|en que|cual) (ciudad|zona|barrio) /], ['codigo', / (codigo) /],
      ['listar', / (clientes|locales|cartera|ruta|ruteo|toca|tocan|lista|listado|despensas|farmacias) /],
      ['ficha', / (todo|toda|info|informacion|ficha|datos|detalles?|contame|resumen|hablame|sobre|quien es) /]
    ];
    const intencion = q => { for (const [k, re, f] of INT) if (re.test(q.s) && (!f || f(q))) return k; return ''; };

    // ---------------------------------------------------------------
    //  Alcance de un grupo de clientes
    // ---------------------------------------------------------------
    function alcance(q){
      const t = []; let xs = C;
      if (q.vend && q.vend.length){ const s = new Set(q.vend.map(v => v.vc)); xs = xs.filter(c => c.v.some(v => s.has(v.vc))); t.push('de ' + lista(q.vend.map(v => v.vac ? 'la cartera vacante ' + v.vc : v.n))); }
      if (q.sup){ const s = new Set(VEND.filter(v => v.sup === q.sup).map(v => v.vc)); xs = xs.filter(c => c.v.some(v => s.has(v.vc))); t.push('del equipo de ' + (M.sups[q.sup].n || q.sup)); }
      if (q.ciu){ xs = xs.filter(c => c.ciu === q.ciu.n); t.push('en ' + q.ciu.n); }
      if (q.pm){ xs = xs.filter(c => q.pm.includes(c.pm)); t.push(q.pmN ? '(' + q.pmN + ')' : 'con PM ' + q.pm.join(', ') + (PMN[q.pm[0]] ? ' (' + PMN[q.pm[0]] + ')' : '')); }
      if (q.lp){ xs = xs.filter(c => c.lp === q.lp); t.push('con LP ' + q.lp); }
      if (q.top){ if (M.app === 'TR1'){ xs = xs.filter(c => c.top); t.push('top'); } }
      return {xs, t: t.length ? ' ' + t.join(' ') : '', filtrado: !!t.length};
    }
    const porDiaRuta = (xs, wd, q) => { const vs = q.vend && q.vend.length ? new Set(q.vend.map(v => v.vc)) : null; return xs.filter(c => c.v.some(v => v.dias.includes(wd) && (!vs || vs.has(v.vc)))); };
    // período para compras: lo pedido, o el último mes con datos
    function periodo(q, def){
      let ms = q.meses, aviso = ''; if (q.esteMes && !hayMes) return {ms: [ULTM], t: 'en ' + nomM(ULTM).toLowerCase(), aviso: cap(MES[+YM.slice(5) - 1]) + ' todavía no está cargado, te muestro el último mes que tengo.'}; if (q.anio && ms && !ms.length) return {ms: [], t: q.anio, falta: true};
      if (ms && ms.length){
        const ok = ms.filter(m => NM.includes(m) || (m === YM && hayMes));
        if (!ok.length) return {ms: [], t: lista(ms.map(m => nomM(m).toLowerCase())), falta: true};
        if (ok.length < ms.length) aviso = 'No tengo cargado ' + lista(ms.filter(m => !ok.includes(m)).map(m => nomM(m).toLowerCase())) + '.';
        ms = ok;
      } else ms = def || [ULTM];
      const cor_ = q.anio && ms[0].slice(5) !== '01'; if (cor_) aviso = 'De ' + q.anio + ' acá solo tengo desde ' + nomM(ms[0]).toLowerCase() + '.';
      const t = q.anio && !cor_ ? 'en ' + q.anio : ms.length > 2 && q.rango ? 'de ' + nomM(ms[0]).toLowerCase() + ' a ' + nomM(ms[ms.length - 1]).toLowerCase() : 'en ' + lista(ms.map(m => nomM(m).toLowerCase()));
      return {ms, t, aviso, curso: ms.includes(YM)};
    }
    const rangoMeses = NM.length ? nomM(NM[0]).toLowerCase() + ' a ' + nomM(NM[NM.length - 1]).toLowerCase() : '';
    if (!M.corte && M.fuenteMes){ const z = M.fuenteMes.match(/al (\d[^+]*?)\.?( \+|$)/); if (z) M.corte = 'al ' + z[1]; if (M.sumaDia){ const h = (+M.diaInfo.hasta.slice(8)) + '/' + (+M.diaInfo.hasta.slice(5, 7)); const fa = [...new Set((M.diaInfo.faltan || []).map(v => v.slice(0, 4)))].sort(), y = fa.length ? ' (parte de ' + fa.join(', ') + ', solo BESEL)' : ''; if (M.corte) M.corte += '; lo facturado por día, al ' + h + y; M.fuenteMes += ' + facturado al ' + h + y; } }
    if (M.diaInfo && M.diaInfo.completa && !M.sumaDia && !M.fuenteLista){ const h = (+M.diaInfo.hasta.slice(8)) + '/' + (+M.diaInfo.hasta.slice(5, 7)), z = (M.fuenteMes || '').match(/pedidos en visitas hasta el [^+]*/); M.corte = 'al ' + h; M.fuenteMes = 'Compras hasta el ' + h + (z ? ' + ' + z[0].trim() : ''); M.fuenteLista = true; }
    const sinPeriodo = P => ({t: `No tengo compras cargadas de **${P.t}**. Los meses que tengo van de **${rangoMeses}**.`, chips: CERR.slice(-3).map(m => 'Compras de ' + nomM(m).toLowerCase())});
    const fteVentas = (P, set) => { const f = []; if (set && set.size){ const b = new Set([...set].map(i => ART[i].mn)); if (b.size > 1 && b.size < 5) f.push('Incluye ' + lista([...b])); } if (P.curso) f.push(set || !M.fuenteMes ? 'El detalle por producto de ' + MES[+YM.slice(5) - 1] + ' llega hasta el último Excel de compras' + (M.corte ? ', ' + M.corte : '') : M.fuenteMes); return f.join(' · '); };
    const setDe = q => { if (q.prod) return q.prod.a; if (q.mar && q.mar.length){ const s = new Set(); q.mar.forEach(m => m.a.forEach(i => s.add(i))); return s; } return null; };
    const nomSet = q => q.prod ? q.prod.n.replace(/(^|\s)\S/g, x => x.toUpperCase()) : q.mar && q.mar.length ? lista(q.mar.map(m => m.n)) : '';
    // última compra: el día si la base está completa (o hay un pedido más nuevo); si no, el mes
    const fraseU = c => { const k = ultF(c); return !k ? '' : k.length > 7 ? ` Su última compra fue el **${dm(k)}${k.slice(0, 4) !== HOY.slice(0, 4) ? '/' + k.slice(2, 4) : ''}**.` : ` Su última compra fue en **${ultT(c)}**.`; };
    const memoU = new Map();
    function enPie(c){ if (memoU.has(c.id)) return memoU.get(c.id); const m = new Map(); ((M.dia && M.dia.get(c.id)) || []).forEach(r => m.set(r[0], (m.get(r[0]) || 0) + r[2])); let deuda = 0, r = null; for (const [f, x] of [...m].sort((a, b) => a[0] < b[0] ? 1 : -1)){ if (x <= 0) deuda -= x; else if (x > deuda){ r = porFecha(c).find(z => z[0] === f) || null; break; } else deuda -= x; } memoU.set(c.id, r); return r; }   // última compra que no se devolvió entera
    const pedidoU = c => { const p = ultPedido(c); return p && (!cubre(c) || p[0] > mas(DI.hasta, -4)) ? p : null; };   // un pedido viejo que nunca se facturó no es compra
    const ultF = c => { const e = cubre(c) ? enPie(c) : null, l = e ? [e] : [], p = pedidoU(c), f = [l.length ? l[0][0] : '', p ? p[0] : ''].sort().pop(), i = cubre(c) ? -1 : filas(c).filter(r => r[2] > 0).reduce((a, r) => NM[r[1]] > a ? NM[r[1]] : a, ''), m = i === -1 ? '' : i; return m && (!f || m > f.slice(0, 7)) ? m : f; };
    const ultT = c => { const k = ultF(c); if (!k) return ''; const y = k.slice(0, 4) !== HOY.slice(0, 4) ? k.slice(2, 4) : ''; return k.length > 7 ? +k.slice(8) + '/' + +k.slice(5, 7) + (y ? '/' + y : '') : MES[+k.slice(5) - 1] + (y ? ' de 20' + y : ''); };
    const filaC = (c, v, o) => { const u = o && /compra/.test(o.vs || '') ? '' : ultT(c); return Object.assign({t: c.n, s: [c.ciu, VEND.length > 1 ? nomV(c.vc).split(' ').slice(0, 2).join(' ') : '', c.cod].filter(Boolean).join(' · ') + (u ? ' · últ. compra ' + u : ''), v, c: c.id}, o || {}); };
    const cambio = (a, b) => b > 0 ? Math.round((a - b) / b * 100) : null;
    const pctT = p => p == null ? '' : p < -100 ? '▼ 100%' : (p > 0 ? '▲ ' : p < 0 ? '▼ ' : '') + Math.abs(p) + '%';

    // ---------------------------------------------------------------
    //  Respuestas sobre UN cliente
    // ---------------------------------------------------------------
    const diasTxt = c => { const d = [...new Set(c.v.flatMap(v => v.dias))].sort(); return d.length ? lista(d.map(x => DIA[x])) : ''; };
    const visDe = c => (M.vis.get(c.id) || []);
    const hechas = c => visDe(c).filter(v => v[1] !== 'N' && v[1] !== 'C');
    const agrupar = (c, ms, por, set) => { const m = new Map(), is = new Set(ms.map(x => NM.indexOf(x))); filas(c).forEach(r => { if (!is.has(r[1]) || (set && !set.has(r[0]))) return; const k = por === 'm' ? ART[r[0]].mn : r[0]; m.set(k, (m.get(k) || 0) + r[2]); }); return [...m.entries()].filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]); };
    const barrasMes = (c, set) => { const ms = NM.slice(-6); if (hayMes && !ms.includes(YM)) ms.push(YM); return {k: 'barras', f: ms.map(m => { const v = sumMes(c, m, set); return [nomM(m), v, gs(v), m === YM]; })}; };
    // compras por fecha (base por día)
    const DI = M.diaInfo || null, notaD = DI ? 'Compras por día hasta el ' + dm(DI.hasta) + (DI.sinBesel ? ', sin los productos BESEL' : '') : '';
    const cubre = c => !!DI && (DI.completa || c.v.some(v => DI.cubre.includes(v.vc)));
    const memoD = new Map();
    function porFecha(c){ if (memoD.has(c.id)) return memoD.get(c.id); const m = new Map(); ((M.dia && M.dia.get(c.id)) || []).forEach(r => { const o = m.get(r[0]) || {t: 0, a: []}; o.t += r[2]; o.a.push([r[1], r[2]]); m.set(r[0], o); }); const l = [...m].filter(x => x[1].t > 0).sort((a, b) => a[0] < b[0] ? 1 : -1); memoD.set(c.id, l); return l; }
    const entre = (a, b) => Math.round((fDe(b) - fDe(a)) / 864e5);
    const haceT = d => { const n = entre(d, HOY); return n <= 0 ? 'hoy' : n === 1 ? 'ayer' : 'hace ' + n + ' días'; };
    function ritmo(c){ const l = porFecha(c).filter(x => entre(x[0], HOY) <= 240); if (l.length < 4) return null; const g = l.slice(0, -1).map((x, i) => entre(l[i + 1][0], x[0])).sort((a, b) => a - b), w = [0, 0, 0, 0, 0, 0, 0]; l.forEach(x => w[fDe(x[0]).getDay()]++); const mx = Math.max(...w); return {cada: g[g.length >> 1], n: l.length, dia: mx / l.length >= .4 ? w.indexOf(mx) : -1, pct: Math.round(mx / l.length * 100)}; }
    // este año contra el anterior, en las mismas fechas
    function anual(xs, q, quien){
      const Y = HOY.slice(0, 4), A = String(+Y - 1), set = setDe(q), ms = q.meses && !q.anio && !q.rango ? [...new Set(q.meses.map(m => m.slice(5)))] : null, tope = DI ? DI.hasta.slice(5) : '', ok = xs.filter(cubre);
      if (!DI || !ok.length) return {t: 'Para comparar con el año pasado todavía me falta su base por día' + (quien ? ': **' + quien + '** está en una cartera incompleta' : '') + '.', chips: ['Evolución de compras']};
      const cae = d => ms ? ms.includes(d.slice(5, 7)) && d.slice(5) <= tope : d.slice(5) <= tope, T = {}, det = []; T[Y] = 0; T[A] = 0; const mk = new Map();
      ok.forEach(c => { let y = 0, a = 0; (M.dia.get(c.id) || []).forEach(x => { if (set && !set.has(x[1]) || !cae(x[0])) return; const yy = x[0].slice(0, 4); if (yy !== Y && yy !== A) return; const m = ART[x[1]].mn, o = mk.get(m) || [0, 0]; if (yy === Y){ y += x[2]; o[0] += x[2]; } else { a += x[2]; o[1] += x[2]; } mk.set(m, o); }); T[Y] += y; T[A] += a; if (y || a) det.push([c, y, a]); });
      const p = cambio(T[Y], T[A]), n = set ? ' de ' + nomSet(q) : '', corto = !ms || ms.includes(tope.slice(0, 2)), per = ms ? 'en ' + lista(ms.map(m => MES[+m - 1])) + (corto ? ', hasta el ' + dm(DI.hasta) : '') : 'del 1/1 al ' + dm(DI.hasta);
      if (!T[Y] && !T[A]) return {t: `No hay compras${n} ${per} en ${A} ni en ${Y}.`};
      const dif = T[Y] - T[A], b = [{k: 'nums', f: [[A, gs(T[A])], [Y, gs(T[Y]), dif >= 0 ? 'ok' : 'mal']]}];
      const ml = [...mk].map(x => [x[0], x[1][0] - x[1][1], x[1]]).sort((u, v) => Math.abs(v[1]) - Math.abs(u[1])).slice(0, 5); if (!set && ml.length > 1) b.push({k: 'sec', t: 'Marcas que más cambiaron'}, {k: 'lista', max: 5, f: ml.map(x => ({t: x[0], s: A + ': ' + gs(x[2][1]), v: (x[1] >= 0 ? '+' : '−') + gs(Math.abs(x[1])), vs: pctT(cambio(x[2][0], x[2][1])) || 'nuevo'}))});
      if (xs.length > 1){ const l = (dif < 0 ? det.sort((u, v) => (u[1] - u[2]) - (v[1] - v[2])) : det.sort((u, v) => (v[1] - v[2]) - (u[1] - u[2]))).filter(x => dif < 0 ? x[1] < x[2] : x[1] > x[2]); if (l.length) b.push({k: 'sec', t: dif < 0 ? 'Los que más bajaron' : 'Los que más subieron'}, {k: 'lista', max: 6, f: l.map(([c, y, a]) => filaC(c, (y >= a ? '+' : '−') + gs(Math.abs(y - a)), {vs: pctT(cambio(y, a)) || 'nuevo'}))}); }
      return {t: `${quien ? `**${quien}**` : 'Las compras' + n} ${quien ? `compró${n} **${gs(T[Y])}**` : `suman **${gs(T[Y])}**`} ${per}${ms ? '' : ' de ' + Y}. ${p == null ? `En ${A} no hubo compras en esas fechas.` : `Son **${gs(Math.abs(dif))} ${dif >= 0 ? 'más' : 'menos'}** que en ${A} (${pctT(p) || 'igual'}).`}`, b, an: p == null ? 'busca' : p >= 40 ? 'sorpresa' : p >= 0 ? 'festeja' : 'preocupa', f: notaD + (ok.length < xs.length && DI.faltan && DI.faltan.length ? `. No incluye ${pl(DI.faltan.length, 'cartera que todavía no está completa', 'carteras que todavía no están completas')}` : '')};
    }
    // compras de un cliente o de un grupo entre dos fechas, por día o por semana
    function porRango(q, kk, c){
      if (!DI || !['compra', 'compraron', 'sinCompra', 'ranking', 'marcas', 'articulos', 'evolucion', 'ultCompra', 'falta'].includes(kk)) return null;
      const cor = d => (+d.slice(8)) + '/' + (+d.slice(5, 7)); let R = q.dia || null; R = R ? {a: R.d, b: R.d, n: R.n} : q.sem ? Object.assign({}, q.sem) : null;
      if (kk === 'falta' && !q.sem && !q.grano || kk === 'sinCompra' && q.dia && q.dia.d >= HOY) return null;
      if (!R && q.wd > 0 && kk === 'compra' && !q.meses && !q.grano && !/ (clientes|locales|quien|quienes) /.test(q.s)){ let d = HOY; while (fDe(d).getDay() !== q.wd) d = mas(d, -1); R = {a: d, b: d, n: 'el ' + dm(d)}; q = Object.assign({}, q, {wd: null}); }
      if (!R && !q.grano) return null;
      if (!R){ const ms = (q.meses || []).slice().sort(); R = ms.length ? {a: q.anio ? q.anio + '-01-01' : ms[0] + '-01', b: q.anio ? q.anio + '-12-31' : ms[ms.length - 1] + '-31', n: q.anio ? 'en ' + q.anio : 'en ' + lista(ms.map(m => nomM(m).toLowerCase())), mes: true} : q.grano === 'sem' ? {a: mas(lunes(HOY), -49), b: HOY, n: 'en las últimas 8 semanas'} : c ? {a: mas(HOY, -90), b: HOY, n: 'en los últimos 3 meses'} : {a: YM + '-01', b: HOY, n: 'en ' + MES[+YM.slice(5) - 1], mes: true}; }
      if (R.a > DI.hasta) return null; const b = R.b < DI.hasta ? R.b : DI.hasta, a = R.a;
      const A = c ? {xs: [c], t: ''} : alcance(q); let base = A.xs; if (!c && q.wd > 0){ base = porDiaRuta(base, q.wd, q); A.t += ' que se visitan el ' + DIA[q.wd]; }
      const ok = base.filter(cubre); if (!ok.length) return null; const set = setDe(q), N = nomSet(q), dias = R.mes ? 99 : entre(a, b) + 1;
      const juntar = (d1, d2) => { const o = {T: 0, c: new Map(), d: new Map(), m: new Map(), a: new Map()}; ok.forEach(x => { let t = 0; (M.dia.get(x.id) || []).forEach(z => { if (z[0] < d1 || z[0] > d2 || set && !set.has(z[1])) return; t += z[2]; o.d.set(z[0], (o.d.get(z[0]) || 0) + z[2]); const m = ART[z[1]].mn; o.m.set(m, (o.m.get(m) || 0) + z[2]); o.a.set(z[1], (o.a.get(z[1]) || 0) + z[2]); }); if (t){ o.c.set(x, t); o.T += t; } }); return o; };
      const O = juntar(a, b), si = [...O.c].filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]), de = N ? ' de **' + N + '**' : '', cu = R.n + (a === b || q.sem && q.sem.ran && !/ultim/.test(R.n) || R.mes ? '' : ` (${cor(a)} al ${cor(b)})`);
      const f = notaD + (ok.length < base.length && DI.faltan && DI.faltan.length ? `. No incluye ${pl(DI.faltan.length, 'cartera que todavía no está completa', 'carteras que todavía no están completas')}` : ''), B = [], ord = m => [...m].filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]);
      const quienes = !c && kk === 'compra' && / (quien(es)?|cuales|cuantos|clientes que) /.test(q.s) && !/ quien (mas|menos)/.test(q.s);
      if (!c && kk === 'sinCompra'){
        const no = ok.filter(x => !x.sinRuta && !x.b && !(O.c.get(x) > 0)).sort((x, y) => y.prom - x.prom), ac = no.filter(x => x.prom > 0), tot = ok.filter(x => !x.sinRuta && !x.b).length;
        return {t: no.length ? `**${nume(no.length)} de ${pl(tot, 'cliente', 'clientes')}**${A.t} no compraron${N ? ' **' + N + '**' : ''} ${cu}.${ac.length ? ` De esos, **${nume(ac.length)}** sí venían comprando en los últimos 3 meses.` : ''}` : `Todos los clientes${A.t} compraron ${cu}.`, b: no.length ? [{k: 'sec', t: 'Primero los que más suelen comprar'}, {k: 'lista', max: 10, f: no.map(x => { const l = porFecha(x)[0]; return filaC(x, l ? cor(l[0]) + (l[0].slice(0, 4) !== HOY.slice(0, 4) ? '/' + l[0].slice(2, 4) : '') : '—', {vs: l ? 'última compra' : 'sin compras'}); })}] : [], chips: ['¿Quiénes compraron esta semana?', '¿Quiénes bajaron su compra?'], f};
      }
      if (!c && (kk === 'compraron' || kk === 'ranking' && !/ (marcas?|productos?|articulos?) /.test(q.s) || quienes)){
        const n = q.n || (kk === 'ranking' ? 10 : 0), l = n ? si.slice(0, n) : si, t = l.reduce((x, y) => x + y[1], 0);
        return {t: si.length ? (n ? `Los **${l.length} que más compraron**${A.t}${de} ${cu} suman **${gs(t)}**, el **${Math.round(t / si.reduce((x, y) => x + y[1], 0) * 100)}%** del total.` : `**${pl(si.length, 'cliente', 'clientes')}**${A.t} ${si.length === 1 ? 'compró' : 'compraron'}${N ? ' **' + N + '**' : ''} ${cu}, por **${gs(t)}**.`) : `Ningún cliente${A.t} compró${N ? ' ' + N : ''} ${cu}.`, b: si.length ? [{k: 'lista', max: n || 10, num: !!n, f: l.map(x => filaC(x[0], gs(x[1])))}] : [], chips: ['¿Quiénes no compraron la semana pasada?', 'Ventas por semana'], f};
      }
      if (!O.T && !si.length) return {t: c ? `**${c.n}** no compró${N ? ' ' + N : ''} ${cu}.` : `No hay compras${de}${A.t} ${cu}.`, chips: c ? ['¿Cada cuánto compra?', '¿En qué fechas compró?'] : ['Ventas por semana'], an: 'preocupa', f};
      if (kk === 'marcas' || kk === 'articulos' || kk === 'ranking'){
        const pm = kk === 'marcas' || / marcas? /.test(q.s), l = ord(pm ? O.m : O.a).map(x => pm ? {t: x[0], v: gs(x[1]), vs: Math.round(x[1] / O.T * 100) + '%'} : {t: ART[x[0]].n, s: ART[x[0]].mn, v: gs(x[1])});
        return {t: `${c ? `**${c.n}**` : 'Los clientes' + A.t} ${c ? 'compró' : 'compraron'} **${gs(O.T)}**${de} ${cu}. ${l.length ? `Lo más fuerte fue **${l[0].t}**, con **${l[0].v}**.` : ''}`, b: [{k: 'lista', max: 10, num: true, f: l}], chips: ['Ventas por semana'], f};
      }
      // total, comparado con los mismos días de antes
      let comp = '', p = null; if (!R.mes && dias <= 31){ const sh = dias <= 7 ? 7 : dias, P0 = juntar(mas(a, -sh), mas(b, -sh)); p = cambio(O.T, P0.T); if (p != null && P0.T > 0) comp = ` Son **${gs(Math.abs(O.T - P0.T))} ${O.T >= P0.T ? 'más' : 'menos'}** que ${dias === 1 ? 'el ' + dm(mas(a, -7)) : dias <= 7 ? 'en los mismos días de la semana anterior' : 'en los ' + dias + ' días anteriores'}${p > 300 ? '' : ` (${pctT(p) || 'igual'})`}.`; }
      const g = q.grano || (dias <= 14 ? 'dia' : 'sem'), fs = [...O.d].filter(x => x[1]).sort((x, y) => x[0] < y[0] ? -1 : 1);
      if (c && (g === 'dia' || a === b)){ const l = porFecha(c).filter(x => x[0] >= a && x[0] <= b); if (a !== b){ B.push({k: 'sec', t: 'Fechas de compra'}); if (set) B.push({k: 'lista', max: 12, f: fs.slice().reverse().map(x => ({t: cap(dm(x[0])), v: gs(x[1])}))}); else B.push({k: 'lista', max: 12, f: l.map(filaDia)}); } }
      else if (a !== b && fs.length){
        if (g === 'dia') B.push({k: 'sec', t: 'Por día'}, {k: 'barras', max: 31, f: fs.map(x => [cap(dm(x[0])), Math.max(0, x[1]), gs(x[1]), x[0] === HOY])});
        else { const w = new Map(); for (let d = lunes(a < fs[0][0] ? fs[0][0] : a); d <= b; d = mas(d, 7)) w.set(d, 0); fs.forEach(x => { const l = lunes(x[0]); w.set(l, (w.get(l) || 0) + x[1]); }); B.push({k: 'sec', t: 'Por semana'}, {k: 'barras', max: 14, f: [...w].map(x => { const i = x[0] < a ? a : x[0], z = mas(x[0], 6) > b ? b : mas(x[0], 6); return [i === z ? cor(i) : `${cor(i)} al ${cor(z)}`, Math.max(0, x[1]), gs(x[1]), x[0] === lunes(HOY)]; })}); }
      }
      if (!set){ const l = ord(c ? O.a : O.m).slice(0, c ? 8 : 5); if (l.length) B.push({k: 'sec', t: c ? 'Qué llevó' : 'Marcas más fuertes'}, c ? {k: 'lista', max: 8, f: l.map(x => ({t: ART[x[0]].n, s: ART[x[0]].mn, v: gs(x[1])}))} : {k: 'barras', f: l.map(x => [x[0], x[1], gs(x[1])])}); }
      if (!c && si.length > 1) B.push({k: 'sec', t: 'Los que más compraron'}, {k: 'lista', max: 5, f: si.map(x => filaC(x[0], gs(x[1])))});
      const neg = !c && a !== b && g === 'dia' && fs.some(x => x[1] < 0) ? '. En negativo: ese día se descontó más de lo que se vendió' : '';
      const nf = c ? porFecha(c).filter(x => x[0] >= a && x[0] <= b).length : 0;
      return {t: (c ? `**${c.n}** compró${de} **${gs(O.T)}** ${cu}${a !== b && nf ? `, en **${pl(nf, 'fecha', 'fechas')}**` : ''}.` : `Las compras${de}${A.t ? ' de los clientes' + A.t : ''} ${cu} suman **${gs(O.T)}**, de **${pl(si.length, 'cliente', 'clientes')}**.`) + comp, b: B, an: p == null ? 'busca' : p >= 10 ? 'festeja' : p <= -10 ? 'preocupa' : 'busca', chips: c ? ['¿Cada cuánto compra?'].concat(chipsC(c)) : ['Ventas de la semana pasada', 'Ventas por semana', 'Ventas por día', '¿Quiénes no compraron la semana pasada?'], f: f + neg};
    }
    const filaDia = x => ({t: cap(dm(x[0])) + (x[0].slice(0, 4) !== HOY.slice(0, 4) ? '/' + x[0].slice(2, 4) : ''), s: x[1].a.filter(a => a[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(a => ART[a[0]].n).join(', ') + (x[1].a.length > 3 ? ' y ' + (x[1].a.length - 3) + ' más' : ''), v: gs(x[1].t)});
    const ultPedido = c => { const v = visDe(c).filter(x => x[4] > 0); return v[v.length - 1] || null; };
    const chipsC = (c, no) => ['¿Qué le ofrezco?', '¿Qué dejó de comprar?', '¿Qué marcas compra?', '¿Cada cuánto compra?'].concat(DI && cubre(c) ? ['¿En qué fechas compró?'] : [], ['Evolución de compras', 'Última visita', 'Todo sobre el cliente']).filter(x => !no || !no.includes(x)).slice(0, 6);
    const acc = c => { const a = []; if (c.gps) a.push({t: 'Cómo llegar', u: `https://www.google.com/maps/dir/?api=1&destination=${c.gps[0]},${c.gps[1]}`, i: 'ir'}); if (c.lp) a.push({t: 'Precios LP ' + c.lp, lp: c.id, i: 'lp'}); if (c.tel && c.tel[0]) a.push({t: 'Llamar', u: 'tel:' + c.tel[0], i: 'tel'}); return a; };
    function ofertas(c){
      const out = {dejo: [], ing: [], amp: [], par: []};
      const ya = new Set(filas(c).filter(r => r[2] > 0).map(r => r[0]));
      // dejó de comprar: lo llevaba en los 3 meses anteriores y no en el último
      const ant = TRI.slice(0, -1), ul = TRI[TRI.length - 1]; if (ul){ const rec = new Set(filas(c).filter(r => r[2] > 0 && NM[r[1]] >= ul).map(r => r[0])); ((M.dia && M.dia.get(c.id)) || []).forEach(r => { if (r[2] > 0 && r[0].slice(0, 7) >= ul) rec.add(r[0] && r[1]); }); agrupar(c, ant, 'a').forEach(([a, v]) => { if (!rec.has(a)) out.dejo.push([a, v / ant.length, NM[Math.max(...filas(c).filter(r => r[0] === a && r[2] > 0).map(r => r[1]))]]); }); out.dejo.sort((x, y) => y[1] - x[1]); }
      if (c.oferta){ out.ing = c.oferta.ing; out.amp = c.oferta.amp; }
      else if (c.top && M.foco){
        const b = new Set([...ya].map(i => ART[i].c).concat(M.focoAntes[c.id] || [])), pm = ['13.1', '13.2', '13.5', '12.1', '12.2'].includes(c.pm) ? c.pm : '13.1';
        M.foco.forEach(f => { const req = f.skus.filter(s => s.pm[pm] > 0), l = req.length ? req : f.skus, n = f.m + ' · ' + f.n; if (!f.skus.some(s => b.has(s.c))) out.ing.push({n, s: l.map(s => s.c)}); else { const x = l.filter(s => !b.has(s.c)); if (x.length) out.amp.push({n, s: x.map(s => s.c)}); } });
      }
      const P = M.pen[c.pm]; if (P) out.par = P.a.filter(([a]) => !ya.has(a)).slice(0, 10).map(([a, n]) => [a, Math.round(n / P.n * 100)]);
      return out;
    }
    const FOC = new Map(); (M.foco || []).forEach(f => f.skus.forEach(x => FOC.set(x.c, x.d)));
    const nomCod = cod => iArt.has(cod) ? ART[iArt.get(cod)].n : M.precios[cod] ? tit(M.precios[cod].d) + tam(M.precios[cod].r) : FOC.has(cod) ? tit(FOC.get(cod).replace(/-(CAJA|DISPLAY|PQT|UND|FARDO|PACK|BOLSA|PAQUETE)\b.*$/i, '')) + tam(FOC.get(cod)) : 'Código ' + cod;
    const pr = (c, cod) => { const p = M.precios[cod]; return p && c.lp && p.p && p.p[c.lp] ? p.p[c.lp] : null; };
    const stk = cod => M.stock ? (M.stock[cod] || 0) : null;
    const stkTxt = cod => { const s = stk(cod); return s == null ? '' : s <= 0 ? 'sin stock' : s < (M.stockMin || 1000) ? 'stock bajo (' + nume(s) + ')' : 'hay stock'; };
    const filaArt = (c, cod, v, extra) => { const p = pr(c, cod); return {t: nomCod(cod), s: [extra, p && p.u ? 'Gs.\u00a0' + nume(p.u) + ' c/u' : '', stkTxt(cod)].filter(Boolean).join(' · '), v: v || '', ton: stk(cod) === 0 ? 'mal' : ''}; };

    const prox = c => { const d = [...new Set(c.v.flatMap(v => v.dias))]; for (let i = 0; i < 7; i++){ const f = mas(HOY, i); if (d.includes(fDe(f).getDay())) return ` La próxima le toca **${i === 0 ? 'hoy' : i === 1 ? 'mañana' : 'el ' + dm(f)}**.`; } return ''; };
    const R1 = {
      ficha(c){
        const f = [], prom = c.prom, H = hechas(c), u = H[H.length - 1], VM = visDe(c).filter(v => v[0].startsWith(YM)), up = ultPedido(c);
        if (c.hoyM != null) f.push([cap(MES[+YM.slice(5) - 1]), gs(c.hoyM), c.hoyM > 0 ? (c.hoyM >= prom ? 'bien' : '') : 'mal']); else if (ULTM) f.push([nomM(ULTM), gs(sumMes(c, ULTM))]);
        f.push(['Promedio 3 meses', gs(prom)]);
        if (c.hoyM != null && prom > c.hoyM) f.push(['Le falta para su promedio', gs(prom - c.hoyM)]);
        const B = [{k: 'nums', f}], D = [];
        D.push(['Código', (c.cod || '—') + (c.ali && c.ali !== c.cod ? ' (ventas: ' + c.ali + ')' : '')]); D.push(['Ciudad', c.ciu || '—']); if (c.dir) D.push(['Dirección', tit(c.dir)]); if (c.tel && c.tel.length) D.push(['Teléfono', c.tel.join(' / ')]); if (c.correo) D.push(['Correo', c.correo.toLowerCase()]); if (c.razon) D.push(['Razón social', tit(c.razon)]); if (c.ruc) D.push(['RUC', c.ruc]);
        D.push(['PM', pmTxt(c)]); D.push(['Lista de precios', c.lp ? 'LP ' + c.lp : 'sin LP cargado']);
        c.v.forEach(v => { const x = vendDe(v.vc); D.push([cap(PERS), nomV(v.vc) + ' · ' + v.vc + (v.dias.length ? ' · ' + lista(v.dias.map(d => DIA[d])) : '')]); if (x && M.sups[x.sup]) D.push(['Supervisor', (M.sups[x.sup].n || x.sup) + ' · ' + x.sup]); });
        if (u) D.push(['Última visita', dm(u[0]) + (u[2] ? ' a las ' + u[2] : '')]);
        if (VM.length) D.push(['Visitas de ' + MES[+YM.slice(5) - 1], VM.filter(v => v[1] !== 'N' && v[1] !== 'C').length + ' hechas' + (VM.some(v => v[1] === 'N') ? ', ' + VM.filter(v => v[1] === 'N').length + ' sin hacer' : '')]);
        const lF = cubre(c) ? porFecha(c) : [], rt = lF.length ? ritmo(c) : null; const uF = ultF(c); if (uF) D.push(['Última compra', uF.length > 7 ? dm(uF) + (uF.slice(0, 4) !== HOY.slice(0, 4) ? '/' + uF.slice(2, 4) : '') + ' (' + haceT(uF) + ')' : nomM(uF)]); if (rt) D.push(['Compra', 'cada ' + pl(rt.cada, 'día', 'días')]);
        if (up) D.push(['Último pedido en visita', gs(up[4]) + ' el ' + dm(up[0])]);
        const vs = M.visS.get(c.id); if (vs && vs.length){ const w = vs.slice().sort((a, b) => a[0] < b[0] ? 1 : -1)[0]; D.push(['Última visita del supervisor', dm(w[0]) + (w[2] ? ' a las ' + w[2] : '')]); }
        D.push(['Ubicación GPS', c.gps ? 'cargada' : 'sin GPS']);
        if (c.b) D.push(['Estado', 'Cerrado desde el ' + dm(c.baja.f) + (c.baja.e === 'Aprobado' ? ' (confirmado)' : ' (falta confirmar)')]);
        if (c.sinRuta) D.push(['Ruteo', 'Tiene compras pero no está en el ruteo actual']);
        B.push({k: 'datos', f: D});
        if (filas(c).length){ B.push({k: 'sec', t: 'Compras por mes'}); B.push(barrasMes(c)); const g = agrupar(c, NM.slice(-4), 'm').slice(0, 5); if (g.length){ B.push({k: 'sec', t: 'Sus marcas más fuertes'}); B.push({k: 'barras', f: g.map(x => [x[0], x[1], gs(x[1])])}); } }
        const o = ofertas(c); if (o.dejo.length){ B.push({k: 'sec', t: 'Dejó de comprar'}); B.push({k: 'lista', max: 3, f: o.dejo.slice(0, 8).map(([a, v, m]) => ({t: ART[a].n, s: 'última compra en ' + nomM(m).toLowerCase(), v: gs(v) + '/mes'}))}); }
        const g = gest(c); if (g){ B.push({k: 'sec', t: 'Última ficha enviada'}); B.push({k: 'datos', f: g}); }
        const tx = c.b ? `**${c.n}** figura como **cerrado**.` : c.hoyM != null ? (c.hoyM <= 0 ? `**${c.n}** todavía **no compró en ${MES[+YM.slice(5) - 1]}**.${fraseU(c)}` : `**${c.n}** lleva comprado **${gs(c.hoyM)}** en ${MES[+YM.slice(5) - 1]}${prom ? `, el **${Math.round(c.hoyM / prom * 100)}%** de su promedio` : ''}.`) : `Esto es todo lo que tengo de **${c.n}**.`;
        return {t: tx, b: B, a: acc(c), chips: chipsC(c, ['Todo sobre el cliente', 'Evolución de compras']), f: fteVentas({curso: hayMes})};
      },
      compra(c, q){
        const set = setDe(q);
        if (!set && !q.meses && !q.dia && !q.sem){ const P = periodo(q), v = sumMes(c, ULTM), k = cambio(v, c.prom); return {t: hayMes ? (v > 0 ? `**${c.n}** lleva comprado **${gs(v)}** en ${MES[+YM.slice(5) - 1]}. Su promedio de 3 meses es **${gs(c.prom)}**${c.prom > v ? `, le faltan **${gs(c.prom - v)}** para alcanzarlo` : c.prom ? ', ya lo superó' : ''}.` : `**${c.n}** todavía **no compró en ${MES[+YM.slice(5) - 1]}**. Su promedio de 3 meses es **${gs(c.prom)}**.`) : `En ${nomM(ULTM).toLowerCase()}, el último mes cargado, **${c.n}** compró **${gs(v)}**${k != null ? ` (promedio ${gs(c.prom)})` : ''}.`, b: [barrasMes(c)], a: acc(c), chips: chipsC(c, ['Evolución de compras']), f: fteVentas(P)}; }
        if (q.dia || q.sem){
          const a = q.dia ? q.dia.d : q.sem.a, b = q.dia ? q.dia.d : q.sem.b, n = (q.dia || q.sem).n; if (cubre(c) && a <= DI.hasta){ const l = porFecha(c).filter(x => x[0] >= a && x[0] <= b); if (l.length || M.app === 'TM2' || DI.completa) return {t: l.length ? `**${c.n}** compró **${gs(l.reduce((t, x) => t + x[1].t, 0))}** ${n}.` : `**${c.n}** no compró ${n}.`, b: l.length === 1 ? [{k: 'lista', max: 8, f: l[0][1].a.filter(z => z[1] > 0).sort((x, y) => y[1] - x[1]).map(z => ({t: ART[z[0]].n, s: ART[z[0]].mn, v: gs(z[1])}))}] : l.length ? [{k: 'lista', max: 8, f: l.map(filaDia)}] : [], chips: ['¿Cada cuánto compra?'].concat(chipsC(c)), f: notaD}; }
          const vs = visDe(c).filter(v => v[0] >= a && v[0] <= b && v[1] !== 'N');
          const t = vs.reduce((x, v) => x + v[4], 0); return {t: t > 0 ? `**${c.n}** hizo un pedido de **${gs(t)}** ${n}, según lo cargado en la visita.` : `No hay pedidos de **${c.n}** cargados en visitas ${n}${b > (M.visHasta || '') ? ` (las marcaciones llegan al ${dm(M.visHasta)})` : ''}.`, chips: chipsC(c)};
        }
        const P = periodo(q, set ? NM.slice(-4) : null); if (P.falta) return sinPeriodo(P);
        const v = sumar(c, P.ms, set), N = nomSet(q), B = [];
        if (P.ms.length > 1 || set) B.push(set && !q.meses ? barrasMes(c, set) : {k: 'barras', f: P.ms.map(m => { const x = sumMes(c, m, set); return [nomM(m), x, gs(x), m === YM]; })});
        if (set && v > 0){ B.push({k: 'sec', t: 'Qué lleva'}); B.push({k: 'lista', max: 8, f: agrupar(c, P.ms, 'a', set).map(([a, x]) => ({t: ART[a].n, s: ART[a].ref.toLowerCase(), v: gs(x)}))}); }
        else if (!set && v > 0){ B.push({k: 'sec', t: 'Por marca'}); const g = agrupar(c, P.ms, 'm'); B.push({k: 'barras', f: g.slice(0, 8).map(x => [x[0], x[1], gs(x[1])])}); }
        const pt = set && !q.meses ? 'desde ' + nomM(NM.slice(-4)[0]).toLowerCase() : P.t;
        return {t: v > 0 ? `**${c.n}** compró **${gs(v)}**${N ? ' de **' + N + '**' : ''} ${pt}.` : `**${c.n}** **no compró${N ? ' ' + N : ''}** ${pt}.`, b: B, chips: chipsC(c), f: [P.aviso, fteVentas(P, set)].filter(Boolean).join(' ')};
      },
      anual(c, q){ return Object.assign(anual([c], q, c.n), {chips: chipsC(c), a: acc(c)}); },
      evolucion(c, q){
        const set = setDe(q), ms = NM.slice(-6), k = TRI.length > 1 ? cambio(sumMes(c, TRI[TRI.length - 1], set), sumMes(c, TRI[TRI.length - 2], set)) : null, N = nomSet(q);
        const vals = NM.map(m => [m, sumMes(c, m, set)]).filter(x => x[0] < YM), mej = vals.slice().sort((a, b) => b[1] - a[1])[0];
        const anio = NM.filter(m => m.startsWith(String(+HOY.slice(0, 4) - 1))), B = [barrasMes(c, set)];
        if (anio.length){ B.push({k: 'sec', t: 'Contra el año pasado'}); B.push({k: 'lista', max: 12, f: CERR.filter(m => m.startsWith(HOY.slice(0, 4)) && NM.includes((+HOY.slice(0, 4) - 1) + m.slice(4))).map(m => { const a = sumMes(c, m, set), b = sumMes(c, (+HOY.slice(0, 4) - 1) + m.slice(4), set), p = cambio(a, b); return {t: cap(MES[+m.slice(5) - 1]), s: `${gs(b)} en ${+HOY.slice(0, 4) - 1}`, v: gs(a), vs: pctT(p), ton: p == null ? '' : p >= 0 ? 'bien' : 'mal'}; })}); }
        return {t: `Evolución de **${c.n}**${N ? ' en **' + N + '**' : ''}: ${k == null ? '' : `en ${nomM(TRI[TRI.length - 1]).toLowerCase()} ${k === 0 ? 'se mantuvo igual que' : k > 0 ? `subió **${k}%** contra` : `bajó **${-k}%** contra`} ${nomM(TRI[TRI.length - 2]).toLowerCase()}. `}${mej && mej[1] > 0 ? `Su mejor mes fue **${nomM(mej[0]).toLowerCase()}** con **${gs(mej[1])}**.` : 'No tiene compras registradas.'}`, b: B, chips: chipsC(c, ['Evolución de compras']), f: fteVentas({curso: hayMes}, set)};
      },
      promedio(c, q){ const set = setDe(q); if (set){ const v = TRI.reduce((t, m) => t + sumMes(c, m, set), 0) / (TRI.length || 1); return {t: `**${c.n}** compra en promedio **${gs(v)}** por mes de **${nomSet(q)}** (${TRI.map(m => nomM(m).toLowerCase()).join(', ')}).`, b: [barrasMes(c, set)], chips: chipsC(c)}; } return {t: `El promedio de 3 meses de **${c.n}** es **${gs(c.prom)}** (${lista(TRI.map(m => nomM(m).toLowerCase()))}).`, b: [{k: 'barras', f: TRI.map(m => [nomM(m), sumMes(c, m), gs(sumMes(c, m))])}], chips: chipsC(c)}; },
      falta(c){ if (c.hoyM == null) return {t: `Todavía no hay compras de ${MES[+YM.slice(5) - 1]} cargadas, así que no puedo calcular cuánto le falta a **${c.n}**. Su promedio es **${gs(c.prom)}**.`, chips: chipsC(c)}; const d = c.prom - c.hoyM; return {t: !c.prom ? `**${c.n}** no tiene compras en los últimos 3 meses para comparar.` : d > 0 ? `A **${c.n}** le faltan **${gs(d)}** para llegar a su promedio. Va **${Math.round(c.hoyM / c.prom * 100)}%**.` : `**${c.n}** ya superó su promedio por **${gs(-d)}** (**${Math.round(c.hoyM / c.prom * 100)}%**).`, b: [{k: 'nums', f: [['Comprado', gs(c.hoyM)], ['Promedio', gs(c.prom)]]}], chips: chipsC(c), f: fteVentas({curso: true})}; },
      marcas(c, q){ const P = periodo(q, NM.slice(-4)); if (!q.meses && P.ms.length) P.t = 'desde ' + nomM(P.ms[0]).toLowerCase(); if (P.falta) return sinPeriodo(P); const g = agrupar(c, P.ms, 'm'), T = g.reduce((a, x) => a + x[1], 0); return g.length ? {t: `**${c.n}** compra **${pl(g.length, 'marca', 'marcas')}** ${q.meses ? P.t : 'desde ' + nomM(P.ms[0]).toLowerCase()}. La principal es **${g[0][0]}**, con el **${Math.round(g[0][1] / T * 100)}%** de sus compras.`, b: [{k: 'barras', max: 10, f: g.map(x => [x[0], x[1], gs(x[1])])}], chips: ['¿Qué productos compra?'].concat(chipsC(c, ['¿Qué marcas compra?'])), f: fteVentas(P, 1)} : {t: `**${c.n}** no tiene compras ${P.t}.`, chips: chipsC(c)}; },
      articulos(c, q){ const set = setDe(q), P = periodo(q, NM.slice(-4)); if (!q.meses && P.ms.length) P.t = 'desde ' + nomM(P.ms[0]).toLowerCase(); if (P.falta) return sinPeriodo(P); const g = agrupar(c, P.ms, 'a', set); return g.length ? {t: `**${c.n}** compró **${pl(g.length, 'producto', 'productos')}**${set ? ' de **' + nomSet(q) + '**' : ''} ${q.meses ? P.t : 'desde ' + nomM(P.ms[0]).toLowerCase()}, por **${gs(g.reduce((a, x) => a + x[1], 0))}**.`, b: [{k: 'lista', max: 10, f: g.map(([a, v]) => ({t: ART[a].n, s: ART[a].mn + (ART[a].ref ? ' · ' + ART[a].ref.toLowerCase() : ''), v: gs(v)}))}], chips: chipsC(c), f: fteVentas(P, 1)} : {t: `**${c.n}** no compró${set ? ' ' + nomSet(q) : ''} ${P.t}.`, chips: chipsC(c)}; },
      dejo(c){ const o = ofertas(c).dejo, ul = TRI[TRI.length - 1]; if (!ul) return {t: 'No tengo suficientes meses cargados para compararlo.'}; return o.length ? {t: `**${c.n}** dejó de comprar **${pl(o.length, 'producto', 'productos')}** que llevaba antes de ${nomM(ul).toLowerCase()}. Suman unos **${gs(o.reduce((a, x) => a + x[1], 0))} por mes**.`, b: [{k: 'lista', max: 10, f: o.map(([a, v, m]) => Object.assign(filaArt(c, ART[a].c, gs(v) + '/mes', 'última compra en ' + nomM(m).toLowerCase())))}], chips: chipsC(c, ['¿Qué dejó de comprar?'])} : {t: filas(c).length ? `**${c.n}** sigue comprando todo lo que llevaba en los meses anteriores.` : `**${c.n}** no tiene compras registradas desde ${rangoMeses.split(' a ')[0]}.`, chips: chipsC(c)}; },
      oferta(c){
        const o = ofertas(c), B = [], usados = new Set();
        const hay = cod => { const s = stk(cod); return s == null || s > 0; };
        ['amp', 'ing'].forEach(z => { o[z] = o[z].map(g => ({n: g.n, s: g.s.filter(hay)})).filter(g => g.s.length); });
        const dj = o.dejo.filter(([a]) => hay(ART[a].c)).slice(0, 5); if (dj.length){ B.push({k: 'sec', t: '1. Recuperar lo que dejó de comprar'}); B.push({k: 'lista', max: 5, f: dj.map(([a, v, m]) => { usados.add(ART[a].c); return filaArt(c, ART[a].c, gs(v) + '/mes', 'última vez en ' + nomM(m).toLowerCase()); })}); }
        const pa = o.par.filter(([a]) => hay(ART[a].c) && !usados.has(ART[a].c)).slice(0, 5); if (pa.length){ B.push({k: 'sec', t: (B.length ? '2' : '1') + '. Lo compran clientes como él y él no'}); B.push({k: 'lista', max: 5, f: pa.map(([a, p]) => filaArt(c, ART[a].c, p + '%', 'de los clientes con PM ' + c.pm))}); }
        const n0 = B.filter(x => x.k === 'sec').length;
        if (o.amp.length){ B.push({k: 'sec', t: (n0 + 1) + '. Completar marcas que ya trabaja'}); B.push({k: 'lista', max: 4, f: o.amp.slice(0, 12).map(g => ({t: g.n, s: g.s.slice(0, 4).map(nomCod).join(', ') + (g.s.length > 4 ? ' y ' + (g.s.length - 4) + ' más' : ''), v: g.s.length + ' prod.'}))}); }
        if (o.ing.length){ B.push({k: 'sec', t: (n0 + (o.amp.length ? 2 : 1)) + '. Marcas foco que todavía no tiene'}); B.push({k: 'lista', max: 4, f: o.ing.slice(0, 14).map(g => ({t: g.n, s: g.s.slice(0, 4).map(nomCod).join(', ') + (g.s.length > 4 ? ' y ' + (g.s.length - 4) + ' más' : ''), v: g.s.length + ' prod.'}))}); }
        return B.length ? {t: `Esto le podés ofrecer a **${c.n}**, en orden de importancia. ${M.stock ? 'Ya descarté lo que está sin stock.' : ''}`.trim(), b: B, a: acc(c), chips: chipsC(c, ['¿Qué le ofrezco?']), f: M.fStock ? 'Stock al ' + dm(M.fStock) : ''} : {t: `No encontré oportunidades claras para **${c.n}**: ${filas(c).length ? 'compra lo mismo de siempre y lo habitual de su PM' : 'no tiene compras registradas ni un PM con datos para comparar'}.`, chips: chipsC(c)};
      },
      sinCompra(c, q){ const set = setDe(q); return q.meses || set ? R1.compra(c, q) : (c.hoyM != null ? R1.compra(c, q) : R1.compra(c, q)); },
      frecuencia(c){ const l = porFecha(c), R = ritmo(c); if (!l.length) return R1.ultCompra(c, {}); const h = entre(l[0][0], HOY);
        return {t: `La última compra de **${c.n}** fue **${haceT(l[0][0])}**, el ${dm(l[0][0])}.${R ? ` Suele comprar **cada ${pl(R.cada, 'día', 'días')}**${R.dia >= 0 ? `, casi siempre los **${DIA[R.dia].replace(/o$/, 'os')}**` : ''}. ${h > R.cada * 1.6 + 2 ? `Ya pasó su ritmo normal: **conviene visitarlo**.` : h >= R.cada ? 'Ya le toca volver a comprar.' : `Le tocaría cerca del **${dm(mas(l[0][0], R.cada))}**.`}` : ' Tiene pocas compras para calcular cada cuánto compra.'}`, b: [{k: 'sec', t: 'Últimas compras'}, {k: 'lista', max: 5, f: l.slice(0, 40).map(filaDia)}], a: acc(c), chips: chipsC(c), f: notaD}; },
      ultCompra(c){ const lD = porFecha(c); if (lD.length && cubre(c) && enPie(c)){ const x = enPie(c); return {t: `La última compra de **${c.n}** fue **${haceT(x[0])}**, el **${dm(x[0])}**, por **${gs(x[1].t)}**.`, b: [{k: 'sec', t: 'Qué llevó ese día'}, {k: 'lista', max: 6, f: x[1].a.filter(a => a[1] > 0).sort((a, b) => b[1] - a[1]).map(a => ({t: ART[a[0]].n, s: ART[a[0]].mn, v: gs(a[1])}))}].concat(lD.length > 1 ? [{k: 'sec', t: 'Compras anteriores'}, {k: 'lista', max: 4, f: lD.slice(1, 30).map(filaDia)}] : []), chips: ['¿Cada cuánto compra?'].concat(chipsC(c)), f: notaD}; }
        const i = filas(c).filter(r => r[2] > 0).reduce((a, r) => Math.max(a, r[1]), -1), up = pedidoU(c); const um = up && up[0].slice(0, 7), m = i >= 0 ? NM[i] : ''; return {t: up && (!m || um >= m) ? `El último pedido de **${c.n}** fue el **${dm(up[0])}**, por **${gs(up[4])}**.` : m ? `La última compra de **${c.n}** fue en **${nomM(m).toLowerCase()}**, por **${gs(sumMes(c, m))}**.${M.app === 'TM2' ? ' Las compras de este canal vienen por mes, sin el día exacto.' : ''}` : `**${c.n}** no tiene compras registradas desde ${rangoMeses.split(' a ')[0]}.`, b: m ? [{k: 'sec', t: 'Qué llevó en ' + nomM(m).toLowerCase()}, {k: 'lista', max: 6, f: agrupar(c, [m], 'a').map(([a, v]) => ({t: ART[a].n, s: ART[a].mn, v: gs(v)}))}] : [], chips: chipsC(c)}; },
      ultVisita(c){ const H = hechas(c), u = H[H.length - 1], vs = (M.visS.get(c.id) || []).slice().sort((a, b) => a[0] < b[0] ? 1 : -1)[0]; return {t: u ? `La última visita a **${c.n}** fue el **${dm(u[0])}**${u[2] ? ` a las **${u[2]}**` : ''}, de ${nomV(u[5])}.${u[4] > 0 ? ` Hizo un pedido de **${gs(u[4])}**.` : M.app === 'TR1' ? ' No cargó pedido.' : ''}${prox(c)}` : `No hay visitas marcadas a **${c.n}**${M.visDesde ? ' desde el ' + dm(M.visDesde) : ''}.`, b: H.length ? [{k: 'lista', max: 6, f: H.slice().reverse().slice(0, 20).map(filaVis)}] : [], chips: chipsC(c, ['Última visita']), f: [vs ? 'Última visita del supervisor: ' + dm(vs[0]) : '', M.visHasta ? 'Marcaciones hasta el ' + dm(M.visHasta) : ''].filter(Boolean).join(' · ')}; },
      visitas(c, q){
        const [a, b, n] = rango(q), V = visDe(c).filter(v => v[0] >= a && v[0] <= b), H = V.filter(v => v[1] !== 'N' && v[1] !== 'C'), N = V.filter(v => v[1] === 'N'), fu = a > (M.visHasta || '');
        if (fu) return {t: `Las marcaciones llegan hasta el **${dm(M.visHasta)}**, todavía no tengo las de ${n}.`, chips: ['Última visita']};
        return {t: V.length ? `**${c.n}** tuvo **${pl(H.length, 'visita', 'visitas')}** ${n}${N.length ? ` y **${N.length} ${N.length === 1 ? 'vez no lo visitaron' : 'veces no lo visitaron'}** cuando le tocaba` : H.length ? ', no le faltó ninguna' : ''}.` : `**${c.n}** no tenía visitas programadas ni marcadas ${n}.`, b: V.length ? [{k: 'lista', max: 10, f: V.slice().reverse().map(filaVis)}] : [], chips: chipsC(c, ['Última visita']), f: 'Marcaciones hasta el ' + dm(M.visHasta)};
      },
      noVisita(c, q){ return R1.visitas(c, q); }, cumpl(c, q){ return R1.visitas(c, q); },
      horas(c, q){ const H = hechas(c).filter(v => v[2]); if (!H.length) return {t: `No hay horas marcadas en **${c.n}**.`}; const mi = h => +h.slice(0, 2) * 60 + +h.slice(3), m = H.map(v => mi(v[2])).sort((a, b) => a - b)[H.length >> 1], du = H.filter(v => v[3] && mi(v[3]) > mi(v[2])).map(v => mi(v[3]) - mi(v[2])), d = du.length ? Math.round(du.reduce((a, b) => a + b, 0) / du.length) : null; return {t: `A **${c.n}** lo suelen visitar cerca de las **${p2(m / 60 | 0)}:${p2(m % 60)}**${d ? ` y se quedan unos **${d} minutos**` : ''}.`, b: [{k: 'lista', max: 8, f: H.slice().reverse().slice(0, 20).map(filaVis)}], chips: chipsC(c)}; },
      dias(c){ const d = [...new Set(c.v.flatMap(v => v.dias))].sort(), w = fDe(HOY).getDay(); let px = ''; for (let i = 0; i < 7 && !px; i++){ const f = mas(HOY, i); if (d.includes(fDe(f).getDay())) px = i === 0 ? 'hoy' : i === 1 ? 'mañana' : 'el ' + dm(f); } return {t: d.length ? `A **${c.n}** se lo visita los **${lista(d.map(x => DIA[x]))}**. La próxima visita es **${px}**.` : `**${c.n}** no tiene día de visita en el ruteo.`, b: c.v.length > 1 ? [{k: 'datos', f: c.v.map(v => [nomV(v.vc), lista(v.dias.map(x => DIA[x])) || '—'])}] : [], a: acc(c), chips: chipsC(c)}; },
      atiende(c){ const v = c.v[0], x = vendDe(v.vc), s = x && M.sups[x.sup]; return {t: `A **${c.n}** lo atiende **${c.v.map(o => nomV(o.vc) + ' (' + o.vc + ')').join('** y **')}**${s && s.n ? `, del equipo de **${s.n}**` : ''}.`, b: [{k: 'datos', f: c.v.map(o => ['Días de ' + nomV(o.vc).split(' ')[0], lista(o.dias.map(d => DIA[d])) || '—'])}], chips: chipsC(c)}; },
      telefono(c){ return c.tel && c.tel.length ? {t: `El teléfono de **${c.n}** es **${c.tel.join('** o **')}**.`, a: c.tel.map(t => ({t: 'Llamar al ' + t, u: 'tel:' + t, i: 'tel'})), chips: chipsC(c)} : noEsta(c, 'el teléfono'); },
      correo(c){ return c.correo ? {t: `El correo de **${c.n}** es **${c.correo.toLowerCase()}**.`, chips: chipsC(c)} : noEsta(c, 'el correo'); },
      ruc(c){ return c.ruc ? {t: `**${c.n}**: RUC **${c.ruc}**${c.razon ? `, razón social **${tit(c.razon)}**` : ''}.`, chips: chipsC(c)} : noEsta(c, 'el RUC'); },
      direccion(c){ return {t: c.dir || c.gps ? `**${c.n}** está en **${c.dir ? tit(c.dir) + ', ' : ''}${c.ciu}**.${c.gps ? ' Tocá «Cómo llegar» para abrir el mapa.' : ' No tiene el GPS cargado.'}` : `**${c.n}** está en **${c.ciu || 'una ciudad sin cargar'}**, pero no tiene el GPS${M.app === 'TR1' ? '' : ' ni la dirección'} cargado.`, a: acc(c), chips: chipsC(c)}; },
      ciudad(c){ return R1.direccion(c); }, sinGps(c){ return R1.direccion(c); },
      pm(c){ return {t: `**${c.n}** es PM **${pmTxt(c)}**.`, chips: chipsC(c)}; }, lp(c){ return {t: c.lp ? `**${c.n}** usa la **lista de precios ${c.lp}**.` : `**${c.n}** no tiene lista de precios cargada.`, a: acc(c), chips: chipsC(c)}; },
      codigo(c){ return {t: `El código de **${c.n}** es **${c.cod || '—'}**${c.ali && c.ali !== c.cod ? ` (en ventas, ${c.ali})` : ''}.`, chips: chipsC(c)}; },
      bajas(c){ return c.baja ? {t: `**${c.n}** fue marcado como cerrado el **${dm(c.baja.f)}**. Estado: **${c.baja.e}**.`, chips: chipsC(c)} : {t: `**${c.n}** no está marcado como cerrado.`, chips: chipsC(c)}; },
      fotos(c){ const g = gest(c), fo = M.gestion.filter(r => esDe(r, c) && r['Enlace foto']).concat(M.fotos.filter(r => esDe(r, c) && r.Enlace)), co = M.gestion.filter(r => esDe(r, c) && String(r.Comentario || '').trim()); if (!g && !fo.length) return {t: `No hay fotos ni fichas enviadas de **${c.n}**.`, chips: chipsC(c)}; const B = []; if (g) B.push({k: 'datos', f: g}); if (fo.length) B.push({k: 'fotos', f: fo.slice(0, 6).map(r => ({u: r['Enlace foto'] || r.Enlace, t: [r.Marca, r['Categoría'] || r.Tipo].filter(Boolean).join(' · '), s: r.Fecha ? dm(r.Fecha) : ''}))}); if (co.length){ B.push({k: 'sec', t: 'Comentarios'}); B.push({k: 'lista', max: 5, f: co.slice(0, 15).map(r => ({t: r.Comentario, s: [r.Fecha && dm(r.Fecha), r['Acción'], r.Marca].filter(Boolean).join(' · ')}))}); } return {t: `De **${c.n}** tengo **${pl(fo.length, 'foto', 'fotos')}** y ${pl(co.length, 'comentario', 'comentarios')}.`, b: B, chips: chipsC(c)}; },
      plan(c){ const p = M.gestion.filter(r => esDe(r, c) && r['Acción'] === 'Plan de acción' && r.Comentario).sort((a, b) => a.Fecha < b.Fecha ? 1 : -1)[0]; return {t: p ? `Plan de acción para **${c.n}** (${dm(p.Fecha)}): “${p.Comentario}”` : `**${c.n}** no tiene un plan de acción cargado.`, chips: chipsC(c)}; },
      precio(c, q){ return precioDe(q, c); }, stock(c, q){ return precioDe(q, c); }, caen(c, q){ return R1.evolucion(c, q); }, crecen(c, q){ return R1.evolucion(c, q); }
    };
    const noEsta = (c, que) => ({t: `No tengo cargado ${que} de **${c.n}**.${M.app === 'TR1' ? ' El padrón de clientes de TR1 se sube sin esa columna; si se exporta con ella, lo voy a mostrar.' : ''}`, chips: chipsC(c)});
    const filaVis = v => ({t: cap(dm(v[0])), s: ({V: 'visitado', O: 'visitado fuera de su día', F: 'visitado fuera de ruta', N: 'no visitado', C: 'cliente cerrado'})[v[1]] + (v[2] ? ' · ' + v[2] + (v[3] && v[3] !== v[2] ? ' a ' + v[3] : '') : ''), v: v[4] > 0 ? gs(v[4]) : '', ton: v[1] === 'N' ? 'mal' : 'bien'});
    const codsDe = c => [c.cod, c.ali, c.id].filter(Boolean);
    const esDe = (r, c) => codsDe(c).includes(String(r['Código'] || '').trim()) || codsDe(c).some(k => String(r.Subcliente || '').startsWith(k + '-')) || (!r['Código'] && !r.Subcliente && nrm(r.Cliente) === c.nn);
    function gest(c){ const g = M.gestion.filter(r => esDe(r, c) && !/^Plan/.test(r['Acción'] || '')); if (!g.length) return null; const f = g.reduce((a, r) => r.Fecha > a ? r.Fecha : a, ''), u = g.filter(r => r.Fecha === f), n = {}; u.forEach(r => n[r['Acción']] = (n[r['Acción']] || 0) + 1); return [['Fecha', cap(dm(f))], ['Cargada por', u[0]['Cargado por'] || u[0]['Nombre vendedor'] || u[0]['Nombre repositor'] || '—'], ['Registros', Object.keys(n).map(k => k + ': ' + n[k]).join(' · ')]]; }
    function rango(q){ if (q.dia) return [q.dia.d, q.dia.d, q.dia.n]; if (q.sem) return [q.sem.a, q.sem.b, q.sem.n]; if (q.meses && q.meses.length) return [q.meses[0] + '-01', q.meses[q.meses.length - 1] + '-31', 'en ' + lista(q.meses.map(m => nomM(m).toLowerCase()))]; return [YM + '-01', YM + '-31', 'en ' + MES[+YM.slice(5) - 1]]; }

    // ---------------------------------------------------------------
    //  Precios y stock
    // ---------------------------------------------------------------
    function precioDe(q, c){
      let tk = q.tok.slice(); if (c) tk = tk.filter(t => !q.cliTok || !q.cliTok.has(t));
      const cods = q.r.match(/ \d{2,6} /g); let ps = PRE;
      const mt = q.mar.map(m => m.k); if (mt.length) ps = ps.filter(p => q.mar.some(m => palabra(p.t, m.k) || (iArt.has(p.c) && m.a.has(iArt.get(p.c)))));
      const num = tk.filter(t => /^\d+([.,]\d+)?(gr?|ml|l|lt|kg|cc)?$/.test(t)), pal = tk.filter(t => !num.includes(t));
      if (cods && !mt.length && !pal.length){ const k = cods[0].trim(); ps = PRE.filter(p => p.c === k); }
      else if (pal.length || num.length){ const x = productos(pal.concat(num), null); if (x){ const s = new Set(x.p.map(p => p.c)); x.a.forEach(i => s.add(ART[i].c)); ps = ps.filter(p => s.has(p.c)); } else ps = []; }
      if (!mt.length && !tk.length && !(cods)) return c ? {t: `¿De qué producto querés saber el precio para **${c.n}**? Usa la **LP ${c.lp || '—'}**.`, a: acc(c), chips: ['Precio de Menoyo', 'Precio del aceite Listo', 'Precio de Piacere'], espera: 'precio'} : {t: '¿De qué producto? Escribime la marca, el nombre o el código.', chips: ['Precio mayonesa Menoyo', 'Precio aceite Listo', 'Stock de Piacere'], espera: 'precio'};
      if (!ps.length && mt.length && tk.length && !q._2){ const z = precioDe(Object.assign({}, q, {tok: [], cliTok: null, r: ' ', _2: 1}), c); z.t = `No encontré «${tk.join(' ')}» en **${nomSet({mar: q.mar})}**. Esto es lo que hay de esa marca.`; return z; }
      if (!ps.length) return {t: 'No encontré ese producto en las listas de precios. Probá con la marca, una palabra del nombre o el código.', chips: ['Precio mayonesa Menoyo', 'Precio aceite Listo']};
      const lps = c && c.lp ? [c.lp] : q.lp ? [q.lp] : [...new Set(ps.flatMap(p => Object.keys(p.p)))].sort((a, b) => a - b);
      const conP = ps.filter(p => lps.some(l => p.p[l])); const L = conP.length ? conP : ps, sol = /stock|existencia|dispon/.test(q.s) && !/precio/.test(q.s);
      const f = L.slice(0, 60).map(p => { const a = p.p[lps[0]], s = stk(p.c); if (sol) return {t: tit(p.d), s: [p.c, String(p.r).toLowerCase()].join(' · '), v: s == null ? '—' : s <= 0 ? 'Sin stock' : nume(s), ton: s > 0 ? (s < (M.stockMin || 1000) ? 'ojo' : 'bien') : 'mal'}; if (lps.length > 1) return {t: tit(p.d), s: [p.c, String(p.r).toLowerCase(), stkTxt(p.c)].filter(Boolean).join(' · '), tab: lps.filter(l => p.p[l]).map(l => ['LP ' + l, nume(p.p[l].u), nume(p.p[l].c)])}; return {t: tit(p.d), s: [p.c, String(p.r).toLowerCase(), stkTxt(p.c)].filter(Boolean).join(' · '), v: a && a.u != null ? 'Gs.\u00a0' + nume(a.u) : 'sin precio', vs: a && a.c != null ? 'caja ' + nume(a.c) : ''}; });
      const uno = L.length === 1 ? L[0] : null, s1 = uno && stk(uno.c), p1 = uno && uno.p[lps[0]];
      const t = sol ? (uno ? `**${tit(uno.d)}**: ${s1 > 0 ? `hay **${nume(s1)}** unidades en stock` : '**sin stock**'}.` : `Encontré **${L.length} productos**. ${L.filter(p => stk(p.c) <= 0).length ? `**${L.filter(p => stk(p.c) <= 0).length}** están sin stock.` : 'Todos tienen stock.'}`)
        : uno && lps.length === 1 && p1 ? `**${tit(uno.d)}** cuesta **Gs.\u00a0${nume(p1.u)}** la unidad y **Gs.\u00a0${nume(p1.c)}** la caja, con **LP ${lps[0]}**${c ? ` (la que usa ${c.n})` : ''}.` : `Encontré **${pl(L.length, 'producto', 'productos')}**${lps.length === 1 ? ` con precio en la **LP ${lps[0]}**${c ? `, la que usa **${c.n}**` : ''}` : ''}.`;
      return {t, b: [{k: 'lista', max: 8, f}], chips: c ? chipsC(c) : [], f: [M.fStock ? 'Stock al ' + dm(M.fStock) : '', L.length > 60 ? 'Muestro los primeros 60; escribí algo más del nombre para afinar.' : ''].filter(Boolean).join(' · ')};
    }

    // ---------------------------------------------------------------
    //  Respuestas sobre un GRUPO de clientes
    // ---------------------------------------------------------------
    const nMes = cap(MES[+YM.slice(5) - 1]).toLowerCase();
    const RG = {
      inactivos(q){
        const m = q.s.match(/ (\d+) (dias|semanas|meses) /), n = m ? +m[1] * ({dias: 1, semanas: 7, meses: 30})[m[2]] : 30, A = alcance(q); if (!DI) return RG.dejo(q);
        const base = A.xs.filter(c => !c.b && !c.sinRuta && cubre(c)), xs = base.map(c => { const l = porFecha(c); return l.length ? [c, entre(l[0][0], HOY)] : null; }).filter(x => x && x[1] >= n).sort((a, b) => b[0].prom - a[0].prom || a[1] - b[1]), ac = xs.filter(x => x[0].prom > 0), fu = A.xs.filter(c => !c.b && !c.sinRuta && !cubre(c)).length;
        if (!base.length) return {t: `No tengo compras por día de los clientes${A.t}.`, chips: ['¿Quiénes dejaron de comprar?']};
        return {t: xs.length ? `**${pl(xs.length, 'cliente', 'clientes')}**${A.t} no ${xs.length === 1 ? 'compra' : 'compran'} hace **${n} días o más**.${ac.length ? ` De esos, **${nume(ac.length)}** compraron en los últimos 3 meses: son los más fáciles de recuperar.` : ''}` : `Todos los clientes${A.t} que compraron alguna vez lo hicieron en los últimos ${n} días.`, b: xs.length ? [{k: 'lista', max: 10, f: xs.map(([c, d]) => filaC(c, d + ' días', {vs: 'prom. ' + gs(c.prom), ton: 'mal'}))}] : [], chips: ['¿Quiénes bajaron su compra?', '¿Quiénes no compraron este mes?'], f: notaD + (fu ? `. Faltan ${nume(fu)} clientes: sus carteras no vinieron en la base por día` : '')};
      },
      frecuencia(q){ return {t: '¿De qué cliente? Escribime el nombre o el código.', espera: 'frecuencia'}; },
      sinCompra(q){
        const A = alcance(q), set = setDe(q), P = periodo(q, set && !q.meses ? (hayMes ? [CERR[CERR.length - 1], YM].filter(Boolean) : [ULTM]) : null); if (set && !q.meses && P.ms.length > 1) P.t = 'desde ' + nomM(P.ms[0]).toLowerCase(); if (P.falta) return sinPeriodo(P);
        let xs = A.xs.filter(c => !c.sinRuta && !c.b); if (q.wd > 0 || q.dia){ const w = q.wd > 0 ? q.wd : fDe(q.dia.d).getDay(); xs = porDiaRuta(xs, w, q); A.t += ' que se visitan el ' + DIA[w]; }
        const no = xs.filter(c => sumar(c, P.ms, set) <= 0).sort((a, b) => (set ? sumar(b, TRI, set) - sumar(a, TRI, set) : 0) || b.prom - a.prom), pr_ = no.filter(c => (set ? sumar(c, TRI, set) : c.prom) > 0), N = nomSet(q), pot = pr_.reduce((t, c) => t + (set ? sumar(c, TRI, set) / TRI.length : c.prom), 0);
        if (!xs.length) return vacio(A);
        return {t: no.length ? `**${nume(no.length)} de ${pl(xs.length, 'cliente', 'clientes')}**${A.t} no compraron${N ? ' **' + N + '**' : ''} ${P.t}.${pr_.length ? ` De esos, **${nume(pr_.length)}** sí venían comprando: suman **${gs(pot)} por mes** en promedio.` : ''}` : `Todos los clientes${A.t} compraron${N ? ' ' + N : ''} ${P.t}.`, b: no.length ? [{k: 'sec', t: 'Primero los que más suelen comprar'}, {k: 'lista', max: 10, f: no.map(c => filaC(c, set ? gs(sumar(c, TRI, set) / (TRI.length || 1)) : gs(c.prom), {vs: 'promedio'}))}] : [], chips: ['¿Quiénes bajaron su compra?', 'Clientes sin visita esta semana', hayMes ? 'Top 10 clientes del mes' : 'Top 10 clientes'], f: [P.aviso, fteVentas(P, set)].filter(Boolean).join(' ')};
      },
      compraron(q){
        const A = alcance(q), set = setDe(q), P = periodo(q, set && !q.meses ? NM.slice(-4) : null); if (P.falta) return sinPeriodo(P);
        let xs = A.xs; if (q.wd > 0){ xs = porDiaRuta(xs, q.wd, q); A.t += ' del ' + DIA[q.wd]; }
        const setNo = q.marNo ? setDe({mar: q.marNo}) : null, si = xs.map(c => [c, sumar(c, P.ms, set)]).filter(x => x[1] > 0 && !(setNo && sumar(x[0], P.ms, setNo) > 0)).sort((a, b) => b[1] - a[1]), N = nomSet(q) + (setNo ? ' y no ' + lista(q.marNo.map(m => m.n)) : ''), T = si.reduce((a, x) => a + x[1], 0), RT = xs.filter(c => !c.sinRuta).length, pt = set && !q.meses ? 'desde ' + nomM(P.ms[0]).toLowerCase() : P.t;
        if (!xs.length) return vacio(A);
        return {t: si.length ? `**${pl(si.length, 'cliente', 'clientes')}**${A.t} ${si.length === 1 ? 'compró' : 'compraron'}${N ? ' **' + N + '**' : ''} ${pt}, por un total de **${gs(T)}**.${RT && si.length <= RT ? ` Es el **${Math.round(si.filter(x => !x[0].sinRuta).length / RT * 100)}%** de la cartera.` : ''}` : `Ningún cliente${A.t} compró${N ? ' ' + N : ''} ${pt}.`, b: si.length ? [{k: 'lista', max: 10, f: si.map(([c, v]) => filaC(c, gs(v)))}] : [], chips: N ? [`¿Quiénes no compraron ${N}?`] : ['¿Quiénes no compraron?', 'Marcas más vendidas'], f: [P.aviso, fteVentas(P, set)].filter(Boolean).join(' ')};
      },
      ranking(q){
        if (q.meses && q.meses.length === 2 && / que /.test(q.s)) return RG.mueven(q, !/ menos /.test(q.s));
        if (/ marcas? /.test(q.s)) return RG.marcas(q); if (/ (productos?|articulos?) /.test(q.s)) return RG.articulos(q);
        const n = q.n || 10, A = alcance(q), set = setDe(q), P = periodo(q); if (P.falta) return sinPeriodo(P);
        const si = A.xs.map(c => [c, sumar(c, P.ms, set)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), T = si.reduce((a, x) => a + x[1], 0), top = si.slice(0, n), tt = top.reduce((a, x) => a + x[1], 0); if (!si.length) return RG.compraron(q);
        const N = nomSet(q); return {t: `${top.length === 1 ? `El mejor cliente${A.t}${N ? ' en **' + N + '**' : ''} ${P.t} es **${top[0][0].n}**, con` : `Los **${top.length} mejores clientes**${A.t}${N ? ' en **' + N + '**' : ''} ${P.t} suman`} **${gs(tt)}**, el **${Math.round(tt / T * 100)}%** del total.`, b: [{k: 'lista', max: n, num: true, f: top.map(([c, v]) => { const p = !set && c.prom ? Math.round(v / c.prom * 100) : null; return filaC(c, gs(v), p != null && P.curso && P.ms.length === 1 ? {vs: p + '% de su prom.', ton: p >= 100 ? 'bien' : ''} : {}); })}], chips: ['¿Quiénes bajaron su compra?', '¿Quiénes no compraron este mes?', 'Marcas más vendidas'], f: [P.aviso, fteVentas(P, set)].filter(Boolean).join(' ')};
      },
      mueven(q, sube){
        const A = alcance(q), set = setDe(q), cerr = TRI[TRI.length - 1], ant = TRI.slice(0, -1); if (TRI.length < 2) return {t: 'No tengo suficientes meses cargados para comparar.'};
        const dos = q.meses && q.meses.length === 2 && q.meses.every(m => NM.includes(m)); const uso = q.meses && q.meses[0] !== YM && NM.includes(q.meses[0]) ? q.meses[0] : cerr, i = CERR.indexOf(uso), base = dos ? [q.meses[1]] : CERR.slice(Math.max(0, i - 2), i); if (!base.length) return {t: `No tengo meses anteriores a ${nomM(uso).toLowerCase()} para comparar.`};
        const xs = A.xs.filter(c => !c.b).map(c => { const a = sumMes(c, uso, set), b = base.reduce((t, m) => t + sumMes(c, m, set), 0) / base.length; return [c, a, b, a - b]; }).filter(x => sube ? x[3] > 0 && x[1] > 0 : x[3] < 0 && x[2] > 0).filter(x => Math.abs(x[3]) > x[2] * .15).sort((a, b) => sube ? b[3] - a[3] : a[3] - b[3]);
        const N = nomSet(q), T = xs.reduce((a, x) => a + x[3], 0), comp = lista(base.map(m => nomM(m).toLowerCase()));
        return {t: xs.length ? `**${pl(xs.length, 'cliente', 'clientes')}**${A.t} ${sube ? 'subieron' : 'bajaron'} su compra${N ? ' de **' + N + '**' : ''} en **${nomM(uso).toLowerCase()}** más de un 15% contra ${comp}. En total son **${gs(Math.abs(T))}** ${sube ? 'más' : 'menos'}.` : `Ningún cliente${A.t} ${sube ? 'subió' : 'bajó'} más de un 15% en ${nomM(uso).toLowerCase()}.`, b: xs.length ? [{k: 'lista', max: 10, f: xs.map(([c, a, b, d]) => filaC(c, (d > 0 ? '+' : '-') + gs(Math.abs(d)), {vs: b > 0 ? pctT(Math.round(d / b * 100)) : 'nuevo', ton: sube ? 'bien' : 'mal'}))}] : [], chips: sube ? ['¿Quiénes bajaron su compra?'] : ['¿Quiénes subieron su compra?', '¿Quiénes no compraron este mes?'], f: hayMes ? 'Comparo meses cerrados, porque ' + nMes + ' todavía no terminó.' : ''};
      },
      caen(q){ return / debajo /.test(q.s) && hayMes ? RG.falta(q) : RG.mueven(q, false); }, crecen(q){ return RG.mueven(q, true); },
      falta(q){ if (!hayMes) return / como /.test(q.s) ? RG.compra(Object.assign({}, q, {s: ' ventas '})) : {t: `Todavía no hay compras de ${nMes} cargadas.`, chips: ['Top 10 clientes']}; const A = alcance(q), xs = A.xs.filter(c => c.prom > 0 && !c.b), f = xs.filter(c => c.prom > c.hoyM).sort((a, b) => (b.prom - b.hoyM) - (a.prom - a.hoyM)), H = A.xs.reduce((t, c) => t + c.hoyM, 0), PR = xs.reduce((t, c) => t + c.prom, 0); if (!xs.length) return vacio(A); return {t: `Los clientes${A.t} llevan **${gs(H)}** en ${nMes}, el **${Math.round(H / PR * 100)}%** de su promedio de 3 meses (${gs(PR)}). ${PR > H ? `Faltan **${gs(PR - H)}** para igualarlo.` : 'Ya lo superaron.'} **${nume(f.length)}** clientes están por debajo.`, b: [{k: 'sec', t: 'Los que más faltan'}, {k: 'lista', max: 10, f: f.map(c => filaC(c, gs(c.prom - c.hoyM), {vs: 'va ' + Math.round(c.hoyM / c.prom * 100) + '%'}))}], chips: ['¿Quiénes no compraron este mes?', 'Top 10 clientes del mes'], f: M.fuenteMes || ''}; },
      promedio(q){ return RG.falta(q); },
      dejo(q){
        const A = alcance(q), set = setDe(q), N = nomSet(q), ul = TRI[TRI.length - 1]; if (TRI.length < 2) return {t: 'No tengo suficientes meses cargados para comparar.'};
        const xs = A.xs.filter(c => !c.b).map(c => [c, TRI.slice(0, -1).reduce((t, m) => t + sumMes(c, m, set), 0) / (TRI.length - 1), sumMes(c, ul, set) + (hayMes ? sumMes(c, YM, set) : 0)]).filter(x => x[1] > 0 && x[2] <= 0).sort((a, b) => b[1] - a[1]);
        return {t: xs.length ? `**${pl(xs.length, 'cliente', 'clientes')}**${A.t} dejaron de comprar${N ? ' **' + N + '**' : ''}: llevaban en ${lista(TRI.slice(0, -1).map(m => nomM(m).toLowerCase()))} y nada desde ${nomM(ul).toLowerCase()}. Eran **${gs(xs.reduce((t, x) => t + x[1], 0))} por mes**.` : `Ningún cliente${A.t} dejó de comprar${N ? ' ' + N : ''}.`, b: xs.length ? [{k: 'lista', max: 10, f: xs.map(([c, v]) => filaC(c, gs(v), {vs: 'por mes'}))}] : [], chips: ['¿Quiénes bajaron su compra?', '¿Quiénes no compraron este mes?']};
      },
      compra(q){
        const set = setDe(q); if (/ (quien(es)?|cuales|cuantos|clientes que) /.test(q.s) && !/ quien (mas|menos)/.test(q.s)) return / mas /.test(q.s) ? RG.ranking(q) : RG.compraron(q);
        const A = alcance(q), N = nomSet(q);
        if (q.dia || q.sem){ const a = q.dia ? q.dia.d : q.sem.a, b = q.dia ? q.dia.d : q.sem.b, n = (q.dia || q.sem).n, xs = A.xs.map(c => [c, visDe(c).filter(v => v[0] >= a && v[0] <= b).reduce((t, v) => t + v[4], 0)]).filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]); if (a > (M.visHasta || '')) return {t: `Todavía no tengo los pedidos de ${n}: las marcaciones llegan al **${dm(M.visHasta)}**.`, chips: ['Ventas de ayer', 'Ventas del mes']}; if (M.app === 'TM2') return {t: '' + (DI ? 'Las compras por día llegan al ' + dm(DI.hasta) + '.' : 'Por ahora solo tengo las compras por mes.') + '', chips: ['Ventas de ' + nomM(ULTM).toLowerCase()]}; return {t: xs.length ? `Los pedidos${A.t} cargados en visitas ${n} suman **${gs(xs.reduce((t, x) => t + x[1], 0))}**, de **${pl(xs.length, 'cliente', 'clientes')}**.` : `No hay pedidos${A.t} cargados en visitas ${n}.`, b: xs.length ? [{k: 'lista', max: 10, f: xs.map(([c, v]) => filaC(c, gs(v)))}] : [], f: 'Pedidos en visitas, hasta el ' + dm(M.visHasta)}; }
        const P = periodo(q); if (P.falta) return sinPeriodo(P);
        const xs = A.xs, por = NM.slice(-6).concat(hayMes && !NM.includes(YM) ? [YM] : []), soloV = q.vend && !q.ciu && !q.pm && !q.lp && !q.top && !set;
        // de un vendedor: lo que vendió su cartera cada mes (aunque el cliente después haya cambiado de ruta)
        const tot = m => soloV && m < YM ? q.vend.reduce((t, v) => t + (M.porVend.get(v.vc + '|' + m) || 0), 0) : xs.reduce((t, c) => t + sumMes(c, m, set), 0);
        const T = P.ms.reduce((t, m) => t + tot(m), 0), n = xs.filter(c => sumar(c, P.ms, set) > 0).length, pm3 = TRI.length ? TRI.reduce((t, m) => t + tot(m), 0) / TRI.length : 0;
        const B = [{k: 'barras', f: por.map(m => { const v = tot(m); return [nomM(m), v, gs(v), P.ms.includes(m)]; })}];
        if (!set){ const g = new Map(), is = new Set(P.ms.map(m => NM.indexOf(m))); xs.forEach(c => filas(c).forEach(r => { if (is.has(r[1])) g.set(ART[r[0]].mn, (g.get(ART[r[0]].mn) || 0) + r[2]); })); const l = [...g].filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 5); if (l.length){ B.push({k: 'sec', t: 'Marcas más fuertes'}); B.push({k: 'barras', f: l.map(x => [x[0], x[1], gs(x[1])])}); } }
        if (!xs.length) return vacio(A);
        return {t: `${soloV ? 'Las ventas' + A.t : 'Las compras' + (N ? ' de **' + N + '**' : '') + (A.t ? ' de los clientes' + A.t : '')} ${P.t} suman **${gs(T)}**, de **${pl(n, 'cliente', 'clientes')}**.${P.curso && P.ms.length === 1 && pm3 ? ` Es el **${Math.round(T / pm3 * 100)}%** del promedio de 3 meses (${gs(pm3)}).` : ''}`, b: B, chips: (DI ? ['Ventas de la semana pasada', 'Ventas por semana'] : []).concat(['Top 10 clientes', '¿Quiénes no compraron este mes?', '¿Quiénes bajaron su compra?']), f: [P.aviso, fteVentas(P, set)].filter(Boolean).join(' ')};
      },
      anual(q){ const A = alcance(q), r = anual(A.xs, q, ''); r.chips = r.chips || ['Marcas más vendidas', '¿Quiénes bajaron su compra?', 'Top 10 clientes']; return r; },
      evolucion(q){ return RG.compra(Object.assign({}, q, {s: ' ventas '})); },
      agrupado(q, por){ const A = alcance(q), set = setDe(q), P = periodo(q, TRI.concat(hayMes ? [YM] : [])); if (!q.meses && P.ms.length > 1) P.t = 'desde ' + nomM(P.ms[0]).toLowerCase(); if (P.falta) return sinPeriodo(P); const g = new Map(), cl = new Map(), is = new Set(P.ms.map(m => NM.indexOf(m))); A.xs.forEach(c => filas(c).forEach(r => { if (!is.has(r[1]) || (set && !set.has(r[0]))) return; const k = por === 'm' ? ART[r[0]].mn : r[0]; g.set(k, (g.get(k) || 0) + r[2]); if (r[2] > 0){ if (!cl.has(k)) cl.set(k, new Set()); cl.get(k).add(c.id); } })); const l = [...g].filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]); if (!l.length) return {t: `No hay compras${A.t} ${P.t}.`}; const n = q.n || 10, T = l.reduce((t, x) => t + x[1], 0), nm = k => por === 'm' ? k : ART[k].n; return {t: `${por === 'm' ? 'La marca' : 'El producto'} más fuerte${A.t ? ' entre los clientes' + A.t : ''}${set ? ' de **' + nomSet(q) + '**' : ''} ${P.t} es **${nm(l[0][0])}**, con **${gs(l[0][1])}** (${Math.round(l[0][1] / T * 100)}% del total).`, b: [{k: 'lista', max: n, num: true, f: l.slice(0, 60).map(([k, v]) => ({t: nm(k), s: (por === 'm' ? '' : ART[k].mn + ' · ') + pl((cl.get(k) || {size: 0}).size, 'cliente', 'clientes'), v: gs(v), q: por === 'm' ? '¿Quiénes compran ' + nm(k).split(' / ')[0] + '?' : ''}))}], chips: por === 'm' ? ['Productos más vendidos', 'Top 10 clientes'] : ['Marcas más vendidas', 'Top 10 clientes'], f: fteVentas(P, 1)}; },
      marcas(q){ return RG.agrupado(q, 'm'); }, articulos(q){ return RG.agrupado(q, 'a'); },
      rankVend(q){
        if (M.rol === 'vendedor') return Object.assign(RG.persona({vend: [VEND[0]]}), {f: 'Acá solo tenés los datos de tu cartera.'});
        const bySup = / supervisor/.test(q.s), vis = / visit| cumpl/.test(q.s); let vs = VEND.filter(v => !v.vac && (!q.sup || v.sup === q.sup) && (!q.vend || q.vend.includes(v)));
        if (vis || M.app === 'TM2' && !/ (venta|compr|factur|vend[ei]|monto)/.test(q.s)) return RG.cumpl(q);
        const P = periodo(q); if (P.falta) return sinPeriodo(P); if (bySup && !Object.keys(M.sups).length) return {t: 'No tengo supervisores para comparar.'};
        const val = v => P.ms.reduce((t, m) => t + (m < YM ? (M.porVend.get(v.vc + '|' + m) || 0) : C.filter(c => c.vc === v.vc).reduce((a, c) => a + (c.hoyM || 0), 0)), 0), pr3 = v => TRI.length ? TRI.reduce((t, m) => t + (M.porVend.get(v.vc + '|' + m) || 0), 0) / TRI.length : 0;
        let l; if (bySup) l = Object.keys(M.sups).map(k => { const e = VEND.filter(v => v.sup === k); return {n: M.sups[k].n || k, s: k + ' · ' + pl(e.length, 'cartera', 'carteras'), v: e.reduce((t, v) => t + val(v), 0), p: e.reduce((t, v) => t + pr3(v), 0)}; }); else l = vs.map(v => ({n: v.n, s: v.vc + ' · ' + v.z, v: val(v), p: pr3(v), q: 'Ventas de ' + v.vc}));
        l.sort((a, b) => b.v - a.v); if (/ peor| menos /.test(q.s)) l.reverse(); if (!l.length) return {t: 'No encontré vendedores para comparar.'};
        return {t: `${/ peor| menos /.test(q.s) ? 'El que menos vendió' : 'El primero'} ${P.t} es **${l[0].n}**, con **${gs(l[0].v)}**.`, b: [{k: 'lista', max: 12, num: true, f: l.map(x => ({t: x.n, s: x.s, v: gs(x.v), vs: P.curso && P.ms.length === 1 && x.p ? Math.round(x.v / x.p * 100) + '% de su prom.' : '', q: x.q}))}], chips: ['Cumplimiento de visitas por ' + PERS, 'Top 10 clientes'], f: fteVentas(P)};
      },
      cumpl(q){
        let [a, b, n] = rango(q); if (a > (M.visHasta || '')) return {t: `Las marcaciones llegan hasta el **${dm(M.visHasta)}**, todavía no tengo las de ${n}.`, chips: ['Cumplimiento de visitas de este mes']};
        if (q.wd > 0 && !q.dia && !q.meses){ let f = M.visHasta; while (fDe(f).getDay() !== q.wd) f = mas(f, -1); a = b = f; n = 'el ' + dm(f); }
        const A = alcance(q), g = new Map(); A.xs.forEach(c => visDe(c).forEach(v => { if (v[0] < a || v[0] > b || (q.vend && !q.vend.some(x => x.vc === v[5]))) return; const o = g.get(v[5]) || {p: 0, h: 0, e: 0, m: 0, fu: 0}; if (v[1] === 'V' || v[1] === 'N') o.p++; if (v[1] === 'V') o.h++; if (v[1] !== 'N' && v[1] !== 'C'){ o.e++; if (v[4] > 0) o.m++; } if (v[1] === 'O' || v[1] === 'F') o.fu++; g.set(v[5], o); }));
        const l = [...g].filter(x => { const v = vendDe(x[0]); return v && !v.vac && x[1].p; }).map(([vc, o]) => ({vc, o, r: Math.round(o.h / o.p * 100)})).sort((x, y) => y.r - x.r || y.o.h - x.o.h); if (/ peor| menos /.test(q.s)) l.reverse(); if (!l.length) return {t: `No hay visitas${A.t} marcadas ${n}.`};
        const P = l.reduce((t, x) => t + x.o.p, 0), H = l.reduce((t, x) => t + x.o.h, 0), ef = l.reduce((t, x) => t + x.o.m, 0), E = l.reduce((t, x) => t + x.o.e, 0);
        return {t: `${cap(n)} se hicieron **${nume(H)} de ${nume(P)}** visitas en el día que tocaba${A.t ? ' a los clientes' + A.t : ''}: **${Math.round(H / P * 100)}%**.${M.app === 'TR1' && E ? ` En el **${Math.round(ef / E * 100)}%** de las visitas hubo pedido.` : ''}`, b: [{k: 'lista', max: 15, num: l.length > 1, f: l.map(x => ({t: nomV(x.vc), s: `${x.o.h} de ${x.o.p} en su día${x.o.fu ? ` · ${x.o.fu} en otro día` : ''}${M.app === 'TR1' ? ` · ${x.o.m} con pedido` : ''}`, v: x.r + '%', ton: x.r >= 90 ? 'bien' : x.r >= 70 ? 'ojo' : 'mal', q: 'Clientes no visitados de ' + x.vc}))}], chips: ['¿Qué clientes no se visitaron?', 'Clientes sin visita este mes'], f: 'Marcaciones hasta el ' + dm(M.visHasta) + (M.app === 'TR1' ? '. La pestaña Visitas además compensa las hechas en otro día, por eso puede mostrar un % mayor' : '')};
      },
      visitas(q){ if (/ (quien(es)?|que clientes|cuales|clientes|locales) /.test(q.s) && (q.dia && q.dia.d >= HOY || q.wd >= 0 && !q.sem && !/ visit(o|aron|ado|ados) /.test(q.s))) return RG.listar(q); return RG.cumpl(q); },
      ultVisita(q){ return RG.cumpl(q); },
      horas(q){ return RG.cumpl(q); },
      noVisita(q){
        let [a, b, n] = rango(q); if (!q.dia && !q.sem && !q.meses){ if (/ nunca /.test(q.s)){ a = M.visDesde; b = M.visHasta; n = 'desde el ' + dm(a); } }
        if (q.wd > 0 && !q.dia){ let f = M.visHasta; while (fDe(f).getDay() !== q.wd) f = mas(f, -1); a = b = f; n = 'el ' + dm(f); }
        if (a > (M.visHasta || '')){ if (q.dia && q.dia.d >= HOY) return {t: `Las marcaciones llegan hasta el **${dm(M.visHasta)}**, las de ${n} todavía no están cargadas.`, chips: ['¿Qué clientes no se visitaron ayer?']}; return {t: `Todavía no hay marcaciones de ${n}. Llegan hasta el **${dm(M.visHasta)}**.`, chips: ['¿Qué clientes no se visitaron el ' + DIA[fDe(M.visHasta).getDay()] + '?']}; }
        const A = alcance(q), xs = A.xs.filter(c => !c.b && !c.sinRuta).map(c => { const V = visDe(c).filter(v => v[0] >= a && v[0] <= b && (!q.vend || q.vend.some(x => x.vc === v[5]))); return [c, V.filter(v => v[1] === 'N').length, V.filter(v => v[1] !== 'N' && v[1] !== 'C').length]; }).filter(x => x[1] > 0 && x[2] === 0).sort((x, y) => y[0].prom - x[0].prom);
        return {t: xs.length ? `**${pl(xs.length, 'cliente', 'clientes')}**${A.t} ${xs.length === 1 ? 'tenía' : 'tenían'} visita ${n} y **no los visitaron**. Juntos compran **${gs(xs.reduce((t, x) => t + x[0].prom, 0))} por mes** en promedio.` : `Todos los clientes${A.t} con visita ${n} fueron visitados.`, b: xs.length ? [{k: 'sec', t: 'Primero los que más compran'}, {k: 'lista', max: 10, f: xs.map(([c, k]) => filaC(c, gs(c.prom), {vs: k > 1 ? k + ' veces' : 'promedio'}))}] : [], chips: ['Cumplimiento de visitas por ' + PERS, '¿Quiénes no compraron este mes?'], f: 'Marcaciones hasta el ' + dm(M.visHasta)};
      },
      listar(q){
        const A = alcance(q); let xs = A.xs.filter(c => !c.sinRuta), w = q.dia ? fDe(q.dia.d).getDay() : q.wd; const n = q.dia ? q.dia.n : w > 0 ? 'los ' + DIA[w] : '';
        if (w === 0) return {t: 'Los domingos no hay visitas en el ruteo.'}; if (w > 0) xs = porDiaRuta(xs, w, q); if (!A.xs.length) return vacio(A);
        xs = xs.slice().sort((a, b) => b.prom - a.prom); const gr = !q.ciu && xs.length > 12 ? [...xs.reduce((m, c) => m.set(c.ciu, (m.get(c.ciu) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]) : [];
        return {t: `${xs.length === 1 ? 'Hay' : 'Son'} **${pl(xs.length, 'cliente', 'clientes')}**${A.t}${n ? ' con visita ' + n : ''}. Su compra promedio suma **${gs(xs.reduce((t, c) => t + c.prom, 0))} por mes**.${hayMes && xs.length ? ` **${nume(xs.filter(c => c.hoyM <= 0 && !c.b).length)}** todavía no compraron en ${nMes}.` : ''}`, b: (gr.length > 1 ? [{k: 'barras', max: 6, f: gr.map(x => [x[0] || '—', x[1], nume(x[1])])}] : []).concat(xs.length ? [{k: 'lista', max: 10, f: xs.map(c => filaC(c, gs(hayMes ? c.hoyM : c.prom), {vs: hayMes ? 'prom. ' + gs(c.prom) : 'promedio', ton: hayMes && c.hoyM <= 0 ? 'mal' : ''}))}] : []), chips: ['¿Quiénes no compraron este mes?', '¿Quiénes bajaron su compra?'], f: hayMes ? 'Compras de ' + nMes + ' y promedio de 3 meses' : ''};
      },
      cuantos(q){ return RG.listar(q); }, dias(q){ return RG.listar(q); },
      porCiudad(q){ return RG.tabla(q, c => c.ciu || 'Sin ciudad', 'ciudad', k => 'Clientes de ' + k); }, porPm(q){ return RG.tabla(q, c => c.pm ? c.pm + (PMN[c.pm] ? ' ' + PMN[c.pm] : '') : 'Sin PM', 'PM', k => 'Clientes PM ' + k.split(' ')[0]); },
      pm(q){ return q.pm ? RG.listar(q) : RG.porPm(q); }, lp(q){ return q.lp ? RG.listar(q) : RG.tabla(q, c => c.lp ? 'LP ' + c.lp : 'Sin LP', 'lista de precios', k => 'Clientes con ' + k); }, ciudad(q){ return RG.porCiudad(q); },
      tabla(q, f, n, pq){ const A = alcance(q), P = periodo(q); if (P.falta) return sinPeriodo(P); const g = new Map(); A.xs.forEach(c => { const k = f(c), o = g.get(k) || [0, 0, 0]; if (!c.sinRuta) o[0]++; const v = sumar(c, P.ms); o[1] += v; if (v > 0) o[2]++; g.set(k, o); }); const l = [...g].sort((a, b) => b[1][1] - a[1][1]); if (!l.length) return vacio(A); return {t: `Compras por ${n}${A.t} ${P.t}. La primera es **${l[0][0]}**, con **${gs(l[0][1][1])}**.`, b: [{k: 'lista', max: 12, num: true, f: l.map(([k, o]) => ({t: k, s: pl(o[0], 'cliente', 'clientes') + ' · ' + nume(o[2]) + (o[2] === 1 ? ' compró' : ' compraron'), v: gs(o[1]), q: pq(k)}))}], f: fteVentas(P)}; },
      sinGps(q){ const A = alcance(q), xs = A.xs.filter(c => !c.gps && !c.sinRuta); return {t: xs.length ? `**${pl(xs.length, 'cliente', 'clientes')}**${A.t} no tienen el GPS cargado.` : `Todos los clientes${A.t} tienen GPS.`, b: xs.length ? [{k: 'lista', max: 10, f: xs.map(c => filaC(c, ''))}] : []}; },
      bajas(q){ const A = alcance(q), xs = A.xs.filter(c => c.b); return {t: xs.length ? `Hay **${pl(xs.length, 'cliente cerrado', 'clientes cerrados')}**${A.t}.` : `No hay clientes${A.t} marcados como cerrados${M.avisos.length ? ' (o no pude traer ese dato ahora)' : ''}.`, b: xs.length ? [{k: 'lista', max: 10, f: xs.map(c => filaC(c, c.baja.e === 'Aprobado' ? 'Confirmado' : 'Falta confirmar', {vs: dm(c.baja.f)}))}] : []}; },
      anomalia(q){ const [a, b, n] = rango(q), xs = M.anom.filter(r => r.Fecha >= a && r.Fecha <= b && (!q.vend || q.vend.some(v => v.vc === r.Vendedor))).sort((x, y) => x.Fecha < y.Fecha ? 1 : -1); return {t: xs.length ? `Hay **${pl(xs.length, 'anomalía cargada', 'anomalías cargadas')}** ${n}.` : `No hay anomalías cargadas ${n}.`, b: xs.length ? [{k: 'lista', max: 10, f: xs.map(r => ({t: tit(r['Nombre vendedor'] || r.Vendedor), s: [r['Anomalía'], r.Motivo, r.Comentario].filter(Boolean).join(' · '), v: dm(r.Fecha), vs: r['Justificó'] ? 'justificó: ' + r['Justificó'] : ''}))}] : []}; },
      precio(q){ return precioDe(q, null); }, stock(q){ return precioDe(q, null); },
      sinStock(q){ if (q.mar.length || q.tok.length) return precioDe(Object.assign({}, q, {s: ' stock '}), null); if (!M.stock) return {t: 'No pude leer el reporte de stock.'}; const g = new Map(); C.forEach(c => filas(c).forEach(r => { if (TRI.includes(NM[r[1]]) && r[2] > 0) g.set(r[0], (g.get(r[0]) || 0) + r[2]); })); const xs = [...g].filter(([a]) => (M.stock[ART[a].c] || 0) <= 0).sort((a, b) => b[1] - a[1]); return {t: xs.length ? `**${pl(xs.length, 'producto', 'productos')}** que tus clientes compraron en los últimos 3 meses hoy están **sin stock**.` : 'Todo lo que tus clientes compraron en los últimos 3 meses tiene stock.', b: xs.length ? [{k: 'lista', max: 10, f: xs.map(([a, v]) => ({t: ART[a].n, s: ART[a].mn + ' · ' + ART[a].c, v: gs(v / (TRI.length || 1)), vs: 'por mes'}))}] : [], f: M.fStock ? 'Stock al ' + dm(M.fStock) : ''}; },
      atiende(q){ if (q.ciu){ const g = new Map(); alcance(q).xs.forEach(c => c.v.forEach(v => g.set(v.vc, (g.get(v.vc) || 0) + 1))); const l = [...g].sort((a, b) => b[1] - a[1]); return {t: `En **${q.ciu.n}** ${l.length === 1 ? 'visita' : 'visitan'} **${lista(l.slice(0, 4).map(x => nomV(x[0])))}**${l.length > 4 ? ' y otros' : ''}.`, b: [{k: 'lista', max: 10, f: l.map(([vc, n]) => ({t: nomV(vc), s: vc, v: pl(n, 'cliente', 'clientes'), q: 'Clientes de ' + vc + ' en ' + q.ciu.n}))}]}; } if (q.vend) return RG.persona(q); return {t: '¿De qué cliente? Escribime el nombre o el código.', espera: 'atiende'}; },
      persona(q){
        const v = q.vend && q.vend[0]; if (!v){ const k = q.sup, e = VEND.filter(x => x.sup === k); return {t: `**${M.sups[k].n || k}** (${k}) tiene **${pl(e.length, 'cartera', 'carteras')}**.`, b: [{k: 'lista', max: 15, f: e.map(x => ({t: x.vac ? 'Vacante' : x.n, s: x.vc + ' · ' + x.z, v: pl(RUTA.filter(c => c.v.some(o => o.vc === x.vc)).length, 'cliente', 'clientes'), q: 'Resumen de ' + x.vc}))}], chips: ['Ventas del equipo de ' + k, 'Cumplimiento de visitas de ' + k]}; }
        const xs = RUTA.filter(c => c.v.some(o => o.vc === v.vc)), V = {p: 0, h: 0}; xs.forEach(c => visDe(c).forEach(o => { if (o[5] === v.vc && o[0].startsWith(YM)){ if (o[1] === 'V' || o[1] === 'N') V.p++; if (o[1] === 'V') V.h++; } })); const H = C.filter(c => c.vc === v.vc).reduce((t, c) => t + (c.hoyM || 0), 0), P = xs.reduce((t, c) => t + c.prom, 0), s = M.sups[v.sup], f = [];
        if (hayMes) f.push([cap(nMes), gs(H)]); f.push(['Promedio 3 meses', gs(P)]); f.push(['Clientes', nume(xs.length)]); if (V.p) f.push(['Visitas en su día', Math.round(V.h / V.p * 100) + '%']);
        return {t: `**${v.vac ? 'Cartera vacante' : v.n}** (${v.vc}) atiende **${pl(xs.length, 'cliente', 'clientes')}** en ${v.z}${s && s.n ? `, en el equipo de **${s.n}**` : ''}.${hayMes && xs.some(c => c.hoyM <= 0 && !c.b) ? ` **${nume(xs.filter(c => c.hoyM <= 0 && !c.b).length)}** todavía no compraron en ${nMes}.` : ''}`, b: [{k: 'nums', f}, {k: 'sec', t: 'Sus clientes más fuertes'}, {k: 'lista', max: 5, f: xs.slice().sort((a, b) => b.prom - a.prom).slice(0, 20).map(c => filaC(c, gs(c.prom), {vs: 'promedio'}))}], chips: ['¿Cuál es su mejor cliente?', '¿Cuánto vendió la semana pasada?', '¿Qué marca vende más ' + (v.vac ? v.vc : v.n) + '?', '¿Quiénes no le compraron a ' + (v.vac ? v.vc : v.n) + ' este mes?', 'Clientes no visitados de ' + v.vc], f: M.fuenteMes || ''};
      },
      oferta(q){ const set = setDe(q); if (set) return RG.sinCompra(q); return {t: '¿A qué cliente? Escribime el nombre o el código y te digo qué ofrecerle.', espera: 'oferta', chips: ['¿Quiénes bajaron su compra?']}; },
      telefono(q){ const xs = alcance(q).xs.filter(c => c.tel && c.tel.length); return xs.length ? {t: `Tengo teléfono de **${pl(xs.length, 'cliente', 'clientes')}**. Decime cuál, o elegí de la lista.`, b: [{k: 'lista', max: 10, f: xs.map(c => filaC(c, c.tel[0]))}]} : {t: `No tengo teléfonos cargados.${M.app === 'TR1' ? ' El padrón de TR1 se sube sin esa columna.' : ''}`}; },
      fotos(){ const g = M.gestion; if (!g.length) return {t: 'No tengo fichas ni fotos para mostrar ahora.'}; const m = new Map(); g.forEach(r => { const k = r['Código'] || r.Subcliente || r.Cliente; if (!m.has(k) || m.get(k).Fecha < r.Fecha) m.set(k, r); }); const l = [...m.values()].sort((a, b) => a.Fecha < b.Fecha ? 1 : -1); return {t: `Hay fichas de **${pl(l.length, 'cliente', 'clientes')}**. La más nueva es del **${dm(l[0].Fecha)}**.`, b: [{k: 'lista', max: 10, f: l.map(r => ({t: r.Cliente || r.Subcliente, s: tit(r['Nombre vendedor'] || r['Nombre repositor'] || ''), v: dm(r.Fecha)}))}]}; },
      plan(){ return {t: '¿De qué cliente querés ver el plan de acción?', espera: 'plan'}; }
    };
    // ---------------------------------------------------------------
    //  Detector de preguntas sobre el equipo y sobre "el mejor / el peor"
    // ---------------------------------------------------------------
    const LOCAL = /^(comercial|com|despensa|autoserv\w*|autoservis|super|supermercado|supermarket|superm|mini\w*|kiosco|kiosko|bodega|farmacia|casa|copetin|almacen|distribuidora|market|don|dona|local|negocio|tienda|bar|panaderia|carniceria|polirrubro|distribuciones|productos|desp|auto)$/;
    const nomK = k => (M.sups[k] || {}).n || k, clisDe = v => RUTA.filter(c => c.v.some(o => o.vc === v.vc));
    // ventas de un grupo de clientes en lo que se pidió (fechas, meses o marca)
    function medir(q, xs){
      const set = setDe(q), R = q.dia ? {a: q.dia.d, b: q.dia.d, n: q.dia.n} : q.sem || (q.anio && DI && xs.some(cubre) && xs.filter(c => !c.sinRuta && c.prom > 0).every(cubre) ? {a: q.anio + '-01-01', b: q.anio + '-12-31', n: 'en ' + q.anio} : null);
      if (R){
        if (!DI || R.a > DI.hasta) return {falta: {t: `Las compras por día llegan al **${dm(DI ? DI.hasta : M.visHasta || HOY)}**, todavía no tengo las de ${R.n.replace(/^(en|del?) /, '')}.`, chips: ['Ventas de la semana pasada', 'Ventas del mes']}};
        const ok = xs.filter(cubre); if (!ok.length) return {falta: {t: 'Todavía no tengo las compras por día de esa cartera. Puedo contestarte por mes.', chips: ['Ventas del mes', 'Top 10 clientes del mes']}};
        return {ok, n: R.n, dia: true, val: c => (M.dia.get(c.id) || []).reduce((t, z) => z[0] >= R.a && z[0] <= R.b && (!set || set.has(z[1])) ? t + z[2] : t, 0), f: notaD};
      }
      if (q.meses || set){ const P = periodo(q, set && !q.meses ? NM.slice(-4) : null); if (P.falta) return {falta: sinPeriodo(P)}; return {ok: xs, n: set && !q.meses ? 'desde ' + nomM(P.ms[0]).toLowerCase() : P.t, P, val: c => sumar(c, P.ms, set), f: [P.aviso, fteVentas(P, set)].filter(Boolean).join(' ')}; }
      return {ok: xs, prom: true, n: 'por mes, en promedio', val: c => c.prom, f: 'Promedio de ' + lista(TRI.map(m => nomM(m).toLowerCase())) + (M.fuenteMes ? '. ' + M.fuenteMes : '')};
    }
    function mejorCliente(q, n, peor){
      const A = alcance(q), me = medir(q, A.xs.filter(c => !c.b)); if (!A.xs.length) return vacio(A); if (me.falta) return me.falta;
      const l = me.ok.map(c => [c, me.val(c)]).filter(x => x[1] > 0).sort((a, b) => peor ? a[1] - b[1] : b[1] - a[1]), N = nomSet(q), T = l.reduce((t, x) => t + x[1], 0), de = N ? ' de **' + N + '**' : '';
      if (!l.length) return {t: `Ningún cliente${A.t} compró${N ? ' ' + N : ''} ${me.prom ? 'en los últimos 3 meses' : me.n}.`, chips: ['Top 10 clientes'], an: 'preocupa'};
      const c = l[0][0], h = me.prom && hayMes && !peor ? me.ok.slice().sort((a, b) => b.hoyM - a.hoyM)[0] : null, cero = peor && me.prom ? me.ok.filter(x => !x.sinRuta && !(x.prom > 0)).length : 0;
      const t = n === 1 ? `${peor ? `El cliente que menos compra${de}${A.t}` : `El mejor cliente${A.t}${N ? ' en **' + N + '**' : ''}`} es **${c.n}**: ${me.prom ? 'compra' : 'compró'} **${gs(l[0][1])}** ${me.n}${peor ? '' : `, el **${Math.round(l[0][1] / T * 100)}%** del total`}.${h && h.hoyM > 0 ? h === c ? ` En ${nMes} también va primero, con **${gs(h.hoyM)}**.` : ` En ${nMes} el primero es **${h.n}**, con **${gs(h.hoyM)}**.` : ''}${cero ? ` Otros **${nume(cero)}** no compraron nada en los últimos 3 meses.` : ''}`
        : `${peor ? `Los **${Math.min(n, l.length)} clientes que menos compran**` : `Los **${Math.min(n, l.length)} mejores clientes**`}${A.t}${N ? ' en **' + N + '**' : ''} ${me.prom ? 'compran' : 'compraron'} **${gs(l.slice(0, n).reduce((x, y) => x + y[1], 0))}** ${me.n}${peor ? '' : `, el **${Math.round(l.slice(0, n).reduce((x, y) => x + y[1], 0) / T * 100)}%** del total`}.`;
      return {t, b: [{k: 'lista', max: n === 1 ? 5 : n, num: true, f: l.slice(0, Math.max(n, 20)).map(x => filaC(x[0], gs(x[1]), me.prom && hayMes ? {vs: nMes.slice(0, 3) + ': ' + gs(x[0].hoyM), ton: x[0].hoyM >= x[0].prom ? 'bien' : ''} : {}))}], chips: ['Todo sobre ' + c.n, '¿Qué le ofrezco a ' + c.n + '?', '¿Quiénes no compraron este mes?'], an: peor ? 'preocupa' : 'festeja', f: me.f + (me.dia && me.ok.length < A.xs.filter(x => !x.b).length ? '. Hay carteras que todavía no están completas por día' : '')};
    }
    function rankEquipo(q, o){   // el mejor, el peor o los que no vendieron
      if (M.rol === 'vendedor') return Object.assign(RG.persona({vend: [VEND[0]]}), {f: 'Acá solo tenés los datos de tu cartera.'});
      const vs = VEND.filter(v => !v.vac && (!q.sup || v.sup === q.sup)), me = medir(Object.assign({}, q, {meses: q.meses || (q.dia || q.sem ? null : [hayMes ? YM : ULTM])}), C); if (me.falta) return me.falta;
      const okV = v => !me.dia || DI.cubre.includes(v.vc), m = new Map(); me.ok.forEach(c => { const x = me.val(c); if (x && (!q.ciu || c.ciu === q.ciu.n)) m.set(c.vc, (m.get(c.vc) || 0) + x); });
      let l = o.sup ? Object.keys(M.sups).map(k => { const e = VEND.filter(v => v.sup === k && okV(v)); return {n: nomK(k), s: k + ' · ' + pl(e.length, 'cartera', 'carteras'), v: e.reduce((t, v) => t + (m.get(v.vc) || 0), 0), q: 'Equipo de ' + k, e: e.length}; }).filter(x => x.e) : vs.filter(okV).map(v => ({n: v.n, s: v.vc + ' · ' + v.z, v: m.get(v.vc) || 0, q: 'Resumen de ' + v.vc}));
      const N = nomSet(q), fu = o.sup ? 0 : vs.length - vs.filter(okV).length, t0 = (N ? ' de **' + N + '**' : '') + (q.ciu ? ' en ' + q.ciu.n : '') + (q.sup ? ' en el equipo de ' + nomK(q.sup) : ''), nt = fu ? ` Comparé **${l.length}** carteras; de otras ${fu} todavía no tengo las compras por día.` : '', PN = o.sup ? 'supervisor' : PERS, PP = o.sup ? 'supervisores' : PERSS;
      if (!l.length) return {t: 'No encontré ' + PP + ' para comparar.'};
      if (o.cero){ const z = l.filter(x => x.v <= 0); return {t: (z.length ? `**${pl(z.length, PN, PP)}** no ${z.length === 1 ? 'vendió' : 'vendieron'}${t0} ${me.n}: ${z.length > 4 ? z.slice(0, 4).map(x => '**' + x.n + '**').join(', ') + ' y otros' : lista(z.map(x => '**' + x.n + '**'))}.` : `Todos los ${PP} vendieron${t0} ${me.n}.`) + nt, b: z.length ? [{k: 'lista', max: 12, f: z.map(x => ({t: x.n, s: x.s, v: gs(x.v), q: x.q}))}] : [], chips: ['¿Quién vendió más esta semana?'], an: z.length ? 'preocupa' : 'festeja', f: me.f}; }
      l.sort((a, b) => o.peor ? a.v - b.v : b.v - a.v); const T = l.reduce((t, x) => t + Math.max(0, x.v), 0);
      return {t: `${o.peor ? `El ${PN} que menos vendió` : `El ${PN} que más vendió`}${t0} ${me.n} es **${l[0].n}**, con **${gs(l[0].v)}**.${!o.peor && l[1] ? ` Le sigue **${l[1].n}**, con **${gs(l[1].v)}**.` : ''}${nt}`, b: [{k: 'lista', max: 12, num: true, f: l.map(x => ({t: x.n, s: x.s, v: gs(x.v), vs: T > 0 && x.v > 0 ? Math.round(x.v / T * 100) + '%' : '', q: x.q}))}], chips: [`¿Cuál es el mejor cliente de ${l[0].n}?`, '¿Quién vendió más la semana pasada?', 'Cumplimiento de visitas por ' + PERS], an: o.peor ? 'preocupa' : 'festeja', f: me.f};
    }
    function equipo(q, sups){
      if (M.rol === 'vendedor') return Object.assign(RG.persona({vend: [VEND[0]]}), {f: 'Acá solo tenés los datos de tu cartera.'});
      if (sups){ const K = Object.keys(M.sups); if (!K.length) return {t: 'No tengo cargados los supervisores.'}; return {t: `${K.length === 1 ? 'Hay' : 'Son'} **${pl(K.length, 'supervisor', 'supervisores')}**.`, b: [{k: 'lista', max: 12, f: K.map(k => ({t: nomK(k), s: k, v: pl(VEND.filter(v => v.sup === k).length, 'cartera', 'carteras'), q: 'Equipo de ' + k}))}], chips: ['¿Qué supervisor vendió más?']}; }
      const l = VEND.filter(v => (!q.sup || v.sup === q.sup) && (!q.ciu || RUTA.some(c => c.ciu === q.ciu.n && c.v.some(o => o.vc === v.vc)))), a = l.filter(v => !v.vac), va = l.length - a.length;
      return {t: `${q.sup ? `El equipo de **${nomK(q.sup)}** tiene` : q.ciu ? `En **${q.ciu.n}** hay` : 'Son'} **${pl(a.length, PERS, PERSS)}**${va ? ` y **${pl(va, 'cartera vacante', 'carteras vacantes')}**` : ''}. Tocá uno para ver cómo va.`, b: [{k: 'lista', max: 15, f: a.concat(l.filter(v => v.vac)).map(v => ({t: v.vac ? 'Vacante' : v.n, s: v.vc + ' · ' + v.z, v: pl(clisDe(v).length, 'cliente', 'clientes'), q: 'Resumen de ' + v.vc}))}], chips: [`¿Quién es el mejor ${PERS}?`, `¿Qué ${PERS} no vendió esta semana?`]};
    }
    function compararVend(a, b){
      const d = v => { const xs = clisDe(v), V = [0, 0]; xs.forEach(c => visDe(c).forEach(o => { if (o[5] === v.vc && o[0].startsWith(YM)){ if (o[1] === 'V' || o[1] === 'N') V[1]++; if (o[1] === 'V') V[0]++; } })); const m = xs.slice().sort((x, y) => y.prom - x.prom)[0], H = C.filter(c => c.vc === v.vc).reduce((t, c) => t + (c.hoyM || 0), 0), P = xs.reduce((t, c) => t + c.prom, 0); return {H, P, f: [nume(H), nume(P), P ? Math.round(H / P * 100) + '%' : '—', nume(xs.length), nume(xs.filter(c => c.hoyM > 0).length), V[1] ? Math.round(V[0] / V[1] * 100) + '%' : '—', m && m.prom > 0 ? m.n : '—', nomK(v.sup)]}; };
      const A = d(a), B = d(b), k = hayMes ? 'H' : 'P', g = A[k] >= B[k] ? a : b, G = g === a ? A : B, O = g === a ? B : A, h = ['Ventas de ' + nMes + ' (Gs.)', 'Promedio 3 meses (Gs.)', 'Va del promedio', 'Clientes', 'Compraron en ' + nMes, 'Visitas en su día', 'Mejor cliente', 'Supervisor'];
      return {t: `**${g.n}** va adelante${hayMes ? ' en ' + nMes : ''}: **${gs(G[k])}** contra **${gs(O[k])}** de **${(g === a ? b : a).n}**.`, b: [{k: 'tabla', h: ['', a.n, b.n], f: h.map((x, i) => [x, A.f[i], B.f[i]])}], chips: ['Resumen de ' + a.vc, 'Resumen de ' + b.vc], an: 'busca', f: M.fuenteMes || '', k: 'comparar'};
    }
    // persona nombrada en una parte de la frase (sin confundirla con un local: "comercial Kevin")
    function quienEs(q){ const P = persona(q); if (!P) return null; const w = q.s.trim().split(' '), i = w.findIndex(t => P.h.includes(t)); if (i > 0 && LOCAL.test(w[i - 1])) return null; const z = ciudad(q); if (z && P.h.every(t => z.k.split(' ').includes(t)) && !/ (vendedor|vendedora|repositor|repositora|supervisor|supervisora) /.test(q.s)) return null; return P; }
    function gente(q, txt, k){
      const s = q.s, ROL = / (vendedor|vendedora|repositor|repositora)(es|s)? /.test(s) || / (vendedores|vendedoras|repositores|repositoras) /.test(s), SUP = / (supervisor|supervisora|supervisores|supervisoras|jefe|jefa) /.test(s), CL = / (clientes?|compradore?s?|local|locales|negocios?) /.test(s);
      const fin = (r, kk) => { r.k = r.k || kk; r.an = r.an || 'busca'; const v = q.vend && q.vend.length === 1 ? q.vend[0] : null; ctx = {k: kk === 'mejor' ? 'ranking' : kk === 'rankVend' ? 'rankVend' : 'persona', q, per: v ? {vend: [v]} : q.sup ? {sup: q.sup} : null}; if (r.chips) r.chips = uniq(r.chips.filter(x => nrm(x) !== nrm(txt))).slice(0, 6); return r; };
      // dos personas: "compará a Kevin con Juan"
      const par = s.match(/^(.+?) (?:y|con|contra|vs|versus|o) (.+)$/);
      if (par && (/ (compar\w+|vs|versus|contra|entre|mejor|mas) /.test(s)) && VEND.length > 1){ const z = [par[1], par[2]].map(t => { const q2 = leer(t); if (q2.vend && q2.vend.length === 1) return q2.vend[0]; const p = quienEs(q2); return p && p.t === 'v' && p.x.length === 1 && p.h.length === q2.tok.filter(x => !/^compar/.test(x)).length ? p.x[0] : null; }); if (z[0] && z[1] && z[0] !== z[1]) return fin(compararVend(z[0], z[1]), 'comparar'); }
      const P = quienEs(q), este = / (este|ese|esta|esa|dicho) (vendedor|vendedora|repositor|repositora|supervisor|supervisora) | (vendedor|vendedora|repositor|repositora|supervisor|supervisora) (este|ese|esta|esa) /.test(s), su = / (su|sus|el|ella|tiene|este|ese|esta|esa) /.test(s);
      const PEOR = / (peor(es)?|(vendio|vende|compra|compro|visita|visito) poco|que menos|mas (chicos?|flojos?|debil(es)?|bajos?)|ultimos?|menos (me |le |les |nos )?(compr|vend|fact|pid)\w+|(compr|vend|fact|pid)\w+ menos) /.test(s) && !/ ultim[oa]s? (semanas?|mes(es)?|dias?|compras?|visitas?) /.test(s), MEJ_ = / (mejor(es)?|principal(es)?|estrella|top|primeros?|numero uno|mas (grandes?|fuertes?|importantes?|buenos?)|que mas|mas (me |le |les |nos )?(compr|vend|fact|pid|gast|llev)\w+|(compr|vend|fact|pid|gast|llev)\w+ mas) /.test(s);
      const SUPER = MEJ_ || PEOR, VIS = / (visit\w+|cumpl\w+|marcaciones?|cobertura) /.test(s), NOV = / no (vend|fact|hizo|tuvo|cargo|tiene venta)\w* /.test(s);
      const otro = / (marcas?|productos?|articulos?|ciudad(es)?|zonas?|pm|precios?|stock|lista|ofre\w+|telefono|direccion) /.test(s) && !CL;
      if (P && P.t === 'v' && P.x.length > 1 && (ROL || SUPER || SUP || CL || / quien es /.test(s)) || P && P.sup && P.t === 'v' && ROL && P.x.length > 1) return null;   // varias personas: pregunta cuál
      const usar = () => { if (q.vend || q.sup) return true; if (P && !(P.sup && !ROL && !SUP)){ if (P.t === 'v') q.vend = [P.x[0]]; else q.sup = P.x[0]; q.tok = q.tok.filter(t => !P.h.includes(t)); q.r = ' ' + q.r.trim().split(' ').filter(t => !P.h.includes(t)).join(' ') + ' '; return true; } return false; };
      const sitio = () => { const c = ciudad(q); if (c && !q.ciu){ q.ciu = c; const w = c.k.split(' '); q.tok = q.tok.filter(t => !w.includes(t)); } };
      const deCtx = () => { if (q.vend || q.sup || !ctx.per) return false; if (ctx.per.vend) q.vend = ctx.per.vend; else q.sup = ctx.per.sup; return true; };
      const resto = () => q.tok.filter(t => t.length > 2 && !/^\d+$/.test(t) && !/^(estrella|numero|uno|primer|cliente|comprador|nombre|llama|persona|equipo|responsable|encargado|dicho|lista|dame|decime|mostrame)/.test(t));
      const noEsta = t => { if (M.rol === 'vendedor') return {t: `Acá solo tenés los datos de tu cartera, no los de «${t}».`, an: 'duda', chips: EJ}; const l = VEND.filter(v => !v.vac); return {t: `No encontré a «${t}» en el equipo.`, b: VEND.length > 1 ? [{k: 'sec', t: 'Estos son los que tengo'}, {k: 'lista', max: 8, f: l.map(v => ({t: v.n, s: v.vc + ' · ' + v.z, q: 'Resumen de ' + v.vc}))}] : [], an: 'duda', no: true, chips: EJ}; };

      if (/ (gana|ganan|sueldo|salario|comision|comisiones) /.test(s) && (P || ROL || SUP || q.vend)) return fin({t: 'Los sueldos y comisiones no los tengo. Puedo decirte sus ventas, sus clientes y sus visitas.', chips: P && P.t === 'v' ? ['Resumen de ' + P.x[0].n] : EJ, an: 'duda'}, 'persona');
      if (M.rol === 'vendedor' && / (quien soy|mi resumen|mis numeros|como voy) /.test(s)){ q.vend = [VEND[0]]; return fin(RG.persona(q), 'persona'); }
      // el supervisor de alguien
      if (SUP && !SUPER && / (de|del|tiene|supervisa|a|su|mi) /.test(s) && (P && P.t === 'v' || q.vend || (este || / su /.test(s)) && ctx.per && ctx.per.vend || M.rol === 'vendedor')){ if (M.rol === 'vendedor') q.vend = [VEND[0]]; else usar() || deCtx(); const v = q.vend[0], k2 = v.sup; return fin({t: k2 && M.sups[k2] ? `El supervisor de **${v.n}** (${v.vc}) es **${nomK(k2)}**, del equipo **${k2}**.` : `No tengo cargado el supervisor de **${v.n}**.`, chips: k2 ? ['Equipo de ' + k2, 'Resumen de ' + v.vc] : []}, 'persona'); }
      // el mejor o el peor cliente (de un vendedor, una marca, una ciudad, una semana…)
      const compraA = / (a quien|quien) (es el que |es la que )?(mas |menos )?(le |les )?(mas |menos )?(compr|pid|vend)\w+ (mas |menos )?(a |de )?/.test(s) && / (le|les|me) /.test(s);
      if (SUPER && (CL || compraA) && !ROL_SOLO(s) && !VIS && !otro && !/ (subi\w*|baj\w*|crec\w*|ca[iy]\w*|dej\w*) /.test(s) && !(q.meses && q.meses.length === 2 && / que /.test(s))){
        if (!usar() && (este || / (su|sus) /.test(s))) deCtx(); sitio(); let rs = resto(); if (rs.length && !q.mar.length){ const x = productos(rs); if (x && x.a.size){ q.prod = x; rs = []; } }
        if (rs.length && !q.prod){ const h = elegirCli({o: '', s: ' ' + rs.join(' ') + ' ', tok: rs}, true); if (!h) return noEsta(rs.join(' ')); return null; }
        const uno = !/ (clientes|locales|negocios|compradores|mejores|peores|principales|top) /.test(s) && !q.n; if (!uno && !q.vend && !q.sup && !PEOR && !q.sem && !q.dia) return null;
        return fin(mejorCliente(q, uno ? 1 : q.n || 10, PEOR), 'mejor');
      }
      // quién cumplió más o menos visitas
      if (VIS && !CL && (ROL || SUP || / quien /.test(s)) && (SUPER || / (mas|menos|no (visit|cumpl)\w+) /.test(s)) && M.rol !== 'vendedor'){ if (P && P.t === 's') usar(); const pe = PEOR || / (no|menos|peor) /.test(s), r = RG.cumpl(Object.assign({}, q, {s: pe ? ' peor ' : ' '})), x = r.b && r.b[0] && r.b[0].f[0]; if (x) r.t = `El ${PERS} que ${pe ? 'menos' : 'más'} cumplió sus visitas es **${x.t}**: ${x.s.split(' · ')[0]}, el **${x.v}**. ` + r.t; return fin(Object.assign(r, {an: x ? pe ? 'preocupa' : 'festeja' : 'duda'}), 'cumpl'); }
      // quién tiene más o menos clientes
      if ((ROL || SUP || / quien /.test(s)) && / (mas|menos) (clientes|locales) /.test(s) && !/ compr\w+ /.test(s) && M.rol !== 'vendedor'){ const me = / menos /.test(s), l = VEND.filter(v => !v.vac).map(v => [v, clisDe(v).length]).sort((a, b) => me ? a[1] - b[1] : b[1] - a[1]); return fin({t: `El ${PERS} con ${me ? 'menos' : 'más'} clientes es **${l[0][0].n}**, con **${nume(l[0][1])}**.`, b: [{k: 'lista', max: 12, num: true, f: l.map(x => ({t: x[0].n, s: x[0].vc + ' · ' + x[0].z, v: pl(x[1], 'cliente', 'clientes'), q: 'Resumen de ' + x[0].vc}))}], chips: [`¿Quién es el mejor ${PERS}?`]}, 'rankVend'); }
      // "¿y el peor?", "¿y el mejor?"
      if (/^ (y )?(el|la|quien es el|cual es el) (mejor|peor|que mas|que menos|primero|ultimo) $/.test(s) && ctx.q && ['ranking', 'rankVend'].includes(ctx.k)){ const a = ctx.q; ['vend', 'sup', 'ciu', 'meses', 'dia', 'sem', 'anio', 'prod'].forEach(z => { if (q[z] == null) q[z] = a[z]; }); q.mar = a.mar || []; const pe = / (peor|menos|ultimo) /.test(s); return ctx.k === 'ranking' ? fin(mejorCliente(q, 1, pe), 'mejor') : fin(rankEquipo(q, {peor: pe}), 'rankVend'); }
      // quién no vendió
      if (NOV && (ROL || SUP || / quien(es)? /.test(s)) && !CL){ sitio(); if (P && P.t === 's') usar(); return fin(rankEquipo(q, {cero: true, sup: SUP && !P}), 'rankVend'); }
      // el mejor o el peor vendedor
      const gana = / (quien|cual|que \w+) (va|esta|viene|sigue) (primero|ultimo|ganando|adelante|atras|perdiendo|mejor|peor) /.test(s);
      if ((SUPER || gana) && !VIS && !otro && !(P && P.t === 'v') && !q.vend && (ROL || SUP || gana || / quien(es)? (es (el|la|los) que )?(mas |menos )?(vend|fact)\w+/.test(s) || / (el|la) que (mas|menos) (vend|fact)\w+ /.test(s) && !CL) && (M.app === 'TR1' || / (vend|venta|fact|compr)/.test(s.replace(/ vendedor\w*/g, ' ')) || ROL && / vendedor/.test(s) || q.mar.length || q.sem)){
        if (P && P.t === 's') usar(); sitio(); let rs = resto(); if (rs.length && !q.mar.length){ const x = productos(rs); if (x && x.a.size){ q.prod = x; rs = []; } }
        return fin(rankEquipo(q, {peor: PEOR || / (ultimo|atras|perdiendo|peor) /.test(s), sup: SUP && !(P && P.t === 's')}), 'rankVend');
      }
      // quiénes son los vendedores / supervisores
      if (!SUPER && !VIS && !otro && !CL && !/ (vendieron|vendio|ventas?|factur\w+|compr\w+|cuanto) /.test(s) && (/ (vendedores|vendedoras|repositores|repositoras|supervisores|supervisoras) /.test(s) || / equipo /.test(s) && / (quien(es)?|cuales|cuantos|lista|nombres|integra\w*|mi|de|del) /.test(s))){ usar(); sitio(); return fin(equipo(q, / supervisor(es|as) /.test(s)), 'persona'); }
      // quién es…
      const qe = / (quien es|quienes son|como se llama|conoces a|hablame de|contame de|info de|datos de|resumen de|como (va|viene|anda|esta|le va a)|que tal( va| anda)?|numeros de) /.test(s);
      if (!SUPER && !VIS && !CL && !otro && !q.mar.length && !q.dia && !q.sem && !q.meses && (qe || ROL || SUP || q.s.trim().split(' ').length <= 3) && (P && P.h.length >= Math.max(1, resto().length) || (q.vend || q.sup) && !q.tok.length)){
        if (P && !ROL && !SUP && !q.vend && P.h.length < 2){ const cl = buscarCli(q.tok).filter(x => x.cq > .95); if (cl.length && !qe) return null; }
        if (usar()){ if (q.vend && q.vend.length > 1) return null; return fin(RG.persona(q), 'persona'); }
      }
      if (este && !P && !q.vend && !q.sup){ if (ctx.cli){ const v = vendDe(ctx.cli.vc); if (v){ q.vend = [v]; return fin(RG.persona(q), 'persona'); } } if (deCtx()) return fin(RG.persona(q), 'persona'); return fin(Object.assign(equipo(q), {t: `¿De qué ${PERS}? Tocá uno de la lista o escribime el nombre.`, an: 'duda'}), 'persona'); }
      if ((ROL || SUP) && !SUPER && !P && !q.vend && !q.sup && !ctx.cli && !CL && !otro && !q.mar.length){
        const rs = resto().filter(t => !/^(vend|repos|super)/.test(t)); sitio(); if (q.ciu) return fin(equipo(q), 'persona');
        if (rs.length){ const h = elegirCli({o: '', s: ' ' + rs.join(' ') + ' ', tok: rs}, true); return h ? null : fin(noEsta(rs.join(' ')), 'persona'); }
        if (!/ (vendio|vendieron|ventas?|factur\w+|cuanto) /.test(s)) return fin(Object.assign(equipo(q, SUP && !ROL), {an: 'duda'}), 'persona');
      }
      // "¿y su mejor marca?", "¿cuántos clientes tiene?" después de hablar de un vendedor
      if (!P && !q.vend && !q.sup && ctx.cli && ctx.k === 'atiende' && / (tiene|atiende|visita|vendio|vende) /.test(s) && !resto().length){ const v = vendDe(ctx.cli.vc); if (v){ q.vend = [v]; ctx = {}; } }
      if (!P && !q.vend && !q.sup && !ctx.cli && ctx.per && !resto().length && (/ (su|sus|tiene|le falta|de el|de ella|este|ese) /.test(s) || / (vendio|vende|facturo|visito) /.test(s) && !/ quien /.test(s))) deCtx();
      return null;
    }
    const ROL_SOLO = s => / (mejor|peor|que) (vendedor|vendedora|repositor|repositora|supervisor|supervisora) /.test(s) && !/ clientes? (de|del) /.test(s);

    // ---------------------------------------------------------------
    //  Rejunte de preguntas: el menú, las sugerencias y el "quisiste decir"
    // ---------------------------------------------------------------
    const BANCO = (() => {
      const e = RUTA.filter(c => filas(c).length > 20).sort((a, b) => b.prom - a.prom)[3] || RUTA[0] || C[0], n = e ? e.n : 'un cliente', vv = VEND.filter(v => !v.vac).map(v => [v, clisDe(v).reduce((t, c) => t + c.prom, 0)]).sort((a, b) => b[1] - a[1])[0], v = vv ? vv[0].n : '', K = Object.keys(M.sups), su = K.length ? nomK(vv && vv[0].sup || K[0]) : '', mm = nomM(CERR[CERR.length - 1] || YM).toLowerCase(), ci = e && e.ciu || 'Luque', solo = M.rol === 'vendedor';
      const G = [];
      if (!solo && v) G.push([cap(PERSS), [`¿Cuál es el mejor cliente de {v}?`, `¿Quién es {v}?`, `¿Quién es el mejor ${PERS}?`, `¿Quién vendió más la semana pasada?`, `¿Quién vendió menos este mes?`, `¿Qué ${PERS} vendió más Menoyo?`, `¿Qué ${PERS} no vendió esta semana?`, `¿Cuánto vendió {v} la semana pasada?`, `¿Cuántos clientes tiene {v}?`, `¿Qué marca vende más {v}?`, `¿Quiénes no le compraron a {v} este mes?`, `¿Quién es el supervisor de {v}?`, `¿Quiénes son los ${PERSS}?`].concat(K.length > 1 ? ['¿Qué supervisor vendió más?'] : [], su ? [`¿Cómo va el equipo de ${su}?`] : [])]);
      G.push([solo ? 'Tus clientes' : 'Clientes', ['¿Cuál es el mejor cliente?', '¿Cuál es el cliente que menos compra?', '¿Cuál es el cliente que más compra Menoyo?', '¿Quiénes no compraron este mes?', '¿Quiénes dejaron de comprar?', '¿Quiénes bajaron su compra?', '¿Quiénes subieron su compra?', '¿Quiénes no compran hace más de 30 días?', 'Top 10 clientes del mes', `Clientes de ${ci}`, 'Clientes del lunes']]);
      G.push(['Un cliente', ['Todo sobre {c}', '¿Qué le ofrezco a {c}?', '¿Cada cuánto compra {c}?', '¿En qué fechas compró {c}?', `¿Cuánto compró {c} en ${mm}?`, '¿Qué dejó de comprar {c}?', '¿Quién atiende a {c}?', '¿Cuándo fue la última visita a {c}?', '¿Qué lista de precios usa {c}?']]);
      G.push(['Ventas y fechas', ['¿Cómo venimos este mes?', 'Ventas de la semana pasada', 'Ventas de ayer', 'Ventas por semana', 'Ventas por día', 'Ventas del 1 al 15 de ' + mm, '¿Cómo vamos contra el año pasado?', 'Compras por ciudad', 'Compras por PM']]);
      G.push(['Marcas, precios y stock', ['Marcas más vendidas', 'Marcas más vendidas esta semana', 'Productos más vendidos de Menoyo', '¿Quiénes no compraron Piacere?', 'Precio de la mayonesa Menoyo', 'Stock de aceite Listo', '¿Qué productos están sin stock?']]);
      G.push(['Visitas', ['¿Qué clientes no se visitaron ayer?', 'Clientes sin visita esta semana', solo ? 'Cumplimiento de visitas de este mes' : 'Cumplimiento de visitas por ' + PERS, '¿Qué clientes visito mañana?']]);
      return {G, v, c: n, pon: (t, a, b) => t.replace('{v}', a || v).replace('{c}', b || n)};
    })();
    const pregs = () => [{k: 'pregs', g: BANCO.G.map(g => [g[0], g[1].map(x => BANCO.pon(x))])}];
    const raizP = t => t.length > 5 ? t.slice(0, 5) : t;
    function quisiste(txt, n){   // las preguntas del rejunte que más se parecen a lo escrito
      const q = leer(txt), P = persona(q), nom = P ? P.t === 'v' ? P.x[0].n : '' : q.vend ? q.vend[0].n : '', w = [...new Set(nrm(txt).split(' ').filter(t => t.length > 2 && !(P && P.h.includes(t)) && !/^(que|los|las|del|con|por|para|una|uno|quiero|saber|decime|dame)$/.test(t)).map(raizP))]; if (!w.length && !nom) return [];
      return BANCO.G.flatMap(g => g[1]).map(t => { const k = nrm(t.replace(/\{.\}/g, ' ')).split(' ').filter(x => x.length > 2).map(raizP); let p = w.filter(x => k.includes(x)).length; if (nom) p += t.includes('{v}') ? .8 : -.3; return [t, p - k.length * .03]; }).filter(x => x[1] > .6).sort((a, b) => b[1] - a[1]).slice(0, n || 4).map(x => BANCO.pon(x[0], nom));
    }
    const vacio = A => ({t: `No encontré clientes${A.t}.`, chips: ['Compras por ciudad', 'Compras por PM']});

    // ---------------------------------------------------------------
    //  Conversación
    // ---------------------------------------------------------------
    let ctx = {}; const MEJ = RUTA.slice().sort((a, b) => b.prom - a.prom).slice(0, 5);
    const EJ = M.app === 'TR1' ? ['¿Quiénes no compraron este mes?', M.rol === 'vendedor' ? '¿Cuál es el mejor cliente?' : '¿Quién es el mejor vendedor?', 'Ventas de la semana pasada', 'Ver todas las preguntas'] : ['¿Cuál es el mejor cliente?', '¿Quiénes bajaron su compra?', 'Ventas de la semana pasada', 'Ver todas las preguntas'];
    const inicio = () => ({t: '', chips: EJ});
    const ayuda = () => ({t: 'Estas son las preguntas que sé contestar. Tocá una, o escribila con tus palabras y cambiá el nombre, la marca o la fecha.', b: pregs(), an: 'idea'});
    const uniq = l => [...new Set(l)];

    function responder(txt, fijo){
      const q = leer(txt); if (!q.s.trim()) return inicio();
      let k = intencion(q); if (q.marNo && (k === 'sinCompra' || !k)) k = 'compra';
      if (/ (contrasena|contrasenas|clave|claves|password) /.test(q.s)) return {t: 'No tengo acceso a las contraseñas. Para eso escribile a Soporte, desde la pantalla de inicio.', chips: EJ}; const pend = ctx.espera;
      if (fijo){ q.cli = M.cli.get(fijo); if (q.cli){ q.cliFijo = true; q.s = ' ' + q.s.trim().split(' ').filter(t => VACIAS.has(t) || !q.cli.tk.includes(t)).join(' ') + ' '; q.tok = q.tok.filter(t => ![...parecidos(t).keys()].some(x => q.cli.tk.includes(x))); k = intencion(q); } }
      if (k === 'gracias') return {t: '¡De nada! Seguí preguntando lo que necesites.', chips: ctx.cli ? chipsC(ctx.cli) : EJ};
      if (k === 'saludo') return {t: `¡Hola${M.quien ? ', ' + M.quien.split(' ')[0] : ''}! Preguntame lo que quieras de tus clientes.`, chips: EJ};
      if (k === 'ayuda') return ayuda();
      if (!fijo && !q.cli){ const g = gente(q, txt, k); if (g) return g; }
      const par = !fijo && q.s.match(/^(.+?) (?:y|con|contra|vs|versus) (.+)$/);
      if (par && (/ (compar\w+|vs|versus|contra) /.test(q.s) || !q.grupo)){
        const z = [par[1], par[2]].map(t => { const tk = t.trim().split(' ').filter(x => x.length > 1 && !VACIAS.has(x) && !/^compar/.test(x)); const h = tk.length ? elegirCli({o: '', s: ' ' + t + ' ', tok: tk}, true) : null; return h && h.c; });
        if (/ (compar\w+|vs|versus) /.test(q.s) && !q.meses && !(z[0] && z[1]) && !P0(q)) return {t: 'Para comparar dos clientes escribime el nombre completo o el código de cada uno. Por ejemplo: «comparar ' + (MEJ[0] || {}).n + ' con ' + (MEJ[1] || {}).n + '».', chips: EJ};
        if (z[0] && z[1] && z[0] !== z[1] && !(x => x && q.tok.every(t => x.tk.includes(t)))((elegirCli(q) || {}).c)) return compararDos(z[0], z[1]);
      }
      let P = quienEs(q); if (P){ const z = ciudad(q); if (z && P.h.every(t => z.k.split(' ').includes(t))) P = null; }   // "San Lorenzo" es la ciudad, no Lorenzo
      const dePers = P && (P.h.length >= 2 || / (vendedor|vendedora|repositor|repositora|supervisor|supervisora|cartera|clientes|equipo|ruta|visitas|ventas|venta|facturacion|avance|resumen|numeros|cumplimiento|visitados|cobertura) (de |del )(la |el )?/.test(q.s) || / (vendio|vendieron|visito|vende|facturo|atiende|marco|cumplio) /.test(q.s) || / (cuantos|cuantas|mejor|mejores|peor|peores|principal|principales|top|cliente|clientes|marca|marcas|producto|productos|vendedor|vendedora|repositor|repositora|supervisor|supervisora|falta|faltan|quienes) /.test(q.s));
      if (P && (P.x.length > 1 || P.sup) && !q.cli && (dePers || P.h.length === q.tok.length)){
        const l = (P.t === 'v' ? P.x.map(v => [v.n, cap(PERS) + ' · ' + v.vc + ' · ' + v.z, v.vc]) : P.x.map(x => [M.sups[x].n, 'Supervisor · ' + x, x])).concat((P.sup || []).map(x => [M.sups[x].n, 'Supervisor · ' + x, x]));
        const cl = dePers ? [] : buscarCli(q.tok).filter(x => x.cq > .95).slice(0, 12);
        return {t: `Hay **${l.length} personas del equipo** con ese nombre${cl.length ? ' y también clientes' : ''}. ¿Cuál es?`, b: [{k: 'lista', max: 10, elegir: true, f: l.map(x => ({t: x[0], s: x[1], pers: true, q: q.s.trim().split(' ').map(t => P.h.includes(t) ? x[2] : t).filter((t, i, a) => t !== a[i - 1]).join(' ')})).concat(cl.map(x => ({t: x.c.n, s: [x.c.ciu, nomV(x.c.vc), x.c.cod].join(' · '), c: x.c.id, pq: txt})))}]};
      }
      let hit = null;
      const ponerP = () => { if (P.t === 'v'){ if (P.x.length > 1 && P.h.length) q.vDudas = P.x; q.vend = P.x; } else q.sup = P.x[0]; q.tok = q.tok.filter(t => !P.h.includes(t)); q.r = ' ' + q.r.trim().split(' ').filter(t => !P.h.includes(t)).join(' ') + ' '; };
      if (!q.cli && !['sinStock', 'rankVend'].includes(k)){
        const prodI = k === 'precio' || k === 'stock';
        if (k === 'stock' && !q.mar.length && q.tok.length && !productos(q.tok)){ const h = elegirCli(q); if (h && (h.c ? [h.c] : h.varios).some(c => c.tk.includes('stock'))){ hit = h; q.s = q.s.replace(' stock ', ' '); k = intencion(q); } }
        if (hit){} else if (prodI){   // "precio de mayonesa para despensa kurepa"
          const m = q.s.match(/ (?:para|a|en|del cliente) (.+)$/); if (m){ const tk = m[1].trim().split(' ').filter(t => !VACIAS.has(t) && t.length > 1), r = tk.length ? elegirCli({o: '', tok: tk}, true) : null; if (r && !productos(tk)){ hit = r; q.cliTok = new Set(tk); } }
        } else if (q.grupo || dePers){
          const ci = ciudad(q), fuerte = !ci && !dePers && q.tok.length ? elegirCli(q, true) : null;
          if (dePers) ponerP();
          if (ci){ q.ciu = ci; const w = ci.k.split(' '); q.tok = q.tok.filter(t => !w.includes(t)); q.r = q.r.replace(' ' + ci.k + ' ', ' '); if (!dePers && P && q.tok.some(t => P.h.includes(t))) ponerP(); }
          else if (!dePers && fuerte && !(fuerte.varios && fuerte.varios.length > 6)) hit = fuerte;
          else if (!dePers && P) ponerP();
          if (!hit && q.tok.length && !['listar', 'cumpl', 'noVisita', 'visitas', 'anomalia', 'bajas'].includes(k)){ const x = productos(q.tok); if (x && x.a.size) { q.prod = x; if (q.mar.length){ const s = setDe({mar: q.mar}), y = new Set([...x.a].filter(i => s.has(i))); if (y.size) { q.prod = {a: y, n: nomSet({mar: q.mar}) + ' ' + x.n, j: true}; } } } }
        } else if (q.tok.length){
          hit = elegirCli(q); const ci = ciudad(q), wc = ci ? ci.k.split(' ') : [], sinC = q.tok.filter(t => !wc.includes(t));
          if (ci && !(hit && hit.c && hit.c.tk.length && q.tok.every(t => hit.c.tk.includes(t)) && hit.c.tk.every(t => q.s.includes(' ' + t + ' ')))){
            if (!sinC.length && !/ (stock|super) /.test(q.s)){ q.ciu = ci; hit = null; }
            else if (sinC.length){ const h2 = elegirCli({o: '', s: q.s, tok: sinC}), l = h2 ? (h2.varios || [h2.c]).filter(c => c.ciu === ci.n) : []; if (l.length) hit = l.length === 1 ? {c: l[0]} : {varios: l}; else if (!hit){ q.ciu = ci; q.tok = sinC; } }
          }
          else if (hit && hit.varios && ci){ const s = hit.varios.filter(c => c.ciu === ci.n); if (s.length) hit = s.length === 1 ? {c: s[0]} : {varios: s}; }
          if (hit && P && !q.ciu && (/^ y /.test(q.s) && ctx.q && (ctx.q.vend || ctx.q.sup) || P.h.length === q.tok.length && (buscarCli(q.tok)[0] || {cq: 0}).cq < .85)){ hit = null; ponerP(); }
          if (!hit && !q.ciu && P && !q.vend && !q.sup) ponerP();
          if (hit && hit.varios && hit.varios.length > 8 && P && P.h.length === q.tok.length){ hit = null; ponerP(); }
          if (!hit && !q.vend && !q.sup && !q.ciu && q.tok.length){ const x = productos(q.tok); if (x && x.a.size) q.prod = x; }
          else if (hit && hit.c){ const us = new Set(q.tok.filter(t => [...parecidos(t).keys()].some(z => hit.c.tk.includes(z)))), rest = q.tok.filter(t => !us.has(t)); if (rest.length){ const x = productos(rest); if (x && x.a.size) q.prod = x; } }
        }
      } else if (q.cli && q.tok.length && k !== 'precio' && k !== 'stock'){ const x = productos(q.tok); if (x && x.a.size && x.n !== q.cli.nn) q.prod = x; }
      if (q.variosCod && !q.cli) hit = {varios: q.variosCod};
      if (hit && hit.varios){
        const l = hit.varios; ctx = Object.assign({}, ctx, {duda: txt});
        const per = P && P.h.length === q.tok.length ? (P.t === 'v' ? P.x.map(v => ({t: v.n, s: cap(PERS) + ' · ' + v.vc + ' · ' + v.z, k: v.vc})) : P.x.map(x => ({t: M.sups[x].n, s: 'Supervisor · ' + x, k: x}))).slice(0, 3).map(x => ({t: x.t, s: x.s, pers: true, q: q.s.trim().split(' ').map(t => P.h.includes(t) ? x.k : t).filter((t, i, a) => t !== a[i - 1]).join(' ')})) : [];
        return {t: `Encontré **${pl(l.length, 'cliente', 'clientes')}** con ese nombre${per.length ? ` y ${per.length === 1 ? 'un ' + (per[0].s.startsWith('Sup') ? 'supervisor' : PERS) : per.length + ' personas del equipo'}` : ''}. ¿Cuál es?`, b: [{k: 'lista', max: 10, elegir: true, f: per.concat(l.slice(0, 60).map(c => ({t: c.n, s: [c.ciu, nomV(c.vc), diasTxt(c), c.cod].filter(Boolean).join(' · '), v: c.prom ? gs(c.prom) : '', c: c.id, pq: txt})))}], f: l.length > 10 ? 'Podés agregar la ciudad o el vendedor para afinar.' : ''};
      }
      if (hit && hit.c){ q.cli = hit.c; const n = new Set(q.tok.filter(t => hit.c.tk.includes(t))); if (n.size){ q.s = ' ' + q.s.trim().split(' ').filter(t => !n.has(t)).join(' ') + ' '; k = intencion(q); } }
      if (q.prod && q.mar.length && !q.prod.j){ const s = setDe({mar: q.mar}), y = new Set([...q.prod.a].filter(i => s.has(i))); q.prod = y.size ? {a: y, n: nomSet({mar: q.mar}) + ' ' + q.prod.n, j: true} : null; }
      if (q.vNo) return {t: `No tengo la cartera **${q.vNo}** entre tus clientes.`, chips: EJ};
      const hayFiltro = q.vend || q.sup || q.ciu || q.pm || q.lp || q.top || q.wd != null;
      const pron = / (le|lo|la|su|sus|el|ella|este cliente|ese cliente|este|ese|compro|compra) /.test(q.s);
      // pregunta pendiente ("¿a qué cliente?")
      if (pend && q.cli && !k) k = pend; if (pend === 'precio' && !k && !hayFiltro && (q.mar.length || q.prod || q.tok.length)) { k = 'precio'; q.prod = null; }
      // seguir la charla: "¿y en octubre?", "¿y Kevin?", "¿qué le ofrezco?"
      const corta = !k && (q.grano || q.meses || q.dia || q.sem || q.mar.length || q.prod || hayFiltro);
      let usaCtx = false;
      if (!q.cli && ctx.cli && !q.grupo && !hayFiltro && (k || corta) && (RG_SOLO.indexOf(k) < 0)){ q.cli = ctx.cli; usaCtx = true; if (q.tok.length && !q.prod && !['precio', 'stock'].includes(k) && !q.mar.length && q.tok.some(t => t.length > 3)){ ctx.perdido = q.tok.join(' '); } }
      if (!q.cli && !ctx.cli && corta && ctx.q && !((q.vend || q.sup || q.ciu || q.pm) && !/^ (y|pero|ahora) /.test(q.s))){ ['vend', 'sup', 'ciu', 'pm', 'pmN', 'lp', 'top'].forEach(z => { if (q[z] == null && ctx.q[z] != null && !(z === 'sup' && q.vend) && !(z === 'vend' && q.sup)) q[z] = ctx.q[z]; }); if (!q.mar.length && !q.prod){ q.mar = ctx.q.mar; q.prod = ctx.q.prod; } if (!q.meses && !q.dia && !q.sem){ q.meses = ctx.q.meses; q.dia = ctx.q.dia; q.sem = ctx.q.sem; } k = ctx.k; q.s = ctx.q.s; usaCtx = true; }
      if (corta && q.cli && usaCtx) k = ctx.k && R1[ctx.k] && ctx.k !== 'ficha' ? ctx.k : 'compra';
      if (!k && q.cli && !usaCtx && ctx.cli && ctx.k && /^ y /.test(q.s) && R1[ctx.k]) k = ctx.k;   // "¿y despensa X?"
      let r, kk = k;
      if (q.cli){
        if (!k || k === 'listar' || k === 'cuantos' || k === 'ranking' && !/ (marca|producto|articulo|compra|lleva)/.test(q.s)) kk = q.mar.length || q.prod || q.meses ? 'compra' : 'ficha';
        else if (k === 'ranking') kk = / marca/.test(q.s) ? 'marcas' : 'articulos';
        if (kk === 'porCiudad') kk = 'direccion'; if (kk === 'inactivos') kk = 'frecuencia'; if ((q.dia || q.sem) && ['articulos', 'marcas', 'ficha', 'ultCompra'].includes(kk)) kk = 'compra'; if (kk === 'porPm') kk = 'pm'; if (kk === 'rankVend') kk = 'atiende'; if (kk === 'anomalia') kk = 'visitas'; if (kk === 'sinStock') kk = 'stock';
        if (kk === 'ficha' && (q.mar.length || q.prod)) kk = 'compra'; if ((kk === 'marcas') && q.mar.length) kk = 'compra'; if (kk === 'promedio' && q.meses) kk = 'compra';
        r = porRango(q, kk, q.cli) || (R1[kk] || R1.ficha)(q.cli, q); r.cli = {id: q.cli.id, n: q.cli.n};
        ctx = {cli: q.cli, k: kk, q, espera: r.espera};
      } else {
        const algo = hayFiltro || q.mar.length || q.prod || q.grupo || q.meses || q.dia || q.sem;
        if (!k && !algo){ const c = cerca(q.tok); return {t: q.tok.length ? `No encontré un cliente ni un dato que coincida con «${q.tok.join(' ')}».${c.length ? ' ¿Es alguno de estos?' : ' Probá con el código, otra parte del nombre o una de estas preguntas:'}` : 'No entendí la pregunta. Probá con una de estas:', b: c.length ? [{k: 'lista', max: 5, elegir: true, f: c.map(x => ({t: x.c.n, s: [x.c.ciu, nomV(x.c.vc), x.c.cod].join(' · '), c: x.c.id, pq: 'todo sobre'}))}] : [], chips: EJ, no: true}; }
        if (['telefono', 'direccion', 'correo', 'ruc', 'codigo', 'plan', 'ultCompra', 'ficha', 'atiende', 'dias', 'oferta', 'ultVisita', 'frecuencia'].includes(k) && !hayFiltro && !q.grupo && !q.mar.length && !q.prod && !q.dia){
          const sug = q.tok.length ? cerca(q.tok) : []; ctx.espera = k;
          return {t: q.tok.length ? `No encontré un cliente que se llame «${q.tok.join(' ')}».${sug.length ? ' ¿Es alguno de estos?' : ' Probá con el código o con otra parte del nombre.'}` : '¿De qué cliente? Escribime el nombre o el código.', b: sug.length ? [{k: 'lista', max: 5, elegir: true, f: sug.map(x => ({t: x.c.n, s: [x.c.ciu, nomV(x.c.vc), x.c.cod].join(' · '), c: x.c.id, pq: txt}))}] : [], no: !!q.tok.length};
        }
        if ((!k || k === 'ficha') && (q.vend || q.sup) && !q.ciu && !q.mar.length && !q.prod && !(q.wd >= 0) && !q.dia) kk = 'persona';
        else if (!k || k === 'ficha') kk = q.mar.length || q.prod ? 'compraron' : q.dia || q.wd >= 0 ? 'listar' : q.meses ? 'compra' : 'listar';
        else if (k === 'listar' && (q.mar.length || q.prod)) kk = 'compraron';
        else if (k === 'ultCompra') kk = 'compra'; else if (k === 'codigo' || k === 'direccion') kk = 'listar';
        // palabras que no reconocí: se avisa en vez de contestar cualquier cosa
        const sobra = q.tok.filter(t => !q.prod && !(q.ciu && q.ciu.k.split(' ').includes(t)) && t.length > 3 && !/^\d+$/.test(t));
        if (sobra.length && !hayFiltro && !q.mar.length && ['compra', 'evolucion', 'falta', 'promedio', 'visitas', 'articulos', 'marcas', 'sinCompra', 'dejo'].includes(kk)){ const c = cerca(sobra); return {t: `No encontré «${sobra.join(' ')}» entre tus clientes, productos, marcas ni ciudades.${c.length ? ' ¿Es alguno de estos?' : ''}`, b: c.length ? [{k: 'lista', max: 5, elegir: true, f: c.map(x => ({t: x.c.n, s: [x.c.ciu, nomV(x.c.vc), x.c.cod].join(' · '), c: x.c.id, pq: txt}))}] : [], chips: EJ, no: true}; }
        r = porRango(q, kk) || (RG[kk] || RG.listar)(q);
        if (q.vDudas && r.t) r.f = [`«${P.h.join(' ')}» coincide con ${lista(q.vDudas.map(v => v.n))}; los sumé.`, r.f].filter(Boolean).join(' ');
        ctx = {k: kk, q, espera: r.espera, per: q.vend && q.vend.length === 1 ? {vend: q.vend} : q.sup ? {sup: q.sup} : null};
      }
      r.an = r.an || animar(kk, r, q);
      if (r.chips) r.chips = uniq(r.chips.filter(x => nrm(x) !== nrm(txt))).slice(0, 6);
      r.k = kk; return r;
    }
    function compararDos(a, b){
      const u = c => { const H = hechas(c), v = H[H.length - 1]; return v ? dm(v[0]) : '—'; }, m1 = c => { const g = agrupar(c, NM.slice(-4), 'm')[0]; return g ? g[0] : '—'; };
      const F = [['Promedio 3 meses', gs(a.prom), gs(b.prom)]].concat(TRI.map(m => [nomM(m), gs(sumMes(a, m)), gs(sumMes(b, m))])).concat(hayMes ? [[cap(nMes), gs(a.hoyM), gs(b.hoyM)]] : []).concat([['Marca más fuerte', m1(a), m1(b)], ['Última visita', u(a), u(b)], ['PM', a.pm || '—', b.pm || '—'], ['Lista de precios', a.lp || '—', b.lp || '—'], ['Ciudad', a.ciu || '—', b.ciu || '—']]);
      ctx = {cli: a, k: 'ficha', q: {mar: []}}; const g = a.prom >= b.prom ? a : b, h = g === a ? b : a;
      return {t: h.prom > 0 ? `**${g.n}** compra más: en promedio **${gs(g.prom)}** por mes contra **${gs(h.prom)}** de **${h.n}**.` : `**${g.n}** compra en promedio **${gs(g.prom)}** por mes. **${h.n}** no tiene compras en los últimos 3 meses.`, b: [{k: 'tabla', h: ['', a.n, b.n], f: F}], chips: ['Todo sobre ' + a.n, 'Todo sobre ' + b.n], f: fteVentas({curso: hayMes}), k: 'comparar'};
    }
    // Qué tan buena o mala es la noticia (lo usa el personaje para reaccionar)
    function animar(k, r, q){
      const c = q.cli, t = r.t || ''; if (r.espera || (r.b || []).some(b => b.elegir)) return 'duda';
      if (c){
        const av = HOY.slice(8) / 30;   // cuánto del mes ya pasó
        if (['ficha', 'compra', 'falta', 'promedio', 'sinCompra'].includes(k) && !q.meses && !setDe(q)){ if (c.b) return 'preocupa'; if (c.hoyM != null && c.prom > 0){ const p = c.hoyM / c.prom; return p >= 2 ? 'sorpresa' : p >= 1 ? 'festeja' : p < av * .6 ? 'preocupa' : 'busca'; } }
        if (k === 'evolucion' && TRI.length > 1){ const z = cambio(sumMes(c, TRI[TRI.length - 1], setDe(q)), sumMes(c, TRI[TRI.length - 2], setDe(q))); if (z != null) return z >= 60 ? 'sorpresa' : z >= 10 ? 'festeja' : z <= -10 ? 'preocupa' : 'busca'; }
        if (k === 'dejo') return /sigue comprando/.test(t) ? 'festeja' : /dejó de comprar/.test(t) ? 'preocupa' : 'busca';
        if (['frecuencia', 'ultCompra'].includes(k)) return /Ya pasó su ritmo|no tiene compras|no compró/.test(t) ? 'preocupa' : 'busca';
        if (['visitas', 'noVisita', 'cumpl'].includes(k)) return /no lo visitaron/.test(t) ? 'preocupa' : /no le faltó/.test(t) ? 'festeja' : 'ruta';
        if (/no compró|no tiene compras/.test(t)) return 'preocupa';
        return '';
      }
      const hay = (r.b || []).some(b => b.f && b.f.length);
      if (['sinCompra', 'caen', 'dejo', 'inactivos', 'noVisita', 'bajas', 'sinStock', 'anomalia'].includes(k)) return hay ? 'preocupa' : 'festeja';
      if (['crecen', 'ranking', 'rankVend', 'compraron'].includes(k)) return hay ? 'festeja' : 'busca';
      if (k === 'cumpl'){ const m = t.match(/\*\*(\d+)%\*\*/); return m ? +m[1] >= 85 ? 'festeja' : +m[1] < 65 ? 'preocupa' : 'busca' : 'ruta'; }
      if (k === 'falta' || k === 'promedio'){ return /Ya lo superaron/.test(t) ? 'festeja' : 'busca'; }
      return '';
    }
    const RG_SOLO = ['porCiudad', 'porPm', 'rankVend', 'sinStock', 'sinGps', 'anomalia', 'cuantos', 'listar', 'cumpl'];
    function sugerir(txt){   // mientras escribe: clientes que empiezan con esas letras
      const t = nrm(txt).split(' ').filter(x => x && !VACIAS.has(x)), cod = (txt.match(/\d{3,}(-\d*)?/) || [''])[0]; if (!cod && nrm(txt).replace(/ /g, '').length < 3) return [];
      const cl = C.filter(c => cod && [c.cod, c.ali].some(k => k && k.startsWith(cod)) || t.length && t.every(x => c.tk.some(y => y.startsWith(x)))).sort((a, b) => b.prom - a.prom).slice(0, 3).map(c => ({id: c.id, n: c.n, s: [c.ciu, VEND.length > 1 ? nomV(c.vc) : '', c.cod].filter(Boolean).join(' · ')}));
      // preguntas que empiezan como lo que está escribiendo
      const w = nrm(txt).split(' ').filter(x => x.length > 1), pe = VEND.find(v => !v.vac && w.some(x => x.length > 3 && v.tk0.some(y => y.startsWith(x)))), w2 = w.filter(x => !(pe && x.length > 3 && pe.tk0.some(y => y.startsWith(x))));
      const pq = nrm(txt).length < 4 || !w2.length ? (pe ? ['¿Quién es {v}?', '¿Cuál es el mejor cliente de {v}?', '¿Cuánto vendió {v} la semana pasada?'] : []) : BANCO.G.flatMap(g => g[1]).filter(q => { const k = nrm(q.replace(/\{.\}/g, ' ')).split(' '); return w2.every(x => k.some(y => y.startsWith(x) || x.length > 5 && y.startsWith(x.slice(0, -1)))) && (!pe || q.includes('{v}')); }).slice(0, 3);
      return pq.map(q => ({q: BANCO.pon(q, pe && pe.n)})).concat(cl).slice(0, 5);
    }
    const resumen = () => {   // frase de bienvenida con el día de hoy
      const w = fDe(HOY).getDay(), xs = w ? RUTA.filter(c => !c.b && c.v.some(v => v.dias.includes(w))) : []; if (!xs.length) return '';
      const s = hayMes ? xs.filter(c => c.hoyM <= 0).length : 0; return `Hoy ${M.rol === 'vendedor' ? 'tenés' : 'hay'} **${pl(xs.length, M.app === 'TM2' ? 'local' : 'cliente', M.app === 'TM2' ? 'locales' : 'clientes')}** en ruta.${s ? ` **${nume(s)}** todavía no ${s === 1 ? 'compró' : 'compraron'} en ${nMes}.` : ''}`;
    };
    // si no entendió, propone las preguntas parecidas del rejunte
    function contestar(txt, fijo){
      const r = responder(txt, fijo); if (r.no && !(r.b || []).some(b => b.elegir || b.k === 'pregs')){ const l = quisiste(txt, 4); r.b = (r.b || []).concat([{k: 'pregs', g: l.length ? [['¿Quisiste preguntar esto?', l]] : BANCO.G.slice(0, 2).map(g => [g[0], g[1].slice(0, 4).map(x => BANCO.pon(x))])}]); r.chips = ['Ver todas las preguntas']; }
      return r;
    }
    return {resumen, responder: contestar, inicio, ayuda, sugerir, quisiste, ejemplos: EJ, olvidar: () => { ctx = {}; }, avisos: M.avisos, cuenta: {clientes: RUTA.length, productos: ART.length, meses: rangoMeses}, cliente: id => M.cli.get(id), _C: C};
  }
  raiz.IAMotor = {crear};
  if (typeof module !== 'undefined') module.exports = {crear};
})(typeof window !== 'undefined' ? window : globalThis);

// =====================================================================
//  ÚLTIMA COMPRA DE CADA CLIENTE (se ve en el ruteo y en todas las listas)
// ---------------------------------------------------------------------
//  Sale de base-dia/ultimas.json, que se genera con la base por día.
//  Si en una visita se cargó un pedido más nuevo, se muestra ese.
//  Sirve igual para TR1 y TM2.
// =====================================================================
(function(){
  const MES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','setiembre','octubre','noviembre','diciembre'];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[m]));
  const p2 = n => String(n).padStart(2, '0'), hoy = () => { const d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
  const gs = n => 'Gs.\u00a0' + Math.round(n || 0).toLocaleString('es-PY');
  let J = null, prom = null;
  const est = document.createElement('style');
  est.textContent = '.uc{display:flex;align-items:center;flex-wrap:wrap;margin-top:6px;font-size:.76rem;line-height:1.35;color:#3D4B61}.uc svg{flex:none;width:14px;height:14px;margin-right:5px;color:#12805C}.uc b{display:inline!important;margin:0 4px;font-weight:700;font-size:inherit!important;color:#0C1A2E!important}.uc.no{flex-wrap:nowrap}.uc.no svg{color:#B4262B}.uc.no{color:#9A2328}.uc-t{white-space:nowrap}.client>.uc,.rt-cli>.uc{flex:1 0 100%;margin-top:8px}.client>.uc+.cpot{margin-top:2px}.rt-cli{flex-wrap:wrap;row-gap:0}#lpCli .uc{color:#D5DEF0}#lpCli .uc b{color:#fff!important}#lpCli .uc svg{color:#5FE0B0}.vs-uc{display:block;margin-top:2px;font-size:.72rem;font-weight:500;color:#5A667A}.rz-cli em.rz-uc{font-style:normal}';
  document.head.appendChild(est);
  const BOLSA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l1 12H4L5 8zM9 8V6a3 3 0 0 1 6 0v2"/></svg>';
  // Un pedido cargado en la visita cuenta como compra si es de los últimos días (todavía sin facturar)
  // o si la cartera no tiene la base completa. Uno viejo que nunca se facturó no es una compra.
  let VC = null;
  function pedidoVale(k, f){
    if (!J) return true; const d = new Date(J.hasta + 'T12:00:00'); d.setDate(d.getDate() - 4);
    if (f > d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate())) return true;
    if (!VC && window.RUTEO && window.RUTEO.carteras){ VC = new Map(); window.RUTEO.carteras.forEach(c => c.cl.forEach(cl => [cl[6], cl[9]].forEach(x => { if (x && !(VC.has(x) && J.cubre.indexOf(VC.get(x)) >= 0)) VC.set(x, c.vc); }))); }
    return !VC || !VC.has(k) || J.cubre.indexOf(VC.get(k)) < 0;
  }
  // c: código del cliente (o la lista de sus códigos); a: su otro código (cadenas). Devuelve {f: 'AAAA-MM-DD', v: monto} o {m: 'AAAA-MM', v} o null
  function de(c, a){
    let r = null; const pon = x => { if (x && (!r || x.f > r.f)) r = x; };
    const V = window.Visitas && window.Visitas.ventasMes ? window.Visitas.ventasMes() : null;
    const K = [].concat(c, a).filter(Boolean).map(k => String(k).replace(/^c:/, ''));
    K.forEach(k => { if (J && J.d[k]){ const x = String(J.d[k][0]); pon({f: x.slice(0, 4) + '-' + x.slice(4, 6) + '-' + x.slice(6), v: J.d[k][1]}); } if (V && V.ult && V.ult[k] && pedidoVale(k, V.ult[k][0])) pon({f: V.ult[k][0], v: V.ult[k][1]}); });
    let m = null; if (J) K.forEach(k => { const x = J.m[k]; if (x && (!m || x[0] > m.m)) m = {m: x[0], v: x[1]}; });
    return m && (!r || m.m > r.f.slice(0, 7)) ? m : r;
  }
  const corta = (x, anio) => { const k = x.f || x.m, y = k.slice(0, 4) !== hoy().slice(0, 4) ? k.slice(2, 4) : ''; return x.f ? +k.slice(8) + '/' + +k.slice(5, 7) + (y ? '/' + y : '') : MES[+k.slice(5, 7) - 1] + (y ? ' de 20' + y : ''); };
  const completa = vc => !vc || !J || J.cubre.indexOf(vc) >= 0;
  window.Ultima = {
    get listo(){ return !!J; }, get hasta(){ return J ? J.hasta : ''; },
    cargar(){ if (!prom) prom = fetch('base-dia/ultimas.json', {cache: 'no-cache'}).then(r => r.ok ? r.json() : null).then(j => { J = j; return !!j; }).catch(() => { prom = null; return false; }); return prom; },
    de,
    // lo facturado en el mes en curso (0 si la base es de otro mes)
    mes: (c, a) => J && J.ym === hoy().slice(0, 7) ? J.t[c] || (a && J.t[a]) || 0 : 0,
    // días desde la última compra (null si no se sabe el día)
    dias: x => x && x.f ? Math.round((new Date(hoy() + 'T12:00:00') - new Date(x.f + 'T12:00:00')) / 864e5) : null,
    // texto corto para listas: "últ. compra 14/12"
    txt: (c, a) => { const x = de(c, a); return x ? 'últ. compra ' + corta(x) : ''; },
    // compró en los últimos 3 meses cerrados o en este (para no llamarlo "sin compras recientes")
    reciente: (c, a) => { const x = de(c, a); if (!x) return false; const h = hoy(), d = new Date(+h.slice(0, 4), +h.slice(5, 7) - 4, 1); return (x.f || x.m).slice(0, 7) >= d.getFullYear() + '-' + p2(d.getMonth() + 1); },
    // qué decir del que no tiene ninguna
    nada: vc => !J || completa(vc) ? 'Sin historial' : 'Sin compras desde ' + MES[+J.desde.slice(5, 7) - 1],
    // renglón para la tarjeta del cliente
    html(c, a, vc, callar){
      if (!J) return ''; const x = c && de(c, a);
      if (!x) return c && !callar ? `<div class="uc no">${BOLSA}<span>Sin compras desde ${completa(vc) ? 'enero de 2025' : MES[+J.desde.slice(5, 7) - 1]}</span></div>` : '';
      return `<div class="uc">${BOLSA}<span class="uc-t">Última compra<b>${esc(corta(x))}</b></span>${x.v > 0 ? `<span class="uc-t">· ${gs(x.v)}</span>` : ''}</div>`;
    }
  };
})();

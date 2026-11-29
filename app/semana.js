// =====================================================================
//  VENDEDOR DE LA SEMANA (tarjeta en el inicio)
// ---------------------------------------------------------------------
//  Los datos se cambian en campanas-mes.js (VENDEDOR_SEMANA).
//  La tarjeta aparece sola entre las fechas "desde" y "hasta" y después
//  se oculta. No hace falta modificar este archivo.
// =====================================================================
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const cfg = () => (typeof VENDEDOR_SEMANA !== 'undefined' && VENDEDOR_SEMANA) || null;
  const hoyTxt = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const iniciales = n => String(n || '').trim().split(/\s+/).slice(0, 2).map(p => p.charAt(0).toUpperCase()).join('');

  function activa(){
    const c = cfg(); if (!c || c.activo === false || !c.nombre) return false;
    const h = hoyTxt();
    return (!c.desde || h >= c.desde) && (!c.hasta || h <= c.hasta);
  }

  const CORONA = s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5z"/></svg>`;
  const TROFEO = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>';

  // Ilustración: trofeo con estrellas (dibujo propio, en los colores de la app)
  const ILUS = `<svg class="vs-ilus" viewBox="0 0 120 110" aria-hidden="true">
    <defs>
      <linearGradient id="vsCopa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE7A6"/><stop offset=".55" stop-color="#E7C873"/><stop offset="1" stop-color="#C9962E"/></linearGradient>
      <radialGradient id="vsHalo" cx=".5" cy=".45" r=".5"><stop offset="0" stop-color="#5B86FF" stop-opacity=".55"/><stop offset="1" stop-color="#2E5BFF" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="62" cy="50" r="50" fill="url(#vsHalo)"/>
    <path d="M40 20h44v18a22 22 0 0 1-44 0z" fill="url(#vsCopa)"/>
    <path d="M40 25H29a2 2 0 0 0-2 2v4a13 13 0 0 0 13 13M84 25h11a2 2 0 0 1 2 2v4a13 13 0 0 1-13 13" fill="none" stroke="#E7C873" stroke-width="4" stroke-linecap="round"/>
    <path d="M56 59h12l2 13H54z" fill="#C9962E"/>
    <rect x="45" y="72" width="34" height="9" rx="3" fill="#E7C873"/>
    <rect x="40" y="81" width="44" height="10" rx="3" fill="#13284A" stroke="#E7C873" stroke-opacity=".6"/>
    <path d="M62 29l3 6.2 6.8 1-4.9 4.7 1.2 6.7-6.1-3.2-6.1 3.2 1.2-6.7-4.9-4.7 6.8-1z" fill="#fff" fill-opacity=".9"/>
    <g fill="#FFE29A"><path class="vs-tw" d="M14 22l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/><path class="vs-tw d2" d="M104 8l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z"/><circle class="vs-tw d3" cx="106" cy="62" r="2.2"/><circle class="vs-tw" cx="20" cy="70" r="1.8"/></g>
  </svg>`;

  // HTML de la tarjeta. miCartera: código de la cartera de quien abre la app (para el "¡Sos vos!")
  function html(miCartera){
    if (!activa()) return '';
    const c = cfg();
    const esVos = miCartera && c.cartera && String(miCartera).toUpperCase() === String(c.cartera).toUpperCase();
    const vos = esVos ? '<em class="vs-vos">¡Sos vos!</em>' : '';
    const datos = (c.datos || []).slice(0, 4);
    const estilo = ['cinta', 'clara', 'dorada', 'azul'].includes(c.estilo) ? c.estilo : 'azul';
    const sub = [c.cartera, c.zona].filter(Boolean).join(' · ');

    if (estilo === 'azul') {    // en los azules de la app, con ilustración
      return `<div class="vs vs-azul">
        ${ILUS}
        <div class="vs-arr"><span class="vs-l"><small>${CORONA(11)} Vendedor de la semana</small><b>${esc(c.nombre)}${vos}</b><span class="vs-sub">${esc(sub)}</span></span></div>
        ${datos.length ? `<div class="vs-fila">${datos.map(d => `<span><b>${esc(d.valor)}</b><small>${esc(d.texto)}</small></span>`).join('')}</div>` : ''}
      </div>`;
    }
    if (estilo === 'cinta') {   // una línea discreta bajo la frase del día
      return `<div class="vs vs-cinta">
        <span class="vs-ic">${CORONA(14)}</span>
        <span class="vs-l"><small>Vendedor de la semana</small><b>${esc(c.nombre)}${vos}</b>
        <span class="vs-mini">${datos.map(d => `<span><b>${esc(d.valor)}</b> ${esc(d.texto)}</span>`).join('')}</span></span>
      </div>`;
    }
    if (estilo === 'dorada') {  // franja dorada, como una medalla
      return `<div class="vs vs-dorada">
        <span class="vs-tro">${TROFEO}</span>
        <span class="vs-l"><small>Vendedor de la semana</small><b>${esc(c.nombre)}${vos}</b><span class="vs-sub">${esc(sub)}</span></span>
        <span class="vs-num">${datos[0] ? `<b>${esc(datos[0].valor)}</b><small>${esc(datos[0].texto)}</small>` : ''}</span>
      </div>`;
    }
    // clara: tarjeta blanca como el botón "Continuar", con borde dorado
    return `<div class="vs vs-clara">
      <div class="vs-arr"><span class="vs-av">${esc(iniciales(c.nombre))}<i>${CORONA(10)}</i></span>
        <span class="vs-l"><small>Vendedor de la semana</small><b>${esc(c.nombre)}${vos}</b><span class="vs-sub">${esc(sub)}</span></span></div>
      ${datos.length ? `<div class="vs-fila">${datos.map(d => `<span><b>${esc(d.valor)}</b><small>${esc(d.texto)}</small></span>`).join('')}</div>` : ''}
    </div>`;
  }

  const css = `
  .vs{margin:16px 0 0;animation:poIn .5s ease both}
  .vs b{font-family:var(--f-tit);font-weight:800}
  .vs-l{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.2}
  .vs-l>small{font-size:.66rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .vs-l>b{font-size:1.02rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .vs-sub{font-size:.74rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .vs-vos{margin-left:7px;padding:1px 7px;border-radius:999px;font-style:normal;font-family:var(--f-txt,inherit);font-size:.64rem;font-weight:800;vertical-align:2px;color:#0C1A2E;background:#E7C873}

  /* 1 · Cinta */
  .vs-cinta{display:flex;align-items:flex-start;gap:10px;padding:10px 0 0;border-top:1px solid rgba(231,200,115,.35)}
  .vs-cinta .vs-ic{flex:0 0 auto;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#0C1A2E;background:#E7C873;margin-top:2px}
  .vs-cinta .vs-l>small{color:#E7C873}
  .vs-cinta .vs-l>b{color:#fff}
  .vs-mini{display:flex;flex-wrap:wrap;gap:2px 12px;margin-top:4px;font-size:.74rem;color:#A9B7CE}
  .vs-mini b{color:#fff;font-size:.8rem}

  /* 2 · Clara */
  .vs-clara{padding:12px 14px;border-radius:18px;background:#fff;color:#0C1A2E;box-shadow:0 18px 36px -22px rgba(0,0,0,.7);border-left:4px solid #E7B53D}
  .vs-arr{display:flex;align-items:center;gap:11px}
  .vs-av{position:relative;flex:0 0 auto;width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-family:var(--f-tit);font-weight:800;font-size:.9rem;color:#0C1A2E;background:linear-gradient(140deg,#FFE29A,#E7B53D)}
  .vs-av i{position:absolute;top:-7px;right:-7px;width:18px;height:18px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#B07A12;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.2)}
  .vs-clara .vs-l>small{color:#B07A12}
  .vs-clara .vs-sub{color:#55657E}
  .vs-fila{display:grid;grid-template-columns:repeat(4,1fr);margin-top:10px;padding-top:9px;border-top:1px solid #EEF1F6}
  .vs-fila span{display:flex;flex-direction:column;align-items:center;text-align:center}
  .vs-fila span+span{border-left:1px solid #EEF1F6}
  .vs-fila b{font-size:.9rem;color:#0C1A2E;white-space:nowrap}
  .vs-fila small{font-size:.6rem;line-height:1.15;color:#7F90AE;margin-top:1px}

  /* 3 · Dorada */
  .vs-dorada{display:flex;align-items:center;gap:11px;padding:11px 14px;border-radius:18px;color:#0C1A2E;background:linear-gradient(120deg,#FFE7A6 0%,#E7C873 55%,#D9A93A 100%);box-shadow:0 16px 30px -18px rgba(231,181,61,.8)}
  .vs-tro{flex:0 0 auto;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(12,26,46,.9);color:#FFE29A}
  .vs-dorada .vs-l>small{color:#6B4C0C}
  .vs-dorada .vs-sub{color:#5A4512}
  .vs-num{flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-end;padding-left:10px;border-left:1px solid rgba(12,26,46,.2)}
  .vs-num b{font-size:1.05rem}
  .vs-num small{font-size:.62rem;color:#5A4512}
  /* 4 · Azul (en los colores de la app, con ilustración) */
  .vs-azul{position:relative;overflow:hidden;padding:13px 14px 12px;border-radius:18px;background:linear-gradient(135deg,#1B3A6B 0%,#16305A 45%,#2448A8 100%);border:1px solid rgba(120,155,255,.35);box-shadow:0 18px 34px -20px rgba(0,0,0,.75)}
  .vs-azul .vs-ilus{position:absolute;right:2px;top:0;width:98px;height:90px;pointer-events:none}
  .vs-azul .vs-arr{display:flex;align-items:center;padding-right:84px;min-height:58px}
  .vs-azul .vs-l>small{display:inline-flex;align-items:center;gap:5px;color:#E7C873}
  .vs-azul .vs-l>b{color:#fff;font-size:1.12rem}
  .vs-azul .vs-sub{color:#DCE5F5}
  .vs-azul .vs-fila{position:relative;margin-top:10px;padding:8px 0 0;border-top:1px solid rgba(255,255,255,.12)}
  .vs-azul .vs-fila span+span{border-left:1px solid rgba(255,255,255,.12)}
  .vs-azul .vs-fila b{color:#fff}
  .vs-azul .vs-fila small{margin-top:3px;font-size:.56rem;font-weight:700;letter-spacing:.07em;text-transform:uppercase;white-space:nowrap;color:#DCE5F5}
  .vs-azul .vs-fila b{font-size:.95rem}
  .vs-tw{animation:vsTw 2.6s ease-in-out 3}
  .vs-tw.d2{animation-delay:.8s}.vs-tw.d3{animation-delay:1.5s}
  @keyframes vsTw{0%,100%{opacity:1}50%{opacity:.25}}
  @media (prefers-reduced-motion:reduce){.vs-tw{animation:none}}`;
  try { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); } catch(e){}

  window.VendedorSemana = { html, activa };
})();

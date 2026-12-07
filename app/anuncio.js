// =====================================================================
//  ANUNCIO IMPORTANTE
// ---------------------------------------------------------------------
//  Tarjeta destacada en la portada (pantalla de bienvenida) y una franja
//  arriba de la Ruta, mientras el anuncio esté vigente.
//  Los textos, imágenes y fechas se cambian en campanas-mes.js (ANUNCIO).
//  No hace falta modificar este archivo.
// =====================================================================
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const cfg = () => (typeof ANUNCIO !== 'undefined' && ANUNCIO) || null;
  const hoyTxt = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  function activo(){
    const c = cfg(); if (!c || c.activo === false || !c.titulo) return false;
    const h = hoyTxt();
    return (!c.desde || h >= c.desde) && (!c.hasta || h <= c.hasta);
  }
  const hayTac = () => { const c = cfg(); return !!(c && c.tacticos && window.Tacticos && typeof TACTICOS !== 'undefined' && (TACTICOS.marcas || []).length); };
  const hayCat = () => { const c = cfg(); return !!(c && c.catalogo && window.abrirCatalogo); };

  // Tarjeta grande de la portada
  function html(){
    if (!activo()) return '';
    const c = cfg(), d = (c.datos || []).slice(0, 4), im = c.imagen;
    let tit = esc(c.titulo);
    if (c.destacado) tit = tit.replace(esc(c.destacado), `<em>${esc(c.destacado)}</em>`);
    return `<section class="an-card" aria-label="${esc(c.titulo)}">
      <div class="an-top">
        <span class="an-pill"><i></i>${esc(c.etiqueta || 'Nuevo')}</span>
        ${c.logo ? `<span class="an-logo"><img src="${esc(c.logo)}" alt=""></span>` : ''}
      </div>
      ${c.antetitulo ? `<p class="an-ante">${esc(c.antetitulo)}</p>` : ''}
      <h2 class="an-tit">${tit}</h2>
      ${c.texto ? `<p class="an-txt">${esc(c.texto)}</p>` : ''}
      ${im ? `<div class="an-img"><img src="${esc(im.src || im)}" alt="Productos" ${im.w ? `width="${im.w}" height="${im.h}"` : ''} loading="eager"></div>` : ''}
      ${d.length ? `<div class="an-datos">${d.map(x => `<span><b>${esc(x.valor)}</b><small>${esc(x.texto)}</small></span>`).join('')}</div>` : ''}
      ${hayCat() || hayTac() ? `<div class="an-btns">
        ${hayCat() ? `<button type="button" class="an-btn" data-an-cat>Ver en el catálogo</button>` : ''}
        ${hayTac() ? `<button type="button" class="an-btn sec" data-an-tac>Ver tácticos</button>` : ''}
      </div>` : ''}
    </section>`;
  }

  // Franja angosta arriba de la Ruta (ya adentro de la app)
  function franja(){
    if (!activo()) return '';
    const c = cfg();
    return `<button type="button" class="an-franja" data-an-cat>
      <span class="an-pill chica"><i></i>${esc(c.etiqueta || 'Nuevo')}</span>
      ${c.logo ? `<span class="an-flogo"><img src="${esc(c.logo)}" alt=""></span>` : ''}
      <span class="an-ftx"><b>${esc((c.franja || ('Nuevo: ' + c.titulo)))}</b><small>${esc((c.datos || []).slice(0, 2).map(x => x.valor + ' ' + x.texto).join(' · '))}</small></span>
      <span class="an-ff" aria-hidden="true">›</span>
    </button>`;
  }

  // Botones: abren el catálogo o los tácticos (también por encima de la portada)
  document.addEventListener('click', e => {
    const t = e.target.closest ? e.target.closest('[data-an-cat],[data-an-tac]') : null; if (!t) return;
    e.preventDefault(); e.stopPropagation();
    const c = cfg(); if (!c) return;
    if (document.getElementById('portada')) document.documentElement.classList.add('an-sobre');
    if (t.hasAttribute('data-an-tac') && hayTac()) window.Tacticos.abrir({marca: c.tacticos});
    else if (hayCat()) window.abrirCatalogo(c.catalogo);
  }, true);

  window.Anuncio = {html, franja, activo};
})();

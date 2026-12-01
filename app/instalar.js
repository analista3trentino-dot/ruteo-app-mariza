// =====================================================================
//  INSTALAR LA APP EN EL CELULAR
//  En la portada aparece "Instalar la app" (solo si todavía no está
//  instalada). En Android instala con un toque; en iPhone muestra los
//  pasos de Safari (Compartir → Agregar a inicio).
// =====================================================================
(function () {
  const instalada = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const ua = navigator.userAgent || '';
  const esIOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const esSafari = esIOS && !/CriOS|FxiOS|EdgiOS|GSA|Instagram|FBAN|FBAV|WhatsApp/i.test(ua);
  let aviso = null;   // el pedido de instalación que da Chrome en Android
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); aviso = e; });
  window.addEventListener('appinstalled', () => { aviso = null; document.querySelectorAll('.in-btn').forEach(b => b.remove()); cerrarHoja(); });

  const ICO = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M12 7v7"/><path d="M9 11l3 3 3-3"/><path d="M10 18.5h4"/></svg>';
  const COMP = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M6 11H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1"/></svg>';
  const MAS = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  const PUNTOS = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';

  let hoja = null;
  function cerrarHoja(){ if (!hoja) return; const h = hoja; hoja = null; h.classList.remove('in'); setTimeout(() => h.remove(), 250); }
  function pasos(){
    const P = esIOS
      ? (esSafari
        ? [[COMP, 'Tocá <b>Compartir</b>', 'El cuadrado con la flecha, abajo en el medio (o arriba a la derecha).'],
           [MAS, 'Elegí <b>«Agregar a inicio»</b>', 'Si no lo ves, deslizá la lista hacia arriba.'],
           ['✓', 'Tocá <b>«Agregar»</b>', 'Listo: el ícono de Ruteo TR1 queda en tu pantalla.']]
        : [['🧭', 'Abrí el link en <b>Safari</b>', 'En iPhone se instala desde Safari. Copiá el link y pegalo en Safari.'],
           [COMP, 'Tocá <b>Compartir</b>', 'El cuadrado con la flecha.'],
           [MAS, 'Elegí <b>«Agregar a inicio»</b>', 'Y después «Agregar».']])
      : [[PUNTOS, 'Tocá el menú <b>⋮</b>', 'Arriba a la derecha de Chrome.'],
         [ICO, 'Elegí <b>«Instalar app»</b>', 'O «Agregar a pantalla principal».'],
         ['✓', 'Confirmá con <b>«Instalar»</b>', 'Listo: el ícono de Ruteo TR1 queda en tu pantalla.']];
    hoja = document.createElement('div'); hoja.className = 'in-capa'; hoja.setAttribute('role', 'dialog'); hoja.setAttribute('aria-modal', 'true'); hoja.setAttribute('aria-label', 'Instalar la app');
    hoja.innerHTML = `<div class="in-hoja">
      <div class="in-cab"><img src="imagenes/icon-192.png" alt=""><div><b>Instalá Ruteo TR1</b><small>Queda como una app en tu celular: se abre con un toque y se actualiza sola.</small></div></div>
      <ol class="in-pasos">${P.map((p, i) => `<li style="animation-delay:${0.08 + i * 0.12}s"><span class="in-n">${i + 1}</span><span class="in-ic">${p[0]}</span><span class="in-tx"><b>${p[1]}</b><small>${p[2]}</small></span></li>`).join('')}</ol>
      <button type="button" class="in-ok">Entendido</button></div>`;
    document.body.appendChild(hoja);
    requestAnimationFrame(() => hoja.classList.add('in'));
    hoja.querySelector('.in-ok').onclick = cerrarHoja;
    hoja.onclick = e => { if (e.target === hoja) cerrarHoja(); };
  }
  async function instalar(){
    if (aviso){
      const a = aviso; aviso = null;
      try { a.prompt(); const r = await a.userChoice; if (r && r.outcome === 'accepted') return; } catch(e){}
    }
    pasos();
  }
  function boton(){
    const b = document.createElement('button'); b.type = 'button'; b.className = 'in-btn';
    b.innerHTML = `<span class="in-bic">${ICO}</span><span class="in-btx"><b>Instalar la app</b><small>${esIOS ? 'Agregala a tu pantalla de inicio' : 'Con un toque, como cualquier app'}</small></span><span class="in-bir">›</span>`;
    b.onclick = instalar; return b;
  }
  // Se agrega solo a la portada cuando aparece (no toca el resto de la app)
  function poner(){
    if (instalada()) return;
    const po = document.getElementById('portada'); if (!po || po.querySelector('.in-btn')) return;
    const ancla = po.querySelector('.po-o'); if (!ancla) return;
    ancla.parentNode.insertBefore(boton(), ancla); mo.disconnect();
  }
  const mo = new MutationObserver(poner);
  mo.observe(document.documentElement, {childList: true, subtree: true});
  setTimeout(() => mo.disconnect(), 15000);   // la portada aparece al abrir; después no hace falta mirar
  document.addEventListener('DOMContentLoaded', poner);
  window.Instalar = {abrir: instalar, instalada};
})();

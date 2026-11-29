// =====================================================================
//  CONTRASEÑAS (no modificar)
// ---------------------------------------------------------------------
//  En config.js las contraseñas están guardadas como "huella" (h:...):
//  la app compara la huella de lo que escribe el vendedor con la guardada,
//  así la contraseña no queda escrita en el código.
//  Es la misma huella que ya guardaba cada celular al entrar: nadie tiene
//  que volver a poner su contraseña.
//  Si en config.js hay una contraseña escrita sin "h:", también funciona.
// =====================================================================
(function () {
  const huella = t => { let h = 5381; for (const ch of String(t)) h = ((h << 5) + h + ch.charCodeAt(0)) | 0; return 'k' + (h >>> 0).toString(36); };
  const esHuella = v => /^h:k[0-9a-z]+$/.test(v);
  // Huella de lo guardado en config.js (sea huella o contraseña escrita)
  const huellaDe = v => { v = String(v == null ? '' : v).trim(); if (!v) return ''; return esHuella(v) ? v.slice(2) : huella(v); };
  // ¿Lo que escribió coincide con lo guardado? sinMayus: no distingue mayúsculas (vendedores)
  function coincide(escrita, guardada, sinMayus){
    const g = String(guardada == null ? '' : guardada).trim(); if (!g) return false;
    let e = String(escrita == null ? '' : escrita).trim(); if (!e) return false;
    if (!esHuella(g)) return sinMayus ? e.toLowerCase() === g.toLowerCase() : e === g;
    return huella(sinMayus ? e.toLowerCase() : e) === g.slice(2);
  }
  window.Claves = { huella, huellaDe, coincide };
})();

// =====================================================================
//  CAMPAÑAS DEL MES  ·  el único archivo que hay que cambiar cada mes
// ---------------------------------------------------------------------
//  Encuesta, productos foco, marcas potenciales y tácticos de volumen.
//  Si al editar se escapa un error (una coma o una comilla de más), solo
//  dejan de verse estas franjas: la ruta, los clientes y el login siguen
//  funcionando, porque las contraseñas y lo demás están en config.js.
//  Truco: después de subirlo, abrí la app; si la franja de foco no aparece,
//  revisá comas y comillas en lo último que cambiaste.
//  Las imágenes (logos y fotos) se suben a la carpeta imagenes/ y acá se
//  escriben con la carpeta adelante, por ejemplo: logo: "imagenes/foco-logo-mesa.webp"
// =====================================================================

// Encuesta de la app: mientras esté activa, a cada vendedor y supervisor le aparece
// el botón "Responder" arriba de la ruta. Las respuestas llegan a tu planilla (hoja
// "Encuesta") y el resumen se ve en Jefatura > Supervisores.
// Plazo: "hasta" es día y hora de cierre ("AAAA-MM-DD HH:MM"). Después de esa hora el botón
// desaparece solo y no se aceptan más respuestas; vos seguís viendo los resultados.
// Para cerrarla antes poné activa: false. Para una encuesta nueva, cambiá el id (ej. "app-dic-2026").
const ENCUESTA = { id: "app-nov-2026", activa: true, hasta: "2026-11-06 17:00" };

// ---------------------------------------------------------------------
// PRODUCTOS FOCO DEL MES: franja arriba de la Ruta y del Catálogo (no en Avisos).
// Cada mes cambiá el mes y las marcas. Por cada marca podés poner:
//   producto:    el producto foco (texto corto)
//   logo:        imagen del logo (archivo subido a GitHub)
//   foto:        foto del producto foco
//   referencias: imágenes de referencia (folletos)
//   paginas:     páginas del catálogo a mostrar (si no, se buscan solas por la marca)
// ---------------------------------------------------------------------
const PRODUCTOS_FOCO = {
  mes: "Noviembre",
  mensaje: "¡Vamos Trentino! A empujar estas marcas en cada visita.",
  marcas: [
    { marca: "Mesa", logo: "imagenes/foco-logo-mesa.webp" },
    { marca: "Saadet", logo: "imagenes/foco-logo-saadet.webp",
      referencias: [{ src: "imagenes/foco-saadet.jpg", w: 756, h: 540 }] },
    { marca: "Copacol", logo: "imagenes/foco-logo-copacol.webp" },
    { marca: "Urca", producto: "Jabón en polvo", logo: "imagenes/foco-logo-urca.webp",
      foto: { src: "imagenes/foco-urca-jabon.webp", w: 283, h: 265 } },
    { marca: "7 Colinas", producto: "660 Choop", logo: "imagenes/foco-logo-7-colinas.webp",
      referencias: [{ src: "imagenes/foco-7-colinas.jpg", w: 1088, h: 1100 }] },
    { marca: "Casaredo", producto: "Wafer 43 g", logo: "imagenes/foco-logo-casaredo.webp", paginas: [45, 44] },
    { marca: "Menoyo", producto: "Display de 60 g", logo: "imagenes/foco-logo-menoyo.webp" }
  ]
};

// =====================================================================
//  MARCAS POTENCIALES DEL MES
//  Se ven en la pantalla de foco (pestaña "Potenciales") y en el Catálogo.
//  canasta: true  → es especial de CANASTAS NAVIDEÑAS (se muestra aparte, con su sello 🎄).
//  Si una marca no tiene logo, se muestra su nombre.
// =====================================================================
const MARCAS_POTENCIALES = {
  mes: "Noviembre",
  mensaje: "Marcas con más oportunidad este mes: ofrecelas en cada cliente.",
  canastas: {
    titulo: "Canastas navideñas",
    mensaje: "Productos especiales para armar canastas de fin de año. Ofrecelos a comercios que arman canastas y a empresas que regalan a su gente."
  },
  marcas: [
    { marca: "Menoyo", logo: "imagenes/foco-logo-menoyo.webp" },
    { marca: "Rivoli", logo: "imagenes/foco-logo-rivoli.webp", canasta: true },
    { marca: "Mesa", logo: "imagenes/foco-logo-mesa.webp" },
    { marca: "Piacere", logo: "imagenes/foco-logo-piacere.webp" },
    { marca: "Urca", logo: "imagenes/foco-logo-urca.webp" },
    { marca: "Selky", logo: "imagenes/foco-logo-selky.webp", canasta: true },
    { marca: "Chocobon", logo: "imagenes/foco-logo-chocobon.webp", canasta: true },
    { marca: "Casaredo", logo: "imagenes/foco-logo-casaredo.webp", canasta: true },
    { marca: "Santa Mónica", logo: "imagenes/foco-logo-santa-monica.webp", canasta: true },
    { marca: "Piattelli", logo: "imagenes/foco-logo-piattelli.webp" },
    { marca: "Otro Loco Más", logo: "imagenes/foco-logo-otro-loco-mas.webp" },
    { marca: "Farruca", logo: "imagenes/foco-logo-la-farruca.webp", canasta: true, catalogo: "La Farruca" },
    { marca: "Danesa", producto: "Galletitas danesas Bakemate (lata)", logo: "imagenes/foco-logo-bakemate.webp", canasta: true, catalogo: "Bakemate",
      foto: { src: "imagenes/foco-bakemate-danesa.webp", w: 544, h: 562 }, paginas: [46] },
    { marca: "7 Colinas", logo: "imagenes/foco-logo-7-colinas.webp" },
    { marca: "Anasol", logo: "imagenes/foco-logo-anasol.webp" }
  ]
};

// =====================================================================
//  TÁCTICOS DE VOLUMEN DEL MES
//  Solo para clientes con PERFIL (PM) habilitado: en la Ruta les aparece "🎯 Táctico".
//  Cada acción: comprando "compra" recibe "bonif" sin cargo (en cajas o unidades).
//  Para el mes que viene: cambiar "mes", los "perfiles" y las "marcas".
//  Opcional por marca:
//    nuevo: true            → sale primero, con el sello NUEVO
//    perfiles: ["13.2", …]  → esa marca vale SOLO para esos perfiles (si no, valen los de arriba)
// =====================================================================
const TACTICOS = {
  mes: "Noviembre",
  perfiles: ["12.1","12.2","13.1","13.2","13.5","13.8","13.9","17.1","17.9","21.1","21.2","21.3","21.9","22.4","22.8","23.1","25.5","25.8"],
  marcas: [
    { marca: "Colosal", nombre: "COLOSAL Sal", logo: "imagenes/colosal-logo.webp", nuevo: true,
      perfiles: ["13.2","13.5","13.8","13.9","21.1","21.2","21.3","21.9","23.1"], acciones: [
      { accion: "6571", cod: "15397", productos: ["15397 Sal sachet fina - und 500 g"], compra: 18, bonif: 2, unidad: "und", nota: "La bonificación se entrega del mismo producto comprado" },
      { accion: "6572", cod: "15399", productos: ["15399 Sal sachet entrefina - und 1000 g"], compra: 18, bonif: 2, unidad: "und", nota: "La bonificación se entrega del mismo producto comprado" },
      { accion: "6573", cod: "15398", productos: ["15398 Sal sachet gruesa - und 1000 g"], compra: 18, bonif: 2, unidad: "und", nota: "La bonificación se entrega del mismo producto comprado" },
      { accion: "6574", cod: "15410", productos: ["15410 Sal condimentada doypack entrefina barbacoa c/ picante - und 250 g"], compra: 9, bonif: 1, unidad: "und", nota: "La bonificación se entrega del mismo producto comprado" },
      { accion: "6576", cod: "15412", productos: ["15412 Sal condimentada doypack entrefina pimienta blanca c/ limón - und 250 g"], compra: 9, bonif: 1, unidad: "und", nota: "La bonificación se entrega del mismo producto comprado" },
      { accion: "6577", cod: "15413", productos: ["15413 Sal condimentada doypack fina c/ ajo - und 250 g"], compra: 9, bonif: 1, unidad: "und", nota: "La bonificación se entrega del mismo producto comprado" },
      { accion: "6578", cod: "15411", productos: ["15411 Sal condimentada doypack entrefina c/ chimichurri - und 250 g"], compra: 9, bonif: 1, unidad: "und", nota: "La bonificación se entrega del mismo producto comprado" } ] },
    { marca: "Bluf", acciones: [
      { accion: "6433", cod: "3185", productos: ["3185 Papel hig. simple neutro 30m 4 und", "3184 Papel hig. simple perfumado 30m 4 und", "3187 Papel hig. simple neutro 30m 8 und", "3186 Papel hig. simple perfumado 30m 8 und"], compra: 30, bonif: 1, unidad: "cajas", nota: "Surtido entre los 4 códigos" },
      { accion: "6434", cod: "3185", productos: ["3185 Papel hig. simple neutro 30m 4 und", "3184 Papel hig. simple perfumado 30m 4 und", "3187 Papel hig. simple neutro 30m 8 und", "3186 Papel hig. simple perfumado 30m 8 und"], compra: 100, bonif: 5, unidad: "cajas", nota: "Surtido entre los 4 códigos" } ] },
    { marca: "Residence", nombre: "Residence Velas", acciones: [
      { accion: "6432", cod: "218", productos: ["469 Vela Nº2 chica", "468 Vela Nº3 mediana", "467 Vela Nº4", "218 Vela Nº5", "476 Vela Nº6 caja 24x8", "475 Vela Nº8 caja 24x8"], compra: 100, bonif: 5, unidad: "cajas", nota: "Surtido de velas" },
      { accion: "6435", cod: "469", productos: ["469 Vela Nº2 chica - und c/8"], compra: 30, bonif: 1, unidad: "cajas" },
      { accion: "6436", cod: "468", productos: ["468 Vela Nº3 mediana - und c/8"], compra: 30, bonif: 1, unidad: "cajas" },
      { accion: "6437", cod: "467", productos: ["467 Vela Nº4 - und c/8"], compra: 30, bonif: 1, unidad: "cajas" },
      { accion: "6438", cod: "218", productos: ["218 Vela Nº5 - und c/8"], compra: 30, bonif: 1, unidad: "cajas" },
      { accion: "6440", cod: "476", productos: ["476 Vela Nº6 - caja 24x8"], compra: 30, bonif: 1, unidad: "cajas" },
      { accion: "6441", cod: "475", productos: ["475 Vela Nº8 - caja 24x8"], compra: 30, bonif: 1, unidad: "cajas" } ] },
    { marca: "Menoyo", logo: "imagenes/foco-logo-menoyo.webp", acciones: [
      { accion: "6442", cod: "775", productos: ["775 Mayonesa - und 2,7 kg"], compra: 30, bonif: 1, unidad: "cajas" },
      { accion: "6443", cod: "2012", productos: ["2012 Mostaza - caja 4x2,7 kg"], compra: 30, bonif: 1, unidad: "cajas" } ] },
    { marca: "Rivoli", logo: "imagenes/foco-logo-rivoli.webp", acciones: [
      { accion: "6444", cod: "1399", productos: ["1399 Aceitunas verdes rodaja - balde 3,2 kg"], compra: 30, bonif: 1, unidad: "und" },
      { accion: "6445", cod: "1398", productos: ["1398 Aceitunas verdes s/semilla - balde 3,2 kg"], compra: 30, bonif: 1, unidad: "und" },
      { accion: "6446", cod: "837", productos: ["837 Aceitunas verdes c/semilla - balde 3,2 kg"], compra: 30, bonif: 1, unidad: "und" },
      { accion: "6489", cod: "1520", productos: ["1520 Aceitunas verdes c/semilla doy pack 170 g"], compra: 23, bonif: 1, unidad: "und" },
      { accion: "6488", cod: "350", productos: ["350 Aceitunas verdes c/semilla doy pack 240 g"], compra: 23, bonif: 1, unidad: "und" } ] },
    { marca: "Piacere", logo: "imagenes/foco-logo-piacere.webp", acciones: [
      { accion: "6449", cod: "1730", productos: ["1730 Ketchup - und 160 g", "1731 Mostaza - und 160 g"], compra: 30, bonif: 1, unidad: "cajas", nota: "Surtido ketchup y mostaza" } ] },
    { marca: "Listo", acciones: [
      { accion: "6519", cod: "11863", productos: ["11863 Extracto de tomate bidón - caja 4x3 kg"], compra: 30, bonif: 1, unidad: "cajas" },
      { accion: "6520", cod: "6951", productos: ["6951 Salsa lista p/ pizza - und 3 kg"], compra: 30, bonif: 1, unidad: "cajas" } ] },
    { marca: "Listo Aceites", nombre: "Listo Aceites / Conservas", acciones: [
      { accion: "6453", cod: "3884", productos: ["3884 Aceite de girasol - 900 ml"], compra: 30, bonif: 1, unidad: "cajas" },
      { accion: "6454", cod: "3883", productos: ["3883 Aceite de girasol - 1500 ml"], compra: 30, bonif: 1, unidad: "cajas" },
      { accion: "6456", cod: "3881", productos: ["3881 Aceite de girasol - 5000 ml"], compra: 30, bonif: 1, unidad: "cajas" },
      { accion: "6460", cod: "6956", productos: ["6956 Aceite mezcla - 900 ml"], compra: 30, bonif: 1, unidad: "cajas" },
      { accion: "6461", cod: "6955", productos: ["6955 Aceite mezcla - 1500 ml"], compra: 30, bonif: 1, unidad: "cajas" },
      { accion: "6459", cod: "6957", productos: ["6957 Aceite mezcla - 5000 ml"], compra: 30, bonif: 1, unidad: "cajas" } ] },
    { marca: "Mesa", logo: "imagenes/foco-logo-mesa.webp", acciones: [
      { accion: "6462", cod: "64", productos: ["64 Margarina c/sal - caja 24x250 g"], compra: 30, bonif: 1, unidad: "cajas" },
      { accion: "6464", cod: "92", productos: ["92 Margarina c/sal - caja 12x500 g"], compra: 30, bonif: 1, unidad: "cajas" } ] },
    { marca: "Hanilase", nombre: "Hanilase / Ha-La", acciones: [
      { accion: "6466", cod: "1299", productos: ["1299 Cuajo Hanilase - caja 24x200 ml"], compra: 30, bonif: 1, unidad: "cajas" } ] },
    { marca: "Copacol", logo: "imagenes/foco-logo-copacol.webp", acciones: [
      { accion: "6467", cod: "7200", productos: ["7200 Mortadela c/tocino - 1,7 kg"], compra: 30, bonif: 1, unidad: "cajas" } ] },
    { marca: "7 Colinas", logo: "imagenes/foco-logo-7-colinas.webp", acciones: [
      { accion: "6468", cod: "1967", productos: ["1967 Tinto suave - caja 12x880 ml"], compra: 30, bonif: 1, unidad: "cajas" },
      { accion: "6469", cod: "1961", productos: ["1961 Tinto suave - caja 6x2 L"], compra: 30, bonif: 1, unidad: "cajas" },
      { accion: "6470", cod: "1986", productos: ["1986 Tinto suave - 3 L"], compra: 30, bonif: 1, unidad: "cajas" } ] },
    { marca: "Selky", logo: "imagenes/foco-logo-selky.webp", acciones: [
      { accion: "6490", cod: "7183", productos: ["7183 Papas barbacoa - 110 g"], compra: 23, bonif: 1, unidad: "und" },
      { accion: "6491", cod: "7185", productos: ["7185 Papas crema acebollada - 110 g"], compra: 23, bonif: 1, unidad: "und" },
      { accion: "6493", cod: "7186", productos: ["7186 Papas picante - 110 g"], compra: 23, bonif: 1, unidad: "und" },
      { accion: "6494", cod: "7184", productos: ["7184 Papas queso - 110 g"], compra: 23, bonif: 1, unidad: "und" } ] },
    { marca: "Bakemate", nombre: "Bakemate (Danesa)", logo: "imagenes/foco-logo-bakemate.webp", acciones: [
      { accion: "6495", cod: "6069", productos: ["6069 Galletita danesa mantecada lata - 114 g"], compra: 23, bonif: 1, unidad: "und" } ] },
    { marca: "Chocobon", logo: "imagenes/foco-logo-chocobon.webp", acciones: [
      { accion: "6497", cod: "6122", productos: ["6122 Bombón relleno chocolate - display x12"], compra: 23, bonif: 1, unidad: "und" },
      { accion: "6524", cod: "6123", productos: ["6123 Bombón relleno chocolate - x24"], compra: 23, bonif: 1, unidad: "und" } ] },
    { marca: "Casaredo", logo: "imagenes/foco-logo-casaredo.webp", acciones: [
      { accion: "6498", cod: "4975", productos: ["4975 Roscas chocolate 250 g", "4976 Roscas leche 250 g", "4977 Roscas coco 250 g", "4979 Roscas brigadeiro 250 g", "4980 Roscas capuccino 250 g"], compra: 19, bonif: 1, unidad: "und", nota: "Surtido de roscas" } ] },
    { marca: "Santa Mónica", logo: "imagenes/foco-logo-santa-monica.webp", acciones: [
      { accion: "6485", cod: "3368", productos: ["3368 Vino dulce - 750 ml"], compra: 11, bonif: 1, unidad: "und" },
      { accion: "6486", cod: "3371", productos: ["3371 Gran vino tinto - 750 ml"], compra: 11, bonif: 1, unidad: "und" } ] }
  ]
};

// =====================================================================
//  VENDEDOR DE LA SEMANA (tarjeta en el inicio de la app)
// ---------------------------------------------------------------------
//  Se muestra sola desde "desde" hasta "hasta" (inclusive) y después se oculta.
//  Muestra el nombre, la cartera y hasta 4 datos de su semana.
//  Cada semana: cambiá las fechas, el nombre, la cartera y los datos.
//  Para sacarla antes poné activo: false.
// =====================================================================
const VENDEDOR_SEMANA = {
  activo: false,               // sacado a pedido (3/12)
  estilo: "azul",                // diseño: "azul", "clara", "dorada" o "cinta"
  desde: "2026-11-29",            // primer día que se muestra (AAAA-MM-DD)
  hasta: "2026-12-05",            // último día que se muestra (sábado)
  semana: "Semana 23 al 28 de nov.",
  nombre: "Kevin Peralta",
  cartera: "TR1331",              // si coincide con la cartera del celular, le dice "¡Sos vos!"
  zona: "Rv. Asu-Lambare",
  datos: [                         // hasta 4 datos (texto de una o dos palabras)
    { valor: "25,3 M",  texto: "Facturación" },
    { valor: "302%",   texto: "Compromiso" },
    { valor: "18",     texto: "Clientes" },
    { valor: "92%",    texto: "Ruta" }
  ]
};

// =====================================================================
//  ANUNCIO IMPORTANTE (tarjeta en la portada, la pantalla de bienvenida)
// ---------------------------------------------------------------------
//  Se muestra sola entre "desde" y "hasta" (inclusive). Para sacarla antes: activo: false.
//  Para otro anuncio: cambiá textos, imágenes, fechas y el id.
//  catalogo: página del catálogo que abre el botón "Ver en el catálogo".
//  tacticos: marca de TACTICOS que abre el botón "Ver tácticos".
// =====================================================================
const ANUNCIO = {
  id: "colosal-dic-2026",
  activo: true,
  desde: "2026-12-07",
  hasta: "2026-12-31",
  etiqueta: "Nuevo",
  antetitulo: "Lanzamiento · Diciembre",   // línea chica arriba del título
  titulo: "Sal COLOSAL",
  destacado: "COLOSAL",                    // palabra del título en dorado
  texto: "Llegaron 21 productos: sachet, doypack, saleros, condimentadas y pote flip.",
  logo: "imagenes/colosal-logo.webp",
  imagen: { src: "imagenes/colosal-productos.webp", w: 2896, h: 390 },
  datos: [
    { valor: "21", texto: "productos" },
    { valor: "7", texto: "tácticos" }
  ],
  catalogo: 78,
  tacticos: "Colosal"
};

// =====================================================================
//  CONTRASEÑAS DE VENDEDORES (las carteras VACANTES entran sin contraseña)
//  Cada vendedor la pone una sola vez en su celular.
//  Las contraseñas NO están escritas acá: cada una está guardada como "huella"
//  (empieza con h:). Los vendedores entran con la misma contraseña de siempre.
//  VENDEDOR NUEVO o CONTRASEÑA NUEVA: abrí en tu computadora "generar-clave.html"
//  (no hace falta subirlo), escribí la contraseña y copiá la línea que te da.
//  (Si escribís la contraseña tal cual, entre comillas, también funciona, pero se ve.)
// =====================================================================
const CLAVES_VENDEDOR = {
  "TR1233": "h:k1wecqin",      
  "TR1234": "h:kk0wauk",       
  "TR1331": "h:kux154y",      
  "TR1332": "h:k1c9qpr9",      
  "TR1336": "h:k1sj56uj",        
  "TR1337": "h:kesesy7",
  "TR1338": "h:ke1trn4",
  "TR1531": "h:k1w1iobx",
  "TR1532": "h:kbq29mc",
  "TR1533": "h:keu4aml",
  "TR1534": "h:kctmnjo",
  "TR1535": "h:k122xn56",
  "TR1536": "h:k1j1k5xb",
  "TR1537": "h:k1udi5x7",
  "TR1621": "h:kk9nurt",
  "TR1632": "h:k17oobjw",
  "TR1633": "h:k1lnz9ae",
  "TR1634": "h:ke4sdf3",
  "TR1635": "h:k1nb0u4w",
  "TR1731": "h:k4fc2ax",
  "TR1732": "h:k1hf04wk",
  "TR1734": "h:k17rkmpn",
  "TR1821": "h:ki1py5g",
  "TR1834": "h:kt7avxu",
  "TR1836": "h:k84oj09",
  "TR1931": "h:k34as42",
  "TR1932": "h:k1ulsxno",
  "TR1933": "h:k1hazv28",
  "TR1934": "h:k1di1iuw",
  // vendedores nuevos (diciembre 2026)
  "TR1231": "h:kyjejfi",
  "TR1232": "h:kyjhlly",
  "TR1637": "h:kyjdqu3",
  "TR1737": "h:kyjbd3i",
  "TR1839": "h:kyjcxeg",
};
// Teléfono de la analista (Mariza) que ve el vendedor para pedir su contraseña (portada)
const TELEFONO_CLAVES = "0974655445";

// Supervisores y jefatura: también guardadas como huella (generar-clave.html)
const CLAVES_SUPERVISORES = {
  "TR12": "h:kma7n5p",        // ST. MAY. AYGAS
  "TR13": "h:ki0jnp0",       // ST. GAS CENTRO
  "TR15": "h:k2ug2sb",      // ST. GAS ITAUGUA/ITA
  "TR16": "h:k17oobi6",      // ST. CAACUPE
  "TR17": "h:k9kpl85",        // ST. GAS NORTE
  "TR18": "h:ki1py4q",    // ST. PARAGUARI (TR18 y TR19)
};

const CLAVE_JEFATURA = 'h:kjtgvvl';   // huella (generar-clave.html)
// Analista (Laboratorio de IA en la portada)
const CLAVE_ANALISTA = 'h:k11me0p';   // huella (generar-clave.html)


// =====================================================================
//  CLIENTES TOP
// ---------------------------------------------------------------------
//  Son clientes top los que tienen uno de estos PM (del padrón/ruteo).
//  Para agregar o quitar un PM, editá la lista. Ej.: "13.8",
// =====================================================================
const PM_TOP = ["13.1", "13.2", "13.5", "21.1", "12.1", "12.2"];

// Stock: un producto cuenta como "reposición" recién cuando supera estas unidades.
// Con menos, en la lista de precios aparece en rojo (stock bajo).
const STOCK_MINIMO = 1000;

// Vendedores mixtos (marcan por Trentino y por Apolo): sus visitas por Apolo se suman
// a su cartera TR. Si se agrega uno nuevo, sumalo a la lista.
const MIXTOS = ["TR1621", "TR1737", "TR1821", "TR1839", "TR1933", "TR1934"];

// Clientes que NO son top aunque tengan uno de esos PM (código del subcliente)
const TOP_EXCLUIR = [
  "3136-30",   // COOPERATIVA CHORTITZER LTDA - ITA
];


// =====================================================================
//  FOTOS Y COMPETENCIA (se guardan en Google Drive)
// ---------------------------------------------------------------------
//  FOTOS_URL: el enlace de la "aplicación web" de Google Apps Script
//  (termina en /exec). FOTOS_CLAVE tiene que ser igual a CLAVE_APP del
//  script de Google. Si dejás FOTOS_URL vacío, las fotos no aparecen.
// =====================================================================
const FOTOS_URL = "https://script.google.com/macros/s/AKfycbwD4J2ho6VOFvZ2TAgkJYiM4ZZIusm7xXcmj3kJNp_JWjVHCNnj3ERJ5mTDxL7HAmxLPw/exec";
const FOTOS_CLAVE = "trentino-fotos-2026";

// Carpeta de Google Drive con las imágenes de las marcas y productos (ficha TOP).
// Logos: un archivo con el nombre de la marca (ej. "Menoyo.png").
// Productos: el nombre empieza con el código del artículo (ej. "5033.jpg").
const MARCAS_CARPETA = "1mGNL79KR9Mpu_MEDXRj5Dtx6xCuQIAZG";

// ---------------------------------------------------------------------
// Productos foco, marcas potenciales, tácticos y encuesta del mes:
// ahora están en "campanas-mes.js" (es el archivo que se cambia cada mes).
// ---------------------------------------------------------------------

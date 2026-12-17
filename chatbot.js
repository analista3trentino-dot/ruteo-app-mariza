// =====================================================================
//  TU CHATBOT · acá le ponés nombre, cargo y cara
// ---------------------------------------------------------------------
//  Es lo único que hay que tocar para cambiarlo. Lo demás está en app/ia*.js
//
//  avatar:  "mari" usa tu personaje con todos sus gestos (carpeta
//           imagenes/chatbot). También podés poner otra imagen, por
//           ejemplo "imagenes/otra.webp": se ve fija, sin gestos.
//  lugar:   "personaje"  parada al costado, con su cartelito
//           "tarjeta"    su cara y su nombre en una tarjeta, abajo
//           "pestana"    pestaña en el borde derecho
//  Al lado del nombre el chat muestra la etiqueta VIRTUAL, para que
//  nadie crea que está escribiendo con una persona.
// =====================================================================
const CHATBOT = {
  nombre: "Mariza",
  cargo: "Analista Trentino",
  avatar: "mari",
  lugar: "tarjeta",
  globito: "¿Te ayudo?",     // globito que aparece al lado del botón, una vez por día ("" = no aparece)
};

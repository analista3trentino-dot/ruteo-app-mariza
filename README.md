# Ruteo por Carteras TR1

App web publicada en GitHub Pages: https://analista3trentino-dot.github.io/ruteo-app-mariza/

**Links directos**

- 📱 La app: https://analista3trentino-dot.github.io/ruteo-app-mariza/
- 🔑 Generar contraseña para un vendedor nuevo: https://analista3trentino-dot.github.io/ruteo-app-mariza/herramientas/generar-clave.html

## Cómo está ordenado

| Carpeta / archivo | Qué hay |
|---|---|
| `datos/` | Los Excel y PDF del sistema (ruteo, GPS, padrón, visitas, ventas, potencial, precios, stock) |
| `catalogo/` | Las páginas del catálogo (`pag-01.webp` … `pag-77.webp`) |
| `imagenes/` | Logos y fotos de productos foco y tácticos, el logo de Trentino y los íconos |
| `herramientas/` | Script de Google para las fotos y la página para generar contraseñas |
| `app/` | El código de la app (no hace falta tocarlo) |
| `campanas-mes.js` | Lo que cambia cada mes: foco, marcas potenciales, tácticos, encuesta |
| `config.js` | Contraseñas (guardadas como huella), clientes top, stock mínimo, mixtos, fotos |
| `vendedores.js` | Cómo se muestra el nombre de cada vendedor |
| `index.html`, `sw.js`, `manifest.webmanifest` | La página de la app (tienen que quedar acá afuera) |

## Actualizar los datos

Entrá a la carpeta **`datos`**, tocá **Add file → Upload files**, arrastrá el Excel con el nombre
que trae del sistema y tocá **Commit changes**. La app reconoce cada Excel y usa el más nuevo de cada tipo.

| Qué cambia | Qué Excel subir | Cada cuánto |
|---|---|---|
| Ruteo (clientes y días) | Detalle de ruteo por carteras | Cuando cambia el ruteo |
| GPS de los clientes | Subcliente por Visita latitud y longitud | Cuando cambia el ruteo |
| LP y PM de cada cliente | Padrón de clientes (Subcliente, PM, LP) | Cuando cambia |
| Visitas | Marcaciones de visitas | Cada mañana |
| Lo que compró cada cliente en el mes | Ventas (Power BI, "Datos resumidos") | Cada día |
| Potencial de ruta | Potencial de Ruta de Venta | Cuando se actualiza |
| Precios (botón LP) | Listado de precios de cada lista | Cuando cambian |
| Stock | Reporte de stock (PDF) | Cuando se actualiza |

Si un Excel se sube a la página principal en lugar de `datos/`, la app lo encuentra igual.
De vez en cuando conviene borrar los Excel viejos de `datos/`: la app solo usa el más nuevo de cada tipo.

## Cambios de cada mes

- **`campanas-mes.js`**: productos foco, marcas potenciales, tácticos y encuesta.
  Los logos y fotos se suben a `imagenes/` y se escriben con la carpeta adelante,
  por ejemplo `logo: "imagenes/foco-logo-mesa.webp"`.

## Otros archivos que se pueden editar a mano

- `config.js`: contraseñas, clientes top, stock mínimo, vendedores mixtos.
  Para un vendedor nuevo, abrí el link de **Generar contraseña** (arriba de todo),
  escribí la contraseña y pegá la línea que te da en `config.js`.
- `vendedores.js`: solo para cambiar cómo se muestra el nombre de un vendedor.
- `app/ruteo.js` (arriba): nombre que se muestra de cada supervisor.

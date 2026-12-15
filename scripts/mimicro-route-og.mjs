/**
 * Genera public/mimicro/r/og.jpg, la miniatura de las rutas compartidas (/mimicro/r/, todos los
 * idiomas). Manual, como mimicro-og.mjs y mimicro-lines-og.mjs: la salida se commitea.
 *
 * La composición vive en .vendor-assets/mimicro/route-og.html: icono de la app, "Te compartieron
 * una ruta" y "Mira cómo llegar en micro", sin número de micro (la ruta es privada). Chrome la
 * pinta a 1200x630 y sharp la convierte a JPEG (scripts/lib/og-render.mjs).
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderOg } from './lib/og-render.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

await renderOg({
  html: join(ROOT, '.vendor-assets/mimicro/route-og.html'),
  out: join(ROOT, 'public/mimicro/r/og.jpg'),
  label: 'public/mimicro/r/og.jpg',
});

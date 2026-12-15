/**
 * Genera public/mimicro/og.jpg, la miniatura que ven WhatsApp, X y LinkedIn al
 * compartir la página de MiMicro. Manual, como el resto de scripts de assets: la
 * salida se commitea.
 *
 * La composición vive en .vendor-assets/mimicro/og.html: un banner sobrio, con
 * el icono de la app y el nombre centrados sobre fondo plano. Chrome headless la
 * pinta a 1200x630 y sharp la convierte a JPEG (scripts/lib/og-render.mjs).
 *
 * Esta imagen lleva el nombre "MiMicro" a propósito: es la tarjeta de una app,
 * no la miniatura del portafolio (public/og.jpg, que no lleva texto porque el
 * nombre y la descripción los pone cada plataforma).
 *
 * La versión con objetos flotantes (pase, píldora, campana, bokeh) queda en
 * .vendor-assets/mimicro/og-objects.html para una versión posterior.
 *
 * WhatsApp descarta la miniatura por encima de 300 KB. El script falla si el
 * JPEG se pasa de ese límite, en vez de dejar que el enlace salga sin imagen.
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderOg } from './lib/og-render.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

await renderOg({
  html: join(ROOT, '.vendor-assets/mimicro/og.html'),
  out: join(ROOT, 'public/mimicro/og.jpg'),
  label: 'public/mimicro/og.jpg',
});

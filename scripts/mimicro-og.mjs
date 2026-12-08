/**
 * Genera public/mimicro/og.jpg, la miniatura que ven WhatsApp, X y LinkedIn al
 * compartir la página de MiMicro. Manual, como el resto de scripts de assets: la
 * salida se commitea.
 *
 * La composición vive en .vendor-assets/mimicro/og.html: un banner sobrio, con
 * el icono de la app y el nombre centrados sobre fondo plano. Chrome headless la
 * pinta a 1200x630 y sharp la convierte a JPEG.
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
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const HTML = join(ROOT, '.vendor-assets/mimicro/og.html');
const OUT = join(ROOT, 'public/mimicro/og.jpg');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = 1200;
const H = 630;
const WHATSAPP_LIMIT = 300 * 1024;

/* Chrome escribe el PNG en un directorio temporal propio: no ensucia el repo. */
const tmp = mkdtempSync(join(tmpdir(), 'mimicro-og-'));
const png = join(tmp, 'og.png');

execFileSync(
  CHROME,
  [
    '--headless',
    '--disable-gpu',
    '--no-sandbox',
    '--allow-file-access-from-files',
    `--screenshot=${png}`,
    `--window-size=${W},${H}`,
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    pathToFileURL(HTML).href,
  ],
  { stdio: "ignore" },
);

/* sharp deja el alfa fuera: el fondo es opaco y el JPEG no tiene canal alfa. */
await sharp(png)
  .flatten({ background: '#F6F8F5' })
  .jpeg({ quality: 82, chromaSubsampling: '4:4:4', mozjpeg: true })
  .toFile(OUT);

const bytes = statSync(OUT).size;
console.log(`public/mimicro/og.jpg  ${W}x${H}  ${(bytes / 1024).toFixed(1)} KB`);
if (bytes >= WHATSAPP_LIMIT) {
  throw new Error(`og.jpg pesa ${(bytes / 1024).toFixed(1)} KB: WhatsApp corta a 300 KB.`);
}

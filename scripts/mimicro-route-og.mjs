/**
 * Genera public/mimicro/r/og.jpg, la miniatura de las rutas compartidas (/mimicro/r/, todos los
 * idiomas). Manual, como mimicro-og.mjs y mimicro-lines-og.mjs: la salida se commitea.
 *
 * La composición vive en .vendor-assets/mimicro/route-og.html: icono de la app, "Te compartieron
 * una ruta" y "Mira cómo llegar en micro", sin número de micro (la ruta es privada). Chrome la
 * pinta a 1200x630 y sharp la convierte a JPEG (scripts/lib/og-render.mjs).
 */
import { mkdirSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromeShot, toJpeg } from './lib/og-render.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const HTML = join(ROOT, '.vendor-assets/mimicro/route-og.html');
const OUT = join(ROOT, 'public/mimicro/r/og.jpg');
const W = 1200;
const H = 630;
const WHATSAPP_LIMIT = 300 * 1024;

mkdirSync(dirname(OUT), { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'mimicro-route-og-'));
const png = join(tmp, 'route-og.png');
chromeShot(HTML, png, W, H, join(tmp, 'profile'));
await toJpeg(png, OUT);
rmSync(tmp, { recursive: true, force: true });

const bytes = statSync(OUT).size;
console.log(`public/mimicro/r/og.jpg  ${W}x${H}  ${(bytes / 1024).toFixed(1)} KB`);
if (bytes >= WHATSAPP_LIMIT) {
  throw new Error(`og.jpg de la ruta pesa ${(bytes / 1024).toFixed(1)} KB: WhatsApp corta a 300 KB.`);
}

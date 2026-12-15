/**
 * Render de las miniaturas de MiMicro: Chrome headless pinta un HTML a PNG y sharp recorta
 * y lo pasa a JPEG. renderOg lo usan scripts/mimicro-og.mjs y scripts/mimicro-route-og.mjs;
 * scripts/mimicro-lines-og.mjs usa chromeShot y toJpeg directo porque pinta lotes.
 */
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const BG = '#F6F8F5';
export const W = 1200;
export const H = 630;
/* WhatsApp descarta la miniatura por encima de 300 KB: el script falla antes que dejar el enlace sin imagen. */
export const WHATSAPP_LIMIT = 300 * 1024;

/* Perfil propio por llamada: no hereda ventanas ni cookies de la sesión de Chrome del usuario. Un reintento: Chrome headless falla a veces sin motivo. */
export function chromeShot(htmlFile, pngFile, w, h, profileDir, attempts = 2) {
  try {
    shot(htmlFile, pngFile, w, h, profileDir);
  } catch (err) {
    if (attempts <= 1) throw err;
    chromeShot(htmlFile, pngFile, w, h, profileDir, attempts - 1);
  }
}

function shot(htmlFile, pngFile, w, h, profileDir) {
  execFileSync(
    CHROME,
    [
      '--headless',
      '--disable-gpu',
      '--no-sandbox',
      '--allow-file-access-from-files',
      `--user-data-dir=${profileDir}`,
      `--screenshot=${pngFile}`,
      `--window-size=${w},${h}`,
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      pathToFileURL(htmlFile).href,
    ],
    { stdio: 'ignore' },
  );
}

/* sharp deja el alfa fuera: el fondo es opaco y el JPEG no tiene canal alfa. Devuelve el tamaño en bytes. */
export async function toJpeg(png, out, region) {
  let pipe = sharp(png);
  if (region) pipe = pipe.extract(region);
  await pipe.flatten({ background: BG }).jpeg({ quality: 82, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(out);
  return statSync(out).size;
}

/* Una plantilla de 1200x630 a un JPEG publicado: Chrome en un directorio temporal propio (no ensucia el repo), tope de WhatsApp. */
export async function renderOg({ html, out, label }) {
  mkdirSync(dirname(out), { recursive: true });
  const tmp = mkdtempSync(join(tmpdir(), 'mimicro-og-'));
  try {
    const png = join(tmp, 'og.png');
    chromeShot(html, png, W, H, join(tmp, 'profile'));
    await toJpeg(png, out);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  const bytes = statSync(out).size;
  console.log(`${label}  ${W}x${H}  ${(bytes / 1024).toFixed(1)} KB`);
  if (bytes >= WHATSAPP_LIMIT) {
    throw new Error(`${label} pesa ${(bytes / 1024).toFixed(1)} KB: WhatsApp corta a 300 KB.`);
  }
}

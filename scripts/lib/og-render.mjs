/**
 * Render de las miniaturas de MiMicro: Chrome headless pinta un HTML a PNG y sharp recorta
 * y lo pasa a JPEG. Lo usan scripts/mimicro-og.mjs (og.jpg) y scripts/mimicro-lines-og.mjs.
 */
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { statSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const BG = '#F6F8F5';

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

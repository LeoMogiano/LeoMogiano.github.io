/**
 * Genera los mockups de teléfono de la landing de MiMicro en src/assets/mimicro/.
 * Manual: se corre cuando cambia una captura, y la salida se commitea.
 *
 *   bezel.png   Marco oficial "iPhone 18 Pro Black" de Apple Design Resources
 *               (1350x2760, alfa). Se reduce a 675x1380 (50 %) conservando alfa.
 *   shots/*.png Capturas del simulador iPhone 17 Pro, 1206x2622 exactos: caben
 *               pixel a pixel en la pantalla del marco (x=72, y=69). Se reducen
 *               al mismo 50 %: 603x1311.
 *
 *   bezel-duo.png  Marco oficial "iPhone Duo - Night Sky - Outer Closed Portrait" de
 *               Apple Design Resources (1574x2194, alfa; pantalla x=88 y=80
 *               1398x2034). Se reduce a 1/2 exacto: 787x1097, pantalla 699x1017 en (44,40).
 *   shots/duo-results.png  Captura del simulador iPhone Duo plegado (display primary),
 *               1398x2034 exactos; a 1/2: 699x1017.
 *
 * Licencia de los marcos: .vendor-assets/mimicro/bezel-duo-LICENSE.rtf.
 *
 * El maquetado (posición y radio de la pantalla) vive en Landing.astro.
 */
import sharp from 'sharp';
import { mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, '.vendor-assets/mimicro');
const OUT = join(ROOT, 'src/assets/mimicro');
mkdirSync(join(OUT, 'shots'), { recursive: true });

const JOBS = [
  { in: 'bezel.png', out: 'bezel.webp', width: 675, opts: { quality: 90, alphaQuality: 100, effort: 6 } },
  { in: 'bezel-duo.png', out: 'bezel-duo.webp', width: 787, opts: { quality: 90, alphaQuality: 100, effort: 6 } },
  { in: 'shots/duo-results.png', out: 'shots/duo-results.webp', width: 699, opts: { quality: 90, effort: 6, smartSubsample: false } },
  ...['route'].map((n) => ({
    in: `shots/${n}.png`,
    out: `shots/${n}.webp`,
    width: 603,
    opts: { quality: 90, effort: 6, smartSubsample: false },
  })),
];

for (const j of JOBS) {
  const dest = join(OUT, j.out);
  await sharp(join(SRC, j.in)).resize({ width: j.width, kernel: 'lanczos3' }).webp(j.opts).toFile(dest);
  const { width, height } = await sharp(dest).metadata();
  const kb = statSync(dest).size / 1024;
  console.log(`${j.out.padEnd(20)} ${width}x${height} ${kb.toFixed(1)} KB`);
  if (kb >= 200) process.exitCode = 1;
}

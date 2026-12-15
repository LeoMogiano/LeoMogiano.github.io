/**
 * Genera public/mimicro/l/<slug>.jpg, la miniatura de cada página de línea
 * (/mimicro/l/<slug>/). Mismo fondo y tipografía que og.html, con la insignia de la línea,
 * sus colores y su sufijo al lado; la plantilla es .vendor-assets/mimicro/line-og.html.
 *
 * Chrome pinta cada lote de BATCH líneas como franjas de 1200x630 apiladas en un
 * solo PNG, y sharp corta cada franja: un lanzamiento de Chrome por lote, no por imagen.
 *
 * Manual, como mimicro-og.mjs: la salida se commitea. Correr después de
 * scripts/mimicro-lines.mjs. Falla si alguna pasa de 300 KB (WhatsApp corta por
 * encima) y avisa de las que pasan de 60 KB.
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromeShot, toJpeg } from './lib/og-render.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const VENDOR = join(ROOT, '.vendor-assets/mimicro');
const LINES = join(ROOT, 'src/data/mimicro/lines.json');
const OUTDIR = join(ROOT, 'public/mimicro/l');
const W = 1200;
const H = 630;
const BATCH = 10;
const WHATSAPP_LIMIT = 300 * 1024;
const TARGET = 60 * 1024;

const lines = JSON.parse(readFileSync(LINES, 'utf8'));
const template = readFileSync(join(VENDOR, 'line-og.html'), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const card = (l) =>
  `<section class="card"><div class="row"><div class="badge" style="background:${l.color};color:${l.ink}">${esc(l.number)}</div>` +
  (l.suffix ? `<p class="suffix">${esc(l.suffix)}</p>` : '') +
  `</div><p class="brand"><img src="icon-1024.png" alt=""><span>Mi<b>Micro</b></span></p></section>`;

mkdirSync(OUTDIR, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'mimicro-lines-og-'));
const sizes = [];
for (let b = 0; b < lines.length; b += BATCH) {
  const batch = lines.slice(b, b + BATCH);
  const htmlFile = join(tmp, `batch-${b}.html`);
  const png = join(tmp, `batch-${b}.png`);
  // <base> apunta a .vendor-assets/mimicro para que la fuente y el icono resuelvan desde la plantilla.
  const html = template
    .replace('<head>', `<head><base href="${pathToFileURL(VENDOR).href}/">`)
    .replace('<!--CARDS-->', batch.map(card).join('\n'))
    .replace('<body>', `<body style="height:${batch.length * H}px">`);
  writeFileSync(htmlFile, html);
  chromeShot(htmlFile, png, W, batch.length * H, join(tmp, 'profile'));
  for (const [i, l] of batch.entries()) {
    const out = join(OUTDIR, `${l.slug}.jpg`);
    const bytes = await toJpeg(png, out, { left: 0, top: i * H, width: W, height: H });
    sizes.push({ slug: l.slug, bytes });
  }
}
rmSync(tmp, { recursive: true, force: true });

const total = sizes.reduce((n, s) => n + s.bytes, 0);
const max = sizes.reduce((a, b) => (b.bytes > a.bytes ? b : a));
console.log(`public/mimicro/l/: ${sizes.length} imágenes, ${(total / 1024).toFixed(0)} KB en total, máx ${max.slug} ${(max.bytes / 1024).toFixed(1)} KB`);
const heavy = sizes.filter((s) => s.bytes > TARGET).map((s) => `${s.slug} ${(s.bytes / 1024).toFixed(1)} KB`);
if (heavy.length) console.warn(`Más de 60 KB: ${heavy.join(', ')}`);
const over = sizes.filter((s) => s.bytes >= WHATSAPP_LIMIT);
if (over.length) throw new Error(`Pasan de 300 KB: ${over.map((s) => s.slug).join(', ')}`);

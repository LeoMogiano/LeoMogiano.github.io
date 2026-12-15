/**
 * Genera src/data/mimicro/lines.json desde el repo de la app: una entrada por línea, con el
 * nombre exacto que muestra la app, su slug de /mimicro/l/<slug>/, la partición del nombre,
 * el color de la insignia (bg de la librea o, si no hay, map) y la tinta (ADR 028).
 *
 * Uso: node scripts/mimicro-lines.mjs <ruta a MyMicro-iOS>
 * Solo lee Tools/data/line_colors.json, Tools/data/routes/routes_meta.json y Tools/fetch_cruzero.py.
 * La ruta no queda en el JSON: el archivo se commitea.
 *
 * Volver a correrlo al agregar, quitar o renombrar una línea, o al cambiar un color en la app.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { slugOf, lineParts, inkFor } from '../src/scripts/mimicro-line.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'src/data/mimicro/lines.json');
const appDir = process.argv[2];
if (!appDir) {
  console.error('Uso: node scripts/mimicro-lines.mjs <ruta a MyMicro-iOS>');
  process.exit(1);
}

const read = (p) => readFileSync(join(appDir, p), 'utf8');
const routes = JSON.parse(read('Tools/data/routes/routes_meta.json'));
const colors = JSON.parse(read('Tools/data/line_colors.json'));
// Igual que build_routes.py: LINES de fetch_cruzero.py es código -> nombre de la app.
const codeByName = Object.fromEntries(
  [...read('Tools/fetch_cruzero.py').match(/LINES = \{([\s\S]*?)\n\}/)[1].matchAll(/"([^"]+)":\s*"([^"]+)"/g)].map(
    ([, code, name]) => [name, code],
  ),
);

// Una entrada por nombre; la clave de color es el código de Cruzero o el nombre (como build_routes).
const firstByName = new Map();
for (const r of routes) if (!firstByName.has(r.name)) firstByName.set(r.name, r);
const usedKeys = new Set();
const lines = [...firstByName.values()].map((r) => {
  let key = codeByName[r.name] ?? '';
  if (!(key in colors)) key = r.name;
  const livery = colors[key];
  if (livery) usedKeys.add(key);
  // Sin librea, routes_meta trae el gris neutro (NO_LIVERY_COLOR): ese es el color que muestra la app.
  const color = livery ? livery.bg ?? livery.map : r.color;
  const { number, suffix } = lineParts(r.name);
  return { name: r.name, slug: slugOf(r.name), number, suffix, color, ink: inkFor(color) };
});
lines.sort((a, b) => a.name.localeCompare(b.name, 'es', { numeric: true }));

const bySlug = new Map();
for (const l of lines) {
  if (bySlug.has(l.slug)) throw new Error(`Slug repetido "${l.slug}": "${bySlug.get(l.slug)}" y "${l.name}"`);
  bySlug.set(l.slug, l.name);
}

writeFileSync(OUT, JSON.stringify(lines, null, 2) + '\n');
const noColor = lines.filter((l) => !(codeByName[l.name] in colors) && !(l.name in colors)).map((l) => l.name);
const unmatchedKeys = Object.keys(colors).filter((k) => !usedKeys.has(k));
console.log(`lines.json: ${lines.length} líneas`);
console.log(`Sin clave de color (gris): ${noColor.length} ${JSON.stringify(noColor)}`);
console.log(`Clave de color sin línea en la app: ${unmatchedKeys.length} ${JSON.stringify(unmatchedKeys)}`);

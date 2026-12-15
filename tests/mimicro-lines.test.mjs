/**
 * Páginas de línea compartidas (/mimicro/l/<slug>/): slugs, paginas, imágenes y meta.
 * Verifica el artefacto de `astro build` y public/mimicro/l/.
 *
 * Correr con: bun run test (hace build primero).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import lines from '../src/data/mimicro/lines.json' with { type: 'json' };
import { slugOf, lineParts, inkFor } from '../src/scripts/mimicro-line.mjs';

const dist = (p) => new URL(`../dist/${p}`, import.meta.url);
const page = (slug) => readFileSync(dist(`mimicro/l/${slug}/index.html`), 'utf8');

test('slugOf sigue la regla de la app: sin diacríticos, [a-z0-9] con "-", "micro" si queda vacío', () => {
  assert.equal(slugOf('16 azul'), '16-azul');
  assert.equal(slugOf('139 Satélite Norte'), '139-satelite-norte');
  assert.equal(slugOf('5 D'), '5-d');
  assert.equal(slugOf('Ñandú/2'), 'nandu-2');
  assert.equal(slugOf('  --  '), 'micro');
  assert.equal(slugOf(''), 'micro');
});

test('lineParts parte como LineNameParts y capitaliza el sufijo', () => {
  assert.deepEqual(lineParts('16 azul'), { number: '16', suffix: 'Azul' });
  assert.deepEqual(lineParts('140 G Pascana'), { number: '140 G', suffix: 'Pascana' });
  assert.deepEqual(lineParts('5 D'), { number: '5 D', suffix: null });
  assert.deepEqual(lineParts('Expreso'), { number: 'Expreso', suffix: null });
});

test('inkFor: oscuro sobre claro, blanco sobre oscuro (ADR 028)', () => {
  assert.equal(inkFor('#F2F2F2'), '#18231D');
  assert.equal(inkFor('#5FB5D0'), '#18231D');
  assert.equal(inkFor('#B8283A'), '#FFFFFF');
});

test('lines.json: nombres únicos, slugs únicos y según la regla', () => {
  assert.ok(lines.length > 100, `solo ${lines.length} líneas`);
  assert.equal(new Set(lines.map((l) => l.name)).size, lines.length);
  assert.equal(new Set(lines.map((l) => l.slug)).size, lines.length);
  for (const l of lines) {
    assert.equal(l.slug, slugOf(l.name), l.name);
    assert.match(l.color, /^#[0-9A-F]{6}$/);
    assert.ok(['#FFFFFF', '#18231D'].includes(l.ink), l.name);
  }
});

test('cada línea tiene página, imagen de vista previa de 1200x630 y pesa menos de 300 KB', async () => {
  for (const { slug } of lines) {
    assert.ok(existsSync(dist(`mimicro/l/${slug}/index.html`)), slug);
    const img = fileURLToPath(dist(`mimicro/l/${slug}.jpg`));
    assert.ok(existsSync(img), slug);
    assert.ok(statSync(img).size < 300 * 1024, `${slug} pesa ${statSync(img).size}`);
    const meta = await sharp(img).metadata();
    assert.equal(meta.format, 'jpeg', slug);
    assert.deepEqual([meta.width, meta.height], [1200, 630], slug);
  }
});

test('página de "16 azul" (con espacio): meta, enlace de la app y noindex', () => {
  const html = page('16-azul');
  assert.ok(html.includes('<title>Línea 16 Azul · MiMicro</title>'));
  assert.ok(html.includes('<meta property="og:title" content="Línea 16 Azul · MiMicro">'));
  assert.ok(html.includes('<meta property="og:image" content="https://leomogiano.github.io/mimicro/l/16-azul.jpg">'));
  assert.ok(html.includes('<meta property="og:image:width" content="1200">'));
  assert.ok(html.includes('<meta property="og:image:height" content="630">'));
  assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'));
  assert.ok(html.includes('<meta name="robots" content="noindex">'));
  assert.ok(html.includes('app-argument=https://leomogiano.github.io/mimicro/l/16-azul/?n=16%20azul"'));
  assert.ok(html.includes('href="mymicro://line/16%20azul"'));
});

test('página de "139 Satélite Norte" (con acento): nombre codificado en la app y en el banner', () => {
  const html = page('139-satelite-norte');
  assert.ok(html.includes('<title>Línea 139 Satélite Norte · MiMicro</title>'));
  assert.ok(html.includes('app-argument=https://leomogiano.github.io/mimicro/l/139-satelite-norte/?n=139%20Sat%C3%A9lite%20Norte"'));
  assert.ok(html.includes('href="mymicro://line/139%20Sat%C3%A9lite%20Norte"'));
  const h1 = html.match(/<h1[^>]*class="share__route line"[^>]*>([\s\S]*?)<\/h1>/)?.[1];
  assert.equal(h1?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(), '139 Línea de micro Satélite Norte');
});

test('página de línea solo con número: número y etiqueta en el h1', () => {
  const html = page('1');
  const h1 = html.match(/<h1[^>]*class="share__route line"[^>]*>([\s\S]*?)<\/h1>/)?.[1];
  assert.equal(h1?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(), '1 Línea de micro');
});

test('public/mimicro/l tiene una imagen por slug de lines.json y ninguna sobrante', () => {
  const files = readdirSync(new URL('../public/mimicro/l/', import.meta.url)).sort();
  assert.deepEqual(files, lines.map((l) => `${l.slug}.jpg`).sort());
});

test('ninguna página de línea va al sitemap', () => {
  const sitemap = readFileSync(dist('sitemap.xml'), 'utf8');
  assert.ok(!sitemap.includes('/mimicro/l/'));
});

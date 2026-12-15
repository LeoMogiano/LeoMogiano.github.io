/**
 * Ruta compartida de MiMicro: parseo de etiquetas y coordenadas, AASA y la
 * página /r/ de cada idioma. Verifica el artefacto de `astro build`.
 *
 * Correr con: bun run test (hace build primero).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { label, coord } from '../src/scripts/mimicro-share.mjs';

const LANGS = ['es', 'en', 'pt', 'fr', 'de', 'it', 'ja', 'ru'];
const read = (p) => readFileSync(new URL(`../dist/${p}`, import.meta.url), 'utf8');

test('label quita bidi e invisibles y colapsa espacios', () => {
  assert.equal(label('  Av.‮​  Busch⁦ ⁩\n\tcentro  '), 'Av. Busch centro');
  assert.equal(label('﻿Hola⁠ mundo'), 'Hola mundo');
});

test('label convierte controles en espacio', () => {
  assert.equal(label('a\u0000b\u0007c\u007fd\u009fe'), 'a b c d e');
  assert.equal(label('\u0085x'), 'x');
});

test('label corta a 80 graphemes, no a code units', () => {
  assert.equal(label('a'.repeat(120)).length, 80);
  // "e" + acento combinado son dos code points y un grapheme.
  const e = 'é';
  assert.equal(label(e.repeat(100)), e.repeat(80));
});

test('label deja el XSS como texto', () => {
  const xss = '<img src=x onerror=alert(1)>&amp;';
  assert.equal(label(xss), xss);
});

test('label de valores ausentes es vacío', () => {
  assert.equal(label(null), '');
  assert.equal(label(undefined), '');
});

test('coord acepta lat,lon dentro de rango', () => {
  assert.equal(coord('-17.7833,-63.1821'), true);
  assert.equal(coord('90,180'), true);
  assert.equal(coord('-90,-180'), true);
});

test('coord rechaza fuera de rango, formato raro y vacío', () => {
  assert.equal(coord('90.1,0'), false);
  assert.equal(coord('0,180.5'), false);
  assert.equal(coord('-17.78'), false);
  assert.equal(coord('17.7,-63.1,0'), false);
  assert.equal(coord('1e3,2'), false);
  assert.equal(coord(' 1,2'), false);
  assert.equal(coord(''), false);
  assert.equal(coord(null), false);
});

test('AASA parsea como JSON, declara el appID y cada ruta empieza con /', () => {
  const aasa = JSON.parse(read('.well-known/apple-app-site-association'));
  const detail = aasa.applinks.details[0];
  assert.deepEqual(detail.appIDs, ['9CGU88JW7M.com.mogiteam.mymicro']);
  for (const c of detail.components) assert.ok(c['/'].startsWith('/'), c['/']);
  assert.deepEqual(detail.components.map((c) => c['/']), ['/mimicro/r/*', '/mimicro/l/*']);
});

test('assetlinks delega handle_all_urls en el paquete de la app con huella SHA-256', () => {
  const links = JSON.parse(read('.well-known/assetlinks.json'));
  assert.equal(links.length, 1);
  assert.deepEqual(links[0].relation, ['delegate_permission/common.handle_all_urls']);
  assert.equal(links[0].target.namespace, 'android_app');
  assert.equal(links[0].target.package_name, 'com.mogiteam.mymicro');
  for (const fp of links[0].target.sha256_cert_fingerprints) assert.match(fp, /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
});

test('el sitemap no lleva /mimicro/r/ ni /mimicro/<lang>/r/, y sí la landing', () => {
  const sitemap = read('sitemap.xml');
  assert.ok(sitemap.includes('<loc>https://leomogiano.github.io/mimicro/</loc>'));
  assert.ok(!/\/mimicro\/(?:[a-z]{2}\/)?r\//.test(sitemap));
});

test('og de /r/ es una imagen 1200x630 que el build copia a public', async () => {
  const meta = await sharp(fileURLToPath(new URL('../dist/mimicro/r/og.jpg', import.meta.url))).metadata();
  assert.equal(meta.format, 'jpeg');
  assert.deepEqual([meta.width, meta.height], [1200, 630]);
});

test('/r/ en es tiene selector de idioma con la ruta; las líneas no lo tienen', () => {
  assert.ok(read('mimicro/r/index.html').includes('value="/mimicro/en/r/"'));
  assert.ok(!read('mimicro/l/16-azul/index.html').includes('id="lang"'));
});

for (const lang of LANGS) {
  test(`/r/ en ${lang}: lang, meta de la app, og:title y noindex`, () => {
    const path = lang === 'es' ? 'mimicro/r/index.html' : `mimicro/${lang}/r/index.html`;
    assert.ok(existsSync(new URL(`../dist/${path}`, import.meta.url)), path);
    const html = read(path);
    assert.ok(html.includes(`<html lang="${lang}"`));
    const canonical = `https://leomogiano.github.io/mimicro/${lang === 'es' ? '' : `${lang}/`}r/`;
    assert.ok(html.includes(`name="apple-itunes-app" content="app-id=6840201332, app-argument=${canonical}"`));
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}"`));
    /* Solo /mimicro/r/ lleva la imagen en español; los otros idiomas usan la genérica de la marca. */
    const og = lang === 'es' ? 'mimicro/r/og.jpg' : 'mimicro/og.jpg';
    assert.ok(html.includes(`<meta property="og:image" content="https://leomogiano.github.io/${og}">`));
    assert.match(html, /<meta property="og:title" content="[^"]+ · (My|Mi)Micro"/);
    assert.ok(html.includes('name="robots" content="noindex"'));
  });
}

/**
 * Enlaces compartidos de MiMicro: el AASA que hace que iOS abra la app y la
 * página de respaldo de /mimicro/r/. Verifica el artefacto de `astro build`.
 *
 * Correr con: bun run test (hace build primero).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../dist/${p}`, import.meta.url), 'utf8');

test('AASA parsea como JSON y declara el appID y las rutas de compartir', () => {
  const aasa = JSON.parse(read('.well-known/apple-app-site-association'));
  const detail = aasa.applinks.details[0];
  assert.deepEqual(detail.appIDs, ['9CGU88JW7M.com.mogiteam.mymicro']);
  const paths = detail.components.map((c) => c['/']);
  assert.deepEqual(paths, ['/mimicro/r/*', '/mimicro/l/*']);
});

test('/mimicro/r/ trae meta de la app, og:title y noindex', () => {
  const html = read('mimicro/r/index.html');
  assert.ok(html.includes('name="apple-itunes-app" content="app-id=6840201332, app-argument=https://leomogiano.github.io/mimicro/r/"'));
  assert.ok(html.includes('<meta property="og:title" content="Te compartieron una ruta · MiMicro"'));
  assert.ok(html.includes('name="robots" content="noindex"'));
});

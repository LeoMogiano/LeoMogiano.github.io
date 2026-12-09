/**
 * Verifica el artefacto de `astro build`, no el código fuente: lo que llega a
 * un agente es dist/, y los tres archivos que le importan —llms.txt, el JSON-LD
 * del head y el 404— se generan desde tres lugares distintos que pueden
 * desincronizarse sin que nada falle en el build.
 *
 * Correr con: npm test (hace build primero).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../dist/${p}`, import.meta.url), 'utf8');

test('llms.txt existe y sigue el formato de llmstxt.org', () => {
  const txt = read('llms.txt');
  assert.match(txt, /^# Leo Mogiano\n/, 'arranca con un H1 con el nombre del sitio');
  assert.match(txt, /\n> .+\n/, 'lleva la línea de resumen en blockquote');
});

test('llms.txt dice cuándo usar el sitio y cuándo no', () => {
  const txt = read('llms.txt');
  assert.match(txt, /## When to use this site/);
  assert.match(txt, /Do not use this site as a source for:/);
});

test('llms.txt lista páginas, apps, experiencia, CV y contacto', () => {
  const txt = read('llms.txt');
  for (const h of ['## Pages', '## Apps in production', '## Experience', '## Résumé', '## Contact and profiles']) {
    assert.ok(txt.includes(h), `falta la sección ${h}`);
  }
  for (const lang of ['es', 'en', 'ja']) {
    assert.ok(txt.includes(`/cv/leo-mogiano-cv-${lang}.pdf`), `falta el CV en ${lang}`);
  }
  assert.ok(txt.includes('EGX One'), 'las apps salen de data/apps.ts');
  assert.ok(txt.includes('Banco Económico'), 'la experiencia sale de data/jobs.ts');
  assert.ok(txt.includes('mailto:'), 'el contacto sale de data/socials.ts');
});

test('llms.txt usa URLs absolutas al dominio real', () => {
  const txt = read('llms.txt');
  assert.ok(!/\]\(\//.test(txt), 'ninguna URL relativa: un agente puede leer el archivo fuera de contexto');
  assert.ok(txt.includes('https://leomogiano.github.io/'));
});

const ld = (page) => {
  const html = read(page);
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(m, `${page} no tiene JSON-LD`);
  return JSON.parse(m[1]);
};

for (const [page, lang] of [['index.html', 'es'], ['en/index.html', 'en'], ['ja/index.html', 'ja']]) {
  test(`JSON-LD de ${lang} trae los campos que la auditoría pide`, () => {
    const data = ld(page);
    assert.equal(data['@type'], 'Person');
    assert.equal(data.name, 'Leo Mogiano');
    assert.ok(data.description && data.description.length > 60, 'description presente y con contenido');
    assert.ok(data.url.startsWith('https://leomogiano.github.io/'));
    assert.equal(data.address['@type'], 'PostalAddress');
    assert.equal(data.address.addressCountry, 'BO');
    assert.ok(Array.isArray(data.sameAs) && data.sameAs.length >= 2);
    assert.ok(data.email.startsWith('mailto:'));
  });

  test(`${lang} enlaza llms.txt y el sitemap desde el head`, () => {
    const html = read(page);
    assert.match(html, /<link rel="sitemap" type="application\/xml" href="\/sitemap\.xml"/);
    assert.match(html, /<link rel="alternate" type="text\/markdown" href="\/llms\.txt"/);
  });
}

test('la description del JSON-LD está traducida por idioma', () => {
  const descs = ['index.html', 'en/index.html', 'ja/index.html'].map((p) => ld(p).description);
  assert.equal(new Set(descs).size, 3, 'las tres son distintas: sale del META por idioma');
});

test('el 404 le da a un agente por dónde seguir', () => {
  const html = read('404.html');
  assert.ok(html.includes('href="/llms.txt"'), 'apunta al índice en markdown');
  assert.ok(html.includes('href="/sitemap.xml"'), 'apunta al sitemap');
  assert.ok(html.includes('404 Not Found'), 'dice en texto que la ruta no existe');
});

/* --- Accesibilidad y entrega, contra lo que sale del build --- */

test('ningún <span> lleva aria-label sin un rol que lo admita', () => {
  /* `generic` —el rol de un <span> pelado— tiene aria-label prohibido: el
     nombre no se anuncia y axe lo marca como error. Cada aria-label sobre un
     span tiene que venir con un role que sí acepte nombre accesible. */
  const ROLES_CON_NOMBRE = new Set(['img', 'button', 'link', 'dialog', 'group', 'status', 'region']);
  for (const page of ['index.html', 'en/index.html', 'ja/index.html', '404.html']) {
    const html = read(page);
    for (const [tag] of html.matchAll(/<span\b[^>]*\baria-label=[^>]*>/g)) {
      const role = tag.match(/\brole="([^"]+)"/)?.[1];
      assert.ok(
        role && ROLES_CON_NOMBRE.has(role),
        `${page}: span con aria-label y role=${role ?? 'ninguno'} — ${tag.slice(0, 110)}`,
      );
    }
  }
});

test('las pills de plataforma se anuncian con nombre', () => {
  const html = read('index.html');
  for (const label of ['Android', 'Apple', 'Flutter']) {
    const re = new RegExp(`<span[^>]*role="img"[^>]*aria-label="${label}"|<span[^>]*aria-label="${label}"[^>]*role="img"`);
    assert.match(html, re, `la pill de ${label} tiene que ser role="img" con nombre`);
  }
});

test('el CSS va inline: cero hojas que bloqueen el primer pintado', () => {
  for (const page of ['index.html', 'en/index.html', 'ja/index.html', '404.html']) {
    const html = read(page);
    /* fonts-ja.css queda fuera a propósito: es una hoja escrita a mano en
       public/, no un bundle de Astro, y solo la carga el japonés. */
    const externas = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]*>/g)]
      .map(([tag]) => tag)
      .filter((tag) => !tag.includes('/fonts-ja.css'));
    assert.deepEqual(externas, [], `${page} todavía pide una hoja externa`);
    assert.ok(/<style>/.test(html), `${page} no tiene el CSS inline`);
  }
});

test('páginas de MiMicro: 8 idiomas × 3 documentos, con lang y hreflang', () => {
  const langs = ['en', 'es', 'pt', 'fr', 'de', 'it', 'ja', 'ru'];
  for (const lang of langs) {
    for (const doc of ['terms', 'privacy', 'support']) {
      const html = read(`mimicro/${lang === 'en' ? '' : `${lang}/`}${doc}/index.html`);
      assert.match(html, new RegExp(`<html lang="${lang}"`), `${lang}/${doc} declara su idioma`);
      assert.equal((html.match(/rel="alternate" hreflang=/g) ?? []).length, 9, `${lang}/${doc} enlaza los 8 idiomas + x-default`);
      assert.ok(!html.includes('name="theme-color"'), 'sin theme-color: Safari iOS muestrea el fondo');
    }
  }
});

test('MiMicro solo en español; MyMicro en el resto, como el nombre de la app', () => {
  const es = read('mimicro/es/terms/index.html');
  assert.ok(es.includes('MiMicro') && !es.includes('MyMicro'), 'es usa MiMicro');
  assert.ok(!read('mimicro/es/support/index.html').includes('MyMicro'), 'soporte en es usa MiMicro');
  for (const p of ['mimicro/terms/index.html', 'mimicro/ja/privacy/index.html', 'mimicro/de/terms/index.html', 'mimicro/support/index.html']) {
    const html = read(p);
    assert.ok(html.includes('MyMicro') && !html.includes('MiMicro'), `${p} usa MyMicro`);
  }
});

/* --- Landing de descarga de MiMicro --- */

test('landing de MiMicro: 8 idiomas, head, tiendas, redirección y marca', () => {
  const langs = ['en', 'es', 'pt', 'fr', 'de', 'it', 'ja', 'ru'];
  assert.ok(statSync(new URL('../public/mimicro/og.jpg', import.meta.url)).size < 300 * 1024, 'og.jpg bajo 300 KB (límite de WhatsApp)');
  for (const lang of langs) {
    const path = lang === 'es' ? '' : `${lang}/`;
    const html = read(`mimicro/${path}index.html`);
    const url = `https://leomogiano.github.io/mimicro/${path}`;
    assert.match(html, new RegExp(`<html lang="${lang}"`), `${lang} declara su idioma`);
    assert.equal((html.match(/rel="alternate" hreflang=/g) ?? []).length, 9, `${lang} enlaza los 8 idiomas + x-default`);
    assert.ok(html.includes('hreflang="x-default" href="https://leomogiano.github.io/mimicro/"'), `${lang} x-default apunta al español`);
    assert.ok(html.includes(`<meta property="og:url" content="${url}"`), `${lang} og:url absoluta`);
    assert.ok(html.includes('<meta property="og:image" content="https://leomogiano.github.io/mimicro/og.jpg"'), `${lang} og:image absoluta`);
    assert.ok(html.includes('name="twitter:card" content="summary_large_image"'), `${lang} twitter:card`);
    assert.ok(html.includes('name="apple-itunes-app" content="app-id=6840201332"'), `${lang} meta apple-itunes-app`);
    assert.ok(html.includes('https://apps.apple.com/app/id6840201332'), `${lang} enlaza el App Store`);
    assert.ok(html.includes('https://play.google.com/store/apps/details?id=com.mogiteam.mymicro'), `${lang} enlaza Google Play`);
    assert.ok(html.includes(".has('stay')"), `${lang} respeta ?stay antes de redirigir`);
    assert.ok(!html.includes('name="theme-color"'), `${lang} sin theme-color`);
    assert.equal(/MiMicro/.test(html), lang === 'es', `${lang}: MiMicro solo en español`);
    assert.equal(/MyMicro/.test(html), lang !== 'es', `${lang}: MyMicro en el resto`);
  }
});

test('sitemap incluye las 8 landings de MiMicro', () => {
  const xml = read('sitemap.xml');
  for (const l of ['', 'en/', 'pt/', 'fr/', 'de/', 'it/', 'ja/', 'ru/']) {
    assert.ok(xml.includes(`<loc>https://leomogiano.github.io/mimicro/${l}</loc>`), `falta /mimicro/${l}`);
  }
});

test('páginas de Clippy: 2 idiomas × privacidad y soporte, con enlaces desde /clippy/', () => {
  for (const lang of ['en', 'es']) {
    for (const doc of ['privacy', 'support']) {
      const path = `clippy/${lang === 'en' ? '' : `${lang}/`}${doc}/`;
      const html = read(`${path}index.html`);
      assert.match(html, new RegExp(`<html lang="${lang}"`), `${path} declara su idioma`);
      assert.equal((html.match(/rel="alternate" hreflang=/g) ?? []).length, 3, `${path} enlaza en, es + x-default`);
      assert.ok(html.includes('leomogiano@outlook.com'), `${path} lleva el correo de contacto`);
      assert.ok(read('clippy/index.html').includes(`href="/${path}"`), `/clippy/ enlaza ${path}`);
    }
  }
  assert.ok(read('clippy/privacy/index.html').includes('2026-12-09'), 'privacidad lleva la fecha');
  assert.ok(read('clippy/privacy/index.html').includes('not affiliated with Microsoft'));
});

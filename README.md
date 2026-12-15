# leomogiano.dev

Portafolio en Astro. Tres idiomas prerenderizados (`/`, `/en/`, `/ja/`), sin
framework de UI en el cliente.

```bash
bun install
bun run dev       # http://localhost:4321
bun run build     # -> dist/
bun run check     # tipos
```

## Cómo está organizado

```
src/
  data/        datos: apps, trayectoria, stack, nav, redes
  i18n/        textos por idioma. types.ts obliga a que es/en/ja coincidan
  components/  una sección por archivo; ui/ son las piezas repetidas
  scripts/     comportamiento, un archivo por widget
  styles/      tokens, fuentes, globales, iconos (generado)
  pages/[...lang]/index.astro   las tres rutas
```

Para cambiar un texto se toca `src/i18n/<idioma>.ts`. Si agregas una clave a
uno, TypeScript exige agregarla a los tres.

## Assets y fuentes: se generan aparte, no en el build

El build no procesa imágenes ni fuentes; solo copia y hashea. Las conversiones
se corren a mano cuando cambia el material y **su salida se commitea**:

```bash
bun run assets    # .vendor-assets/ -> src/assets/  (WebP verificado)
bun run fonts     # descarga los .ttf y genera public/fonts/*.woff2
node scripts/build-icons.mjs   # SVG -> src/styles/icons.css
```

`bun run assets` verifica lo que produce: los gráficos planos van a WebP sin
pérdida y compara el bitmap decodificado contra el original; las fotos van a
quality 95 y se miden con PSNR. Si algo baja de umbral, el script falla.

`bun run fonts` subsetea con harfbuzz. Las familias con versión variable se
sirven como un solo archivo; los ejes que el sitio no usa (`opsz`, `wdth`) se
fijan, pero `wght` se conserva variable. El japonés se subsetea al texto real de
`src/i18n/ja.ts` (23 MB de Noto → 324 KB) y **solo lo carga `/ja/`**.

## MiMicro: páginas compartidas

Lo que comparte la app (ADR 038) cae en dos rutas. Las dos son `noindex` y están fuera del sitemap; son enlaces, no páginas para buscar.

- **`/mimicro/r/`** (viaje). Parámetros de la consulta, todos opcionales salvo `d`:
  - `d`: destino, `lat,lon` con punto decimal. Obligatorio; sin él la página muestra el texto genérico.
  - `o`: origen, `lat,lon`. Sin él, el enlace es solo de destino.
  - `on`, `dn`: etiquetas de origen y destino (texto, máx. 80 caracteres; se pintan con `textContent`).
  - `opt`: opción del viaje: `r` recomendada, `f` más rápida, `a<n>` alternativa.
  - Las coordenadas nunca se muestran. Otros idiomas: `/mimicro/<lang>/r/`. Lógica de lectura en `src/scripts/mimicro-share.mjs`.
- **`/mimicro/l/<slug>/?n=<nombre>`** (línea). Muestra la insignia con los colores de la línea. Las líneas viven en `src/data/mimicro/lines.json`; el slug sale de la misma regla que la app.

### Miniaturas de vista previa

Cada script genera un JPEG 1200x630 con Chrome headless (macOS, en `/Applications/Google Chrome.app`). Las salidas se commitean.

```bash
node scripts/mimicro-og.mjs          # -> public/mimicro/og.jpg (marca; también la de /mimicro/<lang>/r/)
node scripts/mimicro-route-og.mjs    # -> public/mimicro/r/og.jpg (solo /mimicro/r/, en español)
node scripts/mimicro-lines-og.mjs    # -> public/mimicro/l/<slug>.jpg (una por línea)
```

Plantillas en `.vendor-assets/mimicro/` (`og.html`, `route-og.html`, `line-og.html`, con `og-base.css`). Todas fallan si pasan de 300 KB: WhatsApp corta por encima.

**Cuándo correrlos:** después de cada release de la app con líneas nuevas, renombradas o con otro color. Primero `node scripts/mimicro-lines.mjs ../MyMicro/MyMicro-iOS` (actualiza `lines.json`), luego `mimicro-lines-og.mjs`, y revisa `git diff --stat`: solo deben cambiar las líneas afectadas. Un cambio grande ahí indica un problema en los datos, no una actualización normal.

### Enlaces de app (AASA y assetlinks)

- `public/.well-known/apple-app-site-association`: App ID `9CGU88JW7M.com.mogiteam.mymicro`, rutas `/mimicro/r/*` y `/mimicro/l/*`. Debe coincidir con `applinks:leomogiano.github.io` en `MyMicro.entitlements`.
- `public/.well-known/assetlinks.json`: paquete `com.mogiteam.mymicro`. Debe coincidir con los `pathPrefix` de `AndroidManifest.xml` (`/mimicro/r`, `/mimicro/l/`).
- La huella SHA-256 es la del certificado de **Play App Signing**, no la de la clave de subida. Se leyó de la Play Developer API el 2026-12-14. Si cambia la firma de la app, vuelve a leerla de ahí.

## Deploy

Push a `main` → GitHub Actions corre `astro build` y publica `dist/`. En
Settings → Pages, el source debe estar en «GitHub Actions».

## De dónde viene esto

El sitio era un único `index.html` de 21.4 MB exportado de un builder, con todo
embebido en base64. Sigue en la historia:

```bash
git show 76ac6a3:index.html > legacy/index.html
```

Ese archivo es la referencia visual de la migración y la entrada de
`scripts/extract-assets.mjs`.

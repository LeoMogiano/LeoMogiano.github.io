/**
 * Líneas de micro para las páginas compartidas (/mimicro/l/<slug>/): slug, partición del
 * nombre y tinta de la insignia. Sin DOM: lo usan el generador de lines.json, el de imágenes
 * y los tests. Espejo de LineNameParts y de slug/insignia de la app (ADR 028 y 037).
 */

/** Slug de la URL que manda la app: sin diacríticos, minúsculas, [a-z0-9] con "-". "" -> "micro". */
export function slugOf(name) {
  const s = name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return s || 'micro';
}

/** "16 azul" -> { number: "16", suffix: "Azul" }; "140 G Pascana" -> { "140 G", "Pascana" }; "5 D" -> { "5 D", null }. */
export function lineParts(name) {
  const words = name.split(' ').filter(Boolean);
  if (!words.length || !/^[0-9]+$/.test(words[0])) return { number: name, suffix: null };
  const count = words.length > 1 && /^[A-Z]$/.test(words[1]) ? 2 : 1;
  const rest = words.slice(count).join(' ');
  return {
    number: words.slice(0, count).join(' '),
    suffix: rest ? rest.charAt(0).toLocaleUpperCase('es') + rest.slice(1) : null,
  };
}

/** Tinta de la insignia (ADR 028): luma sin linealizar > 0.5 -> oscuro, si no blanco. */
export function inkFor(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.5 ? '#18231D' : '#FFFFFF';
}

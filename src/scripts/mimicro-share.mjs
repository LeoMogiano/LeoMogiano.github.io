/**
 * Parseo de la URL de /mimicro/r/: etiquetas de Desde/Hasta y coordenadas.
 * Sin DOM: lo usa el script de la página y lo prueban los tests de node.
 */

/* Controles C0/C1, formato bidi/invisible (U+200B–U+200F, U+202A–U+202E, U+2060–U+2069) y BOM. */
const STRIP = /[\u0000-\u001f\u007f-\u009f\u00ad\u061c\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g;
const SEG = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;

/** Etiqueta sin controles ni espacios sobrantes, de hasta 80 graphemes. Es texto: el llamador usa textContent. */
export function label(v) {
  const s = (v || '').replace(STRIP, ' ').replace(/\s+/g, ' ').trim();
  const cs = SEG ? Array.from(SEG.segment(s), (x) => x.segment) : Array.from(s);
  return cs.slice(0, 80).join('');
}

/** "lat,lon" dentro de los límites de la Tierra. Cualquier otra cosa es inválida. */
export function coord(v) {
  const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(v || '');
  return !!m && Math.abs(+m[1]) <= 90 && Math.abs(+m[2]) <= 180;
}

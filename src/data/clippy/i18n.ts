/**
 * Páginas legales de Clippy (privacidad y soporte), en inglés y español.
 * Mismo esquema que ../mimicro/i18n.ts: inglés sin prefijo (/clippy/privacy/),
 * español en /clippy/es/privacy/. El texto vive en <doc>.<lang>.json.
 */
export const LANGS = ['en', 'es'] as const;
export type LegalLang = (typeof LANGS)[number];
export const DOC_KEYS = ['privacy', 'support'] as const;
export type DocKey = (typeof DOC_KEYS)[number];

export interface LegalDoc {
  effective: string;
  intro: string;
  sections: { id: string; title: string; html: string }[];
}

const files = import.meta.glob<LegalDoc>('./*.json', { eager: true, import: 'default' });
export const getDoc = (doc: DocKey, lang: LegalLang): LegalDoc => files[`./${doc}.${lang}.json`];

export const legalPath = (doc: DocKey, lang: LegalLang) => `/clippy/${lang === 'en' ? '' : `${lang}/`}${doc}/`;

interface UI {
  brand: string;
  name: string;
  title: Record<DocKey, string>;
  tab: Record<DocKey, string>;
  nav: string;
  toc: string;
  effective: string;
  skip: string;
  madeBy: string;
  language: string;
  description: (title: string, date: string) => string;
  supportDescription: string;
}

export const UI: Record<LegalLang, UI> = {
  en: {
    brand: 'Clippy',
    name: 'English',
    title: { privacy: 'Privacy Policy', support: 'Support' },
    tab: { privacy: 'Privacy', support: 'Support' },
    nav: 'Legal documents',
    toc: 'On this page',
    effective: 'Last updated',
    skip: 'Skip to content',
    madeBy: 'Made by',
    language: 'Language',
    description: (t, d) => `${t} for Clippy, the clipboard manager for macOS. Last updated ${d}.`,
    supportDescription: 'Help with Clippy, the clipboard manager for macOS: common questions and how to contact us.',
  },
  es: {
    brand: 'Clippy',
    name: 'Español',
    title: { privacy: 'Política de privacidad', support: 'Soporte' },
    tab: { privacy: 'Privacidad', support: 'Soporte' },
    nav: 'Documentos legales',
    toc: 'En esta página',
    effective: 'Última actualización',
    skip: 'Saltar al contenido',
    madeBy: 'Hecho por',
    language: 'Idioma',
    description: (t, d) => `${t} de Clippy, el gestor de portapapeles para macOS. Última actualización: ${d}.`,
    supportDescription: 'Ayuda con Clippy, el gestor de portapapeles para macOS: dudas comunes y cómo contactarnos.',
  },
};

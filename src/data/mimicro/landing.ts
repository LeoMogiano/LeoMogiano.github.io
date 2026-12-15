/**
 * Textos y tiendas de la landing de MiMicro (/mimicro/ y /mimicro/<lang>/), compartidos
 * con la página de enlace compartido (/mimicro/r/) para que la promo sea la misma.
 */
import type { LegalLang } from './i18n';

export const APP_STORE = 'https://apps.apple.com/app/id6840201332';
export const PLAY_STORE = 'https://play.google.com/store/apps/details?id=com.mogiteam.mymicro';

export interface Copy {
  locale: string;
  description: string;
  subtitle: string;
  chips: [string, string, string];
  appStore: string;
  googlePlay: string;
  scan: string;
}
export const COPY: Record<LegalLang, Copy> = {
  es: {
    locale: 'es_BO',
    description: 'Santa Cruz: qué línea tomar, dónde subir y bajar y cuánto caminar. Sin internet, sin cuenta, sin anuncios.',
    subtitle: 'Micros y buses de Santa Cruz',
    chips: ['Sin internet', 'Sin cuenta', 'Sin anuncios'],
    appStore: 'Descargar en el App Store',
    googlePlay: 'Disponible en Google Play',
    scan: 'Escanea con tu teléfono',
  },
  en: {
    locale: 'en_US',
    description: 'Plan Santa Cruz micro trips offline: which line, where to board and exit, how far to walk. No account, no ads.',
    subtitle: 'Micro & bus routes, Santa Cruz',
    chips: ['Works offline', 'No account', 'No ads'],
    appStore: 'Download on the App Store',
    googlePlay: 'Get it on Google Play',
    scan: 'Scan with your phone',
  },
  pt: {
    locale: 'pt_BR',
    description: 'Planeje seus trajetos de micro em Santa Cruz offline: qual linha pegar, onde embarcar e descer e quanto caminhar. Sem conta, sem anúncios.',
    subtitle: 'Rotas de micro e ônibus, Santa Cruz',
    chips: ['Sem internet', 'Sem conta', 'Sem anúncios'],
    appStore: 'Baixar na App Store',
    googlePlay: 'Disponível no Google Play',
    scan: 'Escaneie com seu celular',
  },
  fr: {
    locale: 'fr_FR',
    description: 'Préparez vos trajets en micro à Santa Cruz hors ligne : quelle ligne prendre, où monter et descendre, combien marcher. Sans compte, sans pub.',
    subtitle: 'Itinéraires de micros et bus, Santa Cruz',
    chips: ['Sans internet', 'Sans compte', 'Sans pub'],
    appStore: "Télécharger dans l'App Store",
    googlePlay: 'Disponible sur Google Play',
    scan: 'Scannez avec votre téléphone',
  },
  de: {
    locale: 'de_DE',
    description: 'Plane deine Micro-Fahrten in Santa Cruz offline: welche Linie, wo du ein- und aussteigst und wie weit du laufen musst. Ohne Konto, ohne Werbung.',
    subtitle: 'Micro- und Busrouten, Santa Cruz',
    chips: ['Ohne Internet', 'Ohne Konto', 'Ohne Werbung'],
    appStore: 'Laden im App Store',
    googlePlay: 'Jetzt bei Google Play',
    scan: 'Mit dem Handy scannen',
  },
  it: {
    locale: 'it_IT',
    description: 'Pianifica i tuoi viaggi in micro a Santa Cruz offline: quale linea prendere, dove salire e scendere e quanto camminare. Senza account, senza pubblicità.',
    subtitle: 'Percorsi di micro e bus, Santa Cruz',
    chips: ['Senza internet', 'Senza account', 'Senza pubblicità'],
    appStore: "Scarica dall'App Store",
    googlePlay: 'Scarica su Google Play',
    scan: 'Inquadra con il telefono',
  },
  ja: {
    locale: 'ja_JP',
    description: 'サンタクルスのミクロ移動をオフラインで計画。どの路線に乗り、どこで乗り降りし、どれだけ歩くかがわかります。アカウント不要、広告なし。',
    subtitle: 'サンタクルスのミクロ・バス路線',
    chips: ['オフライン対応', 'アカウント不要', '広告なし'],
    appStore: 'App Storeからダウンロード',
    googlePlay: 'Google Playで手に入れよう',
    scan: 'スマートフォンで読み取り',
  },
  ru: {
    locale: 'ru_RU',
    description: 'Планируйте поездки на микро по Санта-Крусу офлайн: какую линию выбрать, где сесть и выйти и сколько идти пешком. Без аккаунта и рекламы.',
    subtitle: 'Маршруты микро и автобусов, Санта-Крус',
    chips: ['Без интернета', 'Без аккаунта', 'Без рекламы'],
    appStore: 'Загрузите в App Store',
    googlePlay: 'Доступно в Google Play',
    scan: 'Отсканируйте телефоном',
  },
};

/**
 * Marca la plataforma en <html data-platform> (ios | android | desktop). Va inline en el
 * head de la landing y de /mimicro/r/: el CSS la necesita antes de pintar.
 */
export const PLATFORM_JS = `{
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua);
  document.documentElement.dataset.platform = ios ? 'ios' : android ? 'android' : 'desktop';
}`;

/**
 * Idiomas de las páginas legales de MiMicro: los mismos 8 de las apps
 * (Localizable.xcstrings en iOS, values-* en Android). El inglés es la versión
 * que vale; el resto son traducciones de cortesía.
 *
 * El texto legal vive en terms.<lang>.json / privacy.<lang>.json; aquí solo
 * van los textos fijos de la página.
 */
export const LANGS = ['en', 'es', 'pt', 'fr', 'de', 'it', 'ja', 'ru'] as const;
export type LegalLang = (typeof LANGS)[number];
export const DOC_KEYS = ['terms', 'privacy', 'support'] as const;
export type DocKey = (typeof DOC_KEYS)[number];

export interface LegalDoc {
  effective: string;
  intro: string;
  sections: { id: string; title: string; html: string }[];
}

const files = import.meta.glob<LegalDoc>('./*.json', { eager: true, import: 'default' });
export const getDoc = (doc: DocKey, lang: LegalLang): LegalDoc => files[`./${doc}.${lang}.json`];

/** /mimicro/terms/ para inglés (la URL que ya usan las apps), /mimicro/es/terms/ para el resto. */
export const legalPath = (doc: DocKey, lang: LegalLang) => `/mimicro/${lang === 'en' ? '' : `${lang}/`}${doc}/`;

/** Landing de descarga: español en /mimicro/ (la URL corta que se comparte), el resto en /mimicro/<lang>/. */
export const landingPath = (lang: LegalLang) => `/mimicro/${lang === 'es' ? '' : `${lang}/`}`;

/** Enlace compartido de una ruta: /mimicro/r/ en español (el que comparte la app), /mimicro/<lang>/r/ el resto. */
export const sharedPath = (lang: LegalLang) => `/mimicro/${lang === 'es' ? '' : `${lang}/`}r/`;

interface UI {
  /** Nombre de la app como lo muestra el sistema: MiMicro solo en español (CFBundleDisplayName / app_name). */
  brand: string;
  name: string;
  title: Record<DocKey, string>;
  tab: Record<DocKey, string>;
  nav: string;
  toc: string;
  effective: string;
  skip: string;
  askTitle: string;
  askText: string;
  askBtn: string;
  madeBy: string;
  generated: string;
  language: string;
  courtesy: string;
  readEnglish: string;
  description: (title: string, date: string) => string;
  supportDescription: string;
  /** Página de enlace compartido (/mimicro/r/): textos de la tarjeta y de su <head>. */
  share: {
    caption: string;
    /** Etiquetas de las filas Desde/Hasta de la ruta. */
    from: string;
    toLabel: string;
    fallback: string;
    download: string;
    open: string;
    footer: string;
    /** Pie en escritorio: el link se abre en el celular, así que el texto de la app no sirve. */
    footerDesktop: string;
    ogTitle: string;
    ogDescription: string;
  };
}

export const UI: Record<LegalLang, UI> = {
  en: {
    brand: 'MyMicro',
    name: 'English',
    title: { terms: 'Terms & Conditions', privacy: 'Privacy Policy', support: 'Support' },
    tab: { terms: 'Terms', privacy: 'Privacy', support: 'Support' },
    nav: 'Legal documents',
    toc: 'On this page',
    effective: 'Effective',
    skip: 'Skip to content',
    askTitle: 'Questions about this?',
    askText: 'Write to Leonardo Mogiano, who builds MyMicro.',
    askBtn: 'Email us',
    madeBy: 'Made by',
    generated: 'Originally generated with',
    language: 'Language',
    courtesy: '',
    readEnglish: '',
    description: (t, d) => `${t} for MyMicro, the bus app for Santa Cruz de la Sierra. Effective ${d}.`,
    supportDescription: 'Help with MyMicro, the bus app for Santa Cruz de la Sierra: common questions and how to contact us.',
    share: {
      caption: 'Someone shared a route with you',
      from: 'From',
      toLabel: 'To',
      fallback: 'How to get around by micro in Santa Cruz',
      download: 'Download MyMicro',
      open: 'Already have it: open in MyMicro',
      footer: 'Install it and tap the link again to see the route.',
      footerDesktop: 'Open this link on your phone to see the route.',
      ogTitle: 'Someone shared a route with you · MyMicro',
      ogDescription: 'See which micro to take in Santa Cruz de la Sierra.',
    },
  },
  es: {
    brand: 'MiMicro',
    name: 'Español',
    title: { terms: 'Términos y condiciones', privacy: 'Política de privacidad', support: 'Soporte' },
    tab: { terms: 'Términos', privacy: 'Privacidad', support: 'Soporte' },
    nav: 'Documentos legales',
    toc: 'En esta página',
    effective: 'Vigente desde',
    skip: 'Saltar al contenido',
    askTitle: '¿Tienes preguntas?',
    askText: 'Escríbele a Leonardo Mogiano, quien hace MiMicro.',
    askBtn: 'Escríbenos',
    madeBy: 'Hecho por',
    generated: 'Generado originalmente con',
    language: 'Idioma',
    courtesy: 'Traducción de cortesía. Si hay diferencias, prevalece la versión en inglés.',
    readEnglish: 'Ver en inglés',
    description: (t, d) => `${t} de MiMicro, la app de micros de Santa Cruz de la Sierra. Vigente desde el ${d}.`,
    supportDescription: 'Ayuda con MiMicro, la app de micros de Santa Cruz de la Sierra: dudas comunes y cómo contactarnos.',
    share: {
      caption: 'Te compartieron una ruta',
      from: 'Desde',
      toLabel: 'Hasta',
      fallback: 'Cómo llegar en micro en Santa Cruz',
      download: 'Descargar MiMicro',
      open: 'Ya la tengo: abrir en MiMicro',
      footer: 'Instálala y vuelve a tocar el link para ver la ruta.',
      footerDesktop: 'Abre este link en tu celular para ver la ruta.',
      ogTitle: 'Te compartieron una ruta · MiMicro',
      ogDescription: 'Mira qué micro tomar en Santa Cruz de la Sierra.',
    },
  },
  pt: {
    brand: 'MyMicro',
    name: 'Português',
    title: { terms: 'Termos e Condições', privacy: 'Política de Privacidade', support: 'Suporte' },
    tab: { terms: 'Termos', privacy: 'Privacidade', support: 'Suporte' },
    nav: 'Documentos legais',
    toc: 'Nesta página',
    effective: 'Em vigor desde',
    skip: 'Pular para o conteúdo',
    askTitle: 'Dúvidas sobre isto?',
    askText: 'Escreva para Leonardo Mogiano, criador do MyMicro.',
    askBtn: 'Enviar e-mail',
    madeBy: 'Feito por',
    generated: 'Gerado originalmente com',
    language: 'Idioma',
    courtesy: 'Tradução de cortesia. Em caso de divergência, prevalece a versão em inglês.',
    readEnglish: 'Ver em inglês',
    description: (t, d) => `${t} do MyMicro, o app de ônibus de Santa Cruz de la Sierra. Em vigor desde ${d}.`,
    supportDescription: 'Ajuda com o MyMicro, o app de ônibus de Santa Cruz de la Sierra: dúvidas comuns e como falar conosco.',
    share: {
      caption: 'Alguém compartilhou uma rota com você',
      from: 'De',
      toLabel: 'Para',
      fallback: 'Como chegar de micro em Santa Cruz',
      download: 'Baixar o MyMicro',
      open: 'Já tenho: abrir no MyMicro',
      footer: 'Instale e toque no link de novo para ver a rota.',
      footerDesktop: 'Abra este link no seu celular para ver a rota.',
      ogTitle: 'Alguém compartilhou uma rota com você · MyMicro',
      ogDescription: 'Veja qual micro pegar em Santa Cruz de la Sierra.',
    },
  },
  fr: {
    brand: 'MyMicro',
    name: 'Français',
    title: { terms: 'Conditions générales', privacy: 'Politique de confidentialité', support: 'Assistance' },
    tab: { terms: 'Conditions', privacy: 'Vie privée', support: 'Assistance' },
    nav: 'Documents juridiques',
    toc: 'Sur cette page',
    effective: 'En vigueur depuis le',
    skip: 'Aller au contenu',
    askTitle: 'Une question ?',
    askText: 'Écrivez à Leonardo Mogiano, qui développe MyMicro.',
    askBtn: 'Nous écrire',
    madeBy: 'Créé par',
    generated: 'Généré à l’origine avec',
    language: 'Langue',
    courtesy: 'Traduction de courtoisie. En cas de divergence, la version anglaise prévaut.',
    readEnglish: 'Voir en anglais',
    description: (t, d) => `${t} de MyMicro, l’application de bus de Santa Cruz de la Sierra. En vigueur depuis le ${d}.`,
    supportDescription: 'Aide pour MyMicro, l’application de bus de Santa Cruz de la Sierra : questions fréquentes et contact.',
    share: {
      caption: 'On vous a partagé un trajet',
      from: 'De',
      toLabel: 'À',
      fallback: 'Comment aller en micro à Santa Cruz',
      download: 'Télécharger MyMicro',
      open: 'Je l’ai déjà : ouvrir dans MyMicro',
      footer: 'Installez-la, puis touchez à nouveau le lien pour voir le trajet.',
      footerDesktop: 'Ouvrez ce lien sur votre téléphone pour voir le trajet.',
      ogTitle: 'On vous a partagé un trajet · MyMicro',
      ogDescription: 'Découvrez quel micro prendre à Santa Cruz de la Sierra.',
    },
  },
  de: {
    brand: 'MyMicro',
    name: 'Deutsch',
    title: { terms: 'Nutzungsbedingungen', privacy: 'Datenschutzerklärung', support: 'Hilfe' },
    tab: { terms: 'Bedingungen', privacy: 'Datenschutz', support: 'Hilfe' },
    nav: 'Rechtliche Dokumente',
    toc: 'Auf dieser Seite',
    effective: 'Gültig ab',
    skip: 'Zum Inhalt springen',
    askTitle: 'Fragen dazu?',
    askText: 'Schreiben Sie an Leonardo Mogiano, der MyMicro entwickelt.',
    askBtn: 'E-Mail senden',
    madeBy: 'Erstellt von',
    generated: 'Ursprünglich erstellt mit',
    language: 'Sprache',
    courtesy: 'Unverbindliche Übersetzung. Bei Abweichungen gilt die englische Fassung.',
    readEnglish: 'Englische Fassung',
    description: (t, d) => `${t} von MyMicro, der Bus-App für Santa Cruz de la Sierra. Gültig ab ${d}.`,
    supportDescription: 'Hilfe zu MyMicro, der Bus-App für Santa Cruz de la Sierra: häufige Fragen und Kontakt.',
    share: {
      caption: 'Dir wurde eine Route geteilt',
      from: 'Von',
      toLabel: 'Nach',
      fallback: 'So kommst du mit dem Micro durch Santa Cruz',
      download: 'MyMicro laden',
      open: 'Ich habe sie schon: In MyMicro öffnen',
      footer: 'Installiere die App und tippe den Link noch einmal an, um die Route zu sehen.',
      footerDesktop: 'Öffne diesen Link auf deinem Handy, um die Route zu sehen.',
      ogTitle: 'Dir wurde eine Route geteilt · MyMicro',
      ogDescription: 'Sieh nach, welchen Micro du in Santa Cruz de la Sierra nehmen sollst.',
    },
  },
  it: {
    brand: 'MyMicro',
    name: 'Italiano',
    title: { terms: 'Termini e condizioni', privacy: 'Informativa sulla privacy', support: 'Assistenza' },
    tab: { terms: 'Termini', privacy: 'Privacy', support: 'Assistenza' },
    nav: 'Documenti legali',
    toc: 'In questa pagina',
    effective: 'In vigore dal',
    skip: 'Vai al contenuto',
    askTitle: 'Domande?',
    askText: 'Scrivi a Leonardo Mogiano, che sviluppa MyMicro.',
    askBtn: 'Scrivici',
    madeBy: 'Realizzato da',
    generated: 'Generato originariamente con',
    language: 'Lingua',
    courtesy: 'Traduzione di cortesia. In caso di discrepanze prevale la versione inglese.',
    readEnglish: 'Vedi in inglese',
    description: (t, d) => `${t} di MyMicro, l’app degli autobus di Santa Cruz de la Sierra. In vigore dal ${d}.`,
    supportDescription: 'Aiuto per MyMicro, l’app degli autobus di Santa Cruz de la Sierra: domande frequenti e contatti.',
    share: {
      caption: 'Ti hanno condiviso un percorso',
      from: 'Da',
      toLabel: 'A',
      fallback: 'Come spostarsi in micro a Santa Cruz',
      download: 'Scarica MyMicro',
      open: 'Ce l’ho già: apri in MyMicro',
      footer: 'Installala e tocca di nuovo il link per vedere il percorso.',
      footerDesktop: 'Apri questo link sul telefono per vedere il percorso.',
      ogTitle: 'Ti hanno condiviso un percorso · MyMicro',
      ogDescription: 'Scopri quale micro prendere a Santa Cruz de la Sierra.',
    },
  },
  ja: {
    brand: 'MyMicro',
    name: '日本語',
    title: { terms: '利用規約', privacy: 'プライバシーポリシー', support: 'サポート' },
    tab: { terms: '利用規約', privacy: 'プライバシー', support: 'サポート' },
    nav: '法的文書',
    toc: 'このページの内容',
    effective: '施行日',
    skip: '本文へスキップ',
    askTitle: 'ご質問はありますか？',
    askText: 'MyMicro の開発者 Leonardo Mogiano までご連絡ください。',
    askBtn: 'メールで問い合わせる',
    madeBy: '制作',
    generated: '原文の作成ツール：',
    language: '言語',
    courtesy: '参考訳です。内容に相違がある場合は英語版が優先されます。',
    readEnglish: '英語版を見る',
    description: (t, d) => `MyMicro（サンタクルス・デ・ラ・シエラのバスアプリ）の${t}。施行日：${d}。`,
    supportDescription: 'MyMicro（サンタクルス・デ・ラ・シエラのバスアプリ）のサポート：よくある質問とお問い合わせ。',
    share: {
      caption: 'ルートが共有されました',
      from: '出発',
      toLabel: '到着',
      fallback: 'サンタクルスでミクロを使った行き方',
      download: 'MyMicroをダウンロード',
      open: '入手済み：MyMicroで開く',
      footer: 'アプリをインストールしてから、もう一度リンクをタップするとルートが表示されます。',
      footerDesktop: 'ルートを見るには、このリンクをスマートフォンで開いてください。',
      ogTitle: 'ルートが共有されました · MyMicro',
      ogDescription: 'サンタクルス・デ・ラ・シエラで乗るミクロを確認。',
    },
  },
  ru: {
    brand: 'MyMicro',
    name: 'Русский',
    title: { terms: 'Условия использования', privacy: 'Политика конфиденциальности', support: 'Поддержка' },
    tab: { terms: 'Условия', privacy: 'Приватность', support: 'Поддержка' },
    nav: 'Юридические документы',
    toc: 'На этой странице',
    effective: 'Действует с',
    skip: 'Перейти к содержанию',
    askTitle: 'Есть вопросы?',
    askText: 'Напишите Leonardo Mogiano, разработчику MyMicro.',
    askBtn: 'Написать нам',
    madeBy: 'Автор',
    generated: 'Изначально создано с помощью',
    language: 'Язык',
    courtesy: 'Перевод для удобства. При расхождениях преимущественную силу имеет английская версия.',
    readEnglish: 'Английская версия',
    description: (t, d) => `${t} MyMicro — приложения для автобусов Санта-Крус-де-ла-Сьерры. Действует с ${d}.`,
    supportDescription: 'Помощь по MyMicro — приложению для автобусов Санта-Крус-де-ла-Сьерры: частые вопросы и контакты.',
    share: {
      caption: 'Вам отправили маршрут',
      from: 'От',
      toLabel: 'До',
      fallback: 'Как добраться на микро по Санта-Крусу',
      download: 'Скачать MyMicro',
      open: 'Уже установлено: открыть в MyMicro',
      footer: 'Установите приложение и снова нажмите на ссылку, чтобы увидеть маршрут.',
      footerDesktop: 'Откройте эту ссылку на телефоне, чтобы увидеть маршрут.',
      ogTitle: 'Вам отправили маршрут · MyMicro',
      ogDescription: 'Узнайте, на каком микро ехать в Санта-Крус-де-ла-Сьерра.',
    },
  },
};

/** Página de una línea (/mimicro/l/<slug>/): solo español, por eso no entra en UI (que pide los 8 idiomas). */
export const LINE_PAGE = {
  caption: 'Te compartieron un micro',
  sub: 'Recorrido de ida y vuelta',
  footer: 'Instálala y vuelve a tocar el link para ver el recorrido.',
  footerDesktop: 'Abre este link en tu celular para ver el recorrido.',
  ogDescription: 'Mira por dónde pasa este micro en Santa Cruz de la Sierra.',
  /** `name` ya trae el sufijo con mayúscula inicial ("16 Azul"). */
  title: (name: string) => `Línea ${name} · MiMicro`,
};

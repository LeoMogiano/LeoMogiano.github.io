import type { Lang } from './types';

/**
 * Los textos de cada app, por idioma. Viven aparte de src/data/apps.ts porque
 * eso son datos (número, nombre, año, icono) y esto es contenido traducible.
 * La clave es el `num` de la app.
 */
export interface AppCopy {
  tag: string;
  role: string;
  short: string;
  desc: string;
}

export const appCopy: Record<Lang, Record<string, AppCopy>> = {
  es: {
    '01': {
      tag: "Fintech · Flutter",
      role: "Tech Lead",
      short: "Wallet con IA, cashback y compras. Arquitectura modular y pagos en tiempo real.",
      desc: "Wallet fintech con asistente IA, cashback y compras dentro de la app. Trabajé la arquitectura modular, el flujo de pagos y el sistema de diseño.",
    },
    '02': {
      tag: "Wallet · Flutter",
      role: "Mobile Dev",
      short: "Validación de documentos con la sensación de un pase del Wallet de iOS.",
      desc: "Validación de documentos con la fluidez de un pase del Wallet de iOS: escaneo, verificación y credenciales que viven en el teléfono.",
    },
    '03': {
      tag: "Eventos · Swift/Kotlin",
      role: "Mobile Dev",
      short: "Control de acceso para eventos corporativos: QR, aforo y staff en vivo.",
      desc: "Herramienta interna, nativa en Swift y Kotlin, para control de acceso en eventos corporativos. Lectura de QR offline, aforo en vivo y roles de staff.",
    },
    '04': {
      tag: "Financiera · Flutter",
      role: "Mobile Dev",
      short: "App de la financiera digital: onboarding, créditos y pagos.",
      desc: "App de la financiera digital Presto: onboarding con validación de identidad, solicitud de créditos y pagos.",
    },
    '05': {
      tag: "Movilidad · Swift/Kotlin",
      role: "Solo dev",
      short: "Rutas de micro en Santa Cruz de la Sierra: de A a B con transbordos y caminata.",
      desc: "App nativa en Swift y Kotlin para moverse en micro por Santa Cruz de la Sierra: rutas de punto a punto, recorrido de cada línea en el mapa y widgets. Proyecto propio en App Store y Play Store, en 8 idiomas.",
    },
  },
  en: {
    '01': {
      tag: "Fintech · Flutter",
      role: "Tech Lead",
      short: "AI wallet with cashback and in-app shopping. Modular architecture, real-time payments.",
      desc: "Fintech wallet with an AI assistant, cashback and in-app shopping. I owned the modular architecture, the payments flow and the design system.",
    },
    '02': {
      tag: "Wallet · Flutter",
      role: "Mobile Dev",
      short: "Document validation that feels like an iOS Wallet pass.",
      desc: "Document validation with the fluidity of an iOS Wallet pass: scanning, verification and credentials that live on the phone.",
    },
    '03': {
      tag: "Events · Swift/Kotlin",
      role: "Mobile Dev",
      short: "Access control for corporate events: QR, capacity and live staff.",
      desc: "Internal tool, native in Swift and Kotlin, for access control at corporate events. Offline QR scanning, live capacity and staff roles.",
    },
    '04': {
      tag: "Lending · Flutter",
      role: "Mobile Dev",
      short: "The digital lender's app: onboarding, loans and payments.",
      desc: "App for the digital lender Presto: onboarding with identity validation, loan requests and payments.",
    },
    '05': {
      tag: "Mobility · Swift/Kotlin",
      role: "Solo dev",
      short: "Bus routes for Santa Cruz de la Sierra: A to B with transfers and walking.",
      desc: "Native Swift and Kotlin app for getting around Santa Cruz de la Sierra by bus: point-to-point routes, every line drawn on the map, and widgets. Personal project on the App Store and Play Store, in 8 languages.",
    },
  },
  ja: {
    '01': {
      tag: "フィンテック · Flutter",
      role: "テックリード",
      short: "AI搭載ウォレット。キャッシュバック、アプリ内ショッピング、リアルタイム決済。",
      desc: "AIアシスタント、キャッシュバック、アプリ内ショッピングを備えたフィンテックウォレット。モジュラーアーキテクチャ、決済フロー、デザインシステムを担当。",
    },
    '02': {
      tag: "ウォレット · Flutter",
      role: "モバイル開発",
      short: "iOSウォレットのパスのような感覚の書類認証。",
      desc: "iOSウォレットのパスのような滑らかさで書類を認証。スキャン、検証、そして端末の中に収まるクレデンシャル。",
    },
    '03': {
      tag: "イベント · Swift/Kotlin",
      role: "モバイル開発",
      short: "法人イベントの入場管理:QR、入場者数、スタッフ権限。",
      desc: "SwiftとKotlinによるネイティブの社内ツール。法人イベント向け入場管理、オフラインQR読み取り、リアルタイムの入場者数、スタッフ権限の管理。",
    },
    '04': {
      tag: "金融 · Flutter",
      role: "モバイル開発",
      short: "デジタル金融アプリ：オンボーディング、ローン、支払い。",
      desc: "デジタル金融サービス Presto のアプリ。本人確認付きオンボーディング、ローン申請、支払い。",
    },
    '05': {
      tag: "モビリティ · Swift/Kotlin",
      role: "個人開発",
      short: "サンタクルス・デ・ラ・シエラのバス経路検索：乗り換えと徒歩を含めて A から B へ。",
      desc: "サンタクルス・デ・ラ・シエラをバスで移動するための Swift と Kotlin のネイティブアプリ。地点間の経路検索、各路線の地図表示、ウィジェット。App Store と Play Store で公開中の個人プロジェクト、8 言語対応。",
    },
  },
};

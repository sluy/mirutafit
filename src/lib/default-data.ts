import bookManuscript from "./book-manuscript.json";

export interface SiteConfigData {
  id: string;
  maintenanceMode: boolean;
  brandTagline: string;
  allowPdfDownload: boolean;
  enablePagoMovil: boolean;
  enableTransferencia: boolean;
  enableBinance: boolean;
  enablePaypal: boolean;
  bookTitle: string;
  bookSubtitle: string;
  bookPriceUsd: number;
  bookRegularPriceUsd: number;
  bookPagesCount: number;
  bcvRateVes: number;
  autoFetchBcv: boolean;
  pagoMovilBank: string;
  pagoMovilPhone: string;
  pagoMovilCedula: string;
  transferBank: string;
  transferAccountNumber: string;
  transferHolder: string;
  transferCedula: string;
  bankTransferDetails: string;
  binancePayId: string;
  binanceUsdtAddress: string;
  youtubeUrl: string;
  tiktokUrl: string;
  instagramUrl: string;
  subscribersLabel: string;
  sponsorsEmail: string;
}

export interface BookChapterData {
  id: string;
  number: number;
  slug: string;
  partTitle: string;
  title: string;
  subtitle: string | null;
  content: string;
  readingMinutes: number;
  isFreePreview: boolean;
  isPublished: boolean;
}

export const DEFAULT_SITE_CONFIG: SiteConfigData = {
  id: "main",
  maintenanceMode: true,
  brandTagline: "Empieza con lo que tienes",
  allowPdfDownload: false,
  enablePagoMovil: true,
  enableTransferencia: true,
  enableBinance: true,
  enablePaypal: false,
  bookTitle: "DEJAR DE ESPERAR",
  bookSubtitle:
    "Empieza con lo que tienes, construye la vida que quieres",
  bookPriceUsd: 7.99,
  bookRegularPriceUsd: 12.99,
  bookPagesCount: 300,
  bcvRateVes: 78.5,
  autoFetchBcv: true,
  pagoMovilBank: "0102 · Banco de Venezuela",
  pagoMovilPhone: "0412-0000000",
  pagoMovilCedula: "V-00.000.000",
  transferBank: "0102 · Banco de Venezuela (Corriente)",
  transferAccountNumber: "01020000000000000000",
  transferHolder: "MiRutaFit",
  transferCedula: "V-00.000.000",
  bankTransferDetails: "",
  binancePayId: "mirutafit@binance (configurable en /admin)",
  binanceUsdtAddress: "USDT Red TRC20 / Binance Pay ID",
  youtubeUrl: "https://www.youtube.com/@MiRutaFit",
  tiktokUrl: "https://www.tiktok.com/@mirutafit",
  instagramUrl: "https://www.instagram.com/mirutafit.oficial",
  subscribersLabel: "+27.6K",
  sponsorsEmail: "hola@mirutafit.com",
};

export const DEFAULT_CHAPTERS: BookChapterData[] =
  bookManuscript as BookChapterData[];

export const FREE_GUIDE_SECTIONS = [
  {
    number: "01",
    title: "El déficit calórico explicado en cristiano (sin terrorismo nutricional)",
    summary:
      "No engordas por un alimento 'prohibido' ni adelgazas por un alimento 'mágico'. Todo parte del balance de energía sostenido en el tiempo, adaptado a tu realidad.",
    bullets: [
      "Tu cuerpo gasta energía solo por existir (TMB) + moverte en tu día a día.",
      "Un déficit moderado (300 a 500 kcal menos de lo que gastas) te permite perder grasa sin vivir de mal humor ni perder músculo.",
      "Si recortas demasiado de golpe, tu energía cae al piso y el rebote te espera a la vuelta.",
    ],
  },
  {
    number: "02",
    title: "Cómo yo estructuro mis platos sin vivir esclavo de una balanza",
    summary:
      "En mi proceso usé herramientas como keto y control de porciones, pero siempre como vehículos para estar saciado, no como religión.",
    bullets: [
      "Prioriza proteína real en cada comida: es lo que cuida tu masa muscular y apaga el hambre ansiosa.",
      "Usa grasas saludables y vegetales reales que te den volumen y saciedad.",
      "Toma agua de verdad (muchas veces lo que llamas ansiedad a las 4 pm es deshidratación y cansancio).",
    ],
  },
  {
    number: "03",
    title: "Qué hacer el día que te sales del plan",
    summary:
      "Un día fuera de tu rutina no arruina 3 meses de trabajo; lo que lo arruina es decir 'ya perdí la semana, sigo el lunes'.",
    bullets: [
      "Cero castigos al día siguiente: ni ayunos por culpa ni dos horas extra de cardio por remordimiento.",
      "Retoma en tu siguiente comida normal, como si hubieras doblado mal una esquina y simplemente corriges la ruta.",
      "Mide tu progreso por tendencias de semanas y cómo te queda la ropa, jamás por el peso aislado de una mañana.",
    ],
  },
];

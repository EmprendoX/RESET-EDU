import { DICTIONARIES, getI18n, type Lang } from '@/i18n';

/**
 * Marca de la academia. Cada academia hecha con esta plantilla define su
 * nombre, logo, textos de portada y color con variables de entorno (Netlify);
 * si no se definen, se usan los valores de RexSite Academy.
 *
 *   VITE_ACADEMY_NAME          Nombre visible (título de la pestaña, encabezados)
 *   VITE_ACADEMY_LOGO_URL      Logo de la portada (URL https o ruta en /public)
 *   VITE_ACADEMY_DESCRIPTION   Descripción corta (buscadores y redes)
 *   VITE_ACADEMY_HERO_TITLE    Título grande de la portada
 *   VITE_ACADEMY_HERO_SUBTITLE Frase debajo del título
 *   VITE_ACADEMY_HERO_BODY     Párrafo de apoyo
 *   VITE_ACADEMY_COLOR         Color principal en hex, p. ej. #0f766e
 *   VITE_ACADEMY_CONTACT_URL   Para pedir acceso a cursos de pago: enlace de
 *                              WhatsApp (https://wa.me/52…), mailto: o una página
 *   VITE_ACADEMY_CURRENCY      Moneda de los precios (MXN por defecto)
 *
 * Los cuatro textos (DESCRIPTION, HERO_TITLE, HERO_SUBTITLE, HERO_BODY) son
 * los de la versión en español. Para la versión en inglés se agrega `_EN`,
 * p. ej. VITE_ACADEMY_HERO_TITLE_EN. Si una academia pone su texto en
 * español pero no el `_EN`, en inglés se muestra el de español (mejor su
 * propio texto que el de RexSite Academy).
 */

function text(raw: unknown, fallback: string): string {
  const t = typeof raw === 'string' ? raw.trim() : '';
  return t || fallback;
}

/** Acepta #rgb o #rrggbb; devuelve [r, g, b] o null. */
export function parseHexColor(raw: unknown): [number, number, number] | null {
  if (typeof raw !== 'string') return null;
  const m = raw.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  let hex = m[1]!;
  if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
  const n = Number.parseInt(hex, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const env = import.meta.env;

export const brand = {
  name: text(env.VITE_ACADEMY_NAME, 'RexSite Academy'),
  logoUrl: text(env.VITE_ACADEMY_LOGO_URL, '/brand/rexsite-logo.png'),
  color: parseHexColor(env.VITE_ACADEMY_COLOR),
  contactUrl: safeContactUrl(env.VITE_ACADEMY_CONTACT_URL),
  currency: /^[A-Z]{3}$/.test(text(env.VITE_ACADEMY_CURRENCY, ''))
    ? text(env.VITE_ACADEMY_CURRENCY, 'MXN')
    : 'MXN',
} as const;

export interface BrandTexts {
  description: string;
  heroTitle: string;
  heroSubtitle: string;
  heroBody: string;
}

// Escritas completas para que Vite las reemplace al compilar.
const CUSTOM_TEXTS: Record<Lang, Record<keyof BrandTexts, unknown>> = {
  es: {
    description: env.VITE_ACADEMY_DESCRIPTION,
    heroTitle: env.VITE_ACADEMY_HERO_TITLE,
    heroSubtitle: env.VITE_ACADEMY_HERO_SUBTITLE,
    heroBody: env.VITE_ACADEMY_HERO_BODY,
  },
  en: {
    description: env.VITE_ACADEMY_DESCRIPTION_EN,
    heroTitle: env.VITE_ACADEMY_HERO_TITLE_EN,
    heroSubtitle: env.VITE_ACADEMY_HERO_SUBTITLE_EN,
    heroBody: env.VITE_ACADEMY_HERO_BODY_EN,
  },
};

/** Textos de portada de la academia en el idioma pedido. */
export function getBrandTexts(lang: Lang): BrandTexts {
  const keys: Array<keyof BrandTexts> = [
    'description',
    'heroTitle',
    'heroSubtitle',
    'heroBody',
  ];
  const out = {} as BrandTexts;
  for (const k of keys) {
    const own = text(CUSTOM_TEXTS[lang][k], '');
    const spanish = text(CUSTOM_TEXTS.es[k], '');
    out[k] = own || spanish || DICTIONARIES[lang].brand[k];
  }
  return out;
}

/** Solo https: o mailto:; cualquier otra cosa se ignora. */
function safeContactUrl(raw: unknown): string | null {
  const t = typeof raw === 'string' ? raw.trim() : '';
  if (!t) return null;
  try {
    const u = new URL(t);
    return u.protocol === 'https:' || u.protocol === 'mailto:' ? u.toString() : null;
  } catch {
    return null;
  }
}

/**
 * Enlace para pedir acceso a un curso. En WhatsApp y correo deja el mensaje
 * escrito con el nombre del curso.
 */
export function buildAccessRequestUrl(courseTitle: string): string | null {
  if (!brand.contactUrl) return null;
  const { t } = getI18n();
  const message = t.access.requestMessage(courseTitle);
  const u = new URL(brand.contactUrl);
  if (u.protocol === 'mailto:') {
    u.searchParams.set('subject', t.access.requestSubject(courseTitle));
    return u.toString();
  }
  if (u.hostname === 'wa.me' || u.hostname.endsWith('whatsapp.com')) {
    u.searchParams.set('text', message);
  }
  return u.toString();
}

/** Precio con formato de moneda, p. ej. "$1,500.00 MXN". */
export function formatPrice(value: number): string {
  try {
    const formatted = new Intl.NumberFormat(getI18n().locale, {
      style: 'currency',
      currency: brand.currency,
      currencyDisplay: 'narrowSymbol',
    }).format(value);
    return `${formatted} ${brand.currency}`;
  } catch {
    return `${value} ${brand.currency}`;
  }
}

const SHADES: Array<[shade: number, mix: number, toward: 'white' | 'black']> = [
  [50, 0.92, 'white'],
  [100, 0.84, 'white'],
  [200, 0.7, 'white'],
  [300, 0.52, 'white'],
  [400, 0.32, 'white'],
  [500, 0.14, 'white'],
  [600, 0, 'white'],
  [700, 0.12, 'black'],
  [800, 0.26, 'black'],
  [900, 0.4, 'black'],
  [950, 0.58, 'black'],
];

/** Escala 50–950 a partir del color principal (que queda como 600). */
export function buildBrandPalette(
  base: [number, number, number],
): Record<number, [number, number, number]> {
  const out: Record<number, [number, number, number]> = {};
  for (const [shade, mix, toward] of SHADES) {
    const target = toward === 'white' ? 255 : 0;
    out[shade] = base.map((c) => Math.round(c + (target - c) * mix)) as [
      number,
      number,
      number,
    ];
  }
  return out;
}

/** Aplica el color de la academia (si hay) a las variables CSS `--brand-*`. */
export function applyBrandTheme(): void {
  if (typeof document === 'undefined' || !brand.color) return;
  const root = document.documentElement;
  const palette = buildBrandPalette(brand.color);
  for (const [shade, rgb] of Object.entries(palette)) {
    root.style.setProperty(`--brand-${shade}`, rgb.join(' '));
  }
  const [r, g, b] = brand.color;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', `rgb(${r}, ${g}, ${b})`);
}

/**
 * Marca de la academia. Cada academia hecha con esta plantilla define su
 * nombre, logo, textos de portada y color con variables de entorno (Netlify);
 * si no se definen, se usan los valores de RESET EDU.
 *
 *   VITE_ACADEMY_NAME          Nombre visible (título de la pestaña, encabezados)
 *   VITE_ACADEMY_LOGO_URL      Logo de la portada (URL https o ruta en /public)
 *   VITE_ACADEMY_DESCRIPTION   Descripción corta (buscadores y redes)
 *   VITE_ACADEMY_HERO_TITLE    Título grande de la portada
 *   VITE_ACADEMY_HERO_SUBTITLE Frase debajo del título
 *   VITE_ACADEMY_HERO_BODY     Párrafo de apoyo
 *   VITE_ACADEMY_COLOR         Color principal en hex, p. ej. #0f766e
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
  name: text(env.VITE_ACADEMY_NAME, 'RESET EDU'),
  logoUrl: text(env.VITE_ACADEMY_LOGO_URL, '/Logot_Reset_Order.png'),
  description: text(
    env.VITE_ACADEMY_DESCRIPTION,
    'Cursos prácticos con exámenes, apuntes y un mentor IA que te acompaña en cada lección.',
  ),
  heroTitle: text(env.VITE_ACADEMY_HERO_TITLE, 'Resetea la forma en la que aprendes.'),
  heroSubtitle: text(
    env.VITE_ACADEMY_HERO_SUBTITLE,
    'Ordena tus ideas, enfoca tu energía y convierte cada curso en un plan de acción real.',
  ),
  heroBody: text(
    env.VITE_ACADEMY_HERO_BODY,
    'Cursos prácticos, herramientas simples y un mentor IA que te ayuda a entender, aplicar y avanzar paso a paso en tus proyectos.',
  ),
  color: parseHexColor(env.VITE_ACADEMY_COLOR),
} as const;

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

/**
 * Convierte lo que escribe el admin en el campo de precio a número.
 *
 * Acepta formatos habituales en México: "1500", "1,500", "1,500.50", "$1,500",
 * "1500 MXN". La coma se trata como separador de miles (no como decimal).
 * Devuelve `undefined` si el texto está vacío o no es un número positivo.
 */
export function parsePriceInput(raw: string): number | undefined {
  const cleaned = raw
    .trim()
    .replace(/mxn|usd|\$/gi, '')
    .replace(/[\s,]/g, '');
  if (!cleaned) return undefined;
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return undefined;
  const n = Number(cleaned);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

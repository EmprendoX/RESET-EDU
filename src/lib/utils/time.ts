import { getI18n } from '@/i18n';

export function nowIso(): string {
  return new Date().toISOString();
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function randomDelay(min = 200, max = 500): Promise<void> {
  const ms = Math.floor(min + Math.random() * (max - min));
  return delay(ms);
}

/** "Hace 5 min", en el idioma de la página. */
export function timeAgo(iso: string): string {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return '';
  const { t, locale } = getI18n();
  const diffSec = Math.max(0, (Date.now() - ts) / 1000);
  if (diffSec < 60) return t.time.justNow;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return t.time.minutesAgo(diffMin);
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return t.time.hoursAgo(diffH);
  const diffD = Math.floor(diffH / 24);
  if (diffD < 7) return t.time.daysAgo(diffD);
  return new Date(iso).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
  });
}

export function uid(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const time = Date.now().toString(36);
  return `${prefix}_${time}_${rand}`;
}

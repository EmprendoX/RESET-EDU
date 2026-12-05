import { Film } from 'lucide-react';
import type { Lesson } from '@/types/lesson';
import { FileErrorState } from '@/components/common/FileErrorState';
import { cn } from '@/lib/utils/cn';
import { useI18n } from '@/i18n';

interface Props {
  lesson: Lesson;
  embedded?: boolean;
}

export function VideoLessonPlayer({ lesson, embedded }: Props) {
  const { t } = useI18n();
  const url = lesson.video_url;
  if (!url) {
    return (
      <FileErrorState
        title={t.viewers.videoUnavailable}
        description={t.viewers.videoMissing}
      />
    );
  }

  const embedUrl = toEmbedUrl(url);
  if (!embedUrl) {
    return (
      <FileErrorState
        title={t.viewers.videoUnsupported}
        description={t.viewers.videoUnsupportedDescription}
        fallbackUrl={url}
      />
    );
  }

  const vertical = isVerticalVideo(url);
  const frame = (
    // Video vertical (YouTube Shorts): angosto y centrado, no estirado a lo ancho.
    <div className={cn('w-full', vertical && 'mx-auto max-w-[360px]')}>
      <div
        className="relative w-full"
        style={{ aspectRatio: vertical ? '9 / 16' : '16 / 9' }}
      >
        <iframe
          title={t.viewers.videoFrameTitle(lesson.title)}
          src={embedUrl}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    </div>
  );

  if (embedded) {
    // Dentro de una lección con varias partes: solo el video, a su alto
    // completo (título y descripción ya van arriba de la página).
    return (
      <div
        className={cn(
          'w-full shrink-0 overflow-hidden rounded-2xl bg-slate-900 shadow-sm',
          vertical && 'mx-auto max-w-[360px]',
        )}
      >
        {frame}
      </div>
    );
  }

  return (
    <div className="scrollbar-thin flex h-full min-h-0 flex-col overflow-y-auto bg-slate-900">
      <div className="flex items-center gap-2 px-4 py-2.5 text-xs text-slate-200">
        <Film className="h-3.5 w-3.5 text-slate-300" aria-hidden />
        <span className="font-medium">{lesson.title}</span>
      </div>
      {frame}
      {lesson.description ? (
        <div className="bg-slate-900 px-4 py-3 text-sm text-slate-200">
          {lesson.description}
        </div>
      ) : null}
    </div>
  );
}

/** YouTube Shorts se graban en vertical. */
function isVerticalVideo(raw: string): boolean {
  try {
    const u = new URL(raw);
    return (
      u.hostname.replace(/^www\./, '').endsWith('youtube.com') &&
      u.pathname.startsWith('/shorts/')
    );
  } catch {
    return false;
  }
}

function toEmbedUrl(raw: string): string | null {
  try {
    const u = new URL(raw);
    const host = u.hostname.replace(/^www\./, '');

    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      const path = u.pathname;
      if (path.startsWith('/embed/')) {
        const cleanHost = host.endsWith('youtube-nocookie.com')
          ? host
          : 'www.youtube-nocookie.com';
        return `https://${cleanHost}${path}${u.search}`;
      }
      // youtube.com/shorts/ID y youtube.com/live/ID
      const short = path.match(/^\/(?:shorts|live)\/([A-Za-z0-9_-]+)/);
      if (short?.[1]) {
        return `https://www.youtube-nocookie.com/embed/${short[1]}`;
      }
      const id = u.searchParams.get('v');
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host === 'vimeo.com' || host.endsWith('vimeo.com')) {
      if (host === 'player.vimeo.com') return raw;
      // vimeo.com/ID, vimeo.com/ID/HASH (no listado), vimeo.com/ID?h=HASH,
      // vimeo.com/channels/x/ID, vimeo.com/manage/videos/ID/HASH…
      const segments = u.pathname.split('/').filter(Boolean);
      const idIdx = segments.findIndex((s) => /^\d+$/.test(s));
      if (idIdx < 0) return null;
      const id = segments[idIdx];
      const pathHash = segments[idIdx + 1];
      const hash =
        u.searchParams.get('h') ??
        (pathHash && /^[a-zA-Z0-9]+$/.test(pathHash) ? pathHash : null);
      return hash
        ? `https://player.vimeo.com/video/${id}?h=${encodeURIComponent(hash)}`
        : `https://player.vimeo.com/video/${id}`;
    }
    if (
      host.endsWith('mediadelivery.net') ||
      host.endsWith('cloudflarestream.com') ||
      host.endsWith('videodelivery.net')
    ) {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

import { Check, Circle, Lock, Play } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useI18n } from '@/i18n';

export type LessonStatusVisual =
  | 'completed'
  | 'current'
  | 'pending'
  | 'locked';

interface Props {
  status: LessonStatusVisual;
  className?: string;
  ariaLabel?: string;
}

const STATUS_CLASSES: Record<LessonStatusVisual, string> = {
  completed: 'border-emerald-200 bg-emerald-50 text-emerald-600',
  current: 'border-brand-200 bg-brand-50 text-brand-600',
  pending: 'border-slate-200 bg-white text-slate-400',
  locked: 'border-slate-200 bg-slate-50 text-slate-400',
};

export function LessonStatusBadge({ status, className, ariaLabel }: Props) {
  const { t } = useI18n();
  return (
    <span
      role="img"
      aria-label={ariaLabel ?? t.classroom.lessonStatus[status]}
      className={cn(
        'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
        STATUS_CLASSES[status],
        className,
      )}
    >
      {status === 'completed' ? (
        <Check className="h-3 w-3" aria-hidden />
      ) : status === 'current' ? (
        <Play className="h-2.5 w-2.5 fill-current" aria-hidden />
      ) : status === 'locked' ? (
        <Lock className="h-3 w-3" aria-hidden />
      ) : (
        <Circle className="h-2.5 w-2.5" aria-hidden />
      )}
    </span>
  );
}

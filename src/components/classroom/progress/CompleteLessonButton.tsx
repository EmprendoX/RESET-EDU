import { Check, CheckCircle2, ListChecks } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useI18n } from '@/i18n';

interface Props {
  isCompleted: boolean;
  isPending?: boolean;
  onComplete: () => void;
  size?: 'sm' | 'md';
  hideLabelOnMobile?: boolean;
  /** Lección de examen: se completa al aprobar, no a mano. */
  requiresQuiz?: boolean;
}

export function CompleteLessonButton({
  isCompleted,
  isPending,
  onComplete,
  size = 'md',
  hideLabelOnMobile,
  requiresQuiz,
}: Props) {
  const { t } = useI18n();
  if (isCompleted) {
    return (
      <Button
        variant="outline"
        size={size}
        disabled
        leftIcon={<CheckCircle2 className="h-4 w-4 text-emerald-600" />}
      >
        <span className={hideLabelOnMobile ? 'hidden md:inline' : undefined}>
          {t.classroom.lessonCompleted}
        </span>
      </Button>
    );
  }
  if (requiresQuiz) {
    return (
      <Button
        variant="outline"
        size={size}
        disabled
        title={t.classroom.passQuizHint}
        leftIcon={<ListChecks className="h-4 w-4" />}
      >
        <span className={hideLabelOnMobile ? 'hidden md:inline' : undefined}>
          {t.classroom.passQuiz}
        </span>
      </Button>
    );
  }
  return (
    <Button
      variant="secondary"
      size={size}
      onClick={onComplete}
      loading={isPending}
      leftIcon={<Check className="h-4 w-4" />}
    >
      <span className={hideLabelOnMobile ? 'hidden md:inline' : undefined}>
        {t.classroom.markComplete}
      </span>
    </Button>
  );
}

import {
  Briefcase,
  ClipboardList,
  FileText,
  GraduationCap,
  HelpCircle,
  Target,
} from 'lucide-react';
import type { MentorMode } from '@/types/ai';
import { cn } from '@/lib/utils/cn';
import { useI18n } from '@/i18n';

interface Props {
  onPick: (params: { mode: MentorMode; prompt: string }) => void;
  disabled?: boolean;
  className?: string;
}

const ACTIONS: Array<{
  mode: Exclude<MentorMode, 'qna'>;
  Icon: typeof GraduationCap;
}> = [
  { mode: 'class', Icon: GraduationCap },
  { mode: 'summary', Icon: FileText },
  { mode: 'business_application', Icon: Briefcase },
  { mode: 'exercise', Icon: Target },
  { mode: 'action_plan', Icon: ClipboardList },
  { mode: 'evaluation', Icon: HelpCircle },
];

export function AIQuickActions({ onPick, disabled, className }: Props) {
  const { t } = useI18n();
  return (
    <div
      className={cn(
        'scrollbar-thin -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1',
        className,
      )}
    >
      {ACTIONS.map(({ mode, Icon }) => (
        <button
          key={mode}
          type="button"
          onClick={() =>
            onPick({ mode, prompt: t.mentor.quickActions[mode].prompt })
          }
          disabled={disabled}
          className="focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-full border border-ai-200 bg-ai-50 px-3 py-1.5 text-xs font-medium text-ai-700 transition hover:bg-ai-100 disabled:opacity-60"
        >
          <Icon className="h-3.5 w-3.5" aria-hidden />
          {t.mentor.quickActions[mode].label}
        </button>
      ))}
    </div>
  );
}

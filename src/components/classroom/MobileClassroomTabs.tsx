import { BookOpen, ListTree, NotebookPen, Sparkles } from 'lucide-react';
import type { MobileTab } from '@/types/classroom';
import { cn } from '@/lib/utils/cn';
import { useI18n } from '@/i18n';

interface Props {
  active: MobileTab;
  onChange: (tab: MobileTab) => void;
  className?: string;
}

const TABS: Array<{ id: MobileTab; Icon: typeof BookOpen }> = [
  { id: 'content', Icon: BookOpen },
  { id: 'syllabus', Icon: ListTree },
  { id: 'notes', Icon: NotebookPen },
  { id: 'mentor', Icon: Sparkles },
];

export function MobileClassroomTabs({ active, onChange, className }: Props) {
  const { t } = useI18n();
  return (
    <nav
      role="tablist"
      aria-label={t.classroom.sectionsAria}
      className={cn(
        'sticky bottom-0 z-30 grid grid-cols-4 border-t border-slate-200 bg-white/95 backdrop-blur',
        className,
      )}
    >
      {TABS.map(({ id, Icon }) => {
        const isActive = id === active;
        return (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={isActive}
            aria-controls={`tabpanel-${id}`}
            onClick={() => onChange(id)}
            className={cn(
              'focus-ring flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition',
              isActive
                ? 'text-brand-600'
                : 'text-slate-500 hover:text-slate-800',
            )}
          >
            <Icon
              className={cn(
                'h-4 w-4',
                isActive ? 'text-brand-600' : 'text-slate-400',
              )}
              aria-hidden
            />
            <span>{t.classroom.tabs[id]}</span>
          </button>
        );
      })}
    </nav>
  );
}

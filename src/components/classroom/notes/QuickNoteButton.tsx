import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useI18n } from '@/i18n';

interface Props {
  onClick: () => void;
  disabled?: boolean;
}

export function QuickNoteButton({ onClick, disabled }: Props) {
  const { t } = useI18n();
  return (
    <Button
      variant="primary"
      size="sm"
      onClick={onClick}
      disabled={disabled}
      leftIcon={<Plus className="h-4 w-4" />}
    >
      {t.notes.newNote}
    </Button>
  );
}

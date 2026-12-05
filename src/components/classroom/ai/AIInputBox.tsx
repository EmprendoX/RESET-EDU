import { useEffect, useRef, useState } from 'react';
import { Mic, Send, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import type { MentorMode } from '@/types/ai';
import { truncate } from '@/lib/utils/format';
import { useI18n } from '@/i18n';

interface Props {
  onSend: (text: string) => void;
  disabled?: boolean;
  initialValue?: string;
  selectedTextPreview?: string;
  onClearSelection?: () => void;
  currentMode?: MentorMode;
}

export function AIInputBox({
  onSend,
  disabled,
  initialValue,
  selectedTextPreview,
  onClearSelection,
  currentMode,
}: Props) {
  const { t, locale } = useI18n();
  const [value, setValue] = useState(initialValue ?? '');
  const taRef = useRef<HTMLTextAreaElement | null>(null);
  const dictationPrefixRef = useRef('');

  const {
    isSupported: isSpeechSupported,
    isListening,
    transcript,
    interimTranscript,
    start: startSpeech,
    stop: stopSpeech,
  } = useSpeechRecognition({ lang: locale });

  useEffect(() => {
    if (initialValue !== undefined) {
      setValue(initialValue);
      taRef.current?.focus();
    }
  }, [initialValue]);

  useEffect(() => {
    if (!isListening) return;
    setValue(
      dictationPrefixRef.current + transcript + interimTranscript,
    );
  }, [interimTranscript, isListening, transcript]);

  function handleMicToggle() {
    if (disabled) return;
    if (isListening) {
      stopSpeech();
      return;
    }
    dictationPrefixRef.current = value;
    startSpeech();
  }

  function handleSend() {
    if (isListening) stopSpeech();
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue('');
  }

  return (
    <div className="border-t border-slate-200 bg-white p-2.5">
      {selectedTextPreview ? (
        <div className="mb-2 flex items-start gap-2 rounded-lg border border-brand-100 bg-brand-50/60 px-2.5 py-1.5 text-xs text-brand-800">
          <span className="font-medium">{t.mentor.selection}</span>
          <span className="line-clamp-2 flex-1">
            {truncate(selectedTextPreview, 200)}
          </span>
          {onClearSelection ? (
            <button
              type="button"
              onClick={onClearSelection}
              aria-label={t.mentor.clearSelection}
              className="focus-ring -mr-1 inline-flex h-5 w-5 items-center justify-center rounded-md text-brand-500 hover:bg-brand-100"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="flex items-end gap-2 rounded-xl border border-slate-200 bg-white p-1.5 focus-within:border-ai-300 focus-within:ring-1 focus-within:ring-ai-200">
        <textarea
          ref={taRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
              e.preventDefault();
              handleSend();
            } else if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          rows={2}
          disabled={disabled || isListening}
          placeholder={t.mentor.placeholder}
          aria-label={t.mentor.inputAria}
          className={cn(
            'scrollbar-thin max-h-40 min-h-[40px] flex-1 resize-none border-0 bg-transparent p-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none',
          )}
        />
        {isSpeechSupported ? (
          <Button
            type="button"
            variant={isListening ? 'ai' : 'ghost'}
            size="icon"
            onClick={handleMicToggle}
            disabled={disabled}
            aria-label={
              isListening ? t.mentor.stopDictation : t.mentor.dictate
            }
            aria-pressed={isListening}
            className={cn(isListening && 'animate-pulse')}
          >
            <Mic className="h-4 w-4" aria-hidden />
          </Button>
        ) : null}
        <Button
          variant="ai"
          size="icon"
          onClick={handleSend}
          disabled={disabled || !value.trim()}
          aria-label={t.mentor.send}
        >
          <Send className="h-4 w-4" aria-hidden />
        </Button>
      </div>

      {currentMode ? (
        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-400">
          <Sparkles className="h-3 w-3" aria-hidden />
          {t.mentor.hint(t.mentor.modesShort[currentMode])}
        </p>
      ) : null}
    </div>
  );
}

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';

function stripMarkdownForSpeech(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`+/g, '')
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Voz del idioma pedido (`es-MX`, `en-US`…): primero la exacta, luego cualquiera del idioma. */
function pickVoice(
  voices: ReadonlyArray<SpeechSynthesisVoice>,
  locale: string,
): SpeechSynthesisVoice | null {
  const wanted = locale.toLowerCase();
  const base = wanted.split('-')[0];
  const lang = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace('_', '-');
  const preferred =
    base === 'es' ? ['es-mx', 'es-es', 'es-us'] : base === 'en' ? ['en-us', 'en-gb'] : [];
  return (
    voices.find((v) => lang(v) === wanted) ??
    preferred.map((p) => voices.find((v) => lang(v) === p)).find(Boolean) ??
    voices.find((v) => lang(v).startsWith(base)) ??
    null
  );
}

/** Shared across all `useSpeechSynthesis()` subscribers (multiple message bubbles). */
let speakingIdStore: string | null = null;
const speakingListeners = new Set<() => void>();

function emitSpeaking() {
  speakingListeners.forEach((l) => l());
}

function setSpeakingId(id: string | null) {
  speakingIdStore = id;
  emitSpeaking();
}

function subscribeSpeaking(onChange: () => void) {
  speakingListeners.add(onChange);
  return () => {
    speakingListeners.delete(onChange);
  };
}

function getSpeakingSnapshot() {
  return speakingIdStore;
}

/** Avoid clearing global state when `cancel()` ends a superseded utterance. */
let activeSpeechForId: string | null = null;

export function useSpeechSynthesis() {
  const isSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const speakingId = useSyncExternalStore(
    subscribeSpeaking,
    getSpeakingSnapshot,
    () => null,
  );

  const [voicesTick, setVoicesTick] = useState(0);

  useEffect(() => {
    if (!isSupported) return;
    const synth = window.speechSynthesis;
    const load = () => setVoicesTick((n) => n + 1);
    load();
    synth.addEventListener('voiceschanged', load);
    return () => {
      synth.removeEventListener('voiceschanged', load);
    };
  }, [isSupported]);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    activeSpeechForId = null;
    setSpeakingId(null);
  }, [isSupported]);

  const speak = useCallback(
    (id: string, rawText: string, locale = 'es-MX') => {
      if (!isSupported) return;
      void voicesTick;
      const plain = stripMarkdownForSpeech(rawText);
      if (!plain) return;

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(plain);
      utterance.lang = locale;
      const voice = pickVoice(window.speechSynthesis.getVoices(), locale);
      if (voice) {
        utterance.voice = voice;
      }

      activeSpeechForId = id;
      setSpeakingId(id);

      utterance.onend = () => {
        if (activeSpeechForId === id) {
          activeSpeechForId = null;
          setSpeakingId(null);
        }
      };
      utterance.onerror = () => {
        if (activeSpeechForId === id) {
          activeSpeechForId = null;
          setSpeakingId(null);
        }
      };

      window.speechSynthesis.speak(utterance);
    },
    [isSupported, voicesTick],
  );

  const isSpeaking = speakingId !== null;

  return useMemo(
    () => ({
      isSupported,
      isSpeaking,
      speakingId,
      speak,
      stop,
    }),
    [isSpeaking, isSupported, speak, speakingId, stop],
  );
}

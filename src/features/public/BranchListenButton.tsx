import { Square, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { getIstDateFromDaysAgo } from '@/lib/freshness';
import type { Branch } from '@/lib/types';

export interface BranchListenButtonProps {
  branch: Branch;
}

function normalizeLang(lang: string): string {
  return lang.toLowerCase().replace(/_/g, '-');
}

function findLocalVoice(
  voices: SpeechSynthesisVoice[],
  langPrefix: 'en' | 'hi',
): SpeechSynthesisVoice | undefined {
  const localVoices = voices.filter((voice) => voice.localService === true);
  const preferredLocale = langPrefix === 'hi' ? 'hi-in' : 'en-in';

  const preferredVoice = localVoices.find((voice) => {
    const lang = normalizeLang(voice.lang);
    return lang === preferredLocale || lang.startsWith(`${preferredLocale}-`);
  });

  if (preferredVoice) {
    return preferredVoice;
  }

  return localVoices.find((voice) => {
    const lang = normalizeLang(voice.lang);
    return lang === langPrefix || lang.startsWith(`${langPrefix}-`);
  });
}

export function BranchListenButton({ branch }: BranchListenButtonProps) {
  const { i18n, t } = useTranslation('public');
  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const langPrefix = isHindi ? 'hi' : 'en';

  const synth =
    typeof window !== 'undefined' && 'speechSynthesis' in window
      ? window.speechSynthesis
      : null;

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() =>
    synth ? synth.getVoices() : [],
  );
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (!synth) return;

    const updateVoices = () => {
      setVoices(synth.getVoices());
    };

    updateVoices();

    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', updateVoices);
      return () => {
        synth.removeEventListener('voiceschanged', updateVoices);
      };
    }

    return undefined;
  }, [synth]);

  useEffect(() => {
    return () => {
      synth?.cancel();
      setIsSpeaking(false);
    };
  }, [synth, branch.slug, langPrefix]);

  const localVoice = findLocalVoice(voices, langPrefix);

  if (
    !synth ||
    !localVoice ||
    typeof SpeechSynthesisUtterance === 'undefined'
  ) {
    return null;
  }

  function handleStop() {
    synth?.cancel();
    setIsSpeaking(false);
  }

  function handleListen() {
    if (!synth || !localVoice) return;

    const name = isHindi ? branch.nameHi : branch.name;
    const licences = branch.licenses
      .map((license) => `${license.formType} ${license.licenseNumber}`)
      .join(', ');
    const dutyStatus = branch.pharmacist.onDuty
      ? t('branchLanding.onDuty')
      : t('branchLanding.offDuty');
    const date = getIstDateFromDaysAgo(branch.lastUpdatedDaysAgo);

    const text = t('branchLanding.listenSpeech', {
      name,
      licences,
      pharmacist: branch.pharmacist.name,
      regNo: branch.pharmacist.registrationNumber,
      dutyStatus,
      date,
    });

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = localVoice;
    utterance.lang = localVoice.lang;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    synth.cancel();
    setIsSpeaking(true);
    synth.speak(utterance);
  }

  return (
    <Button
      type="button"
      variant={isSpeaking ? 'secondary' : 'outline'}
      size="sm"
      aria-pressed={isSpeaking}
      onClick={isSpeaking ? handleStop : handleListen}
      className="gap-2"
    >
      {isSpeaking ? (
        <Square className="size-4" aria-hidden="true" />
      ) : (
        <Volume2 className="size-4" aria-hidden="true" />
      )}
      <span>
        {isSpeaking
          ? t('branchLanding.listenStop')
          : t('branchLanding.listenStart')}
      </span>
    </Button>
  );
}

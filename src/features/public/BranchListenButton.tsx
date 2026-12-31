import { Volume2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { getIstDateFromDaysAgo } from '@/lib/freshness';
import type { Branch } from '@/lib/types';

export interface BranchListenButtonProps {
  branch: Branch;
}

function findLocalVoice(
  voices: SpeechSynthesisVoice[],
  langPrefix: 'en' | 'hi',
): SpeechSynthesisVoice | undefined {
  return voices.find(
    (voice) =>
      voice.localService === true &&
      voice.lang.toLowerCase().startsWith(langPrefix),
  );
}

export function BranchListenButton({ branch }: BranchListenButtonProps) {
  const { i18n, t } = useTranslation('public');
  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const langPrefix = isHindi ? 'hi' : 'en';

  const synth =
    typeof window !== 'undefined' && 'speechSynthesis' in window
      ? window.speechSynthesis
      : null;

  const localVoice = synth
    ? findLocalVoice(synth.getVoices(), langPrefix)
    : undefined;

  if (
    !synth ||
    !localVoice ||
    typeof SpeechSynthesisUtterance === 'undefined'
  ) {
    return null;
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

    synth.cancel();
    synth.speak(utterance);
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleListen}
      className="gap-2"
    >
      <Volume2 className="size-4" aria-hidden="true" />
      <span>{t('branchLanding.listenStart')}</span>
    </Button>
  );
}

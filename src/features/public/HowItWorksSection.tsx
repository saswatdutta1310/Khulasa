import { MapPin, Search, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Reveal } from '@/components/motion';
import { Container } from '@/layouts/container';

export function HowItWorksSection() {
  const { t } = useTranslation('public');

  const steps = [
    {
      num: '01',
      icon: Search,
      title: t('branchLanding.howItWorks.steps.searchTitle'),
      body: t('branchLanding.howItWorks.steps.searchBody'),
    },
    {
      num: '02',
      icon: ShieldCheck,
      title: t('branchLanding.howItWorks.steps.verifyTitle'),
      body: t('branchLanding.howItWorks.steps.verifyBody'),
    },
    {
      num: '03',
      icon: MapPin,
      title: t('branchLanding.howItWorks.steps.visitTitle'),
      body: t('branchLanding.howItWorks.steps.visitBody'),
    },
  ];

  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="relative isolate overflow-hidden border-y border-band-line bg-band text-band-fg"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 paper-grid opacity-[0.06]"
      />
      <Container size="wide" className="relative py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <Reveal className="space-y-4 lg:col-span-4">
            <p className="font-mono text-[10px] tracking-[0.18em] text-signal uppercase">
              {t('branchLanding.howItWorks.eyebrow')}
            </p>
            <h2 id="how-it-works-heading" className="display-md text-band-fg">
              {t('branchLanding.howItWorks.heading')}
            </h2>
          </Reveal>

          <ol className="grid gap-x-8 gap-y-10 lg:col-span-8 lg:grid-cols-3">
            {steps.map(({ num, icon: Icon, title, body }, index) => (
              <Reveal key={num} delay={index * 0.08}>
                <li className="space-y-4">
                  <div className="flex items-baseline justify-between gap-3 border-b border-band-line pb-3">
                    <span className="font-display text-4xl font-bold tracking-tight text-band-fg/25">
                      {num}
                    </span>
                    <Icon className="size-4 text-signal" aria-hidden="true" />
                  </div>
                  <h3 className="title font-semibold text-band-fg">{title}</h3>
                  <p className="text-sm leading-relaxed text-band-fg/65">
                    {body}
                  </p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}

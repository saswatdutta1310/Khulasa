import { ArrowLeft, FileText, MapPinOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Reveal } from '@/components/motion';
import { Button } from '@/components/ui/button';
import { SAMPLE_BRANCHES } from '@/data/branches';
import { PublicLayout, Container } from '@/layouts/PublicLayout';

export default function NotFoundPage() {
  const { i18n, t } = useTranslation('public');
  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');

  return (
    <PublicLayout>
      <section className="border-b border-band-line bg-band text-band-fg">
        <Container size="wide" className="space-y-6 py-16 sm:py-20">
          <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-signal uppercase">
            <MapPinOff className="size-3.5" aria-hidden="true" />
            {t('notFound.codeLabel')}
          </p>
          <h1 className="display-xl text-band-fg">{t('notFoundTitle')}</h1>
          <p className="max-w-xl text-sm leading-relaxed text-band-fg/70">
            {t('notFound.description')}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild size="lg" className="bg-signal text-ink">
              <Link to="/">
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>{t('notFound.backToDirectory')}</span>
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-band-line-strong bg-transparent text-band-fg hover:border-band-fg hover:bg-band-fg hover:text-band"
            >
              <Link to="/policies">
                <FileText className="size-4" aria-hidden="true" />
                <span>{t('notFound.viewPolicies')}</span>
              </Link>
            </Button>
          </div>
        </Container>
      </section>

      <Container size="wide" className="py-14">
        <h2 className="font-mono text-[10px] tracking-[0.16em] text-leaf uppercase">
          {t('notFound.sampleBranchesHeading')}
        </h2>
        <ul className="mt-6 grid gap-px overflow-hidden rounded-3xl border border-rule bg-rule sm:grid-cols-2">
          {SAMPLE_BRANCHES.map((branch, index) => (
            <li key={branch.slug} className="bg-card">
              <Reveal delay={index * 0.05} className="h-full">
                <Link
                  to="/"
                  className="group flex h-full flex-col gap-2 p-6 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="title font-semibold tracking-tight transition-colors group-hover:text-leaf">
                    {isHindi ? branch.nameHi : branch.name}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground tabular">
                    {branch.city} · {branch.pincode}
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </PublicLayout>
  );
}

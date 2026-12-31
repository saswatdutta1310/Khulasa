import { ArrowLeft, FileText, Info, UserCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { DateStamp } from '@/components/DateStamp';
import { PageHero } from '@/components/PageHero';
import { Reveal } from '@/components/motion';
import { Button } from '@/components/ui/button';
import { BranchDetailsSections } from '@/features/public/BranchDetailsSections';
import { LicenceCard } from '@/features/public/LicenceCard';
import { PharmacistCard } from '@/features/public/PharmacistCard';
import { useActiveBranch, useBranch } from '@/hooks/useBranch';
import { PublicLayout, Container } from '@/layouts/PublicLayout';

export default function AboutPage() {
  const { i18n, t } = useTranslation('public');
  const { slug } = useParams();
  const { branch: activeBranch } = useActiveBranch();
  const paramBranch = useBranch(slug ?? '');
  const branch = slug ? paramBranch : activeBranch;

  if (!branch) {
    return (
      <PublicLayout>
        <Container className="py-16">
          <section className="space-y-4 rounded-3xl border border-rule bg-card p-8 shadow-card">
            <h1 className="headline">{t('branchLanding.notFoundHeading')}</h1>
            <p className="text-sm text-muted-foreground">
              {t('branchLanding.notFoundBody')}
            </p>
            <Button asChild variant="outline">
              <Link to="/">{t('branchLanding.backToDirectory')}</Link>
            </Button>
          </section>
        </Container>
      </PublicLayout>
    );
  }

  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const branchName = isHindi ? branch.nameHi : branch.name;
  const aboutText = isHindi ? (branch.aboutHi ?? branch.about) : branch.about;

  const facts = [
    {
      label: t('proof.typeLabel'),
      value: t(`branchLanding.type.${branch.type}`),
      mono: false,
    },
    {
      label: t('footer.licenceLabel'),
      value: String(branch.licenses.length),
      mono: true,
    },
    {
      label: t('proof.qualificationLabel'),
      value: branch.pharmacist.qualification,
      mono: false,
    },
    {
      label: t('footer.addressLabel'),
      value: `${branch.city} – ${branch.pincode}`,
      mono: true,
    },
  ];

  return (
    <PublicLayout branchSlug={branch.slug} branchName={branchName}>
      <PageHero
        eyebrow={t('brandSubtitle')}
        title={branchName}
        meta={`${branch.address}, ${branch.city} – ${branch.pincode}`}
        aside={<DateStamp daysAgo={branch.lastUpdatedDaysAgo} size="md" />}
      />

      <Container size="wide" className="space-y-16 py-14">
        {aboutText ? (
          <section
            aria-labelledby="about-heading"
            className="grid gap-10 lg:grid-cols-12"
          >
            <div className="space-y-4 lg:col-span-7">
              <h2
                id="about-heading"
                className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-leaf uppercase"
              >
                <Info className="size-3.5" aria-hidden="true" />
                {t('aboutPage.introHeading')}
              </h2>
              <p className="text-lg leading-relaxed text-pretty">{aboutText}</p>
            </div>

            <Reveal className="lg:col-span-5">
              <dl className="divide-y divide-rule overflow-hidden rounded-3xl border border-rule bg-card shadow-card">
                {facts.map((fact) => (
                  <div
                    key={fact.label}
                    className="flex items-baseline justify-between gap-4 px-6 py-4"
                  >
                    <dt className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                      {fact.label}
                    </dt>
                    <dd
                      className={
                        fact.mono
                          ? 'font-mono text-sm tabular'
                          : 'text-sm font-medium'
                      }
                    >
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </section>
        ) : null}

        <BranchDetailsSections branch={branch} />

        <section className="space-y-6">
          <h2 className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-leaf uppercase">
            <FileText className="size-3.5" aria-hidden="true" />
            {t('proof.heading')}
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            <LicenceCard licenses={branch.licenses} />
            <PharmacistCard pharmacist={branch.pharmacist} />
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <Link to="/">
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              {t('proof.backToOverview')}
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to="/contact">
              <UserCheck className="size-3.5" aria-hidden="true" />
              {t('aboutPage.contactLink')}
            </Link>
          </Button>
        </div>
      </Container>
    </PublicLayout>
  );
}

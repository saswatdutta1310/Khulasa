import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useBranch } from '@/hooks/useBranch';
import { PublicLayout } from '@/layouts/PublicLayout';

export default function AboutPage() {
  const { i18n, t } = useTranslation('public');
  const { slug = '' } = useParams();
  const branch = useBranch(slug);

  if (!branch) {
    return (
      <PublicLayout>
        <section className="space-y-4 rounded-lg border border-border bg-card p-6">
          <h1 className="text-xl font-semibold text-foreground">
            {t('branchLanding.notFoundHeading')}
          </h1>
          <Button asChild variant="outline">
            <Link to="/">{t('branchLanding.backToDirectory')}</Link>
          </Button>
        </section>
      </PublicLayout>
    );
  }

  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');
  const branchName = isHindi ? branch.nameHi : branch.name;
  const aboutText = isHindi ? (branch.aboutHi ?? branch.about) : branch.about;
  const services = isHindi
    ? (branch.servicesHi ?? branch.services ?? [])
    : (branch.services ?? []);

  return (
    <PublicLayout branchSlug={branch.slug} branchName={branchName}>
      <div className="space-y-6">
        <header className="space-y-1 border-b border-border pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {branchName}
          </h1>
          <p className="text-sm text-muted-foreground">
            {branch.address}, {branch.city} – {branch.pincode}
          </p>
        </header>

        {aboutText ? (
          <Card>
            <CardContent className="pt-5 text-sm leading-relaxed text-foreground">
              {aboutText}
            </CardContent>
          </Card>
        ) : null}

        {services.length > 0 ? (
          <Card>
            <CardHeader className="border-b border-border pb-3">
              <CardTitle className="text-base">Services</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-foreground">
                {services.map((service) => (
                  <li key={service}>{service}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ) : null}

        <div>
          <Button asChild variant="outline" size="sm">
            <Link to={`/b/${branch.slug}`}>{t('proof.backToOverview')}</Link>
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
}

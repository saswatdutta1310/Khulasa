import { Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useBranch } from '@/hooks/useBranch';
import { PublicLayout } from '@/layouts/PublicLayout';

export default function ContactPage() {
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

  return (
    <PublicLayout branchSlug={branch.slug} branchName={branchName}>
      <div className="space-y-6">
        <header className="space-y-1 border-b border-border pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {t('proof.enquiryHeading')}
          </h1>
          <p className="text-sm text-muted-foreground">{branchName}</p>
        </header>

        <Card>
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Phone className="size-4 text-primary" aria-hidden="true" />
              <span>{t('proof.phoneLabel')}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-5 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-base font-semibold tabular-nums">
                {branch.phone}
              </span>
              <Badge variant="secondary">
                {t('branchLanding.notForOrders')}
              </Badge>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">
                {t('proof.addressLabel')}
              </p>
              <p className="text-foreground">
                {branch.address}, {branch.city} – {branch.pincode}
              </p>
            </div>
            {branch.grievanceOfficer ? (
              <div className="border-t border-border pt-4">
                <p className="text-xs font-semibold text-foreground">
                  {t('policies.grievanceHeading')}
                </p>
                <p className="mt-1 text-foreground">
                  {branch.grievanceOfficer.name} (
                  {branch.grievanceOfficer.designation})
                </p>
                <p className="font-mono text-xs text-muted-foreground tabular-nums">
                  {branch.grievanceOfficer.phone} ·{' '}
                  {branch.grievanceOfficer.email}
                </p>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <div>
          <Button asChild variant="outline" size="sm">
            <Link to={`/b/${branch.slug}`}>{t('proof.backToOverview')}</Link>
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
}

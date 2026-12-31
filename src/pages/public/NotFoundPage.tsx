import { ArrowLeft, FileText, MapPinOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SAMPLE_BRANCHES } from '@/data/branches';
import { PublicLayout } from '@/layouts/PublicLayout';

export default function NotFoundPage() {
  const { i18n, t } = useTranslation('public');
  const isHindi = (i18n.resolvedLanguage ?? i18n.language).startsWith('hi');

  return (
    <PublicLayout>
      <div className="space-y-6">
        <section className="space-y-4 rounded-lg border border-border bg-card p-6">
          <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            <MapPinOff className="size-4" aria-hidden="true" />
            <span>{t('notFound.codeLabel')}</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {t('notFoundTitle')}
          </h1>

          <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
            {t('notFound.description')}
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Button asChild>
              <Link to="/">
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>{t('notFound.backToDirectory')}</span>
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/policies">
                <FileText className="size-4" aria-hidden="true" />
                <span>{t('notFound.viewPolicies')}</span>
              </Link>
            </Button>
          </div>
        </section>

        <Card>
          <CardHeader className="border-b border-border pb-3">
            <CardTitle className="text-base">
              {t('notFound.sampleBranchesHeading')}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <ul className="grid gap-2 sm:grid-cols-2">
              {SAMPLE_BRANCHES.map((branch) => (
                <li key={branch.slug}>
                  <Link
                    to={`/b/${branch.slug}`}
                    className="flex flex-col rounded-md border border-border bg-background px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <span className="font-medium text-foreground">
                      {isHindi ? branch.nameHi : branch.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {branch.city} · {branch.pincode}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}

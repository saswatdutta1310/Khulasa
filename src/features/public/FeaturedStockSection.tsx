import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Reveal } from '@/components/motion';
import { ScheduleBadge } from '@/components/ScheduleBadge';
import type { Branch, DrugSchedule } from '@/lib/types';

export interface FeaturedStockSectionProps {
  branch: Branch;
}

const SCHEDULES: readonly DrugSchedule[] = ['OTC', 'H', 'H1', 'X'];

export function FeaturedStockSection({ branch }: FeaturedStockSectionProps) {
  const { t } = useTranslation('public');
  const featured = branch.stock.slice(0, 6);

  if (featured.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="featured-stock-heading" className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="space-y-2">
          <p className="font-mono text-[10px] tracking-[0.18em] text-leaf uppercase">
            {t('branchLanding.featuredStock.eyebrow')}
          </p>
          <h2 id="featured-stock-heading" className="headline">
            {t('branchLanding.featuredStock.heading')}
          </h2>
        </div>

        <Link
          to="/medicines"
          className="group inline-flex items-center gap-2 rounded-full border border-rule-strong px-5 py-2.5 text-sm font-medium transition-colors hover:border-ink hover:bg-ink hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span>{t('branchLanding.featuredStock.viewAll')}</span>
          <ArrowRight
            className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-y border-rule py-3">
        <span className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
          {t('branchLanding.scheduleLegendLabel')}
        </span>
        {SCHEDULES.map((schedule) => (
          <Link
            key={schedule}
            to={`/medicines?schedule=${schedule}`}
            className="rounded-md transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ScheduleBadge schedule={schedule} />
          </Link>
        ))}
      </div>

      <ul className="grid gap-x-10 lg:grid-cols-2">
        {featured.map((item, index) => (
          <li key={item.id} className="min-w-0">
            <Reveal delay={Math.min(index, 5) * 0.04}>
              <Link
                to={`/medicines/${item.id}`}
                className="group/row grid min-w-0 grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-3 border-b border-rule py-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:gap-5"
              >
                <span
                  className="font-mono text-xs text-muted-foreground tabular"
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>

                <span className="min-w-0 space-y-1.5">
                  <span className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="truncate title font-semibold tracking-tight transition-colors group-hover/row:text-leaf">
                      {item.brandName}
                    </span>
                    <ScheduleBadge schedule={item.schedule} />
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {item.genericName} · {item.strength} · {item.form}
                    <span className="hidden sm:inline">
                      {' '}
                      · {item.manufacturer}
                    </span>
                  </span>
                </span>

                <span className="flex shrink-0 items-center gap-3">
                  <span className="space-y-1 text-right">
                    <span className="block font-mono text-sm font-medium tabular">
                      ₹{item.mrpInr.toFixed(2)}
                    </span>
                    <span className="block text-[11px] text-muted-foreground">
                      {item.status === 'in_stock'
                        ? t('stock.status.in_stock')
                        : t(`stock.status.${item.status}`)}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="hidden size-4 shrink-0 -translate-x-1 text-leaf opacity-0 transition-all duration-200 group-hover/row:translate-x-0 group-hover/row:opacity-100 motion-reduce:transition-none sm:block"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

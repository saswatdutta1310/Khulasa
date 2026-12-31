import { ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ScheduleBadge } from '@/components/ScheduleBadge';
import type { MedicineStockItem } from '@/lib/types';

export interface RegisterSnapshotRowProps {
  item: MedicineStockItem;
}

export function RegisterSnapshotRow({ item }: RegisterSnapshotRowProps) {
  const { t } = useTranslation('public');

  return (
    <li>
      <Link
        to={`/medicines/${item.id}`}
        className="group/row flex items-center justify-between gap-3 py-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate text-sm font-semibold">
              {item.brandName}
            </span>
            <ScheduleBadge schedule={item.schedule} />
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {item.genericName} · {item.strength}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <div className="text-right">
            <p className="font-mono text-sm font-medium tabular">
              ₹{item.mrpInr.toFixed(2)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {t(`stock.status.${item.status}`)}
            </p>
          </div>
          <ArrowUpRight
            className="size-3.5 -translate-x-1 text-leaf opacity-0 transition-all duration-200 group-hover/row:translate-x-0 group-hover/row:opacity-100 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </div>
      </Link>
    </li>
  );
}

import { useMemo } from 'react';
import {
  createColumnHelper,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import { FileWarning } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ScheduleBadge } from '@/components/ScheduleBadge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getIstDateFromDaysAgo } from '@/lib/freshness';
import type { Branch, MedicineStockItem, StockStatus } from '@/lib/types';

export interface StockDisclosureTableProps {
  branch: Branch;
}

const features = tableFeatures({});
const columnHelper = createColumnHelper<typeof features, MedicineStockItem>();

const AVAILABILITY_VARIANTS: Record<
  StockStatus,
  'default' | 'due' | 'outline'
> = {
  in_stock: 'default',
  low_stock: 'due',
  out_of_stock: 'outline',
};

export function StockDisclosureTable({ branch }: StockDisclosureTableProps) {
  const { t } = useTranslation('public');

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor('genericName', {
          header: () => t('stock.columns.generic'),
          cell: (info) => {
            const item = info.row.original;
            return (
              <div className="min-w-44 whitespace-normal">
                <div className="font-medium text-foreground">
                  {item.genericName}
                </div>
                <div className="text-xs text-muted-foreground tabular-nums">
                  {item.strength} · {item.unit}
                </div>
              </div>
            );
          },
        }),
        columnHelper.accessor('brandName', {
          header: () => t('stock.columns.brand'),
          cell: (info) => (
            <span className="text-foreground">{info.getValue()}</span>
          ),
        }),
        columnHelper.accessor('form', {
          header: () => t('stock.columns.category'),
          cell: (info) => (
            <span className="text-muted-foreground">{info.getValue()}</span>
          ),
        }),
        columnHelper.accessor('schedule', {
          header: () => t('stock.columns.schedule'),
          cell: (info) => <ScheduleBadge schedule={info.getValue()} />,
        }),
        columnHelper.accessor('status', {
          header: () => t('stock.columns.availability'),
          cell: (info) => {
            const status = info.getValue();
            return (
              <Badge variant={AVAILABILITY_VARIANTS[status]}>
                {t(`stock.status.${status}`)}
              </Badge>
            );
          },
        }),
        columnHelper.accessor('updatedDaysAgo', {
          header: () => t('stock.columns.updated'),
          cell: (info) => (
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {getIstDateFromDaysAgo(info.getValue())}
            </span>
          ),
        }),
      ]),
    [t],
  );

  const table = useTable({
    features,
    columns,
    data: branch.stock,
    getRowId: (row) => row.id,
  });

  const rows = table.getRowModel().rows;

  return (
    <div className="space-y-4">
      <Alert variant="due">
        <FileWarning className="size-4" aria-hidden="true" />
        <AlertTitle>{t('stock.prescriptionNoticeTitle')}</AlertTitle>
        <AlertDescription>{t('stock.prescriptionNoticeBody')}</AlertDescription>
      </Alert>

      <div className="text-xs text-muted-foreground tabular-nums">
        {t('stock.rowCount', {
          shown: rows.length,
          total: branch.stock.length,
        })}
      </div>

      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="py-8 text-center text-sm text-muted-foreground"
                >
                  {t('stock.emptyState')}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

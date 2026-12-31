import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  type ColumnFiltersState,
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  filterFn_equalsString,
  filterFn_includesString,
  globalFilteringFeature,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import { Download, FileWarning, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PublicEmptyState } from '@/components/PublicStatePanel';
import { ScheduleBadge } from '@/components/ScheduleBadge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getIstDateFromDaysAgo } from '@/lib/freshness';
import type {
  Branch,
  DrugSchedule,
  ItemCategory,
  MedicineStockItem,
  StockStatus,
} from '@/lib/types';
import { downloadStockCsv } from './stockCsv';
import {
  formatInr,
  getHospitalPrices,
  isHospitalPriceDisclosed,
} from './stockPricing';

export interface StockDisclosureTableProps {
  branch: Branch;
}

const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: {
    equalsString: filterFn_equalsString,
    includesString: filterFn_includesString,
  },
});

const columnHelper = createColumnHelper<typeof features, MedicineStockItem>();

const AVAILABILITY_VARIANTS: Record<
  StockStatus,
  'default' | 'due' | 'outline'
> = {
  in_stock: 'default',
  low_stock: 'due',
  out_of_stock: 'outline',
};

const SCHEDULES: readonly DrugSchedule[] = ['OTC', 'H', 'H1', 'X'];
const ITEM_CATEGORIES: readonly ItemCategory[] = [
  'medicine',
  'medical_device',
  'nutraceutical',
];
const STATUSES: readonly StockStatus[] = [
  'in_stock',
  'low_stock',
  'out_of_stock',
];

const SELECT_CLASS_NAME =
  'flex h-11 w-full rounded-full border border-input bg-card px-4 py-1.5 text-sm text-foreground transition-colors hover:border-rule-strong focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

export function StockDisclosureTable({ branch }: StockDisclosureTableProps) {
  const { t } = useTranslation('public');
  const [searchParams, setSearchParams] = useSearchParams();
  const [globalFilter, setGlobalFilter] = useState(
    () => searchParams.get('q') ?? '',
  );
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(() => {
    const scheduleParam = searchParams.get('schedule');
    if (scheduleParam && SCHEDULES.includes(scheduleParam as DrugSchedule)) {
      return [{ id: 'schedule', value: scheduleParam }];
    }
    return [];
  });
  const categoryParam = searchParams.get('category');
  const activeItemCategory =
    categoryParam && ITEM_CATEGORIES.includes(categoryParam as ItemCategory)
      ? (categoryParam as ItemCategory)
      : null;

  const filteredByCategory = useMemo(() => {
    if (!activeItemCategory) return branch.stock;
    return branch.stock.filter(
      (item) => (item.category ?? 'medicine') === activeItemCategory,
    );
  }, [branch.stock, activeItemCategory]);

  const showHospitalPrices = isHospitalPriceDisclosed(branch);

  const categories = useMemo(() => {
    const unique = new Set(branch.stock.map((item) => item.form));
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [branch.stock]);

  const columns = useMemo(() => {
    const baseColumns = [
      columnHelper.accessor('genericName', {
        enableGlobalFilter: true,
        header: () => t('stock.columns.generic'),
        cell: (info) => {
          const item = info.row.original;
          return (
            <div className="min-w-44 whitespace-normal">
              <div className="font-medium text-foreground">
                {item.genericName}
              </div>
              <div className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase tabular">
                {item.strength} · {item.unit}
              </div>
            </div>
          );
        },
      }),
      columnHelper.accessor('brandName', {
        enableGlobalFilter: true,
        header: () => t('stock.columns.brand'),
        cell: (info) => (
          <Link
            to={`/medicines/${info.row.original.id}`}
            className="font-medium text-leaf underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {info.getValue()}
          </Link>
        ),
      }),
      columnHelper.accessor('form', {
        enableGlobalFilter: false,
        filterFn: 'equalsString',
        header: () => t('stock.columns.category'),
        cell: (info) => (
          <span className="text-muted-foreground">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor('schedule', {
        enableGlobalFilter: false,
        filterFn: 'equalsString',
        header: () => t('stock.columns.schedule'),
        cell: (info) => <ScheduleBadge schedule={info.getValue()} />,
      }),
      columnHelper.accessor('status', {
        enableGlobalFilter: false,
        filterFn: 'equalsString',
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
    ];

    const hospitalColumns = showHospitalPrices
      ? [
          columnHelper.accessor('manufacturer', {
            enableGlobalFilter: true,
            header: () => t('medicineDetail.manufacturer'),
            cell: (info) => (
              <span className="text-xs text-muted-foreground">
                {info.getValue() ?? '—'}
              </span>
            ),
          }),
          columnHelper.display({
            id: 'ptr',
            header: () => t('stock.columns.ptr'),
            cell: (info) => (
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {formatInr(getHospitalPrices(info.row.original).ptrInr)}
              </span>
            ),
          }),
          columnHelper.display({
            id: 'ptc',
            header: () => t('stock.columns.ptc'),
            cell: (info) => (
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {formatInr(getHospitalPrices(info.row.original).ptcInr)}
              </span>
            ),
          }),
          columnHelper.accessor('mrpInr', {
            enableGlobalFilter: false,
            header: () => t('stock.columns.mrp'),
            cell: (info) => (
              <span className="font-mono text-xs font-medium text-foreground tabular-nums">
                {formatInr(info.getValue())}
              </span>
            ),
          }),
        ]
      : [];

    const updatedColumn = columnHelper.accessor('updatedDaysAgo', {
      enableGlobalFilter: false,
      header: () => t('stock.columns.updated'),
      cell: (info) => (
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {getIstDateFromDaysAgo(info.getValue())}
        </span>
      ),
    });

    return columnHelper.columns([
      ...baseColumns,
      ...hospitalColumns,
      updatedColumn,
    ]);
  }, [showHospitalPrices, t]);

  const table = useTable({
    features,
    columns,
    data: filteredByCategory,
    getRowId: (row) => row.id,
    initialState: {
      globalFilter: '',
      columnFilters: [],
    },
    state: {
      globalFilter,
      columnFilters,
    },
    onGlobalFilterChange: setGlobalFilter,
    onColumnFiltersChange: setColumnFilters,
  });

  const getColumnFilterValue = (columnId: string): string => {
    const entry = columnFilters.find((item) => item.id === columnId);
    return typeof entry?.value === 'string' ? entry.value : '';
  };

  const setColumnFilterValue = (columnId: string, value: string) => {
    setColumnFilters((prev) => {
      const rest = prev.filter((item) => item.id !== columnId);
      return value ? [...rest, { id: columnId, value }] : rest;
    });
  };

  const hasActiveFilters =
    globalFilter.trim().length > 0 ||
    columnFilters.length > 0 ||
    activeItemCategory !== null;

  const clearAllFilters = () => {
    setGlobalFilter('');
    setColumnFilters([]);
    if (searchParams.toString()) {
      setSearchParams({}, { replace: true });
    }
  };

  const rows = table.getRowModel().rows;

  return (
    <div className="space-y-4">
      <Alert variant="due">
        <FileWarning className="size-4" aria-hidden="true" />
        <AlertTitle>{t('stock.prescriptionNoticeTitle')}</AlertTitle>
        <AlertDescription>{t('stock.prescriptionNoticeBody')}</AlertDescription>
      </Alert>

      <div className="sticky top-16 z-30 grid gap-4 rounded-3xl border border-rule bg-card/95 p-5 shadow-[0_18px_34px_-30px_rgb(10_33_26/0.55)] backdrop-blur-xl sm:grid-cols-2 md:top-[5.25rem] lg:grid-cols-4">
        <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
          <Label htmlFor="stock-search">{t('stock.searchLabel')}</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="stock-search"
              type="search"
              value={globalFilter}
              onChange={(event) => setGlobalFilter(event.target.value)}
              placeholder={t('stock.searchPlaceholder')}
              className="pl-11"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-category">{t('stock.categoryLabel')}</Label>
          <select
            id="filter-category"
            aria-label={t('stock.categoryLabel')}
            className={SELECT_CLASS_NAME}
            value={getColumnFilterValue('form')}
            onChange={(event) =>
              setColumnFilterValue('form', event.target.value)
            }
          >
            <option value="">{t('stock.allCategories')}</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-schedule">{t('stock.scheduleLabel')}</Label>
          <select
            id="filter-schedule"
            aria-label={t('stock.scheduleLabel')}
            className={SELECT_CLASS_NAME}
            value={getColumnFilterValue('schedule')}
            onChange={(event) =>
              setColumnFilterValue('schedule', event.target.value)
            }
          >
            <option value="">{t('stock.allSchedules')}</option>
            {SCHEDULES.map((schedule) => (
              <option key={schedule} value={schedule}>
                {t(`schedule.${schedule}.code`)}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-availability">
            {t('stock.availabilityLabel')}
          </Label>
          <select
            id="filter-availability"
            aria-label={t('stock.availabilityLabel')}
            className={SELECT_CLASS_NAME}
            value={getColumnFilterValue('status')}
            onChange={(event) =>
              setColumnFilterValue('status', event.target.value)
            }
          >
            <option value="">{t('stock.allAvailability')}</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {t(`stock.status.${status}`)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-muted-foreground tabular-nums">
          {t('stock.rowCount', {
            shown: rows.length,
            total: branch.stock.length,
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
            >
              <X className="size-3.5" aria-hidden="true" />
              {t('stock.clearFilters')}
            </Button>
          ) : null}

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={rows.length === 0}
            onClick={() =>
              downloadStockCsv(
                branch,
                rows.map((row) => row.original),
              )
            }
          >
            <Download className="size-3.5" aria-hidden="true" />
            {t('stock.downloadCsv')}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-y border-rule py-3">
        <span className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
          {t('branchLanding.scheduleLegendLabel')}
        </span>
        {SCHEDULES.map((schedule) => {
          const isActive = getColumnFilterValue('schedule') === schedule;
          return (
            <Tooltip key={schedule}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-pressed={isActive}
                  onClick={() =>
                    setColumnFilterValue('schedule', isActive ? '' : schedule)
                  }
                  className="rounded-md transition-opacity hover:opacity-80 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <ScheduleBadge schedule={schedule} />
                </button>
              </TooltipTrigger>
              <TooltipContent>{t(`schedule.${schedule}.label`)}</TooltipContent>
            </Tooltip>
          );
        })}
      </div>

      <div className="hidden overflow-hidden rounded-3xl border border-rule bg-card shadow-card md:block">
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
                <TableCell colSpan={columns.length} className="p-5">
                  <PublicEmptyState
                    className="border-0 py-6"
                    message={
                      branch.stock.length === 0
                        ? t('stock.noStockDisclosed')
                        : t('stock.emptyState')
                    }
                    action={
                      hasActiveFilters ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={clearAllFilters}
                        >
                          <X className="size-3.5" aria-hidden="true" />
                          {t('stock.clearFilters')}
                        </Button>
                      ) : null
                    }
                  />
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

      <ul
        data-testid="stock-mobile-cards"
        className="space-y-3 md:hidden"
        aria-label={t('stock.heading')}
      >
        {rows.length === 0 ? (
          <li>
            <PublicEmptyState
              message={
                branch.stock.length === 0
                  ? t('stock.noStockDisclosed')
                  : t('stock.emptyState')
              }
              action={
                hasActiveFilters ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={clearAllFilters}
                  >
                    <X className="size-3.5" aria-hidden="true" />
                    {t('stock.clearFilters')}
                  </Button>
                ) : null
              }
            />
          </li>
        ) : (
          rows.map((row) => {
            const item = row.original;
            return (
              <li key={row.id}>
                <Card className="gap-3 rounded-2xl py-4">
                  <CardHeader className="px-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <CardTitle className="title break-words">
                          {item.genericName}
                        </CardTitle>
                        <p className="mt-0.5 text-xs break-words text-muted-foreground tabular-nums">
                          {item.strength} · {item.unit}
                        </p>
                      </div>
                      <Badge variant={AVAILABILITY_VARIANTS[item.status]}>
                        {t(`stock.status.${item.status}`)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 px-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        to={`/medicines/${item.id}`}
                        className="font-medium text-leaf underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {item.brandName}
                      </Link>
                      <ScheduleBadge schedule={item.schedule} />
                    </div>
                    {showHospitalPrices ? (
                      <dl className="grid grid-cols-3 gap-3 border-t border-rule pt-3 text-xs">
                        <div>
                          <dt className="text-muted-foreground">
                            {t('stock.columns.ptr')}
                          </dt>
                          <dd className="font-mono tabular-nums">
                            {formatInr(getHospitalPrices(item).ptrInr)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">
                            {t('stock.columns.ptc')}
                          </dt>
                          <dd className="font-mono tabular-nums">
                            {formatInr(getHospitalPrices(item).ptcInr)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">
                            {t('stock.columns.mrp')}
                          </dt>
                          <dd className="font-mono font-medium tabular-nums">
                            {formatInr(item.mrpInr)}
                          </dd>
                        </div>
                      </dl>
                    ) : null}
                    <div className="flex items-center justify-between border-t border-rule pt-3 text-xs text-muted-foreground">
                      <span>{item.form}</span>
                      <span className="font-mono tabular-nums">
                        {getIstDateFromDaysAgo(item.updatedDaysAgo)}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { useBranches } from '@/hooks/useBranch';
import { OwnerStockImport } from './OwnerStockImport';
import { OwnerStockItemDialog } from './OwnerStockItemDialog';
import { saveBranchStock, summarizeStockChanges } from './ownerStockSave';
import type { ValidatedStockItem } from '@/lib/validation';
import type { ItemCategory, MedicineStockItem, StockStatus } from '@/lib/types';

const CATEGORY_OPTIONS: readonly ItemCategory[] = [
  'medicine',
  'medical_device',
  'nutraceutical',
];

const STATUS_OPTIONS: readonly StockStatus[] = [
  'in_stock',
  'low_stock',
  'out_of_stock',
];

export function OwnerStockManager() {
  const { t } = useTranslation('owner');
  const branches = useBranches();
  const [selectedSlug, setSelectedSlug] = useState(
    branches[0]?.slug ?? 'gomti-hospital-pharmacy',
  );
  const selectedBranch =
    branches.find((b) => b.slug === selectedSlug) ?? branches[0]!;

  const [draftStock, setDraftStock] = useState<MedicineStockItem[]>(() =>
    selectedBranch.stock.map((item) => ({ ...item })),
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ItemCategory | 'all'>(
    'all',
  );
  const [statusFilter, setStatusFilter] = useState<StockStatus | 'all'>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MedicineStockItem | null>(
    null,
  );
  const [saveState, setSaveState] = useState<'idle' | 'saved' | 'error'>(
    'idle',
  );

  const changeSummary = useMemo(
    () => summarizeStockChanges(selectedBranch.stock, draftStock),
    [selectedBranch.stock, draftStock],
  );
  const dirtyCount =
    changeSummary.added + changeSummary.updated + changeSummary.removed;

  const handleBranchChange = (slug: string) => {
    const next = branches.find((b) => b.slug === slug);
    setSelectedSlug(slug);
    setSaveState('idle');
    if (next) {
      setDraftStock(next.stock.map((item) => ({ ...item })));
    }
  };

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return draftStock.filter((item) => {
      const itemCategory: ItemCategory = item.category ?? 'medicine';
      if (categoryFilter !== 'all' && itemCategory !== categoryFilter) {
        return false;
      }
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        item.brandName.toLowerCase().includes(query) ||
        item.genericName.toLowerCase().includes(query) ||
        (item.manufacturer ?? '').toLowerCase().includes(query) ||
        (item.composition ?? '').toLowerCase().includes(query)
      );
    });
  }, [draftStock, searchQuery, categoryFilter, statusFilter]);

  const handleStatusChange = (id: string, status: StockStatus) => {
    setSaveState('idle');
    setDraftStock((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status, updatedDaysAgo: 0 } : item,
      ),
    );
  };

  const handleRemoveItem = (id: string) => {
    setSaveState('idle');
    setDraftStock((prev) => prev.filter((item) => item.id !== id));
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (item: MedicineStockItem) => {
    setEditingItem(item);
    setDialogOpen(true);
  };

  const handleApplyItem = (nextItem: MedicineStockItem) => {
    setSaveState('idle');
    setDraftStock((prev) => {
      const exists = prev.some((item) => item.id === nextItem.id);
      if (exists) {
        return prev.map((item) => (item.id === nextItem.id ? nextItem : item));
      }
      return [nextItem, ...prev];
    });
  };

  const handleImportItems = (items: readonly ValidatedStockItem[]) => {
    let added = 0;
    let updated = 0;
    const itemKey = (entry: {
      brandName: string;
      genericName: string;
      strength: string;
      form: string;
    }) =>
      [
        entry.brandName.trim().toLowerCase(),
        entry.genericName.trim().toLowerCase(),
        entry.strength.trim().toLowerCase(),
        entry.form.trim().toLowerCase(),
      ].join('|');

    const nextStock = [...draftStock];
    const indexByKey = new Map<string, number>();
    nextStock.forEach((existing, index) => {
      indexByKey.set(itemKey(existing), index);
    });

    for (const imported of items) {
      const key = itemKey(imported);
      const existingIndex = indexByKey.get(key);
      if (existingIndex !== undefined) {
        nextStock[existingIndex] = {
          ...nextStock[existingIndex]!,
          ...imported,
          updatedDaysAgo: 0,
        };
        updated += 1;
      } else {
        const created: MedicineStockItem = {
          ...imported,
          id: `csv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          category: imported.category ?? 'medicine',
          updatedDaysAgo: 0,
        };
        nextStock.unshift(created);
        indexByKey.set(key, 0);
        added += 1;
      }
    }

    setSaveState('idle');
    setDraftStock(nextStock);
    return { added, updated };
  };

  const handleSaveStock = () => {
    const result = saveBranchStock(selectedBranch, draftStock);
    setSaveState(result.saved ? 'saved' : 'error');
  };

  const isHospital = selectedBranch.type === 'hospital';

  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{t('setup.demoBadge')}</Badge>
            <Badge variant="outline">{selectedBranch.type}</Badge>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {t('stockManager.heading')}
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            {t('stockManager.subtitle')}
          </p>
        </div>

        <LanguageToggle />
      </header>

      {importOpen ? (
        <OwnerStockImport onImportItems={handleImportItems} />
      ) : null}

      {dirtyCount > 0 && saveState !== 'saved' ? (
        <p className="text-xs font-medium text-foreground">
          {t('stockManager.unsavedChanges', { count: dirtyCount })}
        </p>
      ) : null}

      {saveState === 'saved' ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-md border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm text-foreground"
        >
          <CheckCircle2
            className="size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          {t('stockManager.savedMessage')}
        </p>
      ) : null}

      {saveState === 'error' ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-sm font-medium text-destructive"
        >
          {t('stockManager.saveError')}
        </p>
      ) : null}

      <Card>
        <CardHeader className="border-b border-border pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-base">{selectedBranch.name}</CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <Label htmlFor="stock-branch-select" className="text-xs">
                {t('stockManager.branchLabel')}
              </Label>
              <select
                id="stock-branch-select"
                value={selectedBranch.slug}
                onChange={(event) => handleBranchChange(event.target.value)}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {branches.map((branch) => (
                  <option key={branch.slug} value={branch.slug}>
                    {branch.name}
                  </option>
                ))}
              </select>
              <Button type="button" size="sm" onClick={handleOpenAdd}>
                <Plus className="size-4" aria-hidden="true" />
                {t('stockManager.addItem')}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-expanded={importOpen}
                onClick={() => setImportOpen((open) => !open)}
              >
                <Upload className="size-4" aria-hidden="true" />
                {t('stockManager.importCsv')}
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={dirtyCount === 0}
                onClick={handleSaveStock}
              >
                <Save className="size-4" aria-hidden="true" />
                {t('stockManager.saveStock')}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label htmlFor="stock-search-input">
                {t('stockManager.searchLabel')}
              </Label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="stock-search-input"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder={t('stockManager.searchPlaceholder')}
                  className="pl-8"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="stock-category-filter">
                {t('stockManager.categoryFilterLabel')}
              </Label>
              <select
                id="stock-category-filter"
                value={categoryFilter}
                onChange={(event) =>
                  setCategoryFilter(event.target.value as ItemCategory | 'all')
                }
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              >
                <option value="all">{t('stockManager.allCategories')}</option>
                {CATEGORY_OPTIONS.map((category) => (
                  <option key={category} value={category}>
                    {t(`stockManager.categories.${category}`)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="stock-status-filter">
                {t('stockManager.statusFilterLabel')}
              </Label>
              <select
                id="stock-status-filter"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StockStatus | 'all')
                }
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              >
                <option value="all">{t('stockManager.allStatuses')}</option>
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {t(`stockManager.statuses.${status}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            {t('stockManager.showingCount', {
              shown: filteredItems.length,
              total: draftStock.length,
            })}
          </p>

          {filteredItems.length === 0 ? (
            <p className="rounded-md border border-border bg-secondary/40 px-4 py-6 text-center text-sm text-muted-foreground">
              {t('stockManager.emptyState')}
            </p>
          ) : (
            <div className="overflow-x-auto rounded-md border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('stockManager.columns.brand')}</TableHead>
                    <TableHead>{t('stockManager.columns.category')}</TableHead>
                    <TableHead>{t('stockManager.columns.pack')}</TableHead>
                    <TableHead>{t('stockManager.columns.schedule')}</TableHead>
                    <TableHead className="text-right">
                      {t('stockManager.columns.mrp')}
                    </TableHead>
                    {isHospital ? (
                      <>
                        <TableHead className="text-right">
                          {t('stockManager.columns.ptr')}
                        </TableHead>
                        <TableHead className="text-right">
                          {t('stockManager.columns.ptc')}
                        </TableHead>
                      </>
                    ) : null}
                    <TableHead>
                      {t('stockManager.columns.availability')}
                    </TableHead>
                    <TableHead className="text-right">
                      {t('stockManager.columns.actions')}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.map((item) => {
                    const category = item.category ?? 'medicine';
                    return (
                      <TableRow key={item.id}>
                        <TableCell>
                          <p className="font-medium text-foreground">
                            {item.brandName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.genericName}
                            {item.manufacturer ? ` · ${item.manufacturer}` : ''}
                          </p>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {t(`stockManager.categories.${category}`)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {item.strength} {item.form} · {item.pack ?? item.unit}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{item.schedule}</Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums">
                          ₹{item.mrpInr.toFixed(2)}
                        </TableCell>
                        {isHospital ? (
                          <>
                            <TableCell className="text-right font-mono text-xs tabular-nums">
                              {item.ptrInr !== undefined
                                ? `₹${item.ptrInr.toFixed(2)}`
                                : '—'}
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs tabular-nums">
                              {item.ptcInr !== undefined
                                ? `₹${item.ptcInr.toFixed(2)}`
                                : '—'}
                            </TableCell>
                          </>
                        ) : null}
                        <TableCell>
                          <select
                            aria-label={`${t('stockManager.columns.availability')} ${item.brandName}`}
                            value={item.status}
                            onChange={(event) =>
                              handleStatusChange(
                                item.id,
                                event.target.value as StockStatus,
                              )
                            }
                            className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground"
                          >
                            {STATUS_OPTIONS.map((status) => (
                              <option key={status} value={status}>
                                {t(`stockManager.statuses.${status}`)}
                              </option>
                            ))}
                          </select>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`${t('stockManager.editItem')} ${item.brandName}`}
                              onClick={() => handleOpenEdit(item)}
                            >
                              <Pencil className="size-4" aria-hidden="true" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`${t('stockManager.removeItem')} ${item.brandName}`}
                              onClick={() => handleRemoveItem(item.id)}
                            >
                              <Trash2 className="size-4" aria-hidden="true" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {dialogOpen ? (
        <OwnerStockItemDialog
          key={editingItem?.id ?? 'new'}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          branchType={selectedBranch.type}
          editingItem={editingItem}
          onApply={handleApplyItem}
        />
      ) : null}
    </section>
  );
}

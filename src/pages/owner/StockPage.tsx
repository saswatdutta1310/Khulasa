import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { Plus, Search, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, CheckCircle2, Trash2, Edit2 } from 'lucide-react';
import { getBranchBySlug } from '@/data/branches';
import {
  saveOwnerEdits,
  loadOwnerEdits,
  mergeBranchWithEdits,
  type BranchOwnerEdits,
} from '@/hooks/useBranch';
import type {
  Branch,
  MedicineStockItem,
  ItemCategory,
  DrugSchedule,
  StockStatus,
  UpdateHistoryEntry,
  BranchType,
} from '@/lib/types';
import { cn } from '@/lib/utils';

const VALID_SCHEDULES: DrugSchedule[] = ['OTC', 'H', 'H1', 'X'];
const VALID_STATUSES: StockStatus[] = ['in_stock', 'low_stock', 'out_of_stock'];
const VALID_CATEGORIES: ItemCategory[] = [
  'medicine',
  'medical_device',
  'nutraceutical',
];

interface StockFormData {
  id?: string;
  genericName: string;
  brandName: string;
  composition?: string;
  manufacturer?: string;
  category: ItemCategory;
  strength: string;
  form: string;
  pack?: string;
  schedule: DrugSchedule;
  status: StockStatus;
  mrpInr: number;
  ptrInr?: number;
  ptcInr?: number;
  priceUnit?: string;
  unit: string;
}

function getInitialFormData(item?: MedicineStockItem): StockFormData {
  if (item) {
    return {
      id: item.id,
      genericName: item.genericName,
      brandName: item.brandName,
      composition: item.composition ?? '',
      manufacturer: item.manufacturer ?? '',
      category: item.category ?? 'medicine',
      strength: item.strength,
      form: item.form,
      pack: item.pack ?? '',
      schedule: item.schedule,
      status: item.status,
      mrpInr: item.mrpInr,
      ptrInr: item.ptrInr,
      ptcInr: item.ptcInr,
      priceUnit: item.priceUnit ?? '',
      unit: item.unit,
    };
  }
  return {
    genericName: '',
    brandName: '',
    composition: '',
    manufacturer: '',
    category: 'medicine',
    strength: '',
    form: '',
    pack: '',
    schedule: 'OTC',
    status: 'in_stock',
    mrpInr: 0,
    ptrInr: undefined,
    ptcInr: undefined,
    priceUnit: '',
    unit: '',
  };
}

function validateFormData(
  data: StockFormData,
  branchType: BranchType,
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!data.genericName.trim()) errors.genericName = 'Generic name is required';
  if (!data.brandName.trim()) errors.brandName = 'Brand name is required';
  if (!data.strength.trim()) errors.strength = 'Strength is required';
  if (!data.form.trim()) errors.form = 'Dosage form is required';
  if (!VALID_SCHEDULES.includes(data.schedule))
    errors.schedule = 'Invalid schedule';
  if (!VALID_STATUSES.includes(data.status)) errors.status = 'Invalid status';
  if (!VALID_CATEGORIES.includes(data.category))
    errors.category = 'Invalid category';
  if (!Number.isFinite(data.mrpInr) || data.mrpInr <= 0)
    errors.mrpInr = 'MRP must be a positive number';
  if (!data.unit.trim()) errors.unit = 'Pack unit is required';

  if (branchType === 'hospital') {
    if (
      data.ptrInr !== undefined &&
      data.ptrInr !== null &&
      (data.ptrInr <= 0 || data.ptrInr > data.mrpInr)
    ) {
      errors.ptrInr = 'PTR must be positive and not exceed MRP';
    }
    if (
      data.ptcInr !== undefined &&
      data.ptcInr !== null &&
      (data.ptcInr <= 0 || data.ptcInr > data.mrpInr)
    ) {
      errors.ptcInr = 'PTC must be positive and not exceed MRP';
    }
    if (
      data.ptrInr !== undefined &&
      data.ptrInr !== null &&
      data.ptcInr !== undefined &&
      data.ptcInr !== null &&
      data.ptcInr < data.ptrInr
    ) {
      errors.ptcInr = 'PTC must not be less than PTR';
    }
  }

  return errors;
}

function formDataToStockItem(
  data: StockFormData,
  updatedDaysAgo: number,
): MedicineStockItem {
  const item: MedicineStockItem = {
    id: data.id ?? crypto.randomUUID(),
    genericName: data.genericName.trim(),
    brandName: data.brandName.trim(),
    strength: data.strength.trim(),
    form: data.form.trim(),
    schedule: data.schedule,
    status: data.status,
    mrpInr: data.mrpInr,
    unit: data.unit.trim(),
    updatedDaysAgo,
  };

  if (data.composition?.trim()) item.composition = data.composition.trim();
  if (data.manufacturer?.trim()) item.manufacturer = data.manufacturer.trim();
  if (data.category) item.category = data.category;
  if (data.pack?.trim()) item.pack = data.pack.trim();
  if (data.priceUnit?.trim()) item.priceUnit = data.priceUnit.trim();

  if (data.ptrInr !== undefined && data.ptrInr !== null)
    item.ptrInr = data.ptrInr;
  if (data.ptcInr !== undefined && data.ptcInr !== null)
    item.ptcInr = data.ptcInr;

  return item;
}

function generateHistoryEntry(
  branchSlug: string,
  pharmacistName: string,
  itemsUpdated: number,
  action: 'added' | 'edited' | 'removed' | 'bulk_import',
): UpdateHistoryEntry {
  const actionLabels = {
    added: { en: 'Added stock item', hi: 'स्टॉक आइटम जोड़ा गया' },
    edited: { en: 'Edited stock item', hi: 'स्टॉक आइटम संपादित किया गया' },
    removed: { en: 'Removed stock item', hi: 'स्टॉक आइटम हटाया गया' },
    bulk_import: {
      en: 'Bulk imported stock items',
      hi: 'थोक में स्टॉक आइटम आयात किए गए',
    },
  };

  return {
    id: crypto.randomUUID(),
    branchSlug,
    daysAgo: 0,
    summary: `${actionLabels[action].en} (${itemsUpdated} item${itemsUpdated !== 1 ? 's' : ''})`,
    summaryHi: `${actionLabels[action].hi} (${itemsUpdated} आइटम${itemsUpdated !== 1 ? 's' : ''})`,
    updatedBy: pharmacistName,
    itemsUpdated,
    category: 'stock',
  };
}

function updateHistory(
  branch: Branch,
  newEntry: UpdateHistoryEntry,
): BranchOwnerEdits {
  const existingEdits = loadOwnerEdits(branch.slug);
  const currentHistory = existingEdits?.history ?? branch.history;
  const updatedHistory = [newEntry, ...currentHistory].slice(0, 50);

  return {
    ...existingEdits,
    stock: undefined,
    history: updatedHistory,
    lastUpdatedDaysAgo: 0,
  };
}

export default function StockPage() {
  const { t } = useTranslation('owner');
  const { slug = '' } = useParams<{ slug: string }>();
  const baseBranch = getBranchBySlug(slug);
  const branch = baseBranch
    ? mergeBranchWithEdits(baseBranch, loadOwnerEdits(slug))
    : null;

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StockStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<ItemCategory | 'all'>(
    'all',
  );
  const [scheduleFilter, setScheduleFilter] = useState<DrugSchedule | 'all'>(
    'all',
  );
  const [showFilters, setShowFilters] = useState(false);
  const [editingItem, setEditingItem] = useState<MedicineStockItem | null>(
    null,
  );
  const [formData, setFormData] = useState<StockFormData>(getInitialFormData());
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  if (!branch) {
    return (
      <section className="mx-auto max-w-5xl space-y-6 px-4 py-6">
        <div className="rounded-xl border border-border bg-card p-6 text-center">
          <h1 className="text-xl font-semibold text-foreground">
            {t('stock.branchNotFound')}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t('stock.branchNotFoundHint')}
          </p>
          <Button asChild variant="outline" className="mt-4">
            <Link to="/owner">{t('stock.backToOwner')}</Link>
          </Button>
        </div>
      </section>
    );
  }

  const filteredStock = branch.stock.filter((item) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      item.genericName.toLowerCase().includes(query) ||
      item.brandName.toLowerCase().includes(query) ||
      item.composition?.toLowerCase().includes(query) ||
      item.manufacturer?.toLowerCase().includes(query);
    const matchesStatus =
      statusFilter === 'all' || item.status === statusFilter;
    const matchesCategory =
      categoryFilter === 'all' ||
      (item.category ?? 'medicine') === categoryFilter;
    const matchesSchedule =
      scheduleFilter === 'all' || item.schedule === scheduleFilter;
    return matchesSearch && matchesStatus && matchesCategory && matchesSchedule;
  });

  const handleOpenAdd = () => {
    setFormData(getInitialFormData());
    setFormErrors({});
    setEditingItem(null);
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (item: MedicineStockItem) => {
    setFormData(getInitialFormData(item));
    setFormErrors({});
    setEditingItem(item);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingItem(null);
    setFormData(getInitialFormData());
    setFormErrors({});
  };

  const handleFormChange = <K extends keyof StockFormData>(
    key: K,
    value: StockFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (formErrors[key]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateFormData(formData, branch.type);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const existingEdits = loadOwnerEdits(branch.slug) ?? {};
    const currentStock = existingEdits.stock ?? branch.stock;
    const isEdit = !!editingItem;
    const updatedDaysAgo = 0;

    let newStock: MedicineStockItem[];
    let historyEntry: UpdateHistoryEntry;

    if (isEdit && editingItem) {
      newStock = currentStock.map((item) =>
        item.id === editingItem.id
          ? formDataToStockItem(formData, updatedDaysAgo)
          : item,
      );
      historyEntry = generateHistoryEntry(
        branch.slug,
        branch.pharmacist.name,
        1,
        'edited',
      );
    } else {
      const newItem = formDataToStockItem(formData, updatedDaysAgo);
      newStock = [...currentStock, newItem];
      historyEntry = generateHistoryEntry(
        branch.slug,
        branch.pharmacist.name,
        1,
        'added',
      );
    }

    const historyEdits = updateHistory(branch, historyEntry);
    saveOwnerEdits(branch.slug, {
      ...existingEdits,
      stock: newStock,
      ...historyEdits,
    });

    setToast({
      message: isEdit ? t('stock.updatedSuccess') : t('stock.addedSuccess'),
      type: 'success',
    });
    setTimeout(() => setToast(null), 3000);
    handleCloseDialog();
  };

  const handleDelete = (item: MedicineStockItem) => {
    if (!confirm(t('stock.deleteConfirm', { name: item.genericName }))) return;

    setIsDeleting(item.id);
    const existingEdits = loadOwnerEdits(branch.slug) ?? {};
    const currentStock = existingEdits.stock ?? branch.stock;
    const newStock = currentStock.filter((i) => i.id !== item.id);
    const historyEntry = generateHistoryEntry(
      branch.slug,
      branch.pharmacist.name,
      1,
      'removed',
    );
    const historyEdits = updateHistory(branch, historyEntry);
    saveOwnerEdits(branch.slug, {
      ...existingEdits,
      stock: newStock,
      ...historyEdits,
    });

    setIsDeleting(null);
    setToast({ message: t('stock.deletedSuccess'), type: 'success' });
    setTimeout(() => setToast(null), 3000);
  };

  const handleBulkImport = (items: MedicineStockItem[]) => {
    const existingEdits = loadOwnerEdits(branch.slug) ?? {};
    const currentStock = existingEdits.stock ?? branch.stock;

    const existingKeys = new Set(
      currentStock.map(
        (i) =>
          `${i.genericName}|${i.brandName}|${i.strength}|${i.form}|${i.unit}`,
      ),
    );
    const newItems = items.filter((item) => {
      const key = `${item.genericName}|${item.brandName}|${item.strength}|${item.form}|${item.unit}`;
      return !existingKeys.has(key);
    });

    if (newItems.length === 0) {
      setToast({ message: t('stock.noNewItems'), type: 'error' });
      setTimeout(() => setToast(null), 3000);
      return;
    }

    const newStock = [...currentStock, ...newItems];
    const historyEntry = generateHistoryEntry(
      branch.slug,
      branch.pharmacist.name,
      newItems.length,
      'bulk_import',
    );
    const historyEdits = updateHistory(branch, historyEntry);
    saveOwnerEdits(branch.slug, {
      ...existingEdits,
      stock: newStock,
      ...historyEdits,
    });

    setToast({
      message: t('stock.importedSuccess', { count: newItems.length }),
      type: 'success',
    });
    setTimeout(() => setToast(null), 3000);
  };

  const statusBadgeVariant = (
    status: StockStatus,
  ): 'default' | 'due' | 'overdue' => {
    switch (status) {
      case 'in_stock':
        return 'default';
      case 'low_stock':
        return 'due';
      case 'out_of_stock':
        return 'overdue';
    }
  };

  const categoryBadgeVariant = (category: ItemCategory) => {
    switch (category) {
      case 'medicine':
        return 'default';
      case 'medical_device':
        return 'secondary';
      case 'nutraceutical':
        return 'outline';
    }
  };

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-6">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{t('setup.demoBadge')}</Badge>
            <Badge variant="outline">{branch.type}</Badge>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {t('stock.pageTitle')}
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            {t('stock.pageSubtitle')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to={`/b/${branch.slug}`}>{t('stock.viewPublicPage')}</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/owner">{t('stock.backToOwner')}</Link>
          </Button>
        </div>
      </header>

      {toast && (
        <Alert
          className={cn(
            'border-green-500/50 bg-green-500/10',
            toast.type === 'error' && 'border-destructive/50 bg-destructive/10',
          )}
        >
          <CheckCircle2
            className={cn(
              'size-4 shrink-0 text-green-500',
              toast.type === 'error' && 'text-destructive',
            )}
            aria-hidden="true"
          />
          <AlertDescription
            className={cn(
              'text-green-700 dark:text-green-300',
              toast.type === 'error' && 'text-destructive',
            )}
          >
            {toast.message}
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-3">
          <CardTitle className="text-base">{t('stock.stockList')}</CardTitle>
          <Button onClick={handleOpenAdd}>
            <Plus className="size-4" aria-hidden="true" />
            <span>{t('stock.addItem')}</span>
          </Button>
        </CardHeader>
        <CardContent className="space-y-4 pt-0">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[200px] flex-1">
              <Search
                className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                placeholder={t('stock.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="size-4" aria-hidden="true" />
              <span>{t('stock.filters')}</span>
              {(showFilters && <ChevronUp className="size-4" />) || (
                <ChevronDown className="size-4" />
              )}
            </Button>
          </div>

          {showFilters && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-background p-3">
              <Select
                value={statusFilter}
                onValueChange={(v: string) =>
                  setStatusFilter(v as StockStatus | 'all')
                }
              >
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder={t('stock.allStatus')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('stock.allStatus')}</SelectItem>
                  <SelectItem value="in_stock">
                    {t('updates.status.in_stock')}
                  </SelectItem>
                  <SelectItem value="low_stock">
                    {t('updates.status.low_stock')}
                  </SelectItem>
                  <SelectItem value="out_of_stock">
                    {t('updates.status.out_of_stock')}
                  </SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={categoryFilter}
                onValueChange={(v: string) =>
                  setCategoryFilter(v as ItemCategory | 'all')
                }
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder={t('stock.allCategories')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {t('stock.allCategories')}
                  </SelectItem>
                  <SelectItem value="medicine">
                    {t('stock.category.medicine')}
                  </SelectItem>
                  <SelectItem value="medical_device">
                    {t('stock.category.medical_device')}
                  </SelectItem>
                  <SelectItem value="nutraceutical">
                    {t('stock.category.nutraceutical')}
                  </SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={scheduleFilter}
                onValueChange={(v: string) =>
                  setScheduleFilter(v as DrugSchedule | 'all')
                }
              >
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder={t('stock.allSchedules')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('stock.allSchedules')}</SelectItem>
                  <SelectItem value="OTC">{t('stock.schedule.OTC')}</SelectItem>
                  <SelectItem value="H">{t('stock.schedule.H')}</SelectItem>
                  <SelectItem value="H1">{t('stock.schedule.H1')}</SelectItem>
                  <SelectItem value="X">{t('stock.schedule.X')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]"></TableHead>
                  <TableHead>{t('stock.genericName')}</TableHead>
                  <TableHead>{t('stock.brandName')}</TableHead>
                  <TableHead>{t('stock.category')}</TableHead>
                  <TableHead>{t('stock.strength')}</TableHead>
                  <TableHead>{t('stock.form')}</TableHead>
                  <TableHead>{t('stock.schedule')}</TableHead>
                  <TableHead>{t('stock.status')}</TableHead>
                  <TableHead className="text-right">{t('stock.mrp')}</TableHead>
                  <TableHead>{t('stock.unit')}</TableHead>
                  <TableHead className="w-[100px]">
                    {t('stock.actions')}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStock.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={11}
                      className="py-8 text-center text-muted-foreground"
                    >
                      {searchQuery ||
                      statusFilter !== 'all' ||
                      categoryFilter !== 'all' ||
                      scheduleFilter !== 'all'
                        ? t('stock.noResults')
                        : t('stock.emptyState')}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredStock.map((item) => (
                    <TableRow
                      key={item.id}
                      className={isDeleting === item.id ? 'opacity-50' : ''}
                    >
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(item)}
                          aria-label={t('stock.editAria', {
                            name: item.genericName,
                          })}
                        >
                          <Edit2 className="size-4" aria-hidden="true" />
                        </Button>
                      </TableCell>
                      <TableCell className="font-medium">
                        {item.genericName}
                      </TableCell>
                      <TableCell>{item.brandName}</TableCell>
                      <TableCell>
                        <Badge
                          variant={categoryBadgeVariant(
                            item.category ?? 'medicine',
                          )}
                        >
                          {t(`stock.category.${item.category ?? 'medicine'}`)}
                        </Badge>
                      </TableCell>
                      <TableCell>{item.strength}</TableCell>
                      <TableCell>{item.form}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono">
                          {item.schedule}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusBadgeVariant(item.status)}>
                          {t(`updates.status.${item.status}`)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono tabular-nums">
                        ₹{item.mrpInr}
                      </TableCell>
                      <TableCell>{item.unit}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenEdit(item)}
                            aria-label={t('stock.editAria', {
                              name: item.genericName,
                            })}
                          >
                            <Edit2 className="size-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(item)}
                            disabled={isDeleting !== null}
                            aria-label={t('stock.deleteAria', {
                              name: item.genericName,
                            })}
                          >
                            {isDeleting === item.id ? (
                              <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                            ) : (
                              <Trash2
                                className="size-4 text-overdue"
                                aria-hidden="true"
                              />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {t('stock.showing', {
                count: filteredStock.length,
                total: branch.stock.length,
              })}
            </span>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? t('stock.editItem') : t('stock.addItem')}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <DialogContent className="p-0">
              <div className="space-y-4 p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="stock-generic-name">
                      {t('stock.genericName')}&nbsp;*
                    </Label>
                    <Input
                      id="stock-generic-name"
                      value={formData.genericName}
                      onChange={(e) =>
                        handleFormChange('genericName', e.target.value)
                      }
                      aria-invalid={!!formErrors.genericName}
                    />
                    {formErrors.genericName && (
                      <p className="text-xs text-destructive">
                        {formErrors.genericName}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="stock-brand-name">
                      {t('stock.brandName')}&nbsp;*
                    </Label>
                    <Input
                      id="stock-brand-name"
                      value={formData.brandName}
                      onChange={(e) =>
                        handleFormChange('brandName', e.target.value)
                      }
                      aria-invalid={!!formErrors.brandName}
                    />
                    {formErrors.brandName && (
                      <p className="text-xs text-destructive">
                        {formErrors.brandName}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="stock-category">
                      {t('stock.category')}&nbsp;*
                    </Label>
                    <Select
                      value={formData.category}
                      onValueChange={(v) =>
                        handleFormChange('category', v as ItemCategory)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="medicine">
                          {t('stock.category.medicine')}
                        </SelectItem>
                        <SelectItem value="medical_device">
                          {t('stock.category.medical_device')}
                        </SelectItem>
                        <SelectItem value="nutraceutical">
                          {t('stock.category.nutraceutical')}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="stock-schedule">
                      {t('stock.schedule')}&nbsp;*
                    </Label>
                    <Select
                      value={formData.schedule}
                      onValueChange={(v) =>
                        handleFormChange('schedule', v as DrugSchedule)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="OTC">
                          {t('stock.schedule.OTC')}
                        </SelectItem>
                        <SelectItem value="H">
                          {t('stock.schedule.H')}
                        </SelectItem>
                        <SelectItem value="H1">
                          {t('stock.schedule.H1')}
                        </SelectItem>
                        <SelectItem value="X">
                          {t('stock.schedule.X')}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    {formErrors.schedule && (
                      <p className="text-xs text-destructive">
                        {formErrors.schedule}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="stock-status">
                      {t('stock.status')}&nbsp;*
                    </Label>
                    <Select
                      value={formData.status}
                      onValueChange={(v) =>
                        handleFormChange('status', v as StockStatus)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="in_stock">
                          {t('updates.status.in_stock')}
                        </SelectItem>
                        <SelectItem value="low_stock">
                          {t('updates.status.low_stock')}
                        </SelectItem>
                        <SelectItem value="out_of_stock">
                          {t('updates.status.out_of_stock')}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="stock-strength">
                      {t('stock.strength')}&nbsp;*
                    </Label>
                    <Input
                      id="stock-strength"
                      value={formData.strength}
                      onChange={(e) =>
                        handleFormChange('strength', e.target.value)
                      }
                      aria-invalid={!!formErrors.strength}
                    />
                    {formErrors.strength && (
                      <p className="text-xs text-destructive">
                        {formErrors.strength}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="stock-form">{t('stock.form')}&nbsp;*</Label>
                    <Input
                      id="stock-form"
                      value={formData.form}
                      onChange={(e) => handleFormChange('form', e.target.value)}
                      aria-invalid={!!formErrors.form}
                    />
                    {formErrors.form && (
                      <p className="text-xs text-destructive">
                        {formErrors.form}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="stock-pack">{t('stock.pack')}</Label>
                    <Input
                      id="stock-pack"
                      value={formData.pack ?? ''}
                      onChange={(e) => handleFormChange('pack', e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="stock-unit">{t('stock.unit')}&nbsp;*</Label>
                    <Input
                      id="stock-unit"
                      value={formData.unit}
                      onChange={(e) => handleFormChange('unit', e.target.value)}
                      aria-invalid={!!formErrors.unit}
                    />
                    {formErrors.unit && (
                      <p className="text-xs text-destructive">
                        {formErrors.unit}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="stock-mrp">
                      {t('stock.mrp')} (₹)&nbsp;*
                    </Label>
                    <Input
                      id="stock-mrp"
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={formData.mrpInr}
                      onChange={(e) =>
                        handleFormChange('mrpInr', Number(e.target.value) || 0)
                      }
                      aria-invalid={!!formErrors.mrpInr}
                    />
                    {formErrors.mrpInr && (
                      <p className="text-xs text-destructive">
                        {formErrors.mrpInr}
                      </p>
                    )}
                  </div>

                  {branch.type === 'hospital' && (
                    <>
                      <div className="space-y-1.5">
                        <Label htmlFor="stock-ptr">{t('stock.ptr')} (₹)</Label>
                        <Input
                          id="stock-ptr"
                          type="number"
                          step="0.01"
                          min="0.01"
                          max={formData.mrpInr}
                          value={formData.ptrInr ?? ''}
                          onChange={(e) =>
                            handleFormChange(
                              'ptrInr',
                              e.target.value
                                ? Number(e.target.value)
                                : undefined,
                            )
                          }
                          aria-invalid={!!formErrors.ptrInr}
                        />
                        {formErrors.ptrInr && (
                          <p className="text-xs text-destructive">
                            {formErrors.ptrInr}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="stock-ptc">{t('stock.ptc')} (₹)</Label>
                        <Input
                          id="stock-ptc"
                          type="number"
                          step="0.01"
                          min="0.01"
                          max={formData.mrpInr}
                          value={formData.ptcInr ?? ''}
                          onChange={(e) =>
                            handleFormChange(
                              'ptcInr',
                              e.target.value
                                ? Number(e.target.value)
                                : undefined,
                            )
                          }
                          aria-invalid={!!formErrors.ptcInr}
                        />
                        {formErrors.ptcInr && (
                          <p className="text-xs text-destructive">
                            {formErrors.ptcInr}
                          </p>
                        )}
                      </div>
                    </>
                  )}

                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="stock-composition">
                      {t('stock.composition')}
                    </Label>
                    <Input
                      id="stock-composition"
                      value={formData.composition ?? ''}
                      onChange={(e) =>
                        handleFormChange('composition', e.target.value)
                      }
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="stock-manufacturer">
                      {t('stock.manufacturer')}
                    </Label>
                    <Input
                      id="stock-manufacturer"
                      value={formData.manufacturer ?? ''}
                      onChange={(e) =>
                        handleFormChange('manufacturer', e.target.value)
                      }
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="stock-price-unit">
                      {t('stock.priceUnit')}
                    </Label>
                    <Input
                      id="stock-price-unit"
                      value={formData.priceUnit ?? ''}
                      onChange={(e) =>
                        handleFormChange('priceUnit', e.target.value)
                      }
                    />
                  </div>
                </div>

                {branch.type === 'hospital' && (
                  <Alert variant="due" className="border-due/50 bg-due/10">
                    <AlertCircle
                      className="size-4 text-due"
                      aria-hidden="true"
                    />
                    <AlertDescription className="text-sm">
                      {t('stock.ptcMrpNote')}
                    </AlertDescription>
                  </Alert>
                )}

                <Separator />

                <div className="flex items-center gap-2">
                  <Button type="submit" disabled={isDeleting !== null}>
                    {editingItem ? t('stock.saveChanges') : t('stock.addItem')}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCloseDialog}
                  >
                    {t('stock.cancel')}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </form>
        </DialogContent>
      </Dialog>

      <ImportStockDialog onImport={handleBulkImport} />
    </section>
  );
}

interface ImportStockDialogProps {
  onImport: (items: MedicineStockItem[]) => void;
}

function ImportStockDialog({ onImport }: ImportStockDialogProps) {
  const { t } = useTranslation('owner');
  const [isOpen, setIsOpen] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [previewItems, setPreviewItems] = useState<MedicineStockItem[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileLoad = async (file: File) => {
    setIsProcessing(true);
    setErrors([]);
    setFileName(file.name);

    try {
      const text = await file.text();
      const Papa = (await import('papaparse')).default;
      const parsed = Papa.parse<Record<string, unknown>>(text, {
        header: true,
        skipEmptyLines: 'greedy',
      });

      if (parsed.errors.length > 0 && parsed.data.length === 0) {
        setErrors([t('console.parseError')]);
        setPreviewItems([]);
        setIsProcessing(false);
        return;
      }

      const headers = parsed.meta.fields ?? [];
      const { rows } = await import('@/features/owner/csvMapping').then((m) =>
        m.mapCsvRowsToPublic(parsed.data, headers),
      );

      const { validateCsvRows } =
        await import('@/features/owner/csvValidation');
      const summary = validateCsvRows(rows);

      if (summary.errorRowCount > 0) {
        const errorMessages = summary.rows
          .filter((r) => !r.valid)
          .flatMap((r) =>
            r.errors.map((e) => `Row ${e.row + 1}: ${e.field} - ${e.message}`),
          );
        setErrors(errorMessages);
        setPreviewItems([]);
      } else {
        const { validateStockBatch } = await import('@/lib/validation');
        const batch = validateStockBatch(rows);
        if (batch.valid) {
          const items: MedicineStockItem[] = batch.items.map((item, index) => ({
            id: crypto.randomUUID(),
            ...item,
            unit: item.unit ?? rows[index]?.unit ?? 'unit',
            updatedDaysAgo: 0,
          }));
          setPreviewItems(items);
        } else {
          setErrors(
            batch.errors.map(
              (e) => `Row ${e.row + 1}: ${e.field} - ${e.message}`,
            ),
          );
          setPreviewItems([]);
        }
      }
    } catch {
      setErrors([t('console.parseError')]);
      setPreviewItems([]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmImport = () => {
    onImport(previewItems);
    setIsOpen(false);
    setFileName(null);
    setPreviewItems([]);
    setErrors([]);
  };

  const statusBadgeVariant = (
    status: StockStatus,
  ): 'default' | 'due' | 'overdue' => {
    switch (status) {
      case 'in_stock':
        return 'default';
      case 'low_stock':
        return 'due';
      case 'out_of_stock':
        return 'overdue';
    }
  };

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setIsOpen(true)}
        className="mt-4"
      >
        <span>{t('stock.importCsv')}</span>
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t('stock.importTitle')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 p-6">
            <div
              className={cn(
                'flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors',
                fileName
                  ? 'border-border bg-card'
                  : 'border-border bg-card hover:border-primary/60',
              )}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) handleFileLoad(file);
              }}
            >
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={(e) =>
                  e.target.files?.[0] && handleFileLoad(e.target.files[0])
                }
                className="sr-only"
                id="import-file-input"
                disabled={isProcessing}
              />
              <label
                htmlFor="import-file-input"
                className="w-full cursor-pointer"
              >
                <p className="text-sm font-semibold text-foreground">
                  {t('stock.dropZoneTitle')}
                </p>
                <p className="mt-1 max-w-md text-xs text-muted-foreground">
                  {t('stock.dropZoneHint')}
                </p>
                {fileName && (
                  <p className="mt-3 text-xs font-medium text-primary">
                    {t('console.fileLoaded', { name: fileName })}
                  </p>
                )}
              </label>
            </div>

            {errors.length > 0 && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4">
                <h4 className="mb-2 font-medium text-destructive">
                  {t('stock.importErrors')}
                </h4>
                <ul className="space-y-1 text-sm text-destructive">
                  {errors.slice(0, 10).map((err, i) => (
                    <li key={i}>• {err}</li>
                  ))}
                  {errors.length > 10 && (
                    <li>... and {errors.length - 10} more</li>
                  )}
                </ul>
              </div>
            )}

            {previewItems.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-foreground">
                  {t('stock.previewTitle', { count: previewItems.length })}
                </h4>
                <div className="max-h-60 overflow-hidden overflow-y-auto rounded-lg border border-border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t('stock.genericName')}</TableHead>
                        <TableHead>{t('stock.brandName')}</TableHead>
                        <TableHead>{t('stock.category')}</TableHead>
                        <TableHead>{t('stock.schedule')}</TableHead>
                        <TableHead>{t('stock.status')}</TableHead>
                        <TableHead className="text-right">
                          {t('stock.mrp')}
                        </TableHead>
                        <TableHead>{t('stock.unit')}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {previewItems.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">
                            {item.genericName}
                          </TableCell>
                          <TableCell>{item.brandName}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="text-xs">
                              {item.category ?? 'medicine'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className="font-mono text-xs"
                            >
                              {item.schedule}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={statusBadgeVariant(item.status)}
                              className="text-xs"
                            >
                              {t(`updates.status.${item.status}`)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-mono tabular-nums">
                            ₹{item.mrpInr}
                          </TableCell>
                          <TableCell>{item.unit}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <Button
                variant="outline"
                onClick={() => setIsOpen(false)}
                disabled={isProcessing}
              >
                {t('stock.cancel')}
              </Button>
              <Button
                onClick={handleConfirmImport}
                disabled={isProcessing || previewItems.length === 0}
              >
                {isProcessing
                  ? t('stock.processing')
                  : t('stock.confirmImport')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

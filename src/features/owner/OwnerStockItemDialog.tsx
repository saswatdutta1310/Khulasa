import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type {
  BranchType,
  DrugSchedule,
  ItemCategory,
  MedicineStockItem,
  StockStatus,
} from '@/lib/types';
import {
  createEmptyStockDraft,
  itemToStockDraft,
  stockDraftToItem,
  validateStockItemDraft,
  type StockItemDraft,
  type StockItemErrors,
} from './ownerStockValidation';

const CATEGORY_OPTIONS: readonly ItemCategory[] = [
  'medicine',
  'medical_device',
  'nutraceutical',
];

const SCHEDULE_OPTIONS: readonly DrugSchedule[] = ['OTC', 'H', 'H1', 'X'];

const STATUS_OPTIONS: readonly StockStatus[] = [
  'in_stock',
  'low_stock',
  'out_of_stock',
];

interface OwnerStockItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branchType: BranchType;
  editingItem: MedicineStockItem | null;
  onApply: (item: MedicineStockItem) => void;
}

export function OwnerStockItemDialog({
  open,
  onOpenChange,
  branchType,
  editingItem,
  onApply,
}: OwnerStockItemDialogProps) {
  const { t } = useTranslation('owner');
  const [draft, setDraft] = useState<StockItemDraft>(() =>
    editingItem ? itemToStockDraft(editingItem) : createEmptyStockDraft(),
  );
  const [errors, setErrors] = useState<StockItemErrors>({});

  const updateField = <K extends keyof StockItemDraft>(
    key: K,
    value: StockItemDraft[K],
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors = validateStockItemDraft(draft, branchType, t);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    onApply(stockDraftToItem(draft, branchType));
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {editingItem
              ? t('stockManager.dialog.editTitle')
              : t('stockManager.dialog.addTitle')}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="stock-item-brand">
                {t('stockManager.dialog.brandName')} *
              </Label>
              <Input
                id="stock-item-brand"
                value={draft.brandName}
                onChange={(e) => updateField('brandName', e.target.value)}
              />
              {errors.brandName ? (
                <p role="alert" className="text-xs text-destructive">
                  {errors.brandName}
                </p>
              ) : null}
            </div>

            <div className="space-y-1">
              <Label htmlFor="stock-item-generic">
                {t('stockManager.dialog.genericName')} *
              </Label>
              <Input
                id="stock-item-generic"
                value={draft.genericName}
                onChange={(e) => updateField('genericName', e.target.value)}
              />
              {errors.genericName ? (
                <p role="alert" className="text-xs text-destructive">
                  {errors.genericName}
                </p>
              ) : null}
            </div>

            <div className="space-y-1">
              <Label htmlFor="stock-item-category">
                {t('stockManager.dialog.category')}
              </Label>
              <select
                id="stock-item-category"
                value={draft.category}
                onChange={(e) =>
                  updateField('category', e.target.value as ItemCategory)
                }
                className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm"
              >
                {CATEGORY_OPTIONS.map((category) => (
                  <option key={category} value={category}>
                    {t(`stockManager.categories.${category}`)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="stock-item-manufacturer">
                {t('stockManager.dialog.manufacturer')}
              </Label>
              <Input
                id="stock-item-manufacturer"
                value={draft.manufacturer}
                onChange={(e) => updateField('manufacturer', e.target.value)}
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="stock-item-composition">
                {t('stockManager.dialog.composition')}
              </Label>
              <Input
                id="stock-item-composition"
                value={draft.composition}
                onChange={(e) => updateField('composition', e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="stock-item-strength">
                {t('stockManager.dialog.strength')} *
              </Label>
              <Input
                id="stock-item-strength"
                value={draft.strength}
                onChange={(e) => updateField('strength', e.target.value)}
              />
              {errors.strength ? (
                <p role="alert" className="text-xs text-destructive">
                  {errors.strength}
                </p>
              ) : null}
            </div>

            <div className="space-y-1">
              <Label htmlFor="stock-item-form">
                {t('stockManager.dialog.form')} *
              </Label>
              <Input
                id="stock-item-form"
                value={draft.form}
                onChange={(e) => updateField('form', e.target.value)}
              />
              {errors.form ? (
                <p role="alert" className="text-xs text-destructive">
                  {errors.form}
                </p>
              ) : null}
            </div>

            <div className="space-y-1">
              <Label htmlFor="stock-item-unit">
                {t('stockManager.dialog.unit')} *
              </Label>
              <Input
                id="stock-item-unit"
                value={draft.unit}
                onChange={(e) => updateField('unit', e.target.value)}
              />
              {errors.unit ? (
                <p role="alert" className="text-xs text-destructive">
                  {errors.unit}
                </p>
              ) : null}
            </div>

            <div className="space-y-1">
              <Label htmlFor="stock-item-pack">
                {t('stockManager.dialog.pack')}
              </Label>
              <Input
                id="stock-item-pack"
                value={draft.pack}
                onChange={(e) => updateField('pack', e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="stock-item-schedule">
                {t('stockManager.dialog.schedule')}
              </Label>
              <select
                id="stock-item-schedule"
                value={draft.schedule}
                onChange={(e) =>
                  updateField('schedule', e.target.value as DrugSchedule)
                }
                className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm"
              >
                {SCHEDULE_OPTIONS.map((schedule) => (
                  <option key={schedule} value={schedule}>
                    {schedule}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="stock-item-status">
                {t('stockManager.dialog.status')}
              </Label>
              <select
                id="stock-item-status"
                value={draft.status}
                onChange={(e) =>
                  updateField('status', e.target.value as StockStatus)
                }
                className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm"
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {t(`stockManager.statuses.${status}`)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="stock-item-mrp">
                {t('stockManager.dialog.mrpInr')} *
              </Label>
              <Input
                id="stock-item-mrp"
                type="number"
                step="0.01"
                value={draft.mrpInr}
                onChange={(e) => updateField('mrpInr', e.target.value)}
              />
              {errors.mrpInr ? (
                <p role="alert" className="text-xs text-destructive">
                  {errors.mrpInr}
                </p>
              ) : null}
            </div>

            {branchType === 'hospital' ? (
              <>
                <div className="space-y-1">
                  <Label htmlFor="stock-item-ptr">
                    {t('stockManager.dialog.ptrInr')}
                  </Label>
                  <Input
                    id="stock-item-ptr"
                    type="number"
                    step="0.01"
                    value={draft.ptrInr}
                    onChange={(e) => updateField('ptrInr', e.target.value)}
                  />
                  {errors.ptrInr ? (
                    <p role="alert" className="text-xs text-destructive">
                      {errors.ptrInr}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="stock-item-ptc">
                    {t('stockManager.dialog.ptcInr')}
                  </Label>
                  <Input
                    id="stock-item-ptc"
                    type="number"
                    step="0.01"
                    value={draft.ptcInr}
                    onChange={(e) => updateField('ptcInr', e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    {t('stockManager.dialog.ptcHint')}
                  </p>
                  {errors.ptcInr ? (
                    <p role="alert" className="text-xs text-destructive">
                      {errors.ptcInr}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="stock-item-price-unit">
                    {t('stockManager.dialog.priceUnit')}
                  </Label>
                  <Input
                    id="stock-item-price-unit"
                    value={draft.priceUnit}
                    onChange={(e) => updateField('priceUnit', e.target.value)}
                  />
                </div>
              </>
            ) : null}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t('stockManager.dialog.cancel')}
            </Button>
            <Button type="submit">{t('stockManager.dialog.save')}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

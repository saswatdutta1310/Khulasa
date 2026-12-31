import type { DrugSchedule, MedicineStockItem, StockStatus } from './types';

export const VALID_SCHEDULES: readonly DrugSchedule[] = ['OTC', 'H', 'H1', 'X'];
export const VALID_STOCK_STATUSES: readonly StockStatus[] = [
  'in_stock',
  'low_stock',
  'out_of_stock',
];

export interface StockValidationError {
  row: number;
  field: string;
  message: string;
}

export interface StockRowInput {
  genericName?: string;
  brandName?: string;
  strength?: string;
  form?: string;
  schedule?: string;
  status?: string;
  mrpInr?: string | number;
  unit?: string;
}

export type ValidatedStockItem = Omit<
  MedicineStockItem,
  'id' | 'updatedDaysAgo'
>;

export function validateStockRow(
  input: StockRowInput,
  rowIndex: number,
): {
  valid: boolean;
  errors: StockValidationError[];
  item?: ValidatedStockItem;
} {
  const errors: StockValidationError[] = [];

  const genericName = input.genericName?.trim() ?? '';
  const brandName = input.brandName?.trim() ?? '';
  const strength = input.strength?.trim() ?? '';
  const form = input.form?.trim() ?? '';
  const schedule = input.schedule?.trim() as DrugSchedule;
  const status = input.status?.trim() as StockStatus;
  const unit = input.unit?.trim() ?? '';
  const mrpInr =
    typeof input.mrpInr === 'number'
      ? input.mrpInr
      : Number(input.mrpInr?.trim() ?? NaN);

  if (!genericName) {
    errors.push({
      row: rowIndex,
      field: 'genericName',
      message: 'Generic name is required',
    });
  }
  if (!brandName) {
    errors.push({
      row: rowIndex,
      field: 'brandName',
      message: 'Brand name is required',
    });
  }
  if (!strength) {
    errors.push({
      row: rowIndex,
      field: 'strength',
      message: 'Strength is required',
    });
  }
  if (!form) {
    errors.push({
      row: rowIndex,
      field: 'form',
      message: 'Dosage form is required',
    });
  }
  if (!VALID_SCHEDULES.includes(schedule)) {
    errors.push({
      row: rowIndex,
      field: 'schedule',
      message: 'Schedule must be one of OTC, H, H1, X',
    });
  }
  if (!VALID_STOCK_STATUSES.includes(status)) {
    errors.push({
      row: rowIndex,
      field: 'status',
      message: 'Status must be one of in_stock, low_stock, out_of_stock',
    });
  }
  if (!Number.isFinite(mrpInr) || mrpInr <= 0) {
    errors.push({
      row: rowIndex,
      field: 'mrpInr',
      message: 'MRP (INR) must be a positive number',
    });
  }
  if (!unit) {
    errors.push({
      row: rowIndex,
      field: 'unit',
      message: 'Pack unit is required',
    });
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: [],
    item: {
      genericName,
      brandName,
      strength,
      form,
      schedule,
      status,
      mrpInr,
      unit,
    },
  };
}

export function validateStockBatch(rows: StockRowInput[]): {
  valid: boolean;
  items: ValidatedStockItem[];
  errors: StockValidationError[];
} {
  const items: ValidatedStockItem[] = [];
  const errors: StockValidationError[] = [];

  rows.forEach((row, index) => {
    const result = validateStockRow(row, index);
    if (result.valid && result.item) {
      items.push(result.item);
    } else {
      errors.push(...result.errors);
    }
  });

  return {
    valid: errors.length === 0,
    items,
    errors,
  };
}

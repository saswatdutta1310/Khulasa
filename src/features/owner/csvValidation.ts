import {
  validateStockRow,
  type StockRowInput,
  type StockValidationError,
} from '@/lib/validation';

export type RowWarningCode =
  | 'restricted_schedule'
  | 'out_of_stock'
  | 'low_stock'
  | 'formula_like_text'
  | 'high_mrp';

export interface RowWarning {
  code: RowWarningCode;
  params?: Record<string, string | number>;
}

export interface ValidatedPreviewRow {
  rowNumber: number;
  raw: StockRowInput;
  valid: boolean;
  errors: StockValidationError[];
  warnings: RowWarning[];
}

export interface CsvValidationSummary {
  rows: ValidatedPreviewRow[];
  totalCount: number;
  validCount: number;
  errorRowCount: number;
  warningRowCount: number;
}

const FORMULA_PREFIX = /^[=+@]/;
const RESTRICTED_SCHEDULES = new Set(['H', 'H1', 'X']);

function hasFormulaLikePrefix(row: StockRowInput): boolean {
  const textFields = [
    row.genericName,
    row.brandName,
    row.strength,
    row.form,
    row.unit,
  ];
  return textFields.some(
    (val) => typeof val === 'string' && FORMULA_PREFIX.test(val.trim()),
  );
}

export function validateCsvRows(
  rows: readonly StockRowInput[],
): CsvValidationSummary {
  let validCount = 0;
  let errorRowCount = 0;
  let warningRowCount = 0;

  const validatedRows: ValidatedPreviewRow[] = rows.map((raw, index) => {
    const result = validateStockRow(raw, index);
    const warnings: RowWarning[] = [];

    const schedule = raw.schedule?.trim() ?? '';
    if (RESTRICTED_SCHEDULES.has(schedule)) {
      warnings.push({ code: 'restricted_schedule', params: { schedule } });
    }

    const status = raw.status?.trim() ?? '';
    if (status === 'out_of_stock') {
      warnings.push({ code: 'out_of_stock' });
    } else if (status === 'low_stock') {
      warnings.push({ code: 'low_stock' });
    }

    if (hasFormulaLikePrefix(raw)) {
      warnings.push({ code: 'formula_like_text' });
    }

    const mrp =
      typeof raw.mrpInr === 'number'
        ? raw.mrpInr
        : Number(raw.mrpInr?.trim() ?? NaN);
    if (Number.isFinite(mrp) && mrp > 10_000) {
      warnings.push({ code: 'high_mrp', params: { mrp } });
    }

    if (result.valid) {
      validCount += 1;
    } else {
      errorRowCount += 1;
    }

    if (warnings.length > 0) {
      warningRowCount += 1;
    }

    return {
      rowNumber: index + 1,
      raw,
      valid: result.valid,
      errors: result.errors,
      warnings,
    };
  });

  return {
    rows: validatedRows,
    totalCount: validatedRows.length,
    validCount,
    errorRowCount,
    warningRowCount,
  };
}

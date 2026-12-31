import Papa from 'papaparse';
import { getIstDateFromDaysAgo } from '@/lib/freshness';
import type { Branch, MedicineStockItem } from '@/lib/types';
import { getHospitalPrices, isHospitalPriceDisclosed } from './stockPricing';

const FORMULA_PREFIX_RE = /^[\t\r ]*[=+\-@]|^[\t\r]/;

export function sanitizeCsvCell(value: string | number): string {
  const str = String(value);
  if (FORMULA_PREFIX_RE.test(str)) {
    return `'${str}`;
  }
  return str;
}

export function buildStockCsv(
  branch: Branch,
  items: readonly MedicineStockItem[],
): string {
  const includeHospitalPrices = isHospitalPriceDisclosed(branch);

  const records = items.map((item) => {
    const base: Record<string, string> = {
      'Generic Name': sanitizeCsvCell(item.genericName),
      'Brand Name': sanitizeCsvCell(item.brandName),
      Strength: sanitizeCsvCell(item.strength),
      Category: sanitizeCsvCell(item.form),
      Unit: sanitizeCsvCell(item.unit),
      Schedule: sanitizeCsvCell(item.schedule),
      Availability: sanitizeCsvCell(item.status),
      'Updated (IST)': sanitizeCsvCell(
        getIstDateFromDaysAgo(item.updatedDaysAgo),
      ),
    };

    if (includeHospitalPrices) {
      const prices = getHospitalPrices(item);
      base['PTR (INR)'] = sanitizeCsvCell(prices.ptrInr.toFixed(2));
      base['PTC (INR)'] = sanitizeCsvCell(prices.ptcInr.toFixed(2));
      base['MRP (INR)'] = sanitizeCsvCell(prices.mrpInr.toFixed(2));
    }

    return base;
  });

  return Papa.unparse(records);
}

export function downloadStockCsv(
  branch: Branch,
  items: readonly MedicineStockItem[],
): void {
  const csv = buildStockCsv(branch, items);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${branch.slug}-stock.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

import type { Branch, MedicineStockItem } from '@/lib/types';

export interface HospitalPrices {
  ptrInr: number;
  ptcInr: number;
  mrpInr: number;
}

export function isHospitalPriceDisclosed(branch: Branch): boolean {
  return branch.type === 'hospital';
}

export function getHospitalPrices(item: MedicineStockItem): HospitalPrices {
  const ptrInr = item.ptrInr ?? Math.round(item.mrpInr * 0.72 * 100) / 100;
  const ptcInr = Math.min(
    item.mrpInr,
    item.ptcInr ?? Math.round(item.mrpInr * 0.8 * 100) / 100,
  );
  return {
    ptrInr,
    ptcInr,
    mrpInr: item.mrpInr,
  };
}

export function formatInr(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}

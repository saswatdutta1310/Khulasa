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
  return {
    ptrInr: Math.round(item.mrpInr * 0.72 * 100) / 100,
    ptcInr: Math.round(item.mrpInr * 0.8 * 100) / 100,
    mrpInr: item.mrpInr,
  };
}

export function formatInr(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}

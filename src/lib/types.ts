export type BranchType = 'hospital' | 'retail';

export type FreshnessStatus = 'current' | 'due' | 'overdue';

export type DrugSchedule = 'OTC' | 'H' | 'H1' | 'X';

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export type ItemCategory = 'medicine' | 'medical_device' | 'nutraceutical';

export interface OpeningHours {
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  open: string;
  close: string;
  closed?: boolean;
}

export interface LicenseRecord {
  formType:
    'Form 20' | 'Form 21' | 'Form 20B' | 'Form 21B' | 'Form 20C' | 'Form 20F';
  licenseNumber: string;
  holderName?: string;
  premisesAddress?: string;
  issueDate?: string;
  validUntil: string;
  status: 'active' | 'renewal_pending';
}

export interface PharmacistInfo {
  name: string;
  registrationNumber: string;
  qualification: string;
  dutyHours?: string;
  photoUrl?: string;
  onDuty: boolean;
}

export interface GrievanceOfficer {
  name: string;
  designation: string;
  phone: string;
  email: string;
}

export interface MedicineStockItem {
  id: string;
  genericName: string;
  brandName: string;
  composition?: string;
  manufacturer?: string;
  category?: ItemCategory;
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
  updatedDaysAgo: number;
}

export interface UpdateHistoryEntry {
  id: string;
  branchSlug: string;
  daysAgo: number;
  summary: string;
  summaryHi: string;
  updatedBy: string;
  itemsUpdated: number;
  category: 'stock' | 'hours' | 'license' | 'inspection';
}

export interface Branch {
  slug: string;
  name: string;
  nameHi: string;
  type: BranchType;
  district: string;
  city: string;
  address: string;
  pincode: string;
  phone: string;
  ownerName?: string;
  gstin?: string;
  about?: string;
  aboutHi?: string;
  services?: string[];
  servicesHi?: string[];
  grievanceOfficer?: GrievanceOfficer;
  hasPTR: boolean;
  hasPTC: boolean;
  lastUpdatedDaysAgo: number;
  is24Hours: boolean;
  hours: OpeningHours[];
  licenses: LicenseRecord[];
  pharmacist: PharmacistInfo;
  stock: MedicineStockItem[];
  history: UpdateHistoryEntry[];
}

import type { Branch, UpdateHistoryEntry } from '@/lib/types';
import type { BranchOwnerEdits } from '@/hooks/useBranch';
import type { OwnerSetupDraft } from './ownerSetupValidation';

export function buildBranchEdits(
  draft: OwnerSetupDraft,
  base: Branch,
): BranchOwnerEdits {
  return {
    name: draft.name.trim(),
    nameHi: draft.nameHi.trim(),
    district: draft.district.trim(),
    city: draft.city.trim(),
    address: draft.address.trim(),
    pincode: draft.pincode.trim(),
    phone: draft.phone.trim(),
    ownerName: draft.ownerName.trim(),
    gstin: draft.gstin.trim(),
    about: draft.about,
    aboutHi: draft.aboutHi,
    services: splitServices(draft.servicesText),
    grievanceOfficer: { ...draft.grievanceOfficer },
    hasPTR: draft.hasPTR,
    hasPTC: draft.hasPTC,
    is24Hours: draft.is24Hours,
    hours: draft.hours,
    licenses: draft.licenses,
    pharmacist: {
      name: draft.pharmacistName.trim(),
      registrationNumber: draft.pharmacistRegistrationNumber.trim(),
      qualification: draft.pharmacistQualification.trim(),
      dutyHours: draft.pharmacistDutyHours,
      photoUrl: draft.pharmacistPhotoUrl || undefined,
      onDuty: draft.pharmacistOnDuty,
    },
    lastUpdatedDaysAgo: 0,
    history: [buildUpdateEntry(draft, base), ...base.history].slice(0, 24),
  };
}

export function buildPreviewBranch(
  base: Branch,
  draft: OwnerSetupDraft,
): Branch {
  return {
    ...base,
    name: draft.name.trim() || base.name,
    nameHi: draft.nameHi.trim() || base.nameHi,
    district: draft.district.trim() || base.district,
    city: draft.city.trim() || base.city,
    address: draft.address.trim() || base.address,
    pincode: draft.pincode.trim() || base.pincode,
    phone: draft.phone.trim() || base.phone,
    ownerName: draft.ownerName.trim() || base.ownerName,
    gstin: draft.gstin.trim() || base.gstin,
    about: draft.about || base.about,
    aboutHi: draft.aboutHi || base.aboutHi,
    services: splitServices(draft.servicesText),
    grievanceOfficer: { ...draft.grievanceOfficer },
    hasPTR: draft.hasPTR,
    hasPTC: draft.hasPTC,
    is24Hours: draft.is24Hours,
    hours: draft.hours,
    licenses: draft.licenses,
    pharmacist: {
      name: draft.pharmacistName.trim() || base.pharmacist.name,
      registrationNumber:
        draft.pharmacistRegistrationNumber.trim() ||
        base.pharmacist.registrationNumber,
      qualification:
        draft.pharmacistQualification.trim() || base.pharmacist.qualification,
      dutyHours: draft.pharmacistDutyHours || base.pharmacist.dutyHours,
      photoUrl: draft.pharmacistPhotoUrl || base.pharmacist.photoUrl,
      onDuty: draft.pharmacistOnDuty,
    },
    lastUpdatedDaysAgo: base.lastUpdatedDaysAgo,
    history: base.history,
  };
}

function buildUpdateEntry(
  draft: OwnerSetupDraft,
  base: Branch,
): UpdateHistoryEntry {
  return {
    id: `owner-edit-${Date.now()}`,
    branchSlug: base.slug,
    daysAgo: 0,
    summary: `Updated pharmacy details: ${draft.name.trim() || base.name}`,
    summaryHi: `फ़ार्मेसी का विवरण अपडेट किया गया: ${
      draft.nameHi.trim() || draft.name.trim() || base.name
    }`,
    updatedBy:
      draft.ownerName.trim() || draft.name.trim() || base.ownerName || 'Owner',
    itemsUpdated: 0,
    category: base.licenses.some(
      (licence, index) =>
        licence.licenseNumber !== draft.licenses[index]?.licenseNumber,
    )
      ? 'license'
      : 'stock',
  };
}

function splitServices(value: string): string[] {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

import type { TFunction } from 'i18next';
import type {
  Branch,
  GrievanceOfficer,
  LicenseRecord,
  OpeningHours,
} from '@/lib/types';

export interface OwnerSetupDraft {
  name: string;
  nameHi: string;
  district: string;
  city: string;
  address: string;
  pincode: string;
  phone: string;
  ownerName: string;
  gstin: string;
  about: string;
  aboutHi: string;
  servicesText: string;
  grievanceOfficer: GrievanceOfficer;
  hasPTR: boolean;
  hasPTC: boolean;
  is24Hours: boolean;
  hours: OpeningHours[];
  licenses: LicenseRecord[];
  pharmacistName: string;
  pharmacistRegistrationNumber: string;
  pharmacistQualification: string;
  pharmacistDutyHours: string;
  pharmacistPhotoUrl: string;
  pharmacistOnDuty: boolean;
}

export type OwnerSetupErrors = Partial<Record<string, string>>;

const PHONE_PATTERN = /^\+?[\d\s-]{7,20}$/;
const GSTIN_PATTERN = /^[0-9A-Z]{15}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function branchToDraft(branch: Branch): OwnerSetupDraft {
  return {
    name: branch.name,
    nameHi: branch.nameHi,
    district: branch.district,
    city: branch.city,
    address: branch.address,
    pincode: branch.pincode,
    phone: branch.phone,
    ownerName: branch.ownerName ?? '',
    gstin: branch.gstin ?? '',
    about: branch.about ?? '',
    aboutHi: branch.aboutHi ?? '',
    servicesText: (branch.services ?? []).join('\n'),
    grievanceOfficer: {
      name: branch.grievanceOfficer?.name ?? '',
      designation: branch.grievanceOfficer?.designation ?? '',
      phone: branch.grievanceOfficer?.phone ?? '',
      email: branch.grievanceOfficer?.email ?? '',
    },
    hasPTR: branch.hasPTR,
    hasPTC: branch.hasPTC,
    is24Hours: branch.is24Hours,
    hours: branch.hours.map((entry) => ({ ...entry })),
    licenses: branch.licenses.map((licence) => ({ ...licence })),
    pharmacistName: branch.pharmacist.name,
    pharmacistRegistrationNumber: branch.pharmacist.registrationNumber,
    pharmacistQualification: branch.pharmacist.qualification,
    pharmacistDutyHours: branch.pharmacist.dutyHours ?? '',
    pharmacistPhotoUrl: branch.pharmacist.photoUrl ?? '',
    pharmacistOnDuty: branch.pharmacist.onDuty,
  };
}

export function validateOwnerSetupDraft(
  draft: OwnerSetupDraft,
  t: TFunction,
): OwnerSetupErrors {
  const errors: OwnerSetupErrors = {};
  const digitCount = (value: string) => value.replace(/\D/g, '').length;

  if (!draft.name.trim()) {
    errors.name = t('setup.errors.name');
  }
  if (!draft.address.trim()) {
    errors.address = t('setup.errors.address');
  }
  if (!draft.city.trim()) {
    errors.city = t('setup.errors.city');
  }
  if (!draft.district.trim()) {
    errors.district = t('setup.errors.district');
  }
  if (!/^\d{6}$/.test(draft.pincode.trim())) {
    errors.pincode = t('setup.errors.pincode');
  }
  if (!PHONE_PATTERN.test(draft.phone.trim()) || digitCount(draft.phone) < 7) {
    errors.phone = t('setup.errors.phone');
  }

  if (draft.licenses.length === 0) {
    errors.licenses = t('setup.errors.licenses');
  } else {
    draft.licenses.forEach((licence, index) => {
      if (!licence.licenseNumber.trim()) {
        errors[`licenseNumber_${index}`] = t('setup.errors.licenseNumber', {
          number: index + 1,
        });
      }
      if (!(licence.holderName ?? '').trim()) {
        errors[`licenseHolder_${index}`] = t('setup.errors.licenseHolder', {
          number: index + 1,
        });
      }
    });
  }

  if (!draft.pharmacistName.trim()) {
    errors.pharmacistName = t('setup.errors.pharmacistName');
  }
  if (!draft.pharmacistRegistrationNumber.trim()) {
    errors.pharmacistRegistrationNumber = t(
      'setup.errors.pharmacistRegistrationNumber',
    );
  }
  if (!draft.pharmacistQualification.trim()) {
    errors.pharmacistQualification = t('setup.errors.pharmacistQualification');
  }

  if (
    draft.gstin.trim() &&
    !GSTIN_PATTERN.test(draft.gstin.trim().toUpperCase())
  ) {
    errors.gstin = t('setup.errors.gstin');
  }

  const grievance: GrievanceOfficer = draft.grievanceOfficer;
  if (
    grievance.phone &&
    (!PHONE_PATTERN.test(grievance.phone) || digitCount(grievance.phone) < 7)
  ) {
    errors.grievancePhone = t('setup.errors.grievancePhone');
  }
  if (grievance.email && !EMAIL_PATTERN.test(grievance.email.trim())) {
    errors.grievanceEmail = t('setup.errors.grievanceEmail');
  }

  const openDays = draft.hours.filter((entry) => !entry.closed);
  if (openDays.length === 0) {
    errors.hours = t('setup.errors.hours');
  } else {
    draft.hours.forEach((entry) => {
      if (entry.closed) return;
      if (!entry.open || !entry.close) {
        errors[`hour_${entry.dayOfWeek}`] = t('setup.errors.hourTime', {
          day: t(`setup.days.${entry.dayOfWeek}`),
        });
        return;
      }
      if (toMinutes(entry.close) <= toMinutes(entry.open)) {
        errors[`hour_${entry.dayOfWeek}`] = t('setup.errors.hourOrder', {
          day: t(`setup.days.${entry.dayOfWeek}`),
        });
      }
    });
  }

  return errors;
}

export function dayLabel(
  dayOfWeek: OpeningHours['dayOfWeek'],
  t: TFunction,
): string {
  return t(`setup.days.${dayOfWeek}`);
}

function toMinutes(value: string): number {
  const [hours, minutes] = value.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

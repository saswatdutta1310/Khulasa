export interface RenewalReminderItem {
  id: string;
  branchSlug: string;
  title: string;
  titleHi: string;
  dueDate: string;
  status: 'action_needed' | 'upcoming';
}

export interface ScheduleH1RegisterEntry {
  id: string;
  branchSlug: string;
  date: string;
  medicine: string;
  quantity: string;
  batchNo: string;
  patient: 'Hidden in demo';
  prescriber: 'Hidden in demo';
}

export interface ScheduleXChecklistItem {
  id: string;
  label: string;
  labelHi: string;
}

export interface NearExpiryAlertItem {
  id: string;
  branchSlug: string;
  medicine: string;
  batchNo: string;
  expiryDate: string;
  daysToExpiry: number;
  quantity: string;
}

export const SAMPLE_H1_REGISTER_ENTRIES: Record<
  string,
  ScheduleH1RegisterEntry[]
> = {
  'gomti-hospital-pharmacy': [
    {
      id: 'h1-gomti-1',
      branchSlug: 'gomti-hospital-pharmacy',
      date: '2026-12-29',
      medicine: 'Amoxicillin + Clavulanic Acid 625 mg',
      quantity: '1 strip (10)',
      batchNo: 'SMP-H1-402',
      patient: 'Hidden in demo',
      prescriber: 'Hidden in demo',
    },
    {
      id: 'h1-gomti-2',
      branchSlug: 'gomti-hospital-pharmacy',
      date: '2026-12-28',
      medicine: 'Cefixime 200 mg',
      quantity: '1 strip (10)',
      batchNo: 'SMP-H1-389',
      patient: 'Hidden in demo',
      prescriber: 'Hidden in demo',
    },
  ],
  'civil-lines-chemist': [
    {
      id: 'h1-civil-1',
      branchSlug: 'civil-lines-chemist',
      date: '2026-12-23',
      medicine: 'Azithromycin 500 mg',
      quantity: '1 strip (5)',
      batchNo: 'SMP-H1-214',
      patient: 'Hidden in demo',
      prescriber: 'Hidden in demo',
    },
  ],
  'kashi-medical-store': [
    {
      id: 'h1-kashi-1',
      branchSlug: 'kashi-medical-store',
      date: '2026-12-17',
      medicine: 'Levofloxacin 500 mg',
      quantity: '1 strip (10)',
      batchNo: 'SMP-H1-118',
      patient: 'Hidden in demo',
      prescriber: 'Hidden in demo',
    },
  ],
};

export const SAMPLE_SCHEDULE_X_CHECKLIST: ScheduleXChecklistItem[] = [
  {
    id: 'sx-lock',
    label: 'Schedule X stock stored in separate locked cabinet',
    labelHi: 'शेड्यूल X स्टॉक अलग बंद अलमारी में संग्रहीत है',
  },
  {
    id: 'sx-copy',
    label: 'Duplicate prescription copies retained for 2 years',
    labelHi: 'प्रिस्क्रिप्शन की डुप्लिकेट प्रतियां 2 वर्ष के लिए सुरक्षित हैं',
  },
  {
    id: 'sx-balance',
    label: 'Daily opening and closing strip balance verified',
    labelHi: 'दैनिक प्रारंभिक और अंतिम स्ट्रिप शेष सत्यापित है',
  },
  {
    id: 'sx-pharmacist',
    label: 'Dispensing countersigned by registered pharmacist',
    labelHi: 'पंजीकृत फ़ार्मासिस्ट द्वारा वितरण प्रतिहस्ताक्षरित है',
  },
];

export const SAMPLE_NEAR_EXPIRY_ALERTS: Record<string, NearExpiryAlertItem[]> =
  {
    'gomti-hospital-pharmacy': [
      {
        id: 'exp-gomti-1',
        branchSlug: 'gomti-hospital-pharmacy',
        medicine: 'Metformin 500 mg (SampleFormin 500)',
        batchNo: 'SMP-B204',
        expiryDate: '2027-01-22',
        daysToExpiry: 22,
        quantity: '4 strips',
      },
      {
        id: 'exp-gomti-2',
        branchSlug: 'gomti-hospital-pharmacy',
        medicine: 'Alprazolam 0.25 mg (SampleRest 0.25)',
        batchNo: 'SMP-B198',
        expiryDate: '2027-02-28',
        daysToExpiry: 59,
        quantity: '2 strips',
      },
    ],
    'civil-lines-chemist': [
      {
        id: 'exp-civil-1',
        branchSlug: 'civil-lines-chemist',
        medicine: 'Cetirizine 10 mg (SampleCet 10)',
        batchNo: 'SMP-C112',
        expiryDate: '2027-02-14',
        daysToExpiry: 45,
        quantity: '6 strips',
      },
    ],
    'kashi-medical-store': [
      {
        id: 'exp-kashi-1',
        branchSlug: 'kashi-medical-store',
        medicine: 'Amoxicillin 500 mg (SampleMox 500)',
        batchNo: 'SMP-K089',
        expiryDate: '2027-01-15',
        daysToExpiry: 15,
        quantity: '5 strips',
      },
    ],
  };

export const SAMPLE_RENEWAL_REMINDERS: Record<string, RenewalReminderItem[]> = {
  'gomti-hospital-pharmacy': [
    {
      id: 'gomti-ren-1',
      branchSlug: 'gomti-hospital-pharmacy',
      title: 'UPPC pharmacist registration renewal window',
      titleHi: 'UPPC फ़ार्मासिस्ट पंजीकरण नवीनीकरण अवधि',
      dueDate: '2027-03-31',
      status: 'upcoming',
    },
  ],
  'civil-lines-chemist': [
    {
      id: 'civil-ren-1',
      branchSlug: 'civil-lines-chemist',
      title: 'Form 20 & Form 21 licence renewal prep',
      titleHi: 'फ़ॉर्म 20 और फ़ॉर्म 21 लाइसेंस नवीनीकरण तैयारी',
      dueDate: '2027-09-30',
      status: 'upcoming',
    },
  ],
  'kashi-medical-store': [
    {
      id: 'kashi-ren-1',
      branchSlug: 'kashi-medical-store',
      title: 'Form 20 licence renewal pending follow-up',
      titleHi: 'फ़ॉर्म 20 लाइसेंस नवीनीकरण लंबित अनुवर्ती कार्रवाई',
      dueDate: '2027-06-30',
      status: 'action_needed',
    },
    {
      id: 'kashi-ren-2',
      branchSlug: 'kashi-medical-store',
      title: 'Cold-chain thermometer calibration log',
      titleHi: 'कोल्ड-चेन थर्मामीटर अंशांकन लॉग',
      dueDate: '2027-02-15',
      status: 'action_needed',
    },
  ],
};

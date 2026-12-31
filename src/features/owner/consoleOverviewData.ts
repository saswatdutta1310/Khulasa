export interface RenewalReminderItem {
  id: string;
  branchSlug: string;
  title: string;
  titleHi: string;
  dueDate: string;
  status: 'action_needed' | 'upcoming';
}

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

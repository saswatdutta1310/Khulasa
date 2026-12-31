export const publicTranslations = {
  en: {
    sampleDataRibbon: 'Sample data — demonstration only',
    loadingState: 'Loading disclosure register...',
    brandName: 'Khulasa',
    brandSubtitle: 'Pharmacy Disclosure Register · Uttar Pradesh',
    homeTitle: 'Khulasa Pharmacy Disclosure Directory',
    branchTitle: 'Branch Disclosure',
    stockTitle: 'Stock Availability',
    proofTitle: 'Proof & Licenses',
    policiesTitle: 'Disclosure Policies',
    checkTitle: 'Prescription & Schedule Check',
    notFoundTitle: 'Page Not Found',
    nav: {
      mainLabel: 'Primary navigation',
      branchLabel: 'Branch register navigation',
      skipToContent: 'Skip to content',
      directory: 'Directory',
      policies: 'Policies',
      overview: 'Overview',
      stock: 'Stock',
      proof: 'Proof & Licenses',
      check: 'Prescription Check',
      activeRegister: 'Register',
    },
    footer: {
      adrHeading: 'ADR Helpline (Pharmacovigilance)',
      adrHelplineNumber: '1800-180-3024',
      adrDescription:
        'Toll-free helpline for reporting suspected adverse drug reactions.',
      reportAdrLink: 'Submit branch ADR report',
      disclaimer:
        'Demonstration register using synthetic sample data. Not medical advice, not government-approved, and does not guarantee regulatory compliance.',
      linksLabel: 'Footer navigation',
    },
    language: {
      label: 'Language',
      en: 'EN',
      hi: 'हिन्दी',
      switchToEn: 'Switch language to English',
      switchToHi: 'Switch language to Hindi',
    },
    schedule: {
      OTC: {
        code: 'OTC',
        label: 'Over the counter',
      },
      H: {
        code: 'Rx · H',
        label: 'Schedule H — Prescription required',
      },
      H1: {
        code: 'Rx · H1',
        label: 'Schedule H1 — Restricted register',
      },
      X: {
        code: 'Rx · X',
        label: 'Schedule X — Narcotic / psychotropic',
      },
    },
    dateStamp: {
      updated: 'Updated',
      ariaLabel: 'Last updated {{date}} ({{status}})',
      status: {
        current: 'Current',
        due: 'Due',
        overdue: 'Overdue',
      },
    },
    branchLanding: {
      notFoundHeading: 'Branch register not found',
      notFoundBody:
        'No sample pharmacy register matches this address. Return to the directory to choose a branch.',
      backToDirectory: 'Back to directory',
      type: {
        hospital: 'Hospital Pharmacy',
        retail: 'Retail Medical Store',
      },
      pinLabel: 'PIN',
      openNow: 'Open now',
      closedNow: 'Closed now',
      open24Hours: 'Open 24 hours (IST)',
      todayHours: 'Today: {{open}}–{{close}} IST',
      closedToday: 'Closed today',
      searchMedicines: 'Search medicines',
      verifyLicence: 'Verify licence',
      licencesHeading: 'Disclosed licences (sample)',
      validUntil: 'Valid until {{date}}',
      licenceStatus: {
        active: 'Active',
        renewal_pending: 'Renewal pending',
      },
      viewProofDetails: 'View licence & register details',
      noLicencesDisclosed:
        'No licences are currently disclosed for this branch.',
      pharmacistHeading: 'Registered pharmacist',
      portraitPlaceholder: 'Sample portrait placeholder',
      registrationLabel: 'Reg. No.',
      onDuty: 'On duty',
      offDuty: 'Off duty',
      enquiryHeading: 'Counter enquiry contact',
      notForOrders: 'Not for orders',
      grievanceHeading: 'Grievance & ADR reporting',
      reportGrievance: 'Report side effect or grievance',
      grievancePolicy: 'Disclosure policy',
      counterCheck: 'Counter check',
      listenStart: 'Listen',
      listenStop: 'Stop',
      listenSpeech:
        '{{name}}. Disclosed licences: {{licences}}. Registered pharmacist: {{pharmacist}}, registration {{regNo}}, {{dutyStatus}}. Last updated on {{date}}.',
    },
    stock: {
      heading: 'Stock availability',
      prescriptionNoticeTitle: 'Prescription & counter disclosure notice',
      prescriptionNoticeBody:
        'Listed medicines are shown for counter availability only. Schedule H, H1, and X medicines require a valid prescription from a registered medical practitioner. No online orders or medical advice.',
      columns: {
        generic: 'Generic name',
        brand: 'Brand',
        category: 'Category',
        schedule: 'Schedule',
        availability: 'Availability',
        updated: 'Updated',
        ptr: 'PTR',
        ptc: 'PTC',
        mrp: 'MRP',
      },
      status: {
        in_stock: 'In stock',
        low_stock: 'Low stock',
        out_of_stock: 'Out of stock',
      },
      emptyState: 'No medicines match the current filters.',
      noStockDisclosed:
        'No stock items are currently disclosed for this branch.',
      rowCount: 'Showing {{shown}} of {{total}} items',
      searchLabel: 'Search medicines',
      searchPlaceholder: 'Search by generic or brand name',
      categoryLabel: 'Category',
      allCategories: 'All categories',
      scheduleLabel: 'Schedule',
      allSchedules: 'All schedules',
      availabilityLabel: 'Availability',
      allAvailability: 'All availability',
      clearFilters: 'Clear filters',
      downloadCsv: 'Download CSV',
    },
    proof: {
      heading: 'Licence & Pharmacist Disclosure',
      lastConfirmed: 'Last confirmed by owner on {{date}}',
      noSealNote:
        'Details below are disclosed by the pharmacy owner. Check registration directly with UP FSDA or the Uttar Pradesh State Pharmacy Council (UPSPC).',
      licencesHeading: 'Disclosed licences (sample)',
      columns: {
        form: 'Form',
        number: 'Licence number',
        holder: 'Holder & premises',
        validUntil: 'Valid until',
        status: 'Status (declared)',
      },
      licenceStatus: {
        active: 'Declared active',
        renewal_pending: 'Renewal pending',
      },
      pharmacistHeading: 'Registered pharmacist & duty hours',
      physicalCertificateNote:
        'Original UPSPC registration certificate is displayed physically at the premises.',
      hoursLabel: 'Duty / counter hours',
      enquiryHeading: 'Premises & enquiry contact',
      typeLabel: 'Pharmacy type',
      addressLabel: 'Licensed premises',
      phoneLabel: 'Enquiry phone',
      registersLabel: 'Hospital registers',
      ptrPtcDisclosed: 'PTR & PTC registers maintained',
      backToOverview: 'Back to branch overview',
    },
    policies: {
      heading: 'Disclosure Policies & Legal Notices',
      subtitle:
        'Standard regulatory disclosures and patient safety notices for sample branches.',
      samplePharmacyName: 'Khulasa Sample Pharmacy',
      tocLabel: 'On this page',
      disclaimerHeading: 'General disclaimer',
      disclaimerBody:
        'This website is maintained by {{pharmacyName}} to disclose licence, pharmacist and stock information. It is not a government website. Information was last updated on {{date}} and availability may have changed. It is not medical advice. Medicines are not sold or booked through this website.',
      priceNoteHeading: 'Price note (hospital pharmacies)',
      priceNoteBody:
        'PTR is the rate at which this pharmacy bought the item. PTC is the price charged to the patient. PTC does not exceed the MRP. Check the unit and pack size before comparing.',
      schedulesHeading: 'Prescription medicines (Schedule H, H1, X)',
      scheduleHBody:
        'Prescription medicine (Schedule H). Supplied only against a valid prescription of a Registered Medical Practitioner. This listing is a disclosure, not an advertisement or offer to sell.',
      scheduleH1Body:
        'Schedule H1 medicine. Supplied only against a valid prescription. The pharmacy records each supply in a register as required by law. Do not take or stop this medicine without medical advice.',
      scheduleXBody:
        'Schedule X medicine. Supplied only by a specially licensed pharmacy against a prescription in duplicate. It cannot be reserved or ordered online or by message.',
      privacyHeading: 'Privacy notice',
      privacyBody:
        'You can view this website without logging in. We do not use tracking cookies or ask for your name or prescription. Our hosting provider may keep basic technical logs for security. If you contact us, we use your details only to answer you.',
      grievanceHeading: 'Grievance redressal',
      grievanceBody:
        'Grievance Officer: {{name}}, {{designation}}. Email: {{email}}. Phone: {{phone}}. Address: {{address}}. We acknowledge complaints within 48 hours and aim to resolve them within one month. You receive a copy of your complaint as recorded. Please do not send prescriptions or health records unless we ask through a secure channel. You may also call the National Consumer Helpline on 1915.',
      grievanceOfficerName: 'Sample Officer',
      grievanceOfficerDesignation: 'Grievance Officer (Sample)',
      grievanceOfficerEmail: 'grievance@sample.khulasa.invalid',
      grievanceOfficerPhone: '+91-522-000-0199',
      grievanceOfficerAddress: 'Sample Medical Enclave, Lucknow, Uttar Pradesh',
      adrHeading: 'ADR reporting (PvPI)',
      adrBody:
        'Had a side effect from a medicine? Scan the PvPI QR code or call 1800-180-3024 (toll-free, Monday to Friday, 9:00 AM to 5:30 PM). In an emergency, go to the nearest hospital.',
      pvpiQrSlotTitle: 'Official PvPI QR image slot (IPC)',
      pvpiQrSlotBody:
        'Place the official IPC PvPI QR image here at the counter or in production. Never generate a look-alike code.',
    },
    notFound: {
      codeLabel: '404',
      description:
        'This address does not match any disclosure page or sample branch register. Check the link or choose one of the options below.',
      backToDirectory: 'Back to directory',
      viewPolicies: 'View disclosure policies',
      sampleBranchesHeading: 'Sample branch registers',
    },
    home: {
      eyebrow: 'Pharmacy owner preview · Sample data',
      headline: 'Public pharmacy disclosures in one clear page',
      subtitle:
        'Share your counter licences, registered pharmacist, and daily stock availability in English and Hindi.',
      pickerHeading: 'Sample branches',
      pickerHint:
        'Select a sample branch to preview its public page and owner tools.',
      emptyBranches: 'No sample branches are currently available.',
      openBranchPage: 'Open branch page',
      phonePreviewLabel: 'Live phone preview',
      phonePreviewUrl: '/b/{{slug}}',
      previewLicencesLabel: 'Disclosed licences',
      previewPharmacistLabel: 'Pharmacist',
      ownerToolsHeading: 'Owner tools',
      ownerToolsHint:
        'Links to the demonstration console, printable counter poster, and inspection file.',
      consoleLinkTitle: 'Owner console',
      consoleLinkDesc: 'Upload sample stock CSV and review changes',
      posterLinkTitle: 'Counter QR poster',
      posterLinkDesc: 'Printable counter sheet for the selected branch',
      inspectionLinkTitle: 'Inspection file',
      inspectionLinkDesc: 'Disclosed licences, pharmacist, and update log',
    },
    check: {
      heading: 'Counter check',
      subtitle:
        'Compare what is displayed at the counter with this page. Your answers stay on this screen and are not saved.',
      stepLabel: 'Step {{number}} of 3',
      step1Title: 'Does the licence number on the wall match?',
      step1Hint:
        'Compare the Form 20 / 21 licence number displayed on the wall with the disclosed number below.',
      step2Title: 'Is the pharmacist shown here present or on duty?',
      step2Hint:
        'Check whether the registered pharmacist named below is present at the counter or listed on duty.',
      step3Title: 'Is the date stamp recent?',
      step3Hint:
        'Check the last-updated date shown on this disclosure ({{date}}).',
      options: {
        yes: 'Yes, matches',
        no: 'No, mismatch',
        unsure: 'Not visible / unsure',
        pharmacistYes: 'Yes, present',
        pharmacistNo: 'No, not present',
        recentYes: 'Yes, recent',
        recentNo: 'No, outdated',
      },
      notAnswered: 'Not answered yet',
      summaryHeading: 'Summary of your check',
      summaryNote:
        'This summary is shown only for your reference and is not saved or scored.',
      summaryLicenceLabel: 'Licence number on wall',
      summaryPharmacistLabel: 'Pharmacist on duty',
      summaryDateLabel: 'Date stamp',
      allMatchedNote:
        'All three items matched what you saw at the counter. No further action is needed.',
      grievanceHeading: 'Grievance contact for a mismatch',
      grievanceNote:
        'If something did not match or was unclear, you can contact the branch or the Grievance Officer below. You can edit the message before sending or copying it.',
      messageLabel: 'Prefilled message (editable)',
      copyMessage: 'Copy message',
      copiedMessage: 'Copied',
      resetMessage: 'Reset message',
      prefillIntro:
        'Counter check note for {{branchName}} (disclosure dated {{date}}):',
      prefillLicenceMismatch:
        '- The licence number on the wall did not match the disclosed number.',
      prefillLicenceUnsure:
        '- The licence number on the wall was not visible or could not be confirmed.',
      prefillPharmacistMismatch:
        '- The named pharmacist was not present or on duty at the counter.',
      prefillPharmacistUnsure:
        '- Pharmacist presence at the counter could not be confirmed.',
      prefillDateMismatch:
        '- The date stamp on the disclosure appeared outdated.',
      prefillDateUnsure: '- The date stamp could not be confirmed.',
      prefillOutro: 'Please review and share an update.',
    },
  },
  hi: {
    sampleDataRibbon: 'नमूना डेटा — केवल प्रदर्शन के लिए',
    loadingState: 'प्रकटीकरण रजिस्टर लोड हो रहा है...',
    brandName: 'खुलासा',
    brandSubtitle: 'फ़ार्मेसी प्रकटीकरण रजिस्टर · उत्तर प्रदेश',
    homeTitle: 'खुलासा फ़ार्मेसी प्रकटीकरण निर्देशिका',
    branchTitle: 'शाखा प्रकटीकरण',
    stockTitle: 'स्टॉक उपलब्धता',
    proofTitle: 'प्रमाण और लाइसेंस',
    policiesTitle: 'प्रकटीकरण नीतियाँ',
    checkTitle: 'पर्ची और अनुसूची जाँच',
    notFoundTitle: 'पृष्ठ नहीं मिला',
    nav: {
      mainLabel: 'मुख्य नेविगेशन',
      branchLabel: 'शाखा रजिस्टर नेविगेशन',
      skipToContent: 'सामग्री पर जाएँ',
      directory: 'निर्देशिका',
      policies: 'नीतियाँ',
      overview: 'सारांश',
      stock: 'स्टॉक',
      proof: 'प्रमाण और लाइसेंस',
      check: 'पर्ची जाँच',
      activeRegister: 'रजिस्टर',
    },
    footer: {
      adrHeading: 'एडीआर हेल्पलाइन (फार्माकोविजिलेंस)',
      adrHelplineNumber: '1800-180-3024',
      adrDescription:
        'दवा के संदिग्ध प्रतिकूल प्रभाव की रिपोर्ट करने हेतु टोल-फ्री हेल्पलाइन।',
      reportAdrLink: 'शाखा एडीआर रिपोर्ट दर्ज करें',
      disclaimer:
        'यह काल्पनिक नमूना डेटा वाला प्रदर्शन रजिस्टर है। यह चिकित्सकीय सलाह नहीं है, सरकार द्वारा अनुमोदित नहीं है, और नियामक अनुपालन की गारंटी नहीं देता।',
      linksLabel: 'फ़ुटर नेविगेशन',
    },
    language: {
      label: 'भाषा',
      en: 'EN',
      hi: 'हिन्दी',
      switchToEn: 'भाषा को अंग्रेज़ी में बदलें',
      switchToHi: 'भाषा को हिन्दी में बदलें',
    },
    schedule: {
      OTC: {
        code: 'OTC',
        label: 'बिना पर्ची (ओवर द काउंटर)',
      },
      H: {
        code: 'Rx · H',
        label: 'अनुसूची H — पर्ची आवश्यक',
      },
      H1: {
        code: 'Rx · H1',
        label: 'अनुसूची H1 — प्रतिबंधित रजिस्टर',
      },
      X: {
        code: 'Rx · X',
        label: 'अनुसूची X — विशेष नियंत्रित दवा',
      },
    },
    dateStamp: {
      updated: 'अद्यतन',
      ariaLabel: 'अंतिम अद्यतन {{date}} ({{status}})',
      status: {
        current: 'अद्यतित',
        due: 'देय',
        overdue: 'अतिदेय',
      },
    },
    branchLanding: {
      notFoundHeading: 'शाखा रजिस्टर नहीं मिला',
      notFoundBody:
        'इस पते से कोई नमूना फ़ार्मेसी रजिस्टर मेल नहीं खाता। शाखा चुनने के लिए निर्देशिका पर लौटें।',
      backToDirectory: 'निर्देशिका पर लौटें',
      type: {
        hospital: 'अस्पताल फ़ार्मेसी',
        retail: 'खुदरा मेडिकल स्टोर',
      },
      pinLabel: 'पिन',
      openNow: 'अभी खुला है',
      closedNow: 'अभी बंद है',
      open24Hours: '24 घंटे खुला (IST)',
      todayHours: 'आज: {{open}}–{{close}} IST',
      closedToday: 'आज बंद',
      searchMedicines: 'दवाइयाँ खोजें',
      verifyLicence: 'लाइसेंस सत्यापित करें',
      licencesHeading: 'प्रकट लाइसेंस (नमूना)',
      validUntil: '{{date}} तक वैध',
      licenceStatus: {
        active: 'सक्रिय',
        renewal_pending: 'नवीनीकरण लंबित',
      },
      viewProofDetails: 'लाइसेंस और रजिस्टर विवरण देखें',
      noLicencesDisclosed: 'इस शाखा के लिए अभी कोई लाइसेंस प्रकट नहीं किया गया है।',
      pharmacistHeading: 'पंजीकृत फ़ार्मासिस्ट',
      portraitPlaceholder: 'नमूना फ़ोटो स्थान',
      registrationLabel: 'पंजीकरण सं.',
      onDuty: 'ड्यूटी पर',
      offDuty: 'ड्यूटी पर नहीं',
      enquiryHeading: 'काउंटर पूछताछ संपर्क',
      notForOrders: 'ऑर्डर के लिए नहीं',
      grievanceHeading: 'शिकायत और एडीआर रिपोर्टिंग',
      reportGrievance: 'दुष्प्रभाव या शिकायत दर्ज करें',
      grievancePolicy: 'प्रकटीकरण नीति',
      counterCheck: 'काउंटर जाँच',
      listenStart: 'सुनें',
      listenStop: 'रोकें',
      listenSpeech:
        '{{name}}। प्रकट लाइसेंस: {{licences}}। पंजीकृत फ़ार्मासिस्ट: {{pharmacist}}, पंजीकरण संख्या {{regNo}}, {{dutyStatus}}। अंतिम अपडेट {{date}}।',
    },
    stock: {
      heading: 'स्टॉक उपलब्धता',
      prescriptionNoticeTitle: 'पर्ची और काउंटर प्रकटीकरण सूचना',
      prescriptionNoticeBody:
        'सूचीबद्ध दवाइयाँ केवल काउंटर उपलब्धता की जानकारी के लिए हैं। अनुसूची H, H1 और X की दवाइयों के लिए पंजीकृत चिकित्सक की वैध पर्ची आवश्यक है। ऑनलाइन ऑर्डर या चिकित्सकीय सलाह नहीं।',
      columns: {
        generic: 'जेनेरिक नाम',
        brand: 'ब्रांड',
        category: 'श्रेणी',
        schedule: 'अनुसूची',
        availability: 'उपलब्धता',
        updated: 'अद्यतन',
        ptr: 'पीटीआर (PTR)',
        ptc: 'पीटीसी (PTC)',
        mrp: 'एमआरपी (MRP)',
      },
      status: {
        in_stock: 'उपलब्ध',
        low_stock: 'कम स्टॉक',
        out_of_stock: 'स्टॉक समाप्त',
      },
      emptyState: 'वर्तमान फ़िल्टर से कोई दवाई मेल नहीं खाती।',
      noStockDisclosed: 'इस शाखा के लिए अभी कोई स्टॉक प्रविष्टि प्रकट नहीं की गई है।',
      rowCount: '{{total}} में से {{shown}} प्रविष्टियाँ दिखाई जा रही हैं',
      searchLabel: 'दवाइयाँ खोजें',
      searchPlaceholder: 'जेनेरिक या ब्रांड नाम से खोजें',
      categoryLabel: 'श्रेणी',
      allCategories: 'सभी श्रेणियाँ',
      scheduleLabel: 'अनुसूची',
      allSchedules: 'सभी अनुसूचियाँ',
      availabilityLabel: 'उपलब्धता',
      allAvailability: 'सभी उपलब्धता',
      clearFilters: 'फ़िल्टर साफ़ करें',
      downloadCsv: 'CSV डाउनलोड करें',
    },
    proof: {
      heading: 'लाइसेंस और फ़ार्मासिस्ट प्रकटीकरण',
      lastConfirmed: 'स्वामी द्वारा अंतिम पुष्टि: {{date}}',
      noSealNote:
        'नीचे दिया गया विवरण फ़ार्मेसी स्वामी द्वारा प्रकट किया गया है। पंजीकरण की जाँच सीधे UP FSDA या उत्तर प्रदेश राज्य फ़ार्मेसी परिषद (UPSPC) से करें।',
      licencesHeading: 'प्रकट लाइसेंस (नमूना)',
      columns: {
        form: 'फ़ॉर्म',
        number: 'लाइसेंस संख्या',
        holder: 'धारक एवं परिसर',
        validUntil: 'वैधता तिथि',
        status: 'स्थिति (घोषित)',
      },
      licenceStatus: {
        active: 'घोषित सक्रिय',
        renewal_pending: 'नवीनीकरण लंबित',
      },
      pharmacistHeading: 'पंजीकृत फ़ार्मासिस्ट एवं ड्यूटी समय',
      physicalCertificateNote:
        'मूल UPSPC पंजीकरण प्रमाणपत्र परिसर में भौतिक रूप से प्रदर्शित है।',
      hoursLabel: 'ड्यूटी / काउंटर समय',
      enquiryHeading: 'परिसर एवं पूछताछ संपर्क',
      typeLabel: 'फ़ार्मेसी प्रकार',
      addressLabel: 'लाइसेंस प्राप्त परिसर',
      phoneLabel: 'पूछताछ फ़ोन',
      registersLabel: 'अस्पताल रजिस्टर',
      ptrPtcDisclosed: 'PTR और PTC रजिस्टर संधारित',
      backToOverview: 'शाखा सारांश पर लौटें',
    },
    policies: {
      heading: 'प्रकटीकरण नीतियाँ एवं विधिक सूचनाएँ',
      subtitle: 'नमूना शाखाओं के लिए मानक नियामक प्रकटीकरण और रोगी सुरक्षा सूचनाएँ।',
      samplePharmacyName: 'खुलासा नमूना फ़ार्मेसी',
      tocLabel: 'इस पृष्ठ पर',
      disclaimerHeading: 'सामान्य अस्वीकरण',
      disclaimerBody:
        'यह वेबसाइट {{pharmacyName}} द्वारा लाइसेंस, फार्मासिस्ट और स्टॉक की जानकारी सार्वजनिक करने के लिए चलाई जाती है। यह सरकारी वेबसाइट नहीं है। जानकारी अंतिम बार {{date}} को अपडेट की गई थी और उपलब्धता बदल सकती है। यह चिकित्सकीय सलाह नहीं है। इस वेबसाइट से दवाएँ न तो बेची जाती हैं और न बुक की जाती हैं।',
      priceNoteHeading: 'मूल्य सूचना (अस्पताल फ़ार्मेसी)',
      priceNoteBody:
        'PTR वह दर है जिस पर इस फ़ार्मेसी ने वस्तु ख़रीदी है। PTC वह मूल्य है जो मरीज़ से लिया जाता है। PTC, MRP से अधिक नहीं है। तुलना करने से पहले इकाई और पैक साइज़ देखें।',
      schedulesHeading: 'पर्चे की दवाइयाँ (अनुसूची H, H1, X)',
      scheduleHBody:
        'पर्चे वाली दवा (शेड्यूल H)। केवल पंजीकृत चिकित्सा व्यवसायी के वैध पर्चे पर दी जाती है। यह सूची केवल जानकारी के लिए है, विज्ञापन या बिक्री का प्रस्ताव नहीं।',
      scheduleH1Body:
        'शेड्यूल H1 दवा। केवल वैध पर्चे पर दी जाती है। कानून के अनुसार फ़ार्मेसी हर बिक्री का विवरण रजिस्टर में दर्ज करती है। डॉक्टर की सलाह के बिना यह दवा न लें और न बंद करें।',
      scheduleXBody:
        'शेड्यूल X दवा। केवल विशेष लाइसेंस वाली फ़ार्मेसी द्वारा, दो प्रतियों वाले पर्चे पर दी जाती है। इसे ऑनलाइन या संदेश से बुक या ऑर्डर नहीं किया जा सकता।',
      privacyHeading: 'गोपनीयता सूचना',
      privacyBody:
        'आप बिना लॉगिन किए यह वेबसाइट देख सकते हैं। हम ट्रैकिंग कुकीज़ का उपयोग नहीं करते और आपका नाम या पर्चा नहीं माँगते। सुरक्षा के लिए होस्टिंग सेवा बुनियादी तकनीकी लॉग रख सकती है। आप संपर्क करें तो आपकी जानकारी केवल उत्तर देने के लिए उपयोग होगी।',
      grievanceHeading: 'शिकायत निवारण',
      grievanceBody:
        'शिकायत अधिकारी: {{name}}, {{designation}}। ईमेल: {{email}}। फ़ोन: {{phone}}। पता: {{address}}। हम 48 घंटे के भीतर शिकायत की प्राप्ति स्वीकार करते हैं और एक महीने के भीतर समाधान का प्रयास करते हैं। आपको दर्ज की गई शिकायत की प्रति दी जाती है। सुरक्षित माध्यम से माँगे बिना पर्चा या स्वास्थ्य रिकॉर्ड न भेजें। आप राष्ट्रीय उपभोक्ता हेल्पलाइन 1915 पर भी कॉल कर सकते हैं।',
      grievanceOfficerName: 'नमूना अधिकारी',
      grievanceOfficerDesignation: 'शिकायत अधिकारी (नमूना)',
      grievanceOfficerEmail: 'grievance@sample.khulasa.invalid',
      grievanceOfficerPhone: '+91-522-000-0199',
      grievanceOfficerAddress: 'नमूना मेडिकल एन्क्लेव, लखनऊ, उत्तर प्रदेश',
      adrHeading: 'एडीआर रिपोर्टिंग (PvPI)',
      adrBody:
        'किसी दवा से दुष्प्रभाव हुआ? PvPI QR कोड स्कैन करें या 1800-180-3024 पर कॉल करें (टोल-फ्री, सोमवार से शुक्रवार, सुबह 9:00 से शाम 5:30)। आपात स्थिति में नज़दीकी अस्पताल जाएँ।',
      pvpiQrSlotTitle: 'आधिकारिक PvPI QR छवि स्थान (IPC)',
      pvpiQrSlotBody:
        'यहाँ आधिकारिक IPC PvPI QR छवि लगाएँ। कभी भी मिलता-जुलता कोड न बनाएँ।',
    },
    notFound: {
      codeLabel: '404',
      description:
        'यह पता किसी प्रकटीकरण पृष्ठ या नमूना शाखा रजिस्टर से मेल नहीं खाता। लिंक की जाँच करें या नीचे दिए विकल्पों में से चुनें।',
      backToDirectory: 'निर्देशिका पर लौटें',
      viewPolicies: 'प्रकटीकरण नीतियाँ देखें',
      sampleBranchesHeading: 'नमूना शाखा रजिस्टर',
    },
    home: {
      eyebrow: 'फ़ार्मेसी स्वामी पूर्वावलोकन · नमूना डेटा',
      headline: 'एक स्पष्ट पृष्ठ पर सार्वजनिक फ़ार्मेसी प्रकटीकरण',
      subtitle:
        'अंग्रेज़ी और हिन्दी में अपने काउंटर लाइसेंस, पंजीकृत फ़ार्मासिस्ट और दैनिक स्टॉक उपलब्धता साझा करें।',
      pickerHeading: 'नमूना शाखाएँ',
      pickerHint: 'सार्वजनिक पृष्ठ और स्वामी उपकरण देखने के लिए एक नमूना शाखा चुनें।',
      emptyBranches: 'अभी कोई नमूना शाखा उपलब्ध नहीं है।',
      openBranchPage: 'शाखा पृष्ठ खोलें',
      phonePreviewLabel: 'लाइव फ़ोन पूर्वावलोकन',
      phonePreviewUrl: '/b/{{slug}}',
      previewLicencesLabel: 'प्रकट लाइसेंस',
      previewPharmacistLabel: 'फ़ार्मासिस्ट',
      ownerToolsHeading: 'स्वामी उपकरण',
      ownerToolsHint:
        'प्रदर्शन कंसोल, प्रिंट करने योग्य काउंटर पोस्टर और निरीक्षण फ़ाइल के लिंक।',
      consoleLinkTitle: 'स्वामी कंसोल',
      consoleLinkDesc: 'नमूना स्टॉक CSV अपलोड करें और बदलाव देखें',
      posterLinkTitle: 'काउंटर QR पोस्टर',
      posterLinkDesc: 'चयनित शाखा के लिए प्रिंट करने योग्य काउंटर शीट',
      inspectionLinkTitle: 'निरीक्षण फ़ाइल',
      inspectionLinkDesc: 'प्रकट लाइसेंस, फ़ार्मासिस्ट और अपडेट लॉग',
    },
    check: {
      heading: 'काउंटर जाँच',
      subtitle:
        'काउंटर पर प्रदर्शित जानकारी की इस पृष्ठ से तुलना करें। आपके उत्तर केवल इसी स्क्रीन पर रहते हैं और सहेजे नहीं जाते।',
      stepLabel: 'चरण {{number}} / 3',
      step1Title: 'क्या दीवार पर लिखा लाइसेंस नंबर मेल खाता है?',
      step1Hint:
        'दीवार पर प्रदर्शित फ़ॉर्म 20 / 21 लाइसेंस संख्या की नीचे दिए नंबर से तुलना करें।',
      step2Title: 'क्या यहाँ दिखाए गए फ़ार्मासिस्ट मौजूद या ड्यूटी पर हैं?',
      step2Hint:
        'जाँचें कि नीचे नामित पंजीकृत फ़ार्मासिस्ट काउंटर पर मौजूद हैं या ड्यूटी पर दर्ज हैं।',
      step3Title: 'क्या दिनांक मुहर हाल की है?',
      step3Hint: 'इस प्रकटीकरण पर दिखाई गई अंतिम अपडेट तिथि ({{date}}) देखें।',
      options: {
        yes: 'हाँ, मेल खाता है',
        no: 'नहीं, अंतर है',
        unsure: 'दिखाई नहीं दे रहा / अनिश्चित',
        pharmacistYes: 'हाँ, मौजूद हैं',
        pharmacistNo: 'नहीं, मौजूद नहीं हैं',
        recentYes: 'हाँ, हाल की है',
        recentNo: 'नहीं, पुरानी है',
      },
      notAnswered: 'अभी उत्तर नहीं दिया गया',
      summaryHeading: 'आपकी जाँच का सारांश',
      summaryNote:
        'यह सारांश केवल आपकी जानकारी के लिए है; इसे सहेजा नहीं जाता और न ही कोई स्कोर दिया जाता है।',
      summaryLicenceLabel: 'दीवार पर लाइसेंस नंबर',
      summaryPharmacistLabel: 'ड्यूटी पर फ़ार्मासिस्ट',
      summaryDateLabel: 'दिनांक मुहर',
      allMatchedNote:
        'काउंटर पर देखी गई तीनों बातें मेल खाती हैं। किसी अन्य कार्रवाई की आवश्यकता नहीं है।',
      grievanceHeading: 'अंतर होने पर शिकायत संपर्क',
      grievanceNote:
        'यदि कोई जानकारी मेल नहीं खाती या स्पष्ट नहीं है, तो आप नीचे दिए शाखा या शिकायत अधिकारी के संपर्क पर बात कर सकते हैं। भेजने या कॉपी करने से पहले आप संदेश संपादित कर सकते हैं।',
      messageLabel: 'पहले से भरा संदेश (संपादन योग्य)',
      copyMessage: 'संदेश कॉपी करें',
      copiedMessage: 'कॉपी हो गया',
      resetMessage: 'संदेश रीसेट करें',
      prefillIntro:
        '{{branchName}} के लिए काउंटर जाँच नोट (प्रकटीकरण तिथि {{date}}):',
      prefillLicenceMismatch:
        '- दीवार पर लिखा लाइसेंस नंबर प्रकट नंबर से मेल नहीं खाया।',
      prefillLicenceUnsure:
        '- दीवार पर लाइसेंस नंबर दिखाई नहीं दिया या पुष्टि नहीं हो सकी।',
      prefillPharmacistMismatch:
        '- नामित फ़ार्मासिस्ट काउंटर पर मौजूद या ड्यूटी पर नहीं थे।',
      prefillPharmacistUnsure:
        '- काउंटर पर फ़ार्मासिस्ट की उपस्थिति की पुष्टि नहीं हो सकी।',
      prefillDateMismatch: '- प्रकटीकरण पर दिनांक मुहर पुरानी प्रतीत हुई।',
      prefillDateUnsure: '- दिनांक मुहर की पुष्टि नहीं हो सकी।',
      prefillOutro: 'कृपया इसकी समीक्षा करें और अद्यतन जानकारी साझा करें।',
    },
  },
} as const;

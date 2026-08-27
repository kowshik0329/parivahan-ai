import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      appName: "e-Seva Parivahan",
      tagline: "Modernized Driving & Vehicle Services Portal",
      disclaimer: "Educational Project — Not affiliated with the Government of India. Built for Hackathon 2026.",
      nav: {
        home: "Home",
        rtoLocator: "RTO Locator",
        trackApp: "Track Status",
        verifyLicense: "Verify License",
        faq: "FAQ",
        login: "Sign In",
        register: "Register",
        dashboard: "Dashboard",
        logout: "Sign Out",
        grievances: "Grievances"
      },
      home: {
        heroTitle: "Hassle-Free Driver Licensing Services",
        heroSub: "Apply for a Learner's License, Driving License, book driving tests, and resolve grievances online from the comfort of your home.",
        applyLL: "Apply for Learner's License",
        applyDL: "Apply for Driving License",
        trackApp: "Track Application",
        locatorTitle: "Find Your Nearest RTO",
        locatorSub: "Locate office locations, check capacities, and contact details across India.",
        exploreServices: "Explore Core Services",
        viewDashboard: "Go to Dashboard"
      },
      citizen: {
        dashboard: "Citizen Dashboard",
        applyService: "Apply for a Service",
        wallet: "DigiLocker Document Wallet",
        noDoc: "No verified documents in wallet yet. They will appear here once your applications are approved.",
        myApps: "My Applications",
        appNo: "Application No",
        type: "Type",
        status: "Status",
        date: "Date",
        action: "Actions",
        takeTest: "Take LL Mock Test",
        bookSlot: "Book Test Slot",
        payFee: "Pay Fee",
        downloadCert: "Download License"
      },
      ocr: {
        scanStart: "Document Auto-Verification Running...",
        confidence: "Text extraction confidence",
        success: "Match Success! Name and DOB match your profile.",
        mismatch: "Mismatch warning flagged for officer review:"
      }
    }
  },
  hi: {
    translation: {
      appName: "ई-सेवा परिवहन",
      tagline: "आधुनिक ड्राइविंग और वाहन सेवा पोर्टल",
      disclaimer: "शैक्षिक परियोजना — भारत सरकार से संबद्ध नहीं है। हैकाथॉन 2026 के लिए निर्मित।",
      nav: {
        home: "मुख्य पृष्ठ",
        rtoLocator: "आरटीओ खोजें",
        trackApp: "स्थिति ट्रैक करें",
        verifyLicense: "लाइसेंस सत्यापित करें",
        faq: "सामान्य प्रश्न",
        login: "लॉग इन करें",
        register: "पंजीकरण",
        dashboard: "डैशबोर्ड",
        logout: "लॉग आउट",
        grievances: "शिकायतें"
      },
      home: {
        heroTitle: "परेशानी मुक्त ड्राइविंग लाइसेंस सेवाएँ",
        heroSub: "घर बैठे ऑनलाइन लर्निंग लाइसेंस, ड्राइविंग लाइसेंस के लिए आवेदन करें, ड्राइविंग टेस्ट बुक करें और शिकायतों का निवारण करें।",
        applyLL: "लर्निंग लाइसेंस आवेदन",
        applyDL: "ड्राइविंग लाइसेंस आवेदन",
        trackApp: "आवेदन ट्रैक करें",
        locatorTitle: "अपना निकटतम आरटीओ खोजें",
        locatorSub: "भारत भर में कार्यालयों के स्थानों, क्षमताओं और संपर्क विवरणों का पता लगाएं।",
        exploreServices: "मुख्य सेवाओं का अन्वेषण करें",
        viewDashboard: "डैशबोर्ड पर जाएं"
      },
      citizen: {
        dashboard: "नागरिक डैशबोर्ड",
        applyService: "सेवा के लिए आवेदन करें",
        wallet: "डिजिलॉकर दस्तावेज़ वॉलेट",
        noDoc: "वॉलेट में अभी तक कोई सत्यापित दस्तावेज़ नहीं हैं। आपके आवेदन स्वीकृत होने के बाद वे यहां दिखाई देंगे।",
        myApps: "मेरे आवेदन",
        appNo: "आवेदन संख्या",
        type: "प्रकार",
        status: "स्थिति",
        date: "दिनांक",
        action: "कार्रवाई",
        takeTest: "एलएल मॉक टेस्ट लें",
        bookSlot: "टेस्ट स्लॉट बुक करें",
        payFee: "शुल्क भुगतान",
        downloadCert: "लाइसेंस डाउनलोड करें"
      },
      ocr: {
        scanStart: "दस्तावेज़ ऑटो-सत्यापन चल रहा है...",
        confidence: "पाठ निष्कर्षण आत्मविश्वास",
        success: "सत्यापन सफल! नाम और जन्म तिथि आपकी प्रोफ़ाइल से मेल खाते हैं।",
        mismatch: "अधिकारी समीक्षा के लिए विसंगति चेतावनी ध्वजांकित:"
      }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en', // Default language
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // React already escapes values
    }
  });

export default i18n;

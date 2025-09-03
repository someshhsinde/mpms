import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

export const languages = {
  en: { name: 'English', flag: '🇬🇧' },
  hi: { name: 'हिन्दी', flag: '🇮🇳' },
  mr: { name: 'मराठी', flag: '🇮🇳' }
};

const resources = {
  en: {
    translation: {
      app: {
        title: "Maharashtra Prison Management System",
        subtitle: "Digital Transformation for Correctional Facilities",
        welcome: "Welcome to Maharashtra Prison Management System",
        logout: "Logout",
        login: "Login",
        language: "Language"
      },
      nav: {
        dashboard: "Dashboard",
        inmates: "Inmates",
        staff: "Staff",
        visitors: "Visitors",
        cells: "Cell Blocks",
        incidents: "Incidents",
        medical: "Medical",
        rehabilitation: "Rehabilitation",
        reports: "Reports",
        settings: "Settings",
        security: "Security",
        cctv: "CCTV Monitoring",
        alerts: "Alerts"
      },
      dashboard: {
        title: "Prison Dashboard",
        totalInmates: "Total Inmates",
        totalStaff: "Total Staff",
        occupancyRate: "Occupancy Rate",
        todayVisitors: "Today's Visitors",
        activeIncidents: "Active Incidents",
        medicalCases: "Medical Cases",
        upcomingReleases: "Upcoming Releases",
        courtDates: "Court Dates",
        quickActions: "Quick Actions",
        addInmate: "Add New Inmate",
        scheduleVisit: "Schedule Visit",
        reportIncident: "Report Incident",
        viewReports: "View Reports"
      },
      inmates: {
        title: "Inmate Management",
        searchPlaceholder: "Search by name, ID, or case number...",
        addNew: "Add New Inmate",
        list: "Inmate List",
        profile: "Inmate Profile",
        id: "Inmate ID",
        name: "Name",
        age: "Age",
        gender: "Gender",
        caseNumber: "Case Number",
        crime: "Crime",
        sentence: "Sentence",
        admissionDate: "Admission Date",
        releaseDate: "Release Date",
        cellNumber: "Cell Number",
        status: "Status",
        behavior: "Behavior",
        riskLevel: "Risk Level"
      },
      cells: {
        title: "Cell Block Management",
        blocks: "Cell Blocks",
        capacity: "Capacity",
        occupied: "Occupied",
        available: "Available",
        blockA: "Block A - High Security",
        blockB: "Block B - Medium Security",
        blockC: "Block C - Low Security",
        blockD: "Block D - Women's Ward",
        blockE: "Block E - Juvenile",
        cellNumber: "Cell Number",
        occupants: "Occupants",
        maxCapacity: "Maximum Capacity"
      },
      incidents: {
        title: "Incident Management",
        report: "Report Incident",
        list: "Incident List",
        type: "Incident Type",
        fight: "Fight",
        contraband: "Contraband",
        escape: "Escape Attempt",
        medical: "Medical Emergency",
        riot: "Riot",
        other: "Other",
        date: "Date",
        time: "Time",
        location: "Location",
        severity: "Severity",
        low: "Low",
        medium: "Medium",
        high: "High",
        critical: "Critical",
        status: "Status"
      },
      actions: {
        add: "Add",
        edit: "Edit",
        delete: "Delete",
        save: "Save",
        cancel: "Cancel",
        search: "Search",
        filter: "Filter",
        view: "View",
        download: "Download",
        upload: "Upload"
      }
    }
  },
  hi: {
    translation: {
      app: {
        title: "महाराष्ट्र कारागार प्रबंधन प्रणाली",
        subtitle: "सुधारात्मक सुविधाओं के लिए डिजिटल परिवर्तन",
        welcome: "महाराष्ट्र कारागार प्रबंधन प्रणाली में आपका स्वागत है",
        logout: "लॉग आउट",
        login: "लॉग इन",
        language: "भाषा"
      },
      nav: {
        dashboard: "डैशबोर्ड",
        inmates: "कैदी",
        staff: "कर्मचारी",
        visitors: "आगंतुक",
        cells: "सेल ब्लॉक",
        incidents: "घटनाएं",
        medical: "चिकित्सा",
        rehabilitation: "पुनर्वास",
        reports: "रिपोर्ट्स",
        settings: "सेटिंग्स",
        security: "सुरक्षा",
        cctv: "सीसीटीवी निगरानी",
        alerts: "अलर्ट"
      },
      dashboard: {
        title: "कारागार डैशबोर्ड",
        totalInmates: "कुल कैदी",
        totalStaff: "कुल कर्मचारी",
        occupancyRate: "अधिभोग दर",
        todayVisitors: "आज के आगंतुक",
        activeIncidents: "सक्रिय घटनाएं",
        medicalCases: "चिकित्सा मामले",
        upcomingReleases: "आगामी रिहाई",
        courtDates: "अदालत की तारीखें",
        quickActions: "त्वरित कार्रवाई",
        addInmate: "नया कैदी जोड़ें",
        scheduleVisit: "मुलाकात निर्धारित करें",
        reportIncident: "घटना की रिपोर्ट करें",
        viewReports: "रिपोर्ट देखें"
      },
      inmates: {
        title: "कैदी प्रबंधन",
        searchPlaceholder: "नाम, आईडी या केस नंबर से खोजें...",
        addNew: "नया कैदी जोड़ें",
        list: "कैदी सूची",
        profile: "कैदी प्रोफाइल",
        id: "कैदी आईडी",
        name: "नाम",
        age: "आयु",
        gender: "लिंग",
        caseNumber: "केस नंबर",
        crime: "अपराध",
        sentence: "सजा",
        admissionDate: "प्रवेश तिथि",
        releaseDate: "रिहाई तिथि",
        cellNumber: "सेल नंबर",
        status: "स्थिति",
        behavior: "व्यवहार",
        riskLevel: "जोखिम स्तर"
      },
      cells: {
        title: "सेल ब्लॉक प्रबंधन",
        blocks: "सेल ब्लॉक",
        capacity: "क्षमता",
        occupied: "भरे हुए",
        available: "उपलब्ध",
        blockA: "ब्लॉक ए - उच्च सुरक्षा",
        blockB: "ब्लॉक बी - मध्यम सुरक्षा",
        blockC: "ब्लॉक सी - कम सुरक्षा",
        blockD: "ब्लॉक डी - महिला वार्ड",
        blockE: "ब्लॉक ई - किशोर",
        cellNumber: "सेल नंबर",
        occupants: "निवासी",
        maxCapacity: "अधिकतम क्षमता"
      },
      incidents: {
        title: "घटना प्रबंधन",
        report: "घटना रिपोर्ट",
        list: "घटना सूची",
        type: "घटना प्रकार",
        fight: "लड़ाई",
        contraband: "प्रतिबंधित वस्तु",
        escape: "भागने का प्रयास",
        medical: "चिकित्सा आपातकाल",
        riot: "दंगा",
        other: "अन्य",
        date: "तारीख",
        time: "समय",
        location: "स्थान",
        severity: "गंभीरता",
        low: "कम",
        medium: "मध्यम",
        high: "उच्च",
        critical: "गंभीर",
        status: "स्थिति"
      },
      actions: {
        add: "जोड़ें",
        edit: "संपादित करें",
        delete: "हटाएं",
        save: "सहेजें",
        cancel: "रद्द करें",
        search: "खोजें",
        filter: "फ़िल्टर",
        view: "देखें",
        download: "डाउनलोड",
        upload: "अपलोड"
      }
    }
  },
  mr: {
    translation: {
      app: {
        title: "महाराष्ट्र कारागृह व्यवस्थापन प्रणाली",
        subtitle: "सुधारणा सुविधांसाठी डिजिटल परिवर्तन",
        welcome: "महाराष्ट्र कारागृह व्यवस्थापन प्रणालीमध्ये आपले स्वागत आहे",
        logout: "लॉग आउट",
        login: "लॉग इन",
        language: "भाषा"
      },
      nav: {
        dashboard: "डॅशबोर्ड",
        inmates: "कैदी",
        staff: "कर्मचारी",
        visitors: "भेटीकर्ते",
        cells: "सेल ब्लॉक्स",
        incidents: "घटना",
        medical: "वैद्यकीय",
        rehabilitation: "पुनर्वसन",
        reports: "अहवाल",
        settings: "सेटिंग्ज",
        security: "सुरक्षा",
        cctv: "सीसीटीव्ही निरीक्षण",
        alerts: "सूचना"
      },
      dashboard: {
        title: "कारागृह डॅशबोर्ड",
        totalInmates: "एकूण कैदी",
        totalStaff: "एकूण कर्मचारी",
        occupancyRate: "व्याप्ती दर",
        todayVisitors: "आजचे भेटीकर्ते",
        activeIncidents: "सक्रिय घटना",
        medicalCases: "वैद्यकीय प्रकरणे",
        upcomingReleases: "आगामी सुटका",
        courtDates: "न्यायालयीन तारखा",
        quickActions: "त्वरित कृती",
        addInmate: "नवीन कैदी जोडा",
        scheduleVisit: "भेट निश्चित करा",
        reportIncident: "घटनेची तक्रार करा",
        viewReports: "अहवाल पहा"
      },
      inmates: {
        title: "कैदी व्यवस्थापन",
        searchPlaceholder: "नाव, आयडी किंवा केस क्रमांकाने शोधा...",
        addNew: "नवीन कैदी जोडा",
        list: "कैदी यादी",
        profile: "कैदी प्रोफाइल",
        id: "कैदी आयडी",
        name: "नाव",
        age: "वय",
        gender: "लिंग",
        caseNumber: "केस क्रमांक",
        crime: "गुन्हा",
        sentence: "शिक्षा",
        admissionDate: "प्रवेश तारीख",
        releaseDate: "सुटका तारीख",
        cellNumber: "सेल क्रमांक",
        status: "स्थिती",
        behavior: "वर्तन",
        riskLevel: "जोखीम पातळी"
      },
      cells: {
        title: "सेल ब्लॉक व्यवस्थापन",
        blocks: "सेल ब्लॉक्स",
        capacity: "क्षमता",
        occupied: "व्याप्त",
        available: "उपलब्ध",
        blockA: "ब्लॉक अ - उच्च सुरक्षा",
        blockB: "ब्लॉक ब - मध्यम सुरक्षा",
        blockC: "ब्लॉक क - कमी सुरक्षा",
        blockD: "ब्लॉक ड - महिला वॉर्ड",
        blockE: "ब्लॉक इ - किशोर",
        cellNumber: "सेल क्रमांक",
        occupants: "रहिवासी",
        maxCapacity: "कमाल क्षमता"
      },
      incidents: {
        title: "घटना व्यवस्थापन",
        report: "घटना अहवाल",
        list: "घटना यादी",
        type: "घटना प्रकार",
        fight: "भांडण",
        contraband: "प्रतिबंधित वस्तू",
        escape: "पळून जाण्याचा प्रयत्न",
        medical: "वैद्यकीय आपत्काल",
        riot: "दंगल",
        other: "इतर",
        date: "तारीख",
        time: "वेळ",
        location: "स्थान",
        severity: "तीव्रता",
        low: "कमी",
        medium: "मध्यम",
        high: "उच्च",
        critical: "गंभीर",
        status: "स्थिती"
      },
      actions: {
        add: "जोडा",
        edit: "संपादित करा",
        delete: "हटवा",
        save: "जतन करा",
        cancel: "रद्द करा",
        search: "शोधा",
        filter: "फिल्टर",
        view: "पहा",
        download: "डाउनलोड",
        upload: "अपलोड"
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    lng: 'en',
    
    interpolation: {
      escapeValue: false
    },
    
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage']
    },
    
    react: {
      useSuspense: false
    }
  });

export default i18n;

import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'en' | 'hi';

interface Translations {
  [key: string]: {
    en: string;
    hi: string;
  };
}

const translations: Translations = {
  // Navigation
  nav_chat: { en: 'Analyst', hi: 'विश्लेषक' },
  nav_timeline: { en: 'Timeline', hi: 'समयरेखा' },
  nav_guide: { en: 'Guide', hi: 'मार्गदर्शिका' },
  nav_quiz: { en: 'Checks', hi: 'जांच' },
  nav_audit: { en: 'Audit', hi: 'ऑडिट' },
  nav_evm: { en: 'Vote Sim', hi: 'वोट सिम' },
  nav_intel: { en: 'Intel', hi: 'इंटेल' },
  nav_trust: { en: 'Trust', hi: 'विश्वास' },
  nav_profile: { en: 'Profile', hi: 'प्रोफ़ाइल' },

  // General UI
  loading: { en: 'Loading System...', hi: 'सिस्टम लोड हो रहा है...' },
  back: { en: 'Back', hi: 'पीछे' },
  next: { en: 'Next', hi: 'अगला' },
  save: { en: 'Save', hi: 'सहेजें' },
  
  // Chat
  chat_placeholder: { en: 'Input System Query...', hi: 'सिस्टम प्रश्न इनपुट करें...' },
  chat_execute: { en: 'Execute', hi: 'चलाएं' },
  voice_lang: { en: 'Language', hi: 'भाषा' },

  // Fact Checker
  fact_title: { en: 'Signal Integrity', hi: 'सिग्नल अखंडता' },
  fact_desc: { en: 'Verify the accuracy of election news or claims.', hi: 'चुनाव समाचार या दावों की सटीकता की पुष्टि करें।' },
  fact_placeholder: { en: 'Paste the claim here...', hi: 'यहाँ दावा पेस्ट करें...' },
  fact_audit: { en: 'Initiate Audit', hi: 'ऑडिट शुरू करें' },

  // EVM
  evm_title: { en: 'EVM Simulator', hi: 'ईवीएम सिम्युलेटर' },
  evm_desc: { en: 'Experience secure digital voting sandbox.', hi: 'सुरक्षित डिजिटल वोटिंग सैंडबॉक्स का अनुभव करें।' },
  evm_initiate: { en: 'Initiate Terminal', hi: 'टर्मिनल शुरू करें' },
  evm_verify: { en: 'Verify Selection', hi: 'चयन सत्यापित करें' },
  evm_finalize: { en: 'Finalize Vote', hi: 'वोट फाइनल करें' },

  // Notification Center
  notif_center: { en: 'Signal Center', hi: 'सिग्नल केंद्र' },
  notif_feed: { en: 'Communication Feed', hi: 'संचार फ़ीड' },

  // Trust
  trust_title: { en: 'Trust & Transparency', hi: 'विश्वास और पारदर्शिता' },
  trust_desc: { en: 'Our data processing logic and security protocols.', hi: 'हमारा डेटा प्रोसेसिंग लॉजिक और सुरक्षा प्रोटोकॉल।' }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('app_lang');
    return (saved as Language) || 'en';
  });

  const t = (key: string) => {
    if (!translations[key]) return key;
    return translations[key][language];
  };

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('app_lang', lang);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

import React, { createContext, useContext, useState } from 'react';
import { translations } from '../i18n/translations';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('kaamsetu_lang') || 'en');

  const changeLanguage = (nextLang) => {
    if (['en', 'hi', 'mr'].includes(nextLang)) {
      setLang(nextLang);
      localStorage.setItem('kaamsetu_lang', nextLang);
    }
  };

  const t = translations[lang] || translations.en;

  return (
    <LanguageContext.Provider value={{ lang, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

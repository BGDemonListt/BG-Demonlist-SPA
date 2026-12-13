import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { IS_PRODUCTION } from '../constants';
import resources from '../locales';
import { ALL_LOCALES, Locale } from '../types';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: Locale.BG,
    supportedLngs: ALL_LOCALES,
    debug: !IS_PRODUCTION,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;

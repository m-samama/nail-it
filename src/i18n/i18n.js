import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import en from './en.json';
import he from './he.json';

const resources = {
  en: {translation: en},
  he: {translation: he},
};

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v3',
  resources,
  lng: 'en', // Default, will be overwritten after user loads
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;

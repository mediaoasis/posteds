import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translation files
import enTranslation from './locales/en/translation.json';
import arTranslation from './locales/ar/translation.json';
import esTranslation from './locales/es/translation.json';

// Configure i18n
i18n
  // Detect user language
  .use(LanguageDetector)
  // Pass the i18n instance to react-i18next
  .use(initReactI18next)
  // Initialize i18next
  .init({
    resources: {
      en: {
        translation: enTranslation
      },
      ar: {
        translation: arTranslation
      },
      es: {
        translation: esTranslation
      }
    },
    // Default language
    fallbackLng: 'en',
    // Supported languages
    supportedLngs: ['en', 'ar', 'es'],
    // Normalize locale variants (en-GB, en-US -> en)
    nonExplicitSupportedLngs: true,
    load: 'languageOnly', // Load only 'en' not 'en-GB'
    // Debug mode (disable in production)
    debug: import.meta.env.DEV,
    
    // Language detection options
    detection: {
      // Order of language detection
      order: ['localStorage', 'navigator', 'htmlTag'],
      // Cache user language
      caches: ['localStorage'],
      // LocalStorage key
      lookupLocalStorage: 'posteds_language'
    },

    interpolation: {
      // React already escapes values
      escapeValue: false
    },

    // Namespace for translations
    ns: ['translation'],
    defaultNS: 'translation',

    // React options
    react: {
      // Wait for translations to be loaded before rendering
      useSuspense: true
    }
  });

// Helper function to get current language direction (for RTL support)
export const getLanguageDirection = (lng?: string): 'ltr' | 'rtl' => {
  const language = lng || i18n.language;
  // RTL languages
  const rtlLanguages = ['ar', 'he', 'fa', 'ur'];
  return rtlLanguages.includes(language) ? 'rtl' : 'ltr';
};

// Helper function to update document direction
export const updateDocumentDirection = () => {
  const direction = getLanguageDirection();
  document.documentElement.dir = direction;
  document.documentElement.lang = i18n.language;
};

// Update direction when language changes
i18n.on('languageChanged', () => {
  updateDocumentDirection();
});

// Set initial direction
updateDocumentDirection();

export default i18n;

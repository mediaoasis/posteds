import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import HttpBackend from 'i18next-http-backend';

// Configure i18n to load translations from public folder
i18n
  // Load translations from server
  .use(HttpBackend)
  // Detect user language
  .use(LanguageDetector)
  // Pass the i18n instance to react-i18next
  .use(initReactI18next)
  // Initialize i18next
  .init({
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

    // Load translations from public folder
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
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

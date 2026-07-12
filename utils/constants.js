/**
 * LinguaFlow - Constants
 * Defines global configuration settings, languages, and storage keys.
 */

const LinguaFlow = {
  MODES: {
    TRANSLATE: 'translate',
    MEANING: 'meaning'
  },
  STORAGE_KEYS: {
    TARGET_LANGUAGE: 'linguaflow_target_lang',
    DEFAULT_MODE: 'linguaflow_default_mode',
    THEME: 'linguaflow_theme',
    PIN_CARD: 'linguaflow_pin_card',
    CARD_COLOR_STYLE: 'linguaflow_card_color_style'
  },
  DEFAULT_SETTINGS: {
    TARGET_LANGUAGE: 'es', // Default target language: Spanish
    DEFAULT_MODE: 'translate', // Default action mode
    THEME: 'dark', // Keep default as dark
    PIN_CARD: false,
    CARD_COLOR_STYLE: 'dark'
  },
  SUPPORTED_LANGUAGES: [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Spanish (Español)' },
    { code: 'fr', name: 'French (Français)' },
    { code: 'de', name: 'German (Deutsch)' },
    { code: 'it', name: 'Italian (Italiano)' },
    { code: 'pt', name: 'Portuguese (Português)' },
    { code: 'zh', name: 'Chinese (中文)' },
    { code: 'ja', name: 'Japanese (日本語)' },
    { code: 'ko', name: 'Korean (한국어)' },
    { code: 'ru', name: 'Russian (Русский)' },
    { code: 'ar', name: 'Arabic (العربية)' },
    { code: 'hi', name: 'Hindi (हिन्दी)' },
    { code: 'ta', name: 'Tamil (தமிழ்)' }
  ]
};

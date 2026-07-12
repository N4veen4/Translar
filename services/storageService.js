/**
 * LinguaFlow - Storage Service
 * Encapsulates chrome.storage.sync operations with support for defaults.
 */

const StorageService = {
  /**
   * Retrieves all LinguaFlow settings, merging them with default values.
   * @returns {Promise<{targetLanguage: string, defaultMode: string, theme: string}>}
   */
  getSettings() {
    return new Promise((resolve) => {
      if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.sync) {
        // Fallback for non-extension environments (e.g. testing)
        console.warn('StorageService: chrome.storage.sync is unavailable. Returning defaults.');
        resolve({
          targetLanguage: LinguaFlow.DEFAULT_SETTINGS.TARGET_LANGUAGE,
          defaultMode: LinguaFlow.DEFAULT_SETTINGS.DEFAULT_MODE,
          theme: LinguaFlow.DEFAULT_SETTINGS.THEME,
          pinCard: LinguaFlow.DEFAULT_SETTINGS.PIN_CARD,
          cardColorStyle: LinguaFlow.DEFAULT_SETTINGS.CARD_COLOR_STYLE
        });
        return;
      }

      chrome.storage.sync.get([
        LinguaFlow.STORAGE_KEYS.TARGET_LANGUAGE,
        LinguaFlow.STORAGE_KEYS.DEFAULT_MODE,
        LinguaFlow.STORAGE_KEYS.THEME,
        LinguaFlow.STORAGE_KEYS.PIN_CARD,
        LinguaFlow.STORAGE_KEYS.CARD_COLOR_STYLE
      ], (result) => {
        resolve({
          targetLanguage: result[LinguaFlow.STORAGE_KEYS.TARGET_LANGUAGE] || LinguaFlow.DEFAULT_SETTINGS.TARGET_LANGUAGE,
          defaultMode: result[LinguaFlow.STORAGE_KEYS.DEFAULT_MODE] || LinguaFlow.DEFAULT_SETTINGS.DEFAULT_MODE,
          theme: result[LinguaFlow.STORAGE_KEYS.THEME] || LinguaFlow.DEFAULT_SETTINGS.THEME,
          pinCard: result[LinguaFlow.STORAGE_KEYS.PIN_CARD] !== undefined ? result[LinguaFlow.STORAGE_KEYS.PIN_CARD] : LinguaFlow.DEFAULT_SETTINGS.PIN_CARD,
          cardColorStyle: result[LinguaFlow.STORAGE_KEYS.CARD_COLOR_STYLE] || LinguaFlow.DEFAULT_SETTINGS.CARD_COLOR_STYLE
        });
      });
    });
  },

  /**
   * Updates a single setting in chrome.storage.sync.
   * @param {string} key - One of LinguaFlow.STORAGE_KEYS
   * @param {any} value - The value to store
   * @returns {Promise<void>}
   */
  setSetting(key, value) {
    return new Promise((resolve) => {
      if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.sync) {
        console.warn('StorageService: chrome.storage.sync is unavailable. Cannot save setting.');
        resolve();
        return;
      }

      chrome.storage.sync.set({ [key]: value }, () => {
        resolve();
      });
    });
  },

  /**
   * Listen for changes in chrome.storage.sync.
   * @param {function(changes, namespace)} callback 
   */
  onChanged(callback) {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener(callback);
    }
  }
};

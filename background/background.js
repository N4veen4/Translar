/**
 * LinguaFlow - Background Service Worker
 * Coordinates script imports, default setting installs, and performs secure API calls.
 */

// Import shared libraries and services
importScripts(
  '../utils/constants.js',
  '../services/storageService.js',
  '../services/translateService.js',
  '../services/meaningService.js'
);

/**
 * Handle initial setup when extension is installed
 */
chrome.runtime.onInstalled.addListener(() => {
  console.log('LinguaFlow: Installed.');
  
  // Set default settings if they are not yet configured in sync storage
  chrome.storage.sync.get([
    LinguaFlow.STORAGE_KEYS.TARGET_LANGUAGE,
    LinguaFlow.STORAGE_KEYS.DEFAULT_MODE,
    LinguaFlow.STORAGE_KEYS.THEME,
    LinguaFlow.STORAGE_KEYS.PIN_CARD,
    LinguaFlow.STORAGE_KEYS.CARD_COLOR_STYLE
  ], (result) => {
    const defaultSettings = {};
    
    if (!result[LinguaFlow.STORAGE_KEYS.TARGET_LANGUAGE]) {
      defaultSettings[LinguaFlow.STORAGE_KEYS.TARGET_LANGUAGE] = LinguaFlow.DEFAULT_SETTINGS.TARGET_LANGUAGE;
    }
    if (!result[LinguaFlow.STORAGE_KEYS.DEFAULT_MODE]) {
      defaultSettings[LinguaFlow.STORAGE_KEYS.DEFAULT_MODE] = LinguaFlow.DEFAULT_SETTINGS.DEFAULT_MODE;
    }
    if (!result[LinguaFlow.STORAGE_KEYS.THEME]) {
      defaultSettings[LinguaFlow.STORAGE_KEYS.THEME] = LinguaFlow.DEFAULT_SETTINGS.THEME;
    }
    if (result[LinguaFlow.STORAGE_KEYS.PIN_CARD] === undefined) {
      defaultSettings[LinguaFlow.STORAGE_KEYS.PIN_CARD] = LinguaFlow.DEFAULT_SETTINGS.PIN_CARD;
    }
    if (!result[LinguaFlow.STORAGE_KEYS.CARD_COLOR_STYLE]) {
      defaultSettings[LinguaFlow.STORAGE_KEYS.CARD_COLOR_STYLE] = LinguaFlow.DEFAULT_SETTINGS.CARD_COLOR_STYLE;
    }
    
    if (Object.keys(defaultSettings).length > 0) {
      chrome.storage.sync.set(defaultSettings, () => {
        console.log('LinguaFlow: Default preferences initialized.');
      });
    }
  });
});

/**
 * Message Event Routing Bridge
 * Bypasses CORS constraints on pages by conducting external HTTP calls on background layer.
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'translate') {
    // Execute translation using translate service
    TranslateService.translate(message.text, message.targetLanguage)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    
    return true; // Keep message channel open for asynchronous sendResponse
  }
  
  if (message.action === 'meaning') {
    // Execute meaning/definition lookup using meaning service
    MeaningService.getDefinition(message.text)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
      
    return true; // Keep message channel open for asynchronous sendResponse
  }
  
  return false;
});

/**
 * LinguaFlow - Content Coordinator Script
 * Bridges selection tracking, background messaging, and Floating Shadow UI lifecycles.
 */

(() => {
  let selectedText = '';
  let selectionCoords = null;
  let activeSettings = null;

  // Retrieve default settings from storage on script load
  refreshSettings();

  // Monitor storage updates on-the-fly
  StorageService.onChanged(() => {
    refreshSettings();
  });

  /**
   * Fetch active preferences from storage cache
   */
  async function refreshSettings() {
    try {
      activeSettings = await StorageService.getSettings();
    } catch (e) {
      console.error('LinguaFlow: Failed to read settings', e);
    }
  }

  /**
   * Selection change handler triggered by user mouseup or keyup
   */
  function handleSelectionChange(e) {
    // Avoid interfering if selection is modified due to clicking inside our UI
    if (FloatingUIManager.isClickInside(e)) {
      return;
    }

    // Small delay to let selection settle in browser
    setTimeout(() => {
      const text = SelectionEngine.getSelectedText();
      
      // If the selection is empty or just whitespace/punctuation
      if (!text || text.length < 2 || /^\s*$/.test(text)) {
        // Only hide the button, let the card stay open unless clicked outside
        FloatingUIManager.hideButton();
        return;
      }

      selectedText = text;
      selectionCoords = SelectionEngine.getSelectionCoords();

      if (selectionCoords) {
        // Render the action button at computed coordinates
        FloatingUIManager.showButton(selectionCoords, handleButtonClick);
      }
    }, 50);
  }

  /**
   * Actions triggered when the user clicks the floating button
   */
  async function handleButtonClick() {
    if (!selectedText || !selectionCoords) return;

    if (!activeSettings) {
      await refreshSettings();
    }

    const mode = activeSettings.defaultMode;
    const targetLanguage = activeSettings.targetLanguage;
    const theme = activeSettings.theme;
    const cardColorStyle = activeSettings.cardColorStyle;

    // Show loading state inside the card instantly at selection place
    FloatingUIManager.showCard(selectionCoords, 'Loading results...', theme, targetLanguage, cardColorStyle);

    if (mode === LinguaFlow.MODES.TRANSLATE) {
      // Send translation request to Background Service Worker
      chrome.runtime.sendMessage(
        { action: 'translate', text: selectedText, targetLanguage: targetLanguage },
        (response) => {
          if (chrome.runtime.lastError) {
            FloatingUIManager.showCard(selectionCoords, `Communication Error: ${chrome.runtime.lastError.message}`, theme, targetLanguage, cardColorStyle);
            return;
          }
          
          if (response && response.success) {
            FloatingUIManager.showCard(selectionCoords, response.data, theme, targetLanguage, cardColorStyle);
          } else {
            FloatingUIManager.showCard(selectionCoords, `Translation Error: ${response?.error || 'Unknown error'}`, theme, targetLanguage, cardColorStyle);
          }
        }
      );
    } else if (mode === LinguaFlow.MODES.MEANING) {
      // Send meaning/definition request to Background Service Worker
      chrome.runtime.sendMessage(
        { action: 'meaning', text: selectedText },
        (response) => {
          if (chrome.runtime.lastError) {
            FloatingUIManager.showCard(selectionCoords, `Communication Error: ${chrome.runtime.lastError.message}`, theme, targetLanguage, cardColorStyle);
            return;
          }
          
          if (response && response.success) {
            FloatingUIManager.showCard(selectionCoords, response.data, theme, targetLanguage, cardColorStyle);
          } else {
            FloatingUIManager.showCard(selectionCoords, `Lookup Error: ${response?.error || 'Unknown error'}`, theme, targetLanguage, cardColorStyle);
          }
        }
      );
    }
  }

  /**
   * Monitor document-wide click events to handle closing logic on click-outside
   */
  function handleOutsideClick(e) {
    if (FloatingUIManager.isClickInside(e)) {
      return;
    }

    // Clicked completely outside the extension components: hide all widgets
    FloatingUIManager.hideButton();
    if (!activeSettings || !activeSettings.pinCard) {
      FloatingUIManager.hideCard();
    }
  }

  /**
   * Monitor Escape keyboard events to close the card and button instantly
   */
  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      FloatingUIManager.hideButton();
      FloatingUIManager.hideCard();
    }
  }

  /**
   * Close floating button on scroll to keep UI clean, but let the card stay
   */
  function handleScroll() {
    FloatingUIManager.hideButton();
  }

  // Set up language change handler from floating card
  FloatingUIManager.onLanguageChange(async (newLang) => {
    if (!activeSettings) {
      await refreshSettings();
    }
    
    // 1. Update local settings
    activeSettings.targetLanguage = newLang;
    
    // 2. Save settings to storage
    await StorageService.setSetting(LinguaFlow.STORAGE_KEYS.TARGET_LANGUAGE, newLang);
    
    // 3. Re-run translation
    if (selectedText) {
      const theme = activeSettings.theme;
      const cardColorStyle = activeSettings.cardColorStyle;
      FloatingUIManager.showCard(null, 'Loading results...', theme, newLang, cardColorStyle);
      
      chrome.runtime.sendMessage(
        { action: 'translate', text: selectedText, targetLanguage: newLang },
        (response) => {
          if (chrome.runtime.lastError) {
            FloatingUIManager.showCard(null, `Communication Error: ${chrome.runtime.lastError.message}`, theme, newLang, cardColorStyle);
            return;
          }
          
          if (response && response.success) {
            FloatingUIManager.showCard(null, response.data, theme, newLang, cardColorStyle);
          } else {
            FloatingUIManager.showCard(null, `Translation Error: ${response?.error || 'Unknown error'}`, theme, newLang, cardColorStyle);
          }
        }
      );
    }
  });

  // Register events on document scope
  document.addEventListener('mouseup', handleSelectionChange);
  document.addEventListener('keyup', handleSelectionChange);
  document.addEventListener('mousedown', handleOutsideClick);
  document.addEventListener('keydown', handleKeyDown);
  window.addEventListener('scroll', handleScroll, { passive: true });

})();

/**
 * LinguaFlow - Popup script
 * Controls the settings panel, handles event listeners, and persists settings.
 */

document.addEventListener('DOMContentLoaded', async () => {
  // Select DOM elements
  const languageSelect = document.getElementById('target-language-select');
  const modeSelector = document.getElementById('mode-selector');
  const themeToggle = document.getElementById('theme-toggle');
  const cardStyleToggle = document.getElementById('card-style-toggle');
  const pinCardToggle = document.getElementById('pin-card-toggle');
  const statusMessage = document.getElementById('status-message');

  let statusTimeout = null;

  // Initialize popup settings
  await initSettings();

  /**
   * Initialize settings UI states from Chrome Storage
   */
  async function initSettings() {
    // Populate language selection list
    populateLanguages();

    // Fetch existing settings
    const settings = await StorageService.getSettings();

    // Set initial target language selection value
    languageSelect.value = settings.targetLanguage;

    // Set active states on segmented buttons and custom selectors
    setSegmentActive(modeSelector, settings.defaultMode);
    setThemeToggleActive(settings.theme);
    setCardStyleToggleActive(settings.cardColorStyle);
    setPinActive(settings.pinCard);

    // Apply the correct theme to the popup document
    applyTheme(settings.theme);

    // Register UI change event handlers
    setupEventHandlers();
  }

  /**
   * Populate the language select element dynamically from constant languages
   */
  function populateLanguages() {
    languageSelect.innerHTML = '';
    LinguaFlow.SUPPORTED_LANGUAGES.forEach(lang => {
      const option = document.createElement('option');
      option.value = lang.code;
      option.textContent = lang.name;
      languageSelect.appendChild(option);
    });
  }

  /**
   * Set the active segment for a segmented control and move the slider background
   * @param {HTMLElement} controlEl - The segmented control container element
   * @param {string} value - The active button value
   */
  function setSegmentActive(controlEl, value) {
    const buttons = Array.from(controlEl.querySelectorAll('.segment-btn'));
    const slider = controlEl.querySelector('.slider-background');
    
    buttons.forEach((btn, index) => {
      const isSelected = btn.getAttribute('data-value') === value;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');
      
      if (isSelected && slider) {
        // Move slider dynamically
        slider.style.transform = `translateX(${index * 100}%)`;
      }
    });
  }

  /**
   * Set the active state on the Neumorphic Theme toggle button
   * @param {string} theme - 'light' or 'dark'
   */
  function setThemeToggleActive(theme) {
    if (themeToggle) {
      const isLight = theme === 'light';
      themeToggle.classList.toggle('light-mode', isLight);
      themeToggle.setAttribute('aria-pressed', isLight ? 'true' : 'false');
    }
  }

  /**
   * Set the active state on the Card Style toggle button
   * @param {string} cardColorStyle - 'light' or 'dark'
   */
  function setCardStyleToggleActive(cardColorStyle) {
    if (cardStyleToggle) {
      const isWhiteCard = cardColorStyle === 'light';
      cardStyleToggle.classList.toggle('white-card', isWhiteCard);
      cardStyleToggle.setAttribute('aria-pressed', isWhiteCard ? 'true' : 'false');
    }
  }

  /**
   * Set the active state on the Pin Card toggle button
   * @param {boolean} active 
   */
  function setPinActive(active) {
    if (pinCardToggle) {
      pinCardToggle.classList.toggle('active', active);
      pinCardToggle.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }

  /**
   * Adjust the popup color scheme based on user settings
   * @param {string} theme - 'system', 'light', or 'dark'
   */
  function applyTheme(theme) {
    const body = document.body;
    let isDark = false;

    if (theme === 'dark') {
      isDark = true;
    } else if (theme === 'system') {
      isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    body.classList.toggle('theme-dark', isDark);
  }

  /**
   * Bind event listeners to dropdowns and custom toggles
   */
  function setupEventHandlers() {
    // Mode toggle change handler
    modeSelector.addEventListener('click', (e) => {
      const btn = e.target.closest('.segment-btn');
      if (!btn) return;

      const newMode = btn.getAttribute('data-value');
      setSegmentActive(modeSelector, newMode);
      StorageService.setSetting(LinguaFlow.STORAGE_KEYS.DEFAULT_MODE, newMode);
      showSavedFeedback();
    });

    // Language dropdown change handler
    languageSelect.addEventListener('change', () => {
      const newLang = languageSelect.value;
      StorageService.setSetting(LinguaFlow.STORAGE_KEYS.TARGET_LANGUAGE, newLang);
      showSavedFeedback();
    });

    // Neumorphic Theme toggle click handler
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        const isCurrentlyLight = themeToggle.classList.contains('light-mode');
        const newTheme = isCurrentlyLight ? 'dark' : 'light';
        setThemeToggleActive(newTheme);
        applyTheme(newTheme);
        StorageService.setSetting(LinguaFlow.STORAGE_KEYS.THEME, newTheme);
        showSavedFeedback();
      });
    }

    // Card Style toggle click handler
    if (cardStyleToggle) {
      cardStyleToggle.addEventListener('click', () => {
        const isCurrentlyWhite = cardStyleToggle.classList.contains('white-card');
        const newStyle = isCurrentlyWhite ? 'dark' : 'light';
        setCardStyleToggleActive(newStyle);
        StorageService.setSetting(LinguaFlow.STORAGE_KEYS.CARD_COLOR_STYLE, newStyle);
        showSavedFeedback();
      });
    }

    // Pin Card toggle click handler
    if (pinCardToggle) {
      pinCardToggle.addEventListener('click', () => {
        const isActive = pinCardToggle.classList.contains('active');
        const newState = !isActive;
        setPinActive(newState);
        StorageService.setSetting(LinguaFlow.STORAGE_KEYS.PIN_CARD, newState);
        showSavedFeedback();
      });
    }
  }

  /**
   * Trigger a micro-interaction indicating status change is complete
   */
  function showSavedFeedback() {
    if (statusTimeout) {
      clearTimeout(statusTimeout);
    }
    
    statusMessage.classList.add('show');
    statusTimeout = setTimeout(() => {
      statusMessage.classList.remove('show');
    }, 1500);
  }
});

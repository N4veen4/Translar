/**
 * LinguaFlow - Popup script
 * Controls the settings panel, handles event listeners, and persists settings.
 */

document.addEventListener('DOMContentLoaded', async () => {
  // Select DOM elements
  const languageSelect = document.getElementById('target-language-select');
  const modeSelector = document.getElementById('mode-selector');
  const themeSelector = document.getElementById('theme-selector');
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

    // Set active states on segmented buttons
    setSegmentActive(modeSelector, settings.defaultMode);
    setSegmentActive(themeSelector, settings.theme);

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

    // Theme selector click handler
    themeSelector.addEventListener('click', (e) => {
      const btn = e.target.closest('.segment-btn');
      if (!btn) return;

      const newTheme = btn.getAttribute('data-value');
      setSegmentActive(themeSelector, newTheme);
      applyTheme(newTheme);
      StorageService.setSetting(LinguaFlow.STORAGE_KEYS.THEME, newTheme);
      showSavedFeedback();
    });

    // System theme changes observer (only relevant if 'system' theme is active)
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', async () => {
      const settings = await StorageService.getSettings();
      if (settings.theme === 'system') {
        applyTheme('system');
      }
    });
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

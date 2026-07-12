/**
 * LinguaFlow - Floating UI Manager (Shadow DOM)
 * Dynamically builds, styles, and operates the isolated floating button and result card.
 */

const FloatingUIManager = (() => {
  let host = null;
  let shadow = null;
  let buttonEl = null;
  let cardEl = null;
  let onLanguageChangeListener = null;

  // CSS Styles to inject inside the Shadow DOM (complete style isolation)
  const shadowStyles = `
    :host {
      --font-sans: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --transition-fast: 0.15s ease-out;
      
      /* Theme values default to Light */
      --bg-card: #ffffff;
      --bg-mid: #ffffff;
      --bg-hover: #f1f5f9;
      --text-main: #000000;
      --text-muted: #4b5563;
      --border-color: #cbd5e1;
      --success-green: #10b981;
      --primary-color: #0f172a;
      --shadow-elevation: 0 6px 20px rgba(0, 0, 0, 0.08);
    }

    .dark-mode {
      --bg-card: #0b0f19;
      --bg-mid: #0b0f19;
      --bg-hover: #1e293b;
      --text-main: #ffffff;
      --text-muted: #94a3b8;
      --border-color: #1e293b;
      --shadow-elevation: 0 6px 20px rgba(0, 0, 0, 0.4);
    }

    /* Floating Button */
    .floating-btn {
      position: absolute;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000000000;
      transition: transform var(--transition-fast), box-shadow var(--transition-fast);
      transform: scale(0);
      opacity: 0;
    }

    .floating-btn.show {
      transform: scale(1);
      opacity: 1;
    }

    .floating-btn:hover {
      transform: scale(1.1);
      box-shadow: 0 6px 14px rgba(0, 0, 0, 0.12);
    }

    .floating-btn svg {
      width: 18px;
      height: 18px;
    }

    /* Result Card styling */
    .result-card {
      position: absolute;
      width: 260px;
      max-height: 220px;
      background: linear-gradient(135deg, var(--bg-card) 0%, var(--bg-mid) 50%, var(--bg-hover) 100%);
      border: 1px solid var(--border-color);
      border-radius: 10px;
      box-shadow: var(--shadow-elevation);
      z-index: 1000000000;
      font-family: var(--font-sans);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      transition: opacity var(--transition-fast), transform var(--transition-fast);
      transform: translateY(10px) scale(0.95);
      opacity: 0;
      pointer-events: none;
      cursor: move; /* Drag anywhere on card borders/padding */
    }

    .result-card.show {
      transform: translateY(0) scale(1);
      opacity: 1;
      pointer-events: auto;
    }

    /* Card Content Area */
    .card-body {
      padding: 14px;
      overflow-y: auto;
      font-size: 13px;
      line-height: 1.55;
      color: var(--text-main);
      white-space: pre-line;
      flex-grow: 1;
      max-height: 150px;
      cursor: text; /* Normal text selection cursor */
    }

    /* Scrollbar Styling inside card */
    .card-body::-webkit-scrollbar {
      width: 6px;
    }
    .card-body::-webkit-scrollbar-track {
      background: transparent;
    }
    .card-body::-webkit-scrollbar-thumb {
      background: var(--border-color);
      border-radius: 3px;
    }

    /* Card Footer Panel */
    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 6px 12px;
      background-color: transparent; /* Seamless merge */
      border-top: none; /* Seamless merge */
      gap: 6px;
    }

    .footer-left {
      display: flex;
      align-items: center;
    }

    .footer-right {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .lang-select-wrapper {
      position: relative;
      display: inline-flex;
      align-items: center;
    }

    .lang-text-btn {
      padding: 4px 6px;
      font-size: 11px;
      font-weight: 600;
      background: transparent;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 24px;
      font-family: var(--font-sans);
      transition: color var(--transition-fast);
    }

    .lang-select-wrapper:hover .lang-text-btn {
      background-color: transparent;
      color: var(--text-main);
    }

    .lang-select-btn {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      opacity: 0; /* Invisible select overlaying the button */
      cursor: pointer;
    }

    .action-btn {
      background: transparent;
      border: none;
      padding: 4px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      color: var(--text-muted);
      transition: color var(--transition-fast);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 24px;
      height: 24px;
    }

    .action-btn:focus-visible {
      outline: 2px solid var(--border-color);
    }

    .action-btn:hover {
      background-color: transparent;
      color: var(--text-main);
    }

    .action-btn.copy-btn.copied {
      background-color: transparent;
      color: var(--success-green);
    }

    .action-btn svg {
      width: 12px;
      height: 12px;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `;

  /**
   * Initializes the Shadow Host and UI elements if not already present
   */
  function init() {
    if (host) return;

    // Create the Shadow DOM Host Element
    host = document.createElement('div');
    host.id = 'linguaflow-ui-root';

    // Inject root container resetting styles locally
    host.style.position = 'absolute';
    host.style.top = '0';
    host.style.left = '0';
    host.style.width = '100%';
    host.style.height = '0';
    host.style.overflow = 'visible';
    host.style.border = 'none';
    host.style.margin = '0';
    host.style.padding = '0';

    document.body.appendChild(host);

    // Create open Shadow Root
    shadow = host.attachShadow({ mode: 'open' });

    // Inject Stylesheet
    const styleSheet = document.createElement('style');
    styleSheet.textContent = shadowStyles;
    shadow.appendChild(styleSheet);

    // Create Button Element
    buttonEl = document.createElement('button');
    buttonEl.className = 'floating-btn';
    buttonEl.setAttribute('aria-label', 'Translate selected text');
    buttonEl.innerHTML = `
      <img src="${chrome.runtime.getURL('Logos/Transla_Logo.png')}" alt="T" style="width: 20px; height: 20px; object-fit: contain; display: block;" />
    `;
    shadow.appendChild(buttonEl);

    // Create Result Card Element
    cardEl = document.createElement('div');
    cardEl.className = 'result-card';
    cardEl.setAttribute('role', 'dialog');
    cardEl.setAttribute('aria-modal', 'true');
    cardEl.innerHTML = `
      <div class="card-body" id="lf-body" tabindex="0"></div>
      <div class="card-footer">
        <div class="footer-left">
          <div class="lang-select-wrapper" title="Change target language">
            <button type="button" class="lang-text-btn">Lan</button>
            <select id="lf-lang-select" class="lang-select-btn">
            </select>
          </div>
        </div>
        <div class="footer-right">
          <button type="button" class="action-btn copy-btn" id="lf-copy-btn" title="Copy">
            <svg viewBox="0 0 24 24"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
          </button>
          <button type="button" class="action-btn close-btn" id="lf-close-btn" title="Close">
            <svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      </div>
    `;
    shadow.appendChild(cardEl);

    // Populate languages dropdown dynamically
    const langSelect = cardEl.querySelector('#lf-lang-select');
    if (langSelect && typeof LinguaFlow !== 'undefined' && LinguaFlow.SUPPORTED_LANGUAGES) {
      LinguaFlow.SUPPORTED_LANGUAGES.forEach(lang => {
        const opt = document.createElement('option');
        opt.value = lang.code;
        opt.textContent = `${lang.code.toUpperCase()} - ${lang.name}`;
        langSelect.appendChild(opt);
      });
    }
  }

  return {
    /**
     * Positions and renders the floating button
     */
    showButton(coords, onClickCallback) {
      init();
      this.hideCard();

      // Position button at bottom-right edge of selection
      // Adding offset to avoid overlapping cursor/selection text directly
      const btnX = coords.x + 8;
      const btnY = coords.y + 6;

      buttonEl.style.left = `${btnX}px`;
      buttonEl.style.top = `${btnY}px`;

      buttonEl.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        onClickCallback();
      };

      // Force frame update to trigger CSS transition
      setTimeout(() => buttonEl.classList.add('show'), 20);
    },

    /**
     * Hides the floating action button
     */
    hideButton() {
      if (buttonEl) {
        buttonEl.classList.remove('show');
      }
    },

    /**
     * Renders translation or meaning inside the floating result card
     */
    showCard(coords, content, theme, currentLang, cardColorStyle, onCopyCallback, onCloseCallback) {
      init();
      this.hideButton();

      const bodyEl = shadow.getElementById('lf-body');
      const copyBtn = shadow.getElementById('lf-copy-btn');
      const closeBtn = shadow.getElementById('lf-close-btn');
      const langSelect = shadow.getElementById('lf-lang-select');

      // Set text content
      bodyEl.textContent = content;

      // Set language select dropdown value if provided
      if (langSelect && currentLang) {
        langSelect.value = currentLang;
        langSelect.onchange = (e) => {
          const newLang = e.target.value;
          if (onLanguageChangeListener) {
            onLanguageChangeListener(newLang);
          }
        };
      }

      // Apply theme CSS variable classes
      const isDark = theme === 'dark' ||
        (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      
      let isCardDark = isDark;
      if (cardColorStyle === 'dark') {
        isCardDark = true;
      } else if (cardColorStyle === 'light') {
        isCardDark = false;
      }
      cardEl.classList.toggle('dark-mode', isCardDark);

      // Position the card below selection center, or at the selection endpoint
      if (coords) {
        let cardX = coords.left;
        let cardY = coords.y + 8;

        // Bound checking: prevent card from going off screen to the right
        const cardWidth = 290;
        const viewportWidth = window.innerWidth;
        if (cardX + cardWidth > viewportWidth) {
          cardX = Math.max(10, viewportWidth - cardWidth - 20) + window.scrollX;
        }

        cardEl.style.left = `${cardX}px`;
        cardEl.style.top = `${cardY}px`;
      }

      // Setup dragging behavior on the card itself
      if (cardEl) {
        let isDragging = false;
        let startX, startY, initialX, initialY;

        cardEl.onmousedown = (e) => {
          // Ignore dragging if they clicked an interactive element or the scrollable/selectable text body
          if (e.target.closest('button') || e.target.closest('select') || e.target.closest('.card-body')) {
            return;
          }

          isDragging = true;
          startX = e.clientX;
          startY = e.clientY;
          initialX = parseInt(cardEl.style.left) || 0;
          initialY = parseInt(cardEl.style.top) || 0;
          
          e.preventDefault();

          const handleMouseMove = (moveEvent) => {
            if (!isDragging) return;
            const dx = moveEvent.clientX - startX;
            const dy = moveEvent.clientY - startY;
            cardEl.style.left = `${initialX + dx}px`;
            cardEl.style.top = `${initialY + dy}px`;
          };

          const handleMouseUp = () => {
            isDragging = false;
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
          };

          document.addEventListener('mousemove', handleMouseMove);
          document.addEventListener('mouseup', handleMouseUp);
        };
      }

      // Copy Action handler
      copyBtn.onclick = () => {
        navigator.clipboard.writeText(content).then(() => {
          copyBtn.classList.add('copied');
          copyBtn.setAttribute('title', 'Copied!');

          if (onCopyCallback) onCopyCallback();

          setTimeout(() => {
            copyBtn.classList.remove('copied');
            copyBtn.setAttribute('title', 'Copy');
          }, 1500);
        });
      };

      // Close Action handler
      const handleClose = () => {
        this.hideCard();
        if (onCloseCallback) onCloseCallback();
      };

      closeBtn.onclick = handleClose;

      // Trigger show animation
      setTimeout(() => {
        cardEl.classList.add('show');
        bodyEl.focus(); // Set focus inside for keyboard accessibility
      }, 20);
    },

    /**
     * Hides the result card UI
     */
    hideCard() {
      if (cardEl) {
        cardEl.classList.remove('show');
      }
    },

    /**
     * Determines whether the result card is currently visible
     */
    isCardVisible() {
      return cardEl && cardEl.classList.contains('show');
    },

    /**
     * Helper to verify click event landed inside the shadow components
     */
    isClickInside(event) {
      if (!host) return false;

      // Since it's inside Shadow DOM, event.target is usually the host element.
      // We check composedPath to traverse the tree path of the event click.
      const path = event.composedPath();
      return path.includes(host);
    },

    /**
     * Register callback for language change events
     */
    onLanguageChange(callback) {
      onLanguageChangeListener = callback;
    }
  };
})();

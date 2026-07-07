/**
 * LinguaFlow - Floating UI Manager (Shadow DOM)
 * Dynamically builds, styles, and operates the isolated floating button and result card.
 */

const FloatingUIManager = (() => {
  let host = null;
  let shadow = null;
  let buttonEl = null;
  let cardEl = null;

  // CSS Styles to inject inside the Shadow DOM (complete style isolation)
  const shadowStyles = `
    :host {
      --font-sans: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      --transition-fast: 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      
      /* Theme values default to Light */
      --bg-card: #ffffff;
      --bg-hover: #f8fafc;
      --text-main: #0f172a;
      --text-muted: #475569;
      --border-color: #e2e8f0;
      --success-green: #10b981;
      --primary-color: #4f46e5;
      --primary-gradient: linear-gradient(135deg, #4f46e5, #7c3aed);
      --shadow-elevation: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
    }

    .dark-mode {
      --bg-card: #1e293b;
      --bg-hover: #334155;
      --text-main: #f8fafc;
      --text-muted: #cbd5e1;
      --border-color: #334155;
      --shadow-elevation: 0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5);
    }

    /* Floating Button */
    .floating-btn {
      position: absolute;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--primary-gradient);
      color: #ffffff;
      border: none;
      box-shadow: 0 4px 12px rgba(79, 70, 229, 0.35);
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
      box-shadow: 0 6px 16px rgba(79, 70, 229, 0.5);
    }

    .floating-btn svg {
      width: 18px;
      height: 18px;
      fill: none;
      stroke: currentColor;
      stroke-width: 2.2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    /* Result Card styling */
    .result-card {
      position: absolute;
      width: 290px;
      max-height: 250px;
      background-color: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 12px;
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
    }

    .result-card.show {
      transform: translateY(0) scale(1);
      opacity: 1;
      pointer-events: auto;
    }

    /* Card Content Area */
    .card-body {
      padding: 16px;
      overflow-y: auto;
      font-size: 13.5px;
      line-height: 1.6;
      color: var(--text-main);
      white-space: pre-line;
      flex-grow: 1;
      max-height: 180px;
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
      justify-content: flex-end;
      align-items: center;
      padding: 10px 14px;
      background-color: var(--bg-hover);
      border-top: 1px solid var(--border-color);
      gap: 10px;
    }

    .action-btn {
      background: none;
      border: 1px solid var(--border-color);
      padding: 6px 10px;
      font-size: 11.5px;
      font-weight: 600;
      border-radius: 6px;
      cursor: pointer;
      color: var(--text-muted);
      transition: background-color var(--transition-fast), color var(--transition-fast), border-color var(--transition-fast);
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .action-btn:focus-visible {
      outline: 2px solid var(--primary-color);
    }

    .action-btn:hover {
      background-color: var(--bg-card);
      color: var(--text-main);
      border-color: var(--text-muted);
    }

    .action-btn.copy-btn.copied {
      background-color: var(--success-green);
      color: #ffffff;
      border-color: var(--success-green);
    }

    .action-btn svg {
      width: 13px;
      height: 13px;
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
      <svg viewBox="0 0 24 24">
        <path d="m5 8 6 6 6-6"/>
        <path d="m4 14 6-6 8 8"/>
      </svg>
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
        <button type="button" class="action-btn copy-btn" id="lf-copy-btn">
          <svg viewBox="0 0 24 24"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
          <span>Copy</span>
        </button>
        <button type="button" class="action-btn close-btn" id="lf-close-btn">
          <svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          <span>Close</span>
        </button>
      </div>
    `;
    shadow.appendChild(cardEl);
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
    showCard(coords, content, theme, onCopyCallback, onCloseCallback) {
      init();
      this.hideButton();

      const bodyEl = shadow.getElementById('lf-body');
      const copyBtn = shadow.getElementById('lf-copy-btn');
      const closeBtn = shadow.getElementById('lf-close-btn');

      // Set text content
      bodyEl.textContent = content;

      // Apply theme CSS variable classes
      const isDark = theme === 'dark' || 
        (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      cardEl.classList.toggle('dark-mode', isDark);

      // Position the card below selection center, or at the selection endpoint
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

      // Copy Action handler
      copyBtn.onclick = () => {
        navigator.clipboard.writeText(content).then(() => {
          const btnText = copyBtn.querySelector('span');
          copyBtn.classList.add('copied');
          btnText.textContent = 'Copied!';
          
          if (onCopyCallback) onCopyCallback();

          setTimeout(() => {
            copyBtn.classList.remove('copied');
            btnText.textContent = 'Copy';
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
    }
  };
})();

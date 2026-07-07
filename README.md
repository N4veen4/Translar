# LinguaFlow

A lightweight, premium Chrome Extension (Manifest V3) designed to help users instantly understand selected text on any webpage.

## Features

- **Instant Translation:** Automatically translate selected text into your preferred target language.
- **Meaning / Definition:** Instantly view the dictionary definition of a selected word.
- **Premium UI:** Isolated floating button and translation card rendered using Shadow DOM to guarantee style integrity across any website.
- **Responsive & Accessible:** Built with clean keyboard controls (e.g., closing via Escape, clicking outside) and a clean configuration popup.

## Directory Structure

```text
linguaflow/ (workspace root)
│
├── manifest.json         # Extension entry point, scripts, and permissions
├── icons/                # Extension logos (16x16, 48x48, 128x128)
├── popup/
│   ├── popup.html        # Modern settings panel
│   ├── popup.css         # Minimal styling with dark/light themes
│   └── popup.js          # Controller to read/write storage settings
├── content/
│   ├── content.js        # Main coordinator content script
│   ├── selection.js      # Selection tracking logic
│   └── floatingButton.js # Shadow DOM floating button and card UI
├── background/
│   └── background.js     # Service worker executing translation and dictionary lookups
├── services/
│   ├── translateService.js # Encapsulates Google Translate API fetches
│   ├── meaningService.js   # Encapsulates Dictionary API fetches
│   └── storageService.js   # Encapsulates chrome.storage.sync settings operations
└── utils/
    ├── constants.js      # Global language and mode options
    └── helpers.js        # Helper utility functions
```

## How to Install (For Development)

1. Open Google Chrome.
2. Navigate to `chrome://extensions/`.
3. Enable **Developer mode** using the toggle switch in the top-right corner.
4. Click the **Load unpacked** button in the top-left corner.
5. Select the root folder of this project (`Instant_translator`).
6. Pin **LinguaFlow** to your toolbar for easy settings configuration!

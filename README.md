<div align="center">

<img src="Logos/Transla_Logo.png" alt="Transla Logo" width="90" />

# ✦ Transla

### Instant text translator & meaning lookup — right inside your browser.

[![Version](https://img.shields.io/badge/version-v1.0.1-black?style=for-the-badge&logo=github)](https://github.com/N4veen4/Translar)
[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-black?style=for-the-badge&logo=googlechrome&logoColor=white)](https://github.com/N4veen4/Translar)
[![Manifest](https://img.shields.io/badge/Manifest-v3-black?style=for-the-badge&logo=json&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/)
[![License](https://img.shields.io/badge/license-MIT-black?style=for-the-badge)](LICENSE)

</div>

---

## 🌟 What is Transla?

**Transla** is a minimal, premium Chrome Extension that lets you **highlight any word or phrase** on a webpage and instantly get:

- 🌐 **Translation** into your preferred language
- 📖 **Dictionary meaning** with synonyms & antonyms
- 🧠 **Slang & modern word definitions** (rizz, yap, cap, salty…)

No popups. No new tabs. Just highlight → click → done.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔤 **Instant Translation** | Translates selected text using Google Translate API |
| 📚 **Dictionary Meaning** | Shows clean single-line definitions via Free Dictionary API |
| 🧠 **Slang Support** | Built-in modern slang database (13+ terms) |
| 🔁 **Synonyms & Antonyms** | Auto-extracted and displayed under each definition |
| 🌙 **Dark / Light Theme** | Premium dual-theme with custom background images |
| 🃏 **Card Style Toggle** | Switch between Dark and White card styles |
| 📌 **Pin Card** | Keep the translation card open after clicking away |
| 🌍 **Multi-language** | Supports 10+ target languages |
| 🖱️ **Draggable Card** | Floating result card is freely draggable |
| ⚡ **Shadow DOM Isolated** | UI injected via Shadow DOM — zero style conflicts |

---

## 🖼️ Preview

> Open the extension popup → highlight any text on any page → the card appears instantly.

<div align="center">

| Dark Theme | Light Theme |
|:---:|:---:|
| *(coming soon)* | *(coming soon)* |

</div>

---

## 🛠️ Tech Stack

<div align="center">

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Chrome](https://img.shields.io/badge/Chrome_Extension-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![Google Translate](https://img.shields.io/badge/Google_Translate_API-4285F4?style=for-the-badge&logo=googletranslate&logoColor=white)
![Dictionary API](https://img.shields.io/badge/Free_Dictionary_API-000000?style=for-the-badge&logo=readthedocs&logoColor=white)

</div>

---

## 📁 Project Structure

```
Transla/
├── 📂 background/
│   └── background.js          # Service worker (MV3)
├── 📂 content/
│   ├── content.js             # Main content script orchestrator
│   ├── floatingButton.js      # Shadow DOM floating card + drag logic
│   └── selection.js           # Text selection detection
├── 📂 popup/
│   ├── popup.html             # Settings popup UI
│   ├── popup.css              # Premium dark/light theme styles
│   └── popup.js              # Settings state management
├── 📂 services/
│   ├── meaningService.js      # Dictionary API + slang database
│   └── storageService.js      # Chrome storage wrapper
├── 📂 utils/
│   └── constants.js           # App-wide default settings
├── 📂 Logos/
│   ├── Transla_Logo.png       # Extension icon
│   ├── TranslaBG.avif         # Dark theme background
│   └── TranslaBG_Light.avif   # Light theme background
├── 📂 icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── manifest.json              # Chrome Extension Manifest v3
```

---

## 🚀 Installation (Developer Mode)

```bash
# 1. Clone this repository
git clone https://github.com/N4veen4/Translar.git

# 2. Open Chrome and go to
chrome://extensions

# 3. Enable "Developer mode" (top right toggle)

# 4. Click "Load unpacked" → select the Translar folder

# 5. Pin the extension and start translating! 🎉
```

---

## ⚙️ How It Works

```
User highlights text on page
        ↓
selection.js detects the selection
        ↓
floatingButton.js shows trigger button (Shadow DOM)
        ↓
User clicks → content.js reads Action Mode setting
        ↓
   ┌────────────┬────────────┐
   ↓            ↓
Translate    Meaning
   ↓            ↓
Google       Dictionary API
Translate    + Slang DB
API          + Synonyms
   ↓            ↓
   └────────────┘
        ↓
Result shown in floating card
```

---

## 🔑 APIs Used

| API | Usage | Free? |
|---|---|---|
| `translate.googleapis.com` | Text translation | ✅ Yes |
| `api.dictionaryapi.dev` | Word definitions | ✅ Yes |
| Built-in Slang DB | Modern slang lookup | ✅ Local |

---

## 📋 Changelog

### v1.0.1 — Latest
- ✅ Added modern slang dictionary (rizz, salty, cap, yap, ghost…)
- ✅ Clean single-line definitions (no part-of-speech tags)
- ✅ Synonyms & antonyms displayed under definitions
- ✅ Dual-theme background images (dark starfield / light)
- ✅ Draggable floating result card
- ✅ Card stays in place when switching languages
- ✅ Premium dark/light settings popup
- ✅ Sliding toggle for theme and card style

### v1.0.0 — Initial Release
- ✅ Core translation feature
- ✅ Dictionary meaning lookup
- ✅ Shadow DOM isolated floating UI
- ✅ Chrome storage for persistent settings

---

## 👨‍💻 Author

<div align="center">

**N4veen4**

[![GitHub](https://img.shields.io/badge/GitHub-@N4veen4-black?style=for-the-badge&logo=github)](https://github.com/N4veen4)

*Built with ☕ and curiosity*

</div>

---

<div align="center">

⭐ **If you find this useful, give it a star!** ⭐

</div>

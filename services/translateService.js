/**
 * LinguaFlow - Translate Service
 * Direct interface to Google's free translation web API endpoint.
 */

const TranslateService = {
  /**
   * Translates text into the target language.
   * @param {string} text - Text to translate.
   * @param {string} targetLang - Destination ISO language code.
   * @returns {Promise<string>} Translated text.
   */
  async translate(text, targetLang) {
    if (!text || !text.trim()) {
      throw new Error('No text provided for translation.');
    }

    const trimmedText = text.trim();
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(trimmedText)}`;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Translation API responded with status ${response.status}`);
      }

      const data = await response.json();
      
      // Google Translate response format is: [[["translation", "original", ...]], ...]
      if (data && data[0] && Array.isArray(data[0])) {
        // Collect translations for all parts (useful for multiple sentences)
        const translatedText = data[0]
          .map(item => item && item[0] ? item[0] : '')
          .join('');
          
        return translatedText || 'Translation empty.';
      }

      throw new Error('Unexpected translation response format.');
    } catch (error) {
      console.error('TranslateService: Translation failed', error);
      throw new Error(`Translation failed: ${error.message}`);
    }
  }
};

/**
 * LinguaFlow - Meaning Service
 * Interface to Free Dictionary API for word definitions.
 */

const MeaningService = {
  /**
   * Fetches definitions for the specified word.
   * @param {string} text - The word to look up.
   * @returns {Promise<string>} Formatted definition or fallback error.
   */
  async getDefinition(text) {
    if (!text || !text.trim()) {
      throw new Error('No text provided for meaning lookup.');
    }

    const cleanWord = text.trim();
    
    // Dictionary API is designed for single words. If selection has spaces,
    // we notify immediately to try translating instead, or trim.
    if (cleanWord.includes(' ') || cleanWord.includes('\t')) {
      return 'Meaning lookup is optimized for single words. Please select a single word, or use Translate Mode for longer text.';
    }

    const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleanWord)}`;

    try {
      const response = await fetch(url);
      
      // If word is not found (404), the API returns a structured message
      if (response.status === 404) {
        return `No definition found for "${cleanWord}". It may not be in the dictionary, or it's a non-English word. Try Translate Mode instead.`;
      }

      if (!response.ok) {
        throw new Error(`Dictionary API responded with status ${response.status}`);
      }

      const data = await response.json();
      
      // Parse definitions
      if (Array.isArray(data) && data.length > 0) {
        const entry = data[0];
        const meanings = entry.meanings;
        
        if (meanings && meanings.length > 0) {
          let output = '';
          let count = 0;
          
          // Loop through meanings and extract definitions, capping at a maximum of 3 to keep the card compact
          for (const meaning of meanings) {
            const pos = meaning.partOfSpeech || '';
            if (meaning.definitions && meaning.definitions.length > 0) {
              for (const defObj of meaning.definitions) {
                if (count >= 3) break;
                
                const definition = defObj.definition;
                if (definition) {
                  output += `${count + 1}. [${pos}] ${definition}\n`;
                  count++;
                }
              }
            }
            if (count >= 3) break;
          }
          
          return output.trim() || 'No clear definitions found.';
        }
      }
      
      return 'Definition format not recognized.';
    } catch (error) {
      console.error('MeaningService: Lookup failed', error);
      throw new Error(`Meaning lookup failed: ${error.message}`);
    }
  }
};

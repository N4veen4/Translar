const SLANG_DICTIONARY = {
  rizz: {
    definition: "Charisma or charm, specifically in romantic contexts.",
    synonyms: ["charm", "charisma", "attraction"]
  },
  era: {
    definition: "A specific phase or period in someone's life.",
    synonyms: ["phase", "period", "stage"]
  },
  yap: {
    definition: "To talk a lot, usually about unimportant things.",
    synonyms: ["chatter", "babble", "gossip"]
  },
  cap: {
    definition: "A lie or exaggeration (often used as 'no cap').",
    synonyms: ["lie", "exaggeration", "falsehood"],
    antonyms: ["truth", "fact"]
  },
  cook: {
    definition: "To let someone perform at their best skill.",
    synonyms: ["perform", "shine", "execute"]
  },
  bet: {
    definition: "An expression of agreement, meaning 'yes' or 'it's on.'",
    synonyms: ["agree", "yes", "deal"]
  },
  vibe: {
    definition: "The emotional atmosphere or mood of a place or person.",
    synonyms: ["mood", "atmosphere", "feeling"]
  },
  salty: {
    definition: "Being upset, bitter, or angry over something minor.",
    synonyms: ["bitter", "upset", "angry", "annoyed"],
    antonyms: ["happy", "content", "pleased"]
  },
  clutch: {
    definition: "Something that happens at the perfect, critical moment.",
    synonyms: ["crucial", "critical", "timely"]
  },
  ghost: {
    definition: "To suddenly cut off all communication with someone.",
    synonyms: ["ignore", "avoid", "cut off"]
  },
  pivot: {
    definition: "To quickly change your strategy or direction.",
    synonyms: ["redirect", "shift", "change"]
  },
  grind: {
    definition: "To work incredibly hard toward a specific goal.",
    synonyms: ["hustle", "work hard", "strive"]
  },
  flex: {
    definition: "To show off your achievements or possessions.",
    synonyms: ["show off", "boast", "brag"],
    antonyms: ["humble", "hide"]
  }
};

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
    const lowerWord = cleanWord.toLowerCase();
    
    // Check if the word is in our local slang dictionary
    if (SLANG_DICTIONARY[lowerWord]) {
      const slangEntry = SLANG_DICTIONARY[lowerWord];
      let output = slangEntry.definition + '\n';
      
      if (slangEntry.synonyms && slangEntry.synonyms.length > 0) {
        output += `\nSynonyms: ${slangEntry.synonyms.join(', ')}`;
      }
      if (slangEntry.antonyms && slangEntry.antonyms.length > 0) {
        output += `\nAntonyms: ${slangEntry.antonyms.join(', ')}`;
      }
      return output.trim();
    }
    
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
          let firstDefinition = '';
          let synonymsList = [];
          let antonymsList = [];
          
          // Loop through meanings and extract definitions and synonyms/antonyms
          for (const meaning of meanings) {
            if (meaning.synonyms && meaning.synonyms.length > 0) {
              synonymsList.push(...meaning.synonyms);
            }
            if (meaning.antonyms && meaning.antonyms.length > 0) {
              antonymsList.push(...meaning.antonyms);
            }

            if (meaning.definitions && meaning.definitions.length > 0) {
              for (const defObj of meaning.definitions) {
                if (defObj.synonyms && defObj.synonyms.length > 0) {
                  synonymsList.push(...defObj.synonyms);
                }
                if (defObj.antonyms && defObj.antonyms.length > 0) {
                  antonymsList.push(...defObj.antonyms);
                }

                if (defObj.definition && !firstDefinition) {
                  firstDefinition = defObj.definition;
                }
              }
            }
          }

          if (firstDefinition) {
            output += firstDefinition + '\n';
          }

          // De-duplicate and select top 5 synonyms/antonyms
          const uniqueSynonyms = [...new Set(synonymsList)].slice(0, 5);
          const uniqueAntonyms = [...new Set(antonymsList)].slice(0, 5);

          if (uniqueSynonyms.length > 0) {
            output += `\nSynonyms: ${uniqueSynonyms.join(', ')}`;
          }

          if (uniqueAntonyms.length > 0) {
            output += `\nAntonyms: ${uniqueAntonyms.join(', ')}`;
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

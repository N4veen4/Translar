/**
 * LinguaFlow - Selection Engine
 * Monitors text selection, extracts content, and calculates screen coordinates.
 */

const SelectionEngine = {
  /**
   * Retrieves the selected text from the page (handles both document selection and inputs).
   * @returns {string} Trimmed text selection, or empty string.
   */
  getSelectedText() {
    // 1. Check standard document selection
    const selection = window.getSelection();
    let text = selection ? selection.toString() : '';

    // 2. If empty, check active input or textarea selection
    if (!text) {
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) {
        try {
          const start = activeEl.selectionStart;
          const end = activeEl.selectionEnd;
          if (start !== undefined && end !== undefined && start !== end) {
            text = activeEl.value.substring(start, end);
          }
        } catch (e) {
          // Some input types (e.g., email, number) do not support selectionStart
        }
      }
    }

    return text.trim();
  },

  /**
   * Computes the bounding rect coordinates for the text selection.
   * Useful for placing UI elements relative to selection coordinates.
   * @returns {{x: number, y: number, height: number, width: number, viewportY: number, viewportX: number} | null}
   */
  getSelectionCoords() {
    const selection = window.getSelection();
    
    // 1. Try document range coordinates
    if (selection && selection.rangeCount > 0 && selection.toString().trim() !== '') {
      const range = selection.getRangeAt(0);
      const rects = range.getClientRects();
      
      // Use the last rect in the range to position the button at the end of selection
      if (rects.length > 0) {
        const rect = rects[rects.length - 1];
        return {
          x: rect.right + window.scrollX,
          y: rect.bottom + window.scrollY,
          viewportX: rect.right,
          viewportY: rect.bottom,
          width: rect.width,
          height: rect.height,
          left: rect.left + window.scrollX,
          top: rect.top + window.scrollY
        };
      }
    }

    // 2. Fallback to active input/textarea bounding box
    const activeEl = document.activeElement;
    if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) {
      try {
        const start = activeEl.selectionStart;
        const end = activeEl.selectionEnd;
        if (start !== undefined && end !== undefined && start !== end) {
          const rect = activeEl.getBoundingClientRect();
          // Approximate position near the bottom right of the input box
          return {
            x: rect.right + window.scrollX,
            y: rect.bottom + window.scrollY,
            viewportX: rect.right,
            viewportY: rect.bottom,
            width: rect.width,
            height: rect.height,
            left: rect.left + window.scrollX,
            top: rect.top + window.scrollY
          };
        }
      } catch (e) {
        // Selection API ignored or not supported on this type of input
      }
    }

    return null;
  }
};

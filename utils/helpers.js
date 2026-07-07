/**
 * LinguaFlow - Helper Utilities
 * Commonly used helper functions across the extension.
 */

const Helpers = {
  /**
   * Debounces a function call by a specified wait time.
   * @param {Function} func - The function to debounce.
   * @param {number} wait - Wait time in milliseconds.
   * @returns {Function}
   */
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  /**
   * Safely truncates long text strings.
   * @param {string} str - String to truncate.
   * @param {number} n - Maximum length.
   * @returns {string}
   */
  truncate(str, n) {
    if (!str) return '';
    return (str.length > n) ? str.substr(0, n - 1) + '...' : str;
  }
};

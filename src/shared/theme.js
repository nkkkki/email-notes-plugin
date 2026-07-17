// src/shared/theme.js

/**
 * Detect Gmail's dark mode + sync with system preference
 */
export class ThemeManager {
  constructor() {
    this.isDark = this._detectDarkMode();
    this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    this.listeners = [];

    this.mediaQuery.addListener(() => {
      const wasDark = this.isDark;
      this.isDark = this._detectDarkMode();
      if (wasDark !== this.isDark) {
        this._notifyListeners();
      }
    });
  }

  getContrastColor(hexColor) {
    if (!hexColor) return this.isDark ? '#ffffff' : '#202124';

    hexColor = hexColor.replace('#', '');
    const r = parseInt(hexColor.substr(0, 2), 16);
    const g = parseInt(hexColor.substr(2, 2), 16);
    const b = parseInt(hexColor.substr(4, 2), 16);
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;

    return (yiq >= 128) ? '#202124' : '#ffffff';
  }

  _detectDarkMode() {
    // Check Gmail's own dark mode class
    if (document.documentElement.hasAttribute('data-dark-mode')) {
      return true;
    }
    // Fallback to system preference
    return this.mediaQuery.matches;
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  _notifyListeners() {
    this.listeners.forEach(listener => listener(this.isDark));
  }
}

export const themeManager = new ThemeManager();

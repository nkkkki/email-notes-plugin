// src/content/index.js

import { GmailObserver } from './observer.js';
import { NoteRenderer } from './renderer.js';
import { getEmailRows } from './selectors.js';

let renderer;
let observer;

async function init() {
  try {
    renderer = new NoteRenderer();
    observer = new GmailObserver((rows) => renderer.renderRows(rows));

    // Initial render
    renderer.renderRows(Array.from(getEmailRows()));

    // Start watching for changes
    observer.start();

    console.log('[Gmail Notes] Content script initialized');
  } catch (err) {
    console.error('[Gmail Notes] Failed to initialize:', err);
  }
}

// Handle extension context invalidation
window.addEventListener('beforeunload', () => {
  if (observer) observer.stop();
  if (renderer) renderer.destroy();
});

// Listen for storage changes from popup
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && renderer) {
    if (changes['g_custom_tags'] || changes['g_notes']) {
      // Re-render all rows on tag/note changes
      renderer.renderRows(Array.from(getEmailRows()));
    }
  }
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

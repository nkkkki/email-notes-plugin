// src/content/observer.js

import { DEBOUNCE_DELAY } from '../shared/constants.js';

/**
 * Debounced, efficient MutationObserver that tracks which rows changed
 */
export class GmailObserver {
  constructor(onRowsChanged) {
    this.onRowsChanged = onRowsChanged;
    this.renderTimeout = null;
    this.lastRenderTime = 0;
    this.changedRows = new Set();

    this.observer = new MutationObserver((mutations) => {
      this._handleMutations(mutations);
    });
  }

  start() {
    this.observer.observe(document.body, {
      childList: true,
      subtree: true
    });
    console.log('[GmailObserver] Started');
  }

  stop() {
    this.observer.disconnect();
    clearTimeout(this.renderTimeout);
    console.log('[GmailObserver] Stopped');
  }

  _handleMutations(mutations) {
    let shouldScheduleRender = false;

    for (const mutation of mutations) {
      if (mutation.type !== 'childList') continue;

      // Check if any added node is an email row or contains email rows
      for (const node of mutation.addedNodes) {
        if (this._isEmailRow(node)) {
          this.changedRows.add(node);
          shouldScheduleRender = true;
        } else if (node.querySelectorAll) {
          const rows = node.querySelectorAll('tr.zA');
          rows.forEach(row => {
            this.changedRows.add(row);
            shouldScheduleRender = true;
          });
        }
      }
    }

    if (shouldScheduleRender) {
      this._scheduleRender();
    }
  }

  _isEmailRow(node) {
    return node.nodeType === 1 && node.classList?.contains('zA');
  }

  _scheduleRender() {
    clearTimeout(this.renderTimeout);
    this.renderTimeout = setTimeout(() => {
      const rowsToRender = Array.from(this.changedRows);
      this.changedRows.clear();
      this.onRowsChanged(rowsToRender);
      this.lastRenderTime = Date.now();
    }, DEBOUNCE_DELAY);
  }
}

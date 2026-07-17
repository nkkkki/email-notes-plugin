// src/shared/storage.js

import { STORAGE_KEYS, DEFAULT_TAGS } from './constants.js';

/**
 * Wraps chrome.storage with error handling, defaults, and sync messaging.
 */
class StorageManager {
  constructor() {
    this.cache = {};
    this.listeners = [];
  }

  /**
   * Get all notes
   */
  async getNotes() {
    return this._get(STORAGE_KEYS.NOTES, {});
  }

  /**
   * Get a single note by email ID
   */
  async getNote(emailId) {
    const notes = await this.getNotes();
    return notes[emailId] || null;
  }

  /**
   * Save or update a note
   */
  async setNote(emailId, noteData) {
    try {
      const notes = await this.getNotes();
      notes[emailId] = {
        ...noteData,
        updatedAt: Date.now()
      };
      await this._set({ [STORAGE_KEYS.NOTES]: notes });
      this._notifyListeners({ type: 'note-updated', emailId });
      return true;
    } catch (err) {
      console.error(`Failed to save note for ${emailId}:`, err);
      return false;
    }
  }

  /**
   * Delete a note
   */
  async deleteNote(emailId) {
    try {
      const notes = await this.getNotes();
      delete notes[emailId];
      await this._set({ [STORAGE_KEYS.NOTES]: notes });
      this._notifyListeners({ type: 'note-deleted', emailId });
      return true;
    } catch (err) {
      console.error(`Failed to delete note for ${emailId}:`, err);
      return false;
    }
  }

  /**
   * Get all tags
   */
  async getTags() {
    return this._get(STORAGE_KEYS.TAGS, DEFAULT_TAGS);
  }

  /**
   * Save tags
   */
  async setTags(tags) {
    try {
      await this._set({ [STORAGE_KEYS.TAGS]: tags });
      this._notifyListeners({ type: 'tags-updated' });
      return true;
    } catch (err) {
      console.error('Failed to save tags:', err);
      return false;
    }
  }

  /**
   * Listen for storage changes
   */
  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Export notes as JSON
   */
  async exportData() {
    const notes = await this.getNotes();
    const tags = await this.getTags();
    return {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      notes,
      tags
    };
  }

  /**
   * Import notes from JSON (with validation)
   */
  async importData(jsonData) {
    try {
      if (typeof jsonData === 'string') {
        jsonData = JSON.parse(jsonData);
      }

      if (jsonData.version !== '1.0') {
        throw new Error(`Unsupported export version: ${jsonData.version}`);
      }

      if (jsonData.notes && typeof jsonData.notes === 'object') {
        await this._set({ [STORAGE_KEYS.NOTES]: jsonData.notes });
      }
      if (jsonData.tags && Array.isArray(jsonData.tags)) {
        await this._set({ [STORAGE_KEYS.TAGS]: jsonData.tags });
      }

      this._notifyListeners({ type: 'data-imported' });
      return { success: true };
    } catch (err) {
      console.error('Import failed:', err);
      return { success: false, error: err.message };
    }
  }

  // --- Private Methods ---

  async _get(key, defaultValue) {
    return new Promise((resolve, reject) => {
      try {
        chrome.storage.local.get([key], (result) => {
          if (chrome.runtime.lastError) {
            return reject(chrome.runtime.lastError);
          }
          resolve(result[key] ?? defaultValue);
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  async _set(obj) {
    return new Promise((resolve, reject) => {
      try {
        chrome.storage.local.set(obj, () => {
          if (chrome.runtime.lastError) {
            return reject(chrome.runtime.lastError);
          }
          resolve();
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  _notifyListeners(message) {
    this.listeners.forEach(listener => {
      try {
        listener(message);
      } catch (err) {
        console.error('Listener error:', err);
      }
    });
  }
}

export const storage = new StorageManager();

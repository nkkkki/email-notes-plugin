// src/shared/messages.js

/**
 * Message types for communication between popup and content script
 */
export const MESSAGE_TYPES = {
  // From content script to popup
  NOTES_UPDATED: 'notes-updated',
  TAGS_UPDATED: 'tags-updated',
  
  // From popup to content script
  REFRESH_NOTES: 'refresh-notes',
  REFRESH_TAGS: 'refresh-tags'
};

/**
 * Send message between extension contexts
 */
export async function sendMessage(message) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve(response);
      }
    });
  });
}

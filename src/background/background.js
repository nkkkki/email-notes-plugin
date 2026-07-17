// src/background/background.js

/**
 * Service Worker for Gmail Notes Extension
 * Handles message relay and background tasks
 */

// Listen for messages from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  try {
    console.log('[Background] Received message:', request);

    // Handle specific message types if needed
    switch (request.type) {
      case 'get-storage':
        chrome.storage.local.get(null, (data) => {
          sendResponse({ success: true, data });
        });
        return true; // Keep the message channel open

      case 'set-storage':
        chrome.storage.local.set(request.payload, () => {
          sendResponse({ success: true });
        });
        return true;

      default:
        sendResponse({ success: false, error: 'Unknown message type' });
    }
  } catch (err) {
    console.error('[Background] Error handling message:', err);
    sendResponse({ success: false, error: err.message });
  }
});

// Handle extension installation/update
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('[Background] Extension installed');
    // Could open onboarding page here if needed
  } else if (details.reason === 'update') {
    console.log('[Background] Extension updated');
    // Handle data migration if needed
  }
});

// Cleanup on extension unload
chrome.runtime.onSuspend.addListener(() => {
  console.log('[Background] Service worker suspending');
});

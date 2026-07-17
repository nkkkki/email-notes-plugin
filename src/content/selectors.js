// src/content/selectors.js

/**
 * Gmail's DOM is volatile. Use multiple selectors with fallbacks.
 */

export const getEmailRows = () => document.querySelectorAll('tr.zA');

export const getSubjectText = (row) => {
  // Try primary selector
  let el = row.querySelector('.bog');
  if (el) return el;

  // Fallback: look for any strong element in the row
  el = row.querySelector('td strong');
  if (el) return el;

  // Last resort: first element in the row
  return row.querySelector('td');
};

export const getSenderInfo = (row) => {
  let el = row.querySelector('.yX .yW span');
  if (!el) el = row.querySelector('.yW span');
  if (!el) el = row.querySelector('.yW');
  return el;
};

export const getEmailId = (row) => {
  return (
    row.getAttribute('data-legacy-last-message-id') ||
    row.getAttribute('data-legacy-message-id') ||
    row.id
  );
};

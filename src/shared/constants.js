// Default tags to initialize if none exist
export const DEFAULT_TAGS = [
  { id: "t_followup", name: "Follow Up", color: "#1a73e8" },
  { id: "t_waiting", name: "Waiting", color: "#f29900" },
  { id: "t_completed", name: "Completed", color: "#188038" },
  { id: "t_important", name: "Important", color: "#d93025" }
];

export const STORAGE_KEYS = {
  NOTES: 'g_notes',
  TAGS: 'g_custom_tags',
  THEME: 'g_theme_preference'
};

export const CSS_SELECTORS = {
  EMAIL_ROWS: 'tr.zA',
  SUBJECT_TEXT: '.bog',
  SENDER_CELL: '.yX .yW span',
  FALLBACK_SENDER: '.yW'
};

export const DEBOUNCE_DELAY = 500; // ms before re-rendering
export const NOTE_TEXT_LIMIT = 100;

# Gmail Inline Notes Extension

A production-grade Chrome extension that allows you to add color-coded notes and tags to individual emails in your Gmail inbox.

## Features

✅ **Inline Notes** - Add quick notes directly to emails in the inbox view
✅ **Color-Coded Tags** - Organize notes with custom tags and colors
✅ **Dark Mode Support** - Automatically respects Gmail's dark/light mode
✅ **Search & Filter** - Find notes by text, sender, subject, or tags
✅ **Import/Export** - Backup and restore your notes as JSON
✅ **Efficient Rendering** - Optimized MutationObserver with debouncing
✅ **Modular Architecture** - Clean, maintainable, scalable code

## Project Structure

```
src/
├── background/
│   └── background.js          # Service Worker
├── content/
│   ├── index.js               # Content script entry
│   ├── renderer.js            # Note rendering logic
│   ├── observer.js            # Debounced MutationObserver
│   └── selectors.js           # Resilient Gmail DOM selectors
├── popup/
│   ├── popup.html             # Popup UI
│   ├── popup.js               # Popup logic
│   └── popup.css              # Popup styles
├── shared/
│   ├── constants.js           # Configuration & constants
│   ├── storage.js             # StorageAPI wrapper
│   ├── theme.js               # Dark mode detection
│   └── messages.js            # Message type definitions
├── styles.css                 # Global styles
manifest.json                  # Extension manifest
```

## Installation

1. Clone or download this repository
2. Open `chrome://extensions` in Chrome
3. Enable "Developer mode" (top right)
4. Click "Load unpacked"
5. Select the extension folder
6. The extension is now active!

## Usage

### Adding Notes
1. Open Gmail inbox
2. Hover over an email row
3. Click the **"+ Note"** button that appears
4. Enter your note text and optionally select a tag
5. Click **Save**

### Managing Tags
1. Click the extension icon
2. Go to **"Manage Tags"** tab
3. Add new tags with custom colors
4. Edit or delete existing tags

### Searching Notes
1. Click the extension icon
2. Go to **"Search Notes"** tab
3. Type to search by:
   - Note text
   - Sender name/email
   - Email subject
   - Tag name

### Backup & Restore
1. Click the extension icon
2. Go to **"Backup"** tab
3. **Export All Data** - Downloads a JSON file with all notes and tags
4. **Import from File** - Restore from a previously exported JSON file

## Architecture Highlights

### Modular Design
- **Separation of concerns**: Each module has a single responsibility
- **Shared utilities**: Common logic centralized in `src/shared/`
- **Clean interfaces**: Clear contracts between modules

### Performance Optimizations
- **Debounced MutationObserver**: Tracks changed rows only, debounces re-renders by 500ms
- **Efficient caching**: Avoids redundant storage queries
- **WeakMap for DOM tracking**: Prevents memory leaks
- **Selective re-rendering**: Only changed rows are updated

### Robustness
- **Error handling**: Try/catch blocks in all async operations
- **Extension context invalidation**: Cleanup on context loss
- **Resilient DOM selectors**: Multiple fallback selectors for Gmail's volatile DOM
- **Data validation**: Import/export with version checking

### Theme Support
- **CSS variables**: Dynamic theming for dark/light modes
- **Gmail dark mode detection**: Automatically syncs with Gmail's theme
- **System preference fallback**: Uses OS theme if Gmail theme unavailable

## Data Format

### Storage Structure
```javascript
// Notes storage
{
  "g_notes": {
    "email-id-1": {
      "text": "Note text (max 100 chars)",
      "tagId": "t_followup",
      "sender": "user@example.com",
      "subject": "Email subject",
      "createdAt": 1234567890,
      "updatedAt": 1234567890
    },
    // ... more notes
  },
  "g_custom_tags": [
    { "id": "t_1", "name": "Follow Up", "color": "#1a73e8" },
    // ... more tags
  ]
}
```

### Export/Import Format
```json
{
  "version": "1.0",
  "exportedAt": "2024-01-15T10:30:00.000Z",
  "notes": { /* ... */ },
  "tags": [ /* ... */ ]
}
```

## Development

### Key Files to Modify

- **Add new features**: Update `src/shared/storage.js` and relevant content script files
- **Change debounce delay**: Modify `DEBOUNCE_DELAY` in `src/shared/constants.js`
- **Update Gmail selectors**: Edit `src/content/selectors.js` (Gmail changes frequently)
- **Customize colors**: Update `DEFAULT_TAGS` in `src/shared/constants.js`

### Testing Changes
1. Make changes to any file
2. Go to `chrome://extensions`
3. Click the refresh icon on the extension card
4. Reload Gmail (Ctrl/Cmd+R)

## Known Limitations

- Notes are stored locally per browser profile
- Gmail's DOM structure changes periodically (selectors may break)
- Import/export requires manual file download/selection
- Limited to Gmail's inbox view

## Future Enhancements

- [ ] Cloud sync with Google Drive
- [ ] Collaborative note sharing
- [ ] Advanced filtering (date range, multiple tags)
- [ ] Keyboard shortcuts
- [ ] Note templates
- [ ] Scheduled reminders

## Troubleshooting

### Notes not appearing?
- Check that the extension is enabled in `chrome://extensions`
- Reload Gmail
- Check the browser console for errors (F12)

### Import failing?
- Ensure the JSON file is in the correct export format
- Verify the file wasn't edited or corrupted
- Check browser console for specific error message

### Dark mode colors wrong?
- Gmail's dark mode selector may have changed
- Update the selector in `src/shared/theme.js`

## License

MIT License - Feel free to modify and distribute

## Support

For issues or feature requests, open an issue on the repository.

// src/content/renderer.js

import { storage } from '../shared/storage.js';
import { themeManager } from '../shared/theme.js';
import { getEmailRows, getSubjectText, getSenderInfo, getEmailId } from './selectors.js';
import { NOTE_TEXT_LIMIT } from '../shared/constants.js';

export class NoteRenderer {
  constructor() {
    this.notesCache = {};
    this.tagsCache = [];
    this.noteElements = new WeakMap(); // Track rendered elements by row

    // Subscribe to storage changes
    this.unsubscribe = storage.subscribe((msg) => {
      if (msg.type === 'note-updated' || msg.type === 'note-deleted') {
        this.notesCache = {}; // Invalidate cache on change
      }
    });
  }

  async renderRows(rows) {
    if (!rows || rows.length === 0) return;

    try {
      // Bulk-load notes and tags once
      const [notes, tags] = await Promise.all([
        storage.getNotes(),
        storage.getTags()
      ]);

      this.notesCache = notes;
      this.tagsCache = tags;

      rows.forEach(row => this._renderRow(row, notes, tags));
    } catch (err) {
      console.error('[NoteRenderer] Error rendering rows:', err);
    }
  }

  _renderRow(row, notes, tags) {
    try {
      const emailId = getEmailId(row);
      if (!emailId) return;

      const subjectEl = getSubjectText(row);
      if (!subjectEl) return;

      const container = subjectEl.parentElement;
      if (!container) return;

      // Remove old note element if it exists
      const oldNote = this.noteElements.get(row);
      if (oldNote && oldNote.parentElement) {
        oldNote.remove();
      }

      const noteBtn = this._createNoteButton(
        emailId,
        row,
        notes[emailId],
        tags
      );

      this.noteElements.set(row, noteBtn);
      container.appendChild(noteBtn);
    } catch (err) {
      console.error('[NoteRenderer] Error rendering single row:', err);
    }
  }

  _createNoteButton(emailId, row, noteData, tags) {
    const noteBtn = document.createElement('span');
    noteBtn.className = 'g-custom-note';

    if (noteData) {
      noteBtn.classList.add('has-note');

      let tagPrefix = '';
      let bgColor = '#fefacb';
      let textColor = '#202124';

      if (noteData.tagId) {
        const tag = tags.find(t => t.id === noteData.tagId);
        if (tag) {
          tagPrefix = `[${tag.name}] `;
          bgColor = tag.color || '#fefacb';
          textColor = themeManager.getContrastColor(bgColor);
        }
      }

      noteBtn.innerText = tagPrefix + noteData.text;
      noteBtn.title = `Created: ${this._formatDate(noteData.createdAt)}\nClick to edit`;
      noteBtn.style.backgroundColor = bgColor;
      noteBtn.style.color = textColor;
      noteBtn.style.borderColor = bgColor;
    } else {
      noteBtn.classList.add('add-note');
      noteBtn.innerText = '+ Note';
      noteBtn.title = 'Click to add note';
    }

    // Event delegation
    noteBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const senderEl = getSenderInfo(row);
      const subjectEl = getSubjectText(row);

      const metadata = {
        sender: senderEl?.getAttribute('email') || senderEl?.innerText || 'Unknown',
        subject: subjectEl?.innerText || 'No Subject'
      };

      this._openNoteModal(emailId, noteData, tags, metadata);
    });

    return noteBtn;
  }

  _openNoteModal(emailId, existingData, tags, emailMetadata) {
    const overlay = document.createElement('div');
    overlay.className = 'g-note-modal-overlay';

    const modal = document.createElement('div');
    modal.className = 'g-note-modal';

    let tagOptions = '<option value="">-- No Tag --</option>';
    tags.forEach(tag => {
      const selected = existingData?.tagId === tag.id ? 'selected' : '';
      tagOptions += `<option value="${tag.id}" ${selected}>${tag.name}</option>`;
    });

    let timestampHtml = '';
    if (existingData?.createdAt) {
      timestampHtml = `
        <div class="timestamps">
          <div>Created: ${this._formatDate(existingData.createdAt)}</div>
          <div>Last edited: ${this._formatDate(existingData.updatedAt)}</div>
        </div>
      `;
    }

    modal.innerHTML = `
      <h3>${existingData ? 'Edit Note' : 'Add Note'}</h3>
      <textarea placeholder="Enter your note here...">${existingData?.text || ''}</textarea>
      <select id="note-tag-select">${tagOptions}</select>
      ${timestampHtml}
      <div class="btn-group">
        ${existingData ? '<button class="btn-delete">Delete</button>' : ''}
        <button class="btn-cancel">Cancel</button>
        <button class="btn-save">Save</button>
      </div>
    `;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    const close = () => overlay.remove();

    modal.querySelector('.btn-cancel').addEventListener('click', close);

    if (existingData) {
      modal.querySelector('.btn-delete').addEventListener('click', async () => {
        await storage.deleteNote(emailId);
        close();
      });
    }

    modal.querySelector('.btn-save').addEventListener('click', async () => {
      const text = modal.querySelector('textarea').value.trim();
      const tagId = modal.querySelector('select').value;

      if (!text) {
        await storage.deleteNote(emailId);
        close();
        return;
      }

      await storage.setNote(emailId, {
        text: text.substring(0, NOTE_TEXT_LIMIT),
        tagId: tagId || null,
        createdAt: existingData?.createdAt || Date.now(),
        sender: emailMetadata.sender,
        subject: emailMetadata.subject
      });

      close();
    });
  }

  _formatDate(timestamp) {
    if (!timestamp) return 'N/A';
    return new Date(timestamp).toLocaleString();
  }

  destroy() {
    if (this.unsubscribe) this.unsubscribe();
  }
}

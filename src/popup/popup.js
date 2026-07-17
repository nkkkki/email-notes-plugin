// src/popup/popup.js

import { storage } from '../shared/storage.js';

document.addEventListener('DOMContentLoaded', async () => {
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  const tagList = document.getElementById('tag-list');
  const newTagInput = document.getElementById('new-tag-input');
  const newTagColor = document.getElementById('new-tag-color');
  const addTagBtn = document.getElementById('add-tag-btn');
  const cancelEditBtn = document.getElementById('cancel-edit-btn');
  const exportBtn = document.getElementById('export-btn');
  const importBtn = document.getElementById('import-btn');
  const importFile = document.getElementById('import-file');

  let notes = {};
  let tags = [];
  let editingTagId = null;

  // Tab switching
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(tab.dataset.target).classList.add('active');
    });
  });

  async function loadData() {
    try {
      notes = await storage.getNotes();
      tags = await storage.getTags();
      renderSearch();
      renderTags();
    } catch (err) {
      console.error('[Popup] Error loading data:', err);
    }
  }

  // --- SEARCH ---
  function renderSearch() {
    const query = searchInput.value.toLowerCase();
    searchResults.innerHTML = '';

    const notesList = Object.entries(notes)
      .filter(([, note]) => note && typeof note === 'object')
      .map(([id, note]) => ({ id, ...note }));

    let matchCount = 0;

    notesList.forEach(note => {
      const text = note.text || '';
      const sender = note.sender || '';
      const subject = note.subject || '';
      const tag = tags.find(t => t.id === note.tagId);
      const tagName = tag?.name || '';

      const matches = [text, sender, subject, tagName].some(field =>
        field.toLowerCase().includes(query)
      );

      if (matches) {
        matchCount++;
        const div = document.createElement('div');
        div.className = 'result-card';
        div.innerHTML = `
          ${tag ? `<div class="res-tag" style="background:${tag.color}40">${tag.name}</div>` : ''}
          <div class="res-text">${text}</div>
          <div class="res-meta"><strong>Sender:</strong> ${sender}</div>
          <div class="res-meta"><strong>Subject:</strong> ${subject}</div>
        `;

        div.addEventListener('click', () => {
          chrome.tabs.create({ url: `https://mail.google.com/mail/u/0/#all/${note.id}` });
        });

        searchResults.appendChild(div);
      }
    });

    if (matchCount === 0) {
      searchResults.innerHTML = '<div class="res-meta">No notes found.</div>';
    }
  }

  searchInput.addEventListener('input', renderSearch);

  // --- TAGS ---
  function resetEditState() {
    editingTagId = null;
    newTagInput.value = '';
    newTagColor.value = '#1a73e8';
    addTagBtn.innerText = 'Add';
    cancelEditBtn.style.display = 'none';
  }

  function renderTags() {
    tagList.innerHTML = '';
    tags.forEach(tag => {
      const div = document.createElement('div');
      div.className = 'tag-item';

      div.innerHTML = `
        <div style="display:flex; align-items:center; gap:8px;">
          <div style="width:12px; height:12px; border-radius:50%; background-color:${tag.color || '#1a73e8'}; border:1px solid #ccc;"></div>
          <span>${tag.name}</span>
        </div>
        <div>
          <button class="btn-edit">Edit</button>
          <button class="btn-delete">X</button>
        </div>
      `;

      div.querySelector('.btn-delete').addEventListener('click', async () => {
        if (confirm(`Delete tag "${tag.name}"?`)) {
          tags = tags.filter(t => t.id !== tag.id);
          await storage.setTags(tags);
          if (editingTagId === tag.id) resetEditState();
          loadData();
        }
      });

      div.querySelector('.btn-edit').addEventListener('click', () => {
        editingTagId = tag.id;
        newTagInput.value = tag.name;
        newTagColor.value = tag.color || '#1a73e8';
        addTagBtn.innerText = 'Update';
        cancelEditBtn.style.display = 'inline-block';
      });

      tagList.appendChild(div);
    });
  }

  cancelEditBtn.addEventListener('click', resetEditState);

  addTagBtn.addEventListener('click', async () => {
    const name = newTagInput.value.trim();
    const color = newTagColor.value;

    if (name) {
      if (editingTagId) {
        const idx = tags.findIndex(t => t.id === editingTagId);
        if (idx !== -1) {
          tags[idx].name = name;
          tags[idx].color = color;
        }
      } else {
        tags.push({ id: `t_${Date.now()}`, name, color });
      }

      await storage.setTags(tags);
      resetEditState();
      loadData();
    }
  });

  // --- IMPORT / EXPORT ---
  exportBtn.addEventListener('click', async () => {
    try {
      const data = await storage.exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gmail-notes-backup-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      alert('✓ Data exported successfully');
    } catch (err) {
      alert(`✗ Export failed: ${err.message}`);
    }
  });

  importBtn.addEventListener('click', () => importFile.click());

  importFile.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const result = await storage.importData(event.target.result);
        if (result.success) {
          alert('✓ Data imported successfully');
          loadData();
        } else {
          alert(`✗ Import failed: ${result.error}`);
        }
      } catch (err) {
        alert(`✗ Import failed: ${err.message}`);
      }
    };
    reader.readAsText(file);
    importFile.value = ''; // Reset file input
  });

  // Initial load
  loadData();
});

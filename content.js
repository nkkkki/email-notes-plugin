// Get Gmail's unique ID for the email row
function getEmailId(row) {
  return row.getAttribute('data-legacy-last-message-id') || 
         row.getAttribute('data-legacy-message-id') || 
         row.id; // Fallback
}

// Draw the notes on the screen
function renderNotes() {
  const rows = document.querySelectorAll('tr.zA'); 
  
  rows.forEach(row => {
    const emailId = getEmailId(row);
    if (!emailId) return;

    // TARGET FIX: We look for the actual subject text wrapper
    const subjectTextElement = row.querySelector('.bog');
    if (!subjectTextElement) return;

    // Find the parent container of the subject text to inject our button
    const container = subjectTextElement.parentElement;

    chrome.storage.local.get([emailId], (result) => {
      // Prevent duplicates
      const existing = container.querySelector('.g-custom-note');
      if (existing) existing.remove();

      const noteText = result[emailId];
      const noteBtn = document.createElement('span'); // Changed to span to flow with text
      
      if (noteText) {
        noteBtn.className = 'g-custom-note has-note';
        noteBtn.innerText = noteText;
        noteBtn.title = "Click to edit/delete";
      } else {
        noteBtn.className = 'g-custom-note add-note';
        noteBtn.innerText = "+ Note";
        noteBtn.title = "Click to add note";
      }

      // Handle clicking the note/button
      noteBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation(); // Stops Gmail from opening the email

        const newNote = prompt("Enter your note (Delete all text to remove note):", noteText || "");
        
        if (newNote !== null) {
          if (newNote.trim() === "") {
            chrome.storage.local.remove(emailId, renderNotes);
          } else {
            const data = {};
            data[emailId] = newNote.substring(0, 100);
            chrome.storage.local.set(data, renderNotes);
          }
        }
      };

      // Inject right after the subject text
      container.appendChild(noteBtn);
    });
  });
}

// Watch for Gmail loading new emails
const observer = new MutationObserver(() => {
  clearTimeout(window.noteRenderTimeout);
  window.noteRenderTimeout = setTimeout(renderNotes, 300); // Slight delay for performance
});

observer.observe(document.body, { childList: true, subtree: true });

// Initial load
setTimeout(renderNotes, 1500);
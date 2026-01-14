import './style.css'

// State Management
let notes = JSON.parse(localStorage.getItem('zennotes')) || [];
let editingId = null;

// DOM Elements
const noteInput = document.getElementById('note-input');
const addNoteBtn = document.getElementById('add-note-btn');
const notesGrid = document.getElementById('notes-grid');
const errorMsg = document.getElementById('error-msg');
const editModal = document.getElementById('edit-modal');
const editInput = document.getElementById('edit-input');
const saveEditBtn = document.getElementById('save-edit');
const cancelEditBtn = document.getElementById('cancel-edit');

// Initialize
renderNotes();

// Functions
function saveToStorage() {
  localStorage.setItem('zennotes', JSON.stringify(notes));
}

function createNote() {
  const content = noteInput.value.trim();

  if (!content) {
    showError();
    return;
  }

  const newNote = {
    id: Date.now(),
    content: content,
    date: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  };

  notes.unshift(newNote);
  saveToStorage();
  renderNotes();
  noteInput.value = '';
  hideError();
}

function deleteNote(id) {
  const noteElement = document.querySelector(`[data-id="${id}"]`);
  noteElement.classList.add('note-exit');

  setTimeout(() => {
    notes = notes.filter(note => note.id !== id);
    saveToStorage();
    renderNotes();
  }, 300);
}

function openEditModal(id) {
  const note = notes.find(n => n.id === id);
  if (note) {
    editingId = id;
    editInput.value = note.content;
    editModal.classList.add('show');
  }
}

function closeEditModal() {
  editModal.classList.remove('show');
  editingId = null;
}

function saveEdit() {
  const content = editInput.value.trim();
  if (content && editingId) {
    notes = notes.map(note =>
      note.id === editingId ? { ...note, content } : note
    );
    saveToStorage();
    renderNotes();
    closeEditModal();
  }
}

function showError() {
  errorMsg.classList.add('show');
  noteInput.style.borderColor = 'var(--error-color)';
}

function hideError() {
  errorMsg.classList.remove('show');
  noteInput.style.borderColor = '';
}

function renderNotes() {
  notesGrid.innerHTML = '';

  notes.forEach(note => {
    const noteCard = document.createElement('div');
    noteCard.className = 'glass-card note-card';
    noteCard.setAttribute('data-id', note.id);

    noteCard.innerHTML = `
      <div class="note-content">${escapeHtml(note.content)}</div>
      <div class="note-footer">
        <span class="note-date">${note.date}</span>
        <div class="note-actions">
          <button class="icon-btn edit-btn" title="Edit">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
          </button>
          <button class="icon-btn delete-btn delete" title="Delete">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
          </button>
        </div>
      </div>
    `;

    // Event Listeners for buttons
    noteCard.querySelector('.delete-btn').addEventListener('click', () => deleteNote(note.id));
    noteCard.querySelector('.edit-btn').addEventListener('click', () => openEditModal(note.id));

    notesGrid.appendChild(noteCard);
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Event Listeners
addNoteBtn.addEventListener('click', createNote);

noteInput.addEventListener('input', () => {
  if (noteInput.value.trim()) hideError();
});

saveEditBtn.addEventListener('click', saveEdit);
cancelEditBtn.addEventListener('click', closeEditModal);

// Close modal on click outside
window.addEventListener('click', (e) => {
  if (e.target === editModal) closeEditModal();
});

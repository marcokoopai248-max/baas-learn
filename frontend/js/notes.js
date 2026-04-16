// --- Notes CRUD ---

async function listNotes() {
    return await pb.collection('notes').getList(1, 50, {
        sort: '-created',
    });
}

async function createNote(title, content) {
    return await pb.collection('notes').create({
        title,
        content,
        user: getCurrentUser().id,
    });
}

async function updateNote(id, title, content) {
    return await pb.collection('notes').update(id, { title, content });
}

async function deleteNote(id) {
    return await pb.collection('notes').delete(id);
}

// --- Real-time Subscription ---

function subscribeToNotes(callback) {
    pb.collection('notes').subscribe('*', (e) => {
        callback(e);
    });
}

function unsubscribeFromNotes() {
    pb.collection('notes').unsubscribe('*');
}

// --- Render ---

function renderNotes(notes) {
    const list = document.getElementById('notes-list');
    const empty = document.getElementById('notes-empty');
    const count = document.getElementById('notes-count');

    count.textContent = `(${notes.length})`;

    if (notes.length === 0) {
        list.innerHTML = '';
        empty.style.display = 'block';
        return;
    }

    empty.style.display = 'none';
    list.innerHTML = notes.map(note => `
        <div class="note-card" data-id="${note.id}">
            <div class="note-meta">${formatDate(note.created)}</div>
            <h4>${escapeHtml(note.title)}</h4>
            <p>${escapeHtml(note.content || '')}</p>
            <div class="note-actions">
                <button class="outline" onclick="editNote('${note.id}')">編輯</button>
                <button class="outline secondary" onclick="confirmDeleteNote('${note.id}')">刪除</button>
            </div>
        </div>
    `).join('');
}

function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleString('zh-TW', {
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit',
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

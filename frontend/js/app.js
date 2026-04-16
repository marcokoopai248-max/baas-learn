// --- DOM Elements ---
const authSection = document.getElementById('auth-section');
const notesSection = document.getElementById('notes-section');
const navbar = document.getElementById('navbar');
const userEmail = document.getElementById('user-email');
const authError = document.getElementById('auth-error');

const formLogin = document.getElementById('form-login');
const formRegister = document.getElementById('form-register');
const formNote = document.getElementById('form-note');
const noteIdInput = document.getElementById('note-id');
const noteTitleInput = document.getElementById('note-title');
const noteContentInput = document.getElementById('note-content');
const btnSave = document.getElementById('btn-save');
const btnCancel = document.getElementById('btn-cancel');
const btnLogout = document.getElementById('btn-logout');

// --- State ---
let allNotes = [];

// --- View Toggle ---

function showAuthView() {
    authSection.style.display = 'block';
    notesSection.style.display = 'none';
    navbar.style.display = 'none';
    unsubscribeFromNotes();
}

function showNotesView() {
    authSection.style.display = 'none';
    notesSection.style.display = 'block';
    navbar.style.display = 'flex';
    userEmail.textContent = getCurrentUser()?.email || '';
    loadNotes();
    subscribeToNotes(handleRealtimeEvent);
}

// --- Load Notes ---

async function loadNotes() {
    try {
        const result = await listNotes();
        allNotes = result.items;
        renderNotes(allNotes);
    } catch (err) {
        console.error('Failed to load notes:', err);
    }
}

// --- Real-time Handler ---

function handleRealtimeEvent(e) {
    if (e.action === 'create') {
        allNotes.unshift(e.record);
    } else if (e.action === 'update') {
        const idx = allNotes.findIndex(n => n.id === e.record.id);
        if (idx !== -1) allNotes[idx] = e.record;
    } else if (e.action === 'delete') {
        allNotes = allNotes.filter(n => n.id !== e.record.id);
    }
    renderNotes(allNotes);
}

// --- Auth Events ---

formLogin.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError();
    try {
        await login(
            document.getElementById('login-email').value,
            document.getElementById('login-password').value,
        );
        formLogin.reset();
        showNotesView();
    } catch (err) {
        showError('登入失敗：' + (err.message || '請檢查帳號密碼'));
    }
});

formRegister.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError();
    const password = document.getElementById('register-password').value;
    const confirm = document.getElementById('register-password-confirm').value;
    if (password !== confirm) {
        showError('密碼不一致');
        return;
    }
    try {
        await register(
            document.getElementById('register-email').value,
            password,
            confirm,
        );
        formRegister.reset();
        showNotesView();
    } catch (err) {
        showError('註冊失敗：' + (err.message || '請檢查輸入'));
    }
});

btnLogout.addEventListener('click', () => {
    logout();
    showAuthView();
});

// --- Note CRUD Events ---

formNote.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = noteIdInput.value;
    const title = noteTitleInput.value.trim();
    const content = noteContentInput.value.trim();

    if (!title) return;

    try {
        if (id) {
            await updateNote(id, title, content);
        } else {
            await createNote(title, content);
        }
        resetNoteForm();
        await loadNotes();
    } catch (err) {
        console.error('Failed to save note:', err);
        alert('儲存失敗：' + (err.message || '未知錯誤'));
    }
});

function editNote(id) {
    const note = allNotes.find(n => n.id === id);
    if (!note) return;
    noteIdInput.value = note.id;
    noteTitleInput.value = note.title;
    noteContentInput.value = note.content || '';
    btnSave.textContent = '更新筆記';
    btnCancel.style.display = 'inline-block';
    noteTitleInput.focus();
}

async function confirmDeleteNote(id) {
    if (!confirm('確定要刪除這則筆記嗎？')) return;
    try {
        await deleteNote(id);
        await loadNotes();
    } catch (err) {
        console.error('Failed to delete note:', err);
        alert('刪除失敗：' + (err.message || '未知錯誤'));
    }
}

btnCancel.addEventListener('click', resetNoteForm);

function resetNoteForm() {
    noteIdInput.value = '';
    noteTitleInput.value = '';
    noteContentInput.value = '';
    btnSave.textContent = '新增筆記';
    btnCancel.style.display = 'none';
}

// --- Error Display ---

function showError(msg) {
    authError.textContent = msg;
    authError.style.display = 'block';
}

function hideError() {
    authError.style.display = 'none';
}

// --- Init ---

if (isLoggedIn()) {
    showNotesView();
} else {
    showAuthView();
}

// PocketBase client - same origin (served from pb_public)
const pb = new PocketBase(window.location.origin);

// --- Auth Functions ---

async function login(email, password) {
    return await pb.collection('users').authWithPassword(email, password);
}

async function register(email, password, passwordConfirm) {
    await pb.collection('users').create({
        email,
        password,
        passwordConfirm,
    });
    // Auto-login after registration
    return await login(email, password);
}

function logout() {
    pb.authStore.clear();
}

function isLoggedIn() {
    return pb.authStore.isValid;
}

function getCurrentUser() {
    return pb.authStore.record;
}

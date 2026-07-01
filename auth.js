/**
 * auth.js - Otentikasi dan manajemen session (via Supabase)
 */

/**
 * Inisialisasi data default (admin) jika tabel users masih kosong
 */
async function initDefaultUsers() {
    const users = await getUsers();
    if (users.length === 0) {
        const defaultAdmin = {
            id: 'admin_001',
            username: 'admin',
            password: 'admin123', // TODO: hash di masa depan
            role: 'admin',
            name: 'Administrator',
            createdAt: new Date().toISOString()
        };
        await addUser(defaultAdmin);
    }
}

/**
 * Registrasi user baru
 * @param {string} username
 * @param {string} password
 * @param {string} name
 * @returns {Promise<object>} { success, message, user? }
 */
async function registerUser(username, password, name) {
    const users = await getUsers();
    // Cek username sudah ada
    if (users.find(u => u.username === username)) {
        return { success: false, message: 'Username sudah digunakan.' };
    }
    if (password.length < 6) {
        return { success: false, message: 'Password minimal 6 karakter.' };
    }
    const newUser = {
        id: 'user_' + Date.now(),
        username,
        password, // plain untuk demo
        role: 'user',
        name: name || username,
        createdAt: new Date().toISOString()
    };
    const created = await addUser(newUser);
    if (!created) {
        return { success: false, message: 'Gagal menyimpan user ke database.' };
    }
    return { success: true, message: 'Registrasi berhasil!', user: created };
}

/**
 * Login user
 * @param {string} username
 * @param {string} password
 * @param {boolean} remember
 * @returns {Promise<object>} { success, message, user?, role? }
 */
async function loginUser(username, password, remember = false) {
    const users = await getUsers();
    const user = users.find(u => u.username === username && u.password === password);
    if (!user) {
        return { success: false, message: 'Username atau password salah.' };
    }
    const session = {
        userId: user.id,
        username: user.username,
        role: user.role,
        name: user.name,
        remember: remember,
        loginTime: new Date().toISOString()
    };
    setSession(session);
    return { success: true, message: 'Login berhasil!', user, role: user.role };
}

/**
 * Logout
 */
function logoutUser() {
    clearSession();
    window.location.href = 'login.html';
}

/**
 * Cek session aktif
 * @returns {object|null} Session atau null
 */
function checkSession() {
    return getSession();
}

/**
 * Cek apakah session masih valid (opsional)
 */
function isLoggedIn() {
    return !!getSession();
}

/**
 * Redirect berdasarkan role
 */
function redirectByRole(role) {
    if (role === 'admin') {
        window.location.href = 'pages/admin/dashboard.html';
    } else if (role === 'user') {
        window.location.href = 'pages/user/dashboard.html';
    } else {
        window.location.href = 'login.html';
    }
}

/**
 * Update profil user (nama dan/atau password)
 * @param {string} userId - ID user yang akan diupdate
 * @param {object} updates - { name?, oldPassword?, newPassword? }
 * @returns {Promise<object>} { success, message, user? }
 */
async function updateUserProfile(userId, updates) {
    const users = await getUsers();
    const user = users.find(u => u.id === userId);
    if (!user) {
        return { success: false, message: 'User tidak ditemukan.' };
    }

    const patch = {};

    // Jika ingin ganti password, verifikasi oldPassword
    if (updates.newPassword) {
        if (!updates.oldPassword) {
            return { success: false, message: 'Masukkan password lama untuk verifikasi.' };
        }
        if (user.password !== updates.oldPassword) {
            return { success: false, message: 'Password lama salah.' };
        }
        if (updates.newPassword.length < 6) {
            return { success: false, message: 'Password baru minimal 6 karakter.' };
        }
        patch.password = updates.newPassword;
    }

    // Update nama
    if (updates.name && updates.name.trim() !== '') {
        patch.name = updates.name.trim();
    }

    if (Object.keys(patch).length === 0) {
        return { success: true, message: 'Tidak ada perubahan.', user };
    }

    const updatedUser = await updateUserById(userId, patch);
    if (!updatedUser) {
        return { success: false, message: 'Gagal memperbarui profil.' };
    }

    // Update session jika user yang sedang login
    const session = getSession();
    if (session && session.userId === userId) {
        session.name = updatedUser.name;
        setSession(session);
    }

    return { success: true, message: 'Profil berhasil diperbarui.', user: updatedUser };
}

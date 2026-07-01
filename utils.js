/**
 * utils.js - Fungsi-fungsi bantu
 */

/**
 * Menampilkan notifikasi toast
 * @param {string} message 
 * @param {string} type 'success' | 'error' | 'info'
 */
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        padding: 14px 24px;
        border-radius: 12px;
        background: rgba(255,255,255,0.05);
        backdrop-filter: blur(12px);
        border: 1px solid rgba(255,255,255,0.1);
        color: #e0f2fe;
        font-weight: 500;
        z-index: 9999;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        animation: slideIn 0.4s ease;
        max-width: 400px;
    `;
    if (type === 'success') {
        toast.style.borderColor = 'rgba(52, 211, 153, 0.3)';
        toast.style.boxShadow = '0 0 30px rgba(52, 211, 153, 0.1)';
    } else if (type === 'error') {
        toast.style.borderColor = 'rgba(248, 113, 113, 0.3)';
        toast.style.boxShadow = '0 0 30px rgba(248, 113, 113, 0.1)';
    }
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(20px)';
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

/**
 * Animasi fade-in untuk elemen
 */
function fadeInElement(el, duration = 500) {
    el.style.opacity = '0';
    el.style.transition = `opacity ${duration}ms ease`;
    requestAnimationFrame(() => {
        el.style.opacity = '1';
    });
}

/**
 * Membuat ID unik
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

/**
 * Menampilkan modal konfirmasi
 * @param {string} message 
 * @param {Function} onConfirm 
 */
function showConfirmModal(message, onConfirm) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content glass">
            <p>${message}</p>
            <div style="display:flex; gap:12px; margin-top:20px; justify-content:flex-end;">
                <button class="btn btn-secondary" id="modal-cancel">Batal</button>
                <button class="btn btn-danger" id="modal-confirm">Konfirmasi</button>
            </div>
        </div>
    `;
    modal.style.cssText = `
        position: fixed;
        top:0; left:0; width:100%; height:100%;
        background: rgba(0,0,0,0.6);
        backdrop-filter: blur(8px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        animation: fadeIn 0.3s ease;
    `;
    document.body.appendChild(modal);

    modal.querySelector('#modal-cancel').addEventListener('click', () => {
        modal.remove();
    });
    modal.querySelector('#modal-confirm').addEventListener('click', () => {
        modal.remove();
        onConfirm();
    });
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
}

/**
 * Render sidebar
 * @param {string} role 'admin' atau 'user'
 * @param {string} activePage Nama halaman aktif
 */
function renderSidebar(role, activePage) {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;

    let menu = [];
    if (role === 'admin') {
        menu = [
            { label: 'Dashboard', link: 'dashboard.html', icon: '📊', active: activePage === 'dashboard' },
            { label: 'Upload Template', link: 'upload.html', icon: '📤', active: activePage === 'upload' },
            { label: 'Kelola Template', link: 'manage-template.html', icon: '📂', active: activePage === 'manage' },
            { label: 'Pengguna', link: '#', icon: '👥', active: false },
            { label: 'Pengaturan', link: 'settings.html', icon: '⚙️', active: activePage === 'settings' }
        ];
    } else {
        menu = [
            { label: 'Home', link: 'dashboard.html', icon: '🏠', active: activePage === 'dashboard' },
            { label: 'Semua Template', link: 'templates.html', icon: '📋', active: activePage === 'templates' },
            { label: 'Template Saya', link: '#', icon: '💾', active: false },
            { label: 'Editor', link: 'editor.html', icon: '✏️', active: activePage === 'editor' },
            { label: 'Profile', link: 'profile.html', icon: '👤', active: activePage === 'profile' }
        ];
    }

    let html = `
        <div class="brand">🌊 OceanBuilder</div>
        <nav>
    `;
    menu.forEach(item => {
        const activeClass = item.active ? 'active' : '';
        html += `<a href="${item.link}" class="${activeClass}"><span class="icon">${item.icon}</span> ${item.label}</a>`;
    });
    html += `</nav>
        <button class="logout-btn" id="logout-btn"><span class="icon">🚪</span> Logout</button>
    `;

    sidebar.innerHTML = html;

    // Event logout
    document.getElementById('logout-btn')?.addEventListener('click', logoutUser);
}
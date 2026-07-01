/**
 * app.js - Inisialisasi global aplikasi
 */

document.addEventListener('DOMContentLoaded', async function() {
    await initDefaultUsers();

    const session = checkSession();
    const currentPath = window.location.pathname;

    // Handle loading screen jika di index.html atau loading.html
    if (currentPath.endsWith('index.html') || currentPath.endsWith('loading.html') || currentPath === '/' || currentPath === '') {
        handleLoadingScreen();
        return;
    }

    const isAuthPage = currentPath.includes('login.html') || currentPath.includes('register.html');

    if (session && isAuthPage) {
        redirectByRole(session.role);
        return;
    }

    if (!session && !isAuthPage) {
        window.location.href = 'login.html';
        return;
    }

    // Cek akses halaman berdasarkan role
    if (session) {
        const isAdminPage = currentPath.includes('/admin/');
        const isUserPage = currentPath.includes('/user/');
        if (session.role === 'admin' && isUserPage) {
            window.location.href = '../admin/dashboard.html';
            return;
        } else if (session.role === 'user' && isAdminPage) {
            window.location.href = '../user/dashboard.html';
            return;
        }
        // Jika di halaman admin tapi bukan admin, redirect
        if (session.role !== 'admin' && isAdminPage) {
            window.location.href = '../user/dashboard.html';
            return;
        }
        if (session.role !== 'user' && isUserPage) {
            window.location.href = '../admin/dashboard.html';
            return;
        }
    }

    // Render sidebar
    const sidebar = document.getElementById('sidebar');
    if (sidebar && session) {
        const role = session.role;
        const fileName = currentPath.split('/').pop().replace('.html', '');
        let activePage = fileName;
        if (role === 'admin') {
            if (fileName === 'dashboard') activePage = 'dashboard';
            else if (fileName === 'upload') activePage = 'upload';
            else if (fileName === 'manage-template') activePage = 'manage';
            else if (fileName === 'settings') activePage = 'settings';
            else if (fileName === 'edit-template') activePage = 'manage';
            else activePage = 'dashboard';
        } else {
            if (fileName === 'dashboard') activePage = 'dashboard';
            else if (fileName === 'templates') activePage = 'templates';
            else if (fileName === 'editor') activePage = 'editor';
            else if (fileName === 'profile') activePage = 'profile';
            else activePage = 'dashboard';
        }
        renderSidebar(role, activePage);
    }

    // Hamburger mobile
    const hamburger = document.getElementById('hamburger');
    if (hamburger) {
        hamburger.addEventListener('click', function() {
            document.getElementById('sidebar').classList.toggle('open');
        });
    }

    injectStyles();
});

function handleLoadingScreen() {
    const loadingScreen = document.getElementById('loading-screen');
    if (!loadingScreen) return;

    setTimeout(() => {
        loadingScreen.classList.add('hidden');
        const session = checkSession();
        if (session) {
            redirectByRole(session.role);
        } else {
            window.location.href = 'login.html';
        }
    }, 2500);
}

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

    document.getElementById('logout-btn')?.addEventListener('click', function() {
        logoutUser();
    });
}

function injectStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .toast {
            animation: slideIn 0.4s ease;
        }
        @keyframes slideIn {
            0% { opacity: 0; transform: translateY(30px); }
            100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
            0% { opacity: 0; }
            100% { opacity: 1; }
        }
        .modal-content {
            background: rgba(255,255,255,0.05);
            backdrop-filter: blur(20px);
            padding: 30px;
            border-radius: 20px;
            border: 1px solid rgba(255,255,255,0.1);
            max-width: 500px;
            width: 90%;
            color: #e0f2fe;
            box-shadow: 0 30px 60px rgba(0,0,0,0.5);
        }
        .glass {
            background: rgba(255,255,255,0.03);
            backdrop-filter: blur(12px);
            border: 1px solid rgba(255,255,255,0.05);
        }
        #hamburger {
            display: none;
            background: none;
            border: none;
            color: white;
            font-size: 1.8rem;
            padding: 10px;
            cursor: pointer;
        }
        @media (max-width: 768px) {
            #hamburger {
                display: block;
            }
            .main-content {
                padding-top: 70px;
            }
        }
    `;
    document.head.appendChild(style);

    if (!document.getElementById('hamburger')) {
        const btn = document.createElement('button');
        btn.id = 'hamburger';
        btn.innerHTML = '☰';
        btn.style.cssText = 'position:fixed; top:15px; left:15px; z-index:200; background:rgba(255,255,255,0.05); border:none; color:white; font-size:1.8rem; padding:10px 14px; border-radius:12px; backdrop-filter:blur(8px);';
        document.body.prepend(btn);
        btn.addEventListener('click', function() {
            document.getElementById('sidebar').classList.toggle('open');
        });
    }
}
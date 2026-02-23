import { getAuth, signOut } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";

export function initSidebar({ name = 'Cashier', role = 'cashier' } = {}) {
    console.log("Initializing POS Sidebar...");

    // 1. Sidebar HTML — uses exact same layout.css classes as clerk sidebar
    const sidebarHTML = `
    <aside class="sidebar" id="posSidebar">
        <div class="sidebar-header">
            <div class="brand-icon">
                <i class="fas fa-piggy-bank"></i>
            </div>
            <div class="brand-text">
                <h2>Gene's Lechon</h2>
                <span>Cashier Panel</span>
            </div>
        </div>

        <p class="menu-label">Menu</p>
        <ul class="nav-links">
            <li>
                <a href="pos.html" data-page="pos.html">
                    <i class="fas fa-cash-register"></i>
                    <span>Point of Sale</span>
                </a>
            </li>
            <li>
                <a href="transactions.html" data-page="transactions.html">
                    <i class="fas fa-receipt"></i>
                    <span>Transactions</span>
                </a>
            </li>
            <li>
                <a href="sales.html" data-page="sales.html">
                    <i class="fas fa-chart-bar"></i>
                    <span>Sales</span>
                </a>
            </li>
        </ul>

        <div class="sidebar-footer">
            <button id="posSignOutBtn" style="
                display:flex; align-items:center; gap:12px;
                width:100%; padding:12px 16px;
                background:transparent; border:none; cursor:pointer;
                color:#ff8a80; border-radius:12px;
                font-size:14px; font-weight:500;
                transition:0.2s; text-align:left;
                font-family: inherit;">
                <i class="fas fa-sign-out-alt"></i>
                <span>Sign Out</span>
            </button>
        </div>
    </aside>

    <div class="sidebar-overlay" id="posOverlay"></div>

    <!-- Logout Confirmation Modal -->
    <div id="posLogoutModal" style="
        display:none; position:fixed; inset:0; z-index:9999;
        background:rgba(0,0,0,0.5); align-items:center; justify-content:center;">
        <div style="
            background:#fff; border-radius:12px; padding:32px 28px;
            max-width:360px; width:90%; text-align:center;
            box-shadow:0 8px 32px rgba(0,0,0,0.18);">
            <div style="margin-bottom:12px;">
                <i class="fas fa-sign-out-alt" style="font-size:36px; color:#ff4e00;"></i>
            </div>
            <h3 style="margin:0 0 8px; font-size:18px; color:#1a2b4c;">Sign Out</h3>
            <p style="margin:0 0 24px; color:#8d97ad; font-size:14px;">Are you sure you want to sign out?</p>
            <div style="display:flex; gap:12px; justify-content:center;">
                <button id="posLogoutCancel" style="
                    flex:1; padding:10px; border-radius:8px;
                    border:1px solid #ddd; background:#f5f5f5;
                    cursor:pointer; font-size:14px; color:#444;
                    font-family:inherit;">
                    Cancel
                </button>
                <button id="posLogoutConfirm" style="
                    flex:1; padding:10px; border-radius:8px;
                    border:none; background:#ff4e00;
                    cursor:pointer; font-size:14px; color:#fff;
                    font-weight:600; font-family:inherit;">
                    Sign Out
                </button>
            </div>
        </div>
    </div>
    `;

    // 2. Inject into .app-container
    const container = document.querySelector('.app-container');
    if (!container) {
        console.error("Error: .app-container not found.");
        return;
    }

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = sidebarHTML;

    const aside       = tempDiv.querySelector('.sidebar');
    const overlay     = tempDiv.querySelector('.sidebar-overlay');
    const modal       = tempDiv.querySelector('#posLogoutModal');

    container.insertBefore(aside, container.firstChild);
    document.body.appendChild(overlay);
    document.body.appendChild(modal);

    // 3. Inject hamburger into header
    const header = document.querySelector('header');
    if (header) {
        const hamburger = document.createElement('button');
        hamburger.id = 'posHamburger';
        hamburger.className = 'mobile-menu-btn';
        hamburger.innerHTML = '<i class="fas fa-bars"></i>';
        hamburger.style.cssText = `
            display:none; background:none; border:none;
            font-size:22px; cursor:pointer; color:#1a2b4c;
            padding:4px 8px; margin-right:12px;
        `;
        header.insertBefore(hamburger, header.firstChild);
    }

    // 4. Auto-highlight active link
    const currentPage = window.location.pathname.split('/').pop() || 'pos.html';
    aside.querySelectorAll('.nav-links a').forEach(link => {
        if (link.getAttribute('data-page') === currentPage) {
            link.classList.add('active');
        }
    });

    // 5. Sign out button → show modal
    aside.querySelector('#posSignOutBtn').addEventListener('click', () => {
        modal.style.display = 'flex';
    });

    // Cancel
    modal.querySelector('#posLogoutCancel').addEventListener('click', () => {
        modal.style.display = 'none';
    });

    // Click outside modal
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.style.display = 'none';
    });

    // Confirm sign out
    modal.querySelector('#posLogoutConfirm').addEventListener('click', async () => {
        modal.querySelector('#posLogoutConfirm').textContent = 'Signing out...';
        try {
            const auth = getAuth();
            await signOut(auth);
            window.location.href = 'index.html';
        } catch (err) {
            console.error("Sign out failed:", err);
        }
    });

    // 6. Mobile hamburger toggle
    setupMobileMenu(aside, overlay);

    // Show hamburger on mobile via CSS injection
    injectHamburgerCSS();
}

function setupMobileMenu(sidebar, overlay) {
    const hamburger = document.getElementById('posHamburger');

    function openSidebar() {
        sidebar.classList.add('active');
        overlay.classList.add('active');
    }

    function closeSidebar() {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
    }

    if (hamburger) {
        hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            sidebar.classList.contains('active') ? closeSidebar() : openSidebar();
        });
    }

    overlay.addEventListener('click', closeSidebar);

    // Close on nav link click (mobile)
    sidebar.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', closeSidebar);
    });

    // Close on resize to desktop
    window.addEventListener('resize', () => {
        if (window.innerWidth > 1024) closeSidebar();
    });
}

function injectHamburgerCSS() {
    if (document.getElementById('pos-hamburger-style')) return;
    const style = document.createElement('style');
    style.id = 'pos-hamburger-style';
    style.textContent = `
        @media (max-width: 1024px) {
            #posHamburger { display: block !important; }
        }
        .sidebar-footer button:hover {
            background: rgba(255, 69, 58, 0.15) !important;
            color: #ff5252 !important;
        }
    `;
    document.head.appendChild(style);
}
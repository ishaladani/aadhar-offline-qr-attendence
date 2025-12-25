/**
 * Common Navbar for all user pages
 * This file contains the navbar HTML generation and common functions
 */

// Common Navbar Function
function loadCommonNavbar(currentPage = '') {
    if (!currentPage) {
        const path = window.location.pathname;
        currentPage = path.substring(path.lastIndexOf('/') + 1) || 'user-dashboard.html';
    }

    const navbarHTML = `
        <div class="logo">
            <i class="fas fa-fingerprint"></i>
            <h2>Aadhaar Attendance</h2>
        </div>
        <ul class="nav-menu top-nav-menu">
            <li class="nav-item">
                <a href="user-dashboard.html" class="nav-link ${currentPage === 'user-dashboard.html' ? 'active' : ''}">
                    <i class="fas fa-chart-line"></i>
                    <span>Dashboard</span>
                </a>
            </li>
            <li class="nav-item">
                <a href="user-attendance.html" class="nav-link ${currentPage === 'user-attendance.html' ? 'active' : ''}">
                    <i class="fas fa-clipboard-check"></i>
                    <span>My Attendance</span>
                </a>
            </li>
            <li class="nav-item">
                <a href="user-decode.html" class="nav-link ${currentPage === 'user-decode.html' ? 'active' : ''}">
                    <i class="fas fa-qrcode"></i>
                    <span>Decode Aadhaar QR</span>
                </a>
            </li>
            <li class="nav-item">
                <a href="user-upload-qr.html" class="nav-link ${currentPage === 'user-upload-qr.html' || currentPage === 'user-upload-qr-result.html' ? 'active' : ''}">
                    <i class="fas fa-upload"></i>
                    <span>QR Upload</span>
                </a>
            </li>
            <li class="nav-item">
                <a href="aadhaar-user-details.html" class="nav-link ${currentPage === 'aadhaar-user-details.html' ? 'active' : ''}">
                    <i class="fas fa-id-card"></i>
                    <span>Aadhaar User Details</span>
                </a>
            </li>
            <li class="nav-item">
                <a href="hotel-registrations.html" class="nav-link ${currentPage === 'hotel-kyc.html' ? 'active' : ''}">
                    <i class="fas fa-hotel"></i>
                    <span>Hotel KYC</span>
                </a>
            </li>
        </ul>
        <div class="top-user">
            <div class="user-avatar" onclick="toggleUserMenu()">
                <span id="userAvatarInitial">U</span>
            </div>
            <div id="userMenu" class="user-menu">
                <div class="user-menu-header">
                    <div id="userMenuEmail" class="user-menu-email">Loading...</div>
                    <div id="userMenuRole" class="user-menu-role">USER</div>
                </div>
                <div class="user-menu-divider"></div>
                <button class="user-menu-item" type="button" onclick="window.location.href='user-profile.html'">
                    <i class="fas fa-user-circle"></i>
                    <span>My Profile</span>
                </button>
                <button class="user-menu-item" type="button" onclick="logout();">
                    <i class="fas fa-sign-out-alt"></i>
                    <span>Logout</span>
                </button>
            </div>
        </div>
    `;

    const navbarContainer = document.getElementById('commonNavbar');
    if (navbarContainer) {
        navbarContainer.innerHTML = navbarHTML;
    }
}

// Common Logout Function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear auth-related data from localStorage
        localStorage.removeItem('token');
        localStorage.removeItem('api_key');
        localStorage.removeItem('role');
        localStorage.removeItem('email');
        // If you want to clear everything, uncomment next line:
        // localStorage.clear();
        window.location.href = 'index.html';
    }
}

// Toggle user menu dropdown
function toggleUserMenu() {
    const menu = document.getElementById('userMenu');
    if (menu) {
        menu.classList.toggle('open');
    }
}

// Close user menu when clicking outside
document.addEventListener('click', function (event) {
    const menu = document.getElementById('userMenu');
    const avatar = document.querySelector('.user-avatar');
    if (!menu || !avatar) return;
    if (!menu.contains(event.target) && !avatar.contains(event.target)) {
        menu.classList.remove('open');
    }
});

// Common function to load user info
async function loadUserInfo() {
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            window.location.href = 'index.html';
            return;
        }

        // Try to use getAuthHeaders if available (most pages have this and define API_BASE_URL)
        // Otherwise use default headers
        let headers = {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        };

        // Determine base API URL
        // Treat API_BASE_URL as base host (no /api), e.g. 'https://api-aadhar-offline-qr-attendence.bonrix.in'
        // Backend '/api' prefix is added here.
        let baseUrl = (typeof API_BASE_URL !== 'undefined')
            ? API_BASE_URL                      // e.g. 'https://api-aadhar-offline-qr-attendence.bonrix.in'
            : 'https://api-aadhar-offline-qr-attendence.bonrix.in';          // default fallback

        // Normalize trailing slash and append '/api/me'
        let apiUrl = `${baseUrl.replace(/\/$/, '')}/api/me`;

        if (typeof getAuthHeaders === 'function') {
            headers = getAuthHeaders();
            // If page defines API_BASE_URL, treat it as host and append '/api/me'
            if (typeof API_BASE_URL !== 'undefined') {
                apiUrl = `${API_BASE_URL.replace(/\/$/, '')}/api/me`;
            }
        }

        const response = await fetch(apiUrl, {
            headers: headers
        });
        const data = await response.json();

        if (data.success && data.user) {
            const email = data.user.email || '';
            const role = (data.user.role || 'user').toUpperCase();

            const emailEl = document.getElementById('userMenuEmail');
            const roleEl = document.getElementById('userMenuRole');
            const avatarInitialEl = document.getElementById('userAvatarInitial');

            if (emailEl) emailEl.textContent = email;
            if (roleEl) roleEl.textContent = role;
            if (avatarInitialEl) {
                const initial = email ? email.charAt(0).toUpperCase() : 'U';
                avatarInitialEl.textContent = initial;
            }

            // Save to localStorage for other uses
            localStorage.setItem('email', email);
            localStorage.setItem('role', data.user.role || 'user');
        }
    } catch (err) {
        console.error('User info error:', err);
    }
}


// API Configuration
const API_BASE_URL = 'https://api-aadhar-offline-qr-attendence.bonrix.in';

// Helper function to validate base64 string
function isValidBase64(str) {
    if (!str || str.length === 0) {
        console.error('❌ Base64 validation: Empty string');
        return false;
    }
    
    // Remove whitespace
    const cleaned = str.replace(/\s+/g, '');
    
    console.log(`📊 Base64 validation: Length = ${cleaned.length} characters`);
    
    // Check minimum length (valid images are typically much longer)
    if (cleaned.length < 100) {
        console.error(`❌ Base64 validation: Too short (${cleaned.length} chars). Minimum: 100 chars`);
        return false;
    }
    
    // Check if it ends with "..." which indicates truncation
    if (str.trim().endsWith('...')) {
        console.error('❌ Base64 validation: String is truncated (ends with ...)');
        return false;
    }
    
    // Check if it's a valid base64 pattern
    const base64Pattern = /^[A-Za-z0-9+/]+={0,2}$/;
    
    // For data URIs, extract just the base64 part
    if (cleaned.includes('base64,')) {
        const base64Part = cleaned.split('base64,')[1];
        const isValid = base64Pattern.test(base64Part) && base64Part.length > 100;
        if (!isValid) {
            console.error(`❌ Base64 validation: Invalid characters or too short after data URI`);
        } else {
            console.log(`✅ Base64 validation: Valid (${base64Part.length} chars)`);
        }
        return isValid;
    }
    
    const isValid = base64Pattern.test(cleaned);
    if (!isValid) {
        console.error('❌ Base64 validation: Invalid characters in base64 string');
    } else {
        console.log('✅ Base64 validation: Pattern looks good');
    }
    return isValid;
}

// Helper function to clean and format base64 image data
function formatBase64Image(base64String) {
    if (!base64String) {
        console.warn('No base64 string provided');
        return null;
    }
    
    // Remove any whitespace, newlines, and line breaks
    const cleanedBase64 = base64String.replace(/\s+/g, '').replace(/\n/g, '').replace(/\r/g, '');
    
    // Validate the base64 string
    if (!isValidBase64(cleanedBase64)) {
        console.error('Invalid or incomplete base64 string. Length:', cleanedBase64.length);
        return null;
    }
    
    // Check if it already has data URI prefix
    if (cleanedBase64.startsWith('data:image')) {
        return cleanedBase64;
    }
    
    // Check for proper base64 padding
    let base64Data = cleanedBase64;
    const remainder = base64Data.length % 4;
    if (remainder > 0) {
        // Add padding if needed
        base64Data += '='.repeat(4 - remainder);
        console.log('Added base64 padding');
    }
    
    // Add data URI prefix (default to PNG, but works for JPEG too)
    return `data:image/png;base64,${base64Data}`;
}

// Helper function to create image element with error handling
function createImageElement(base64String, altText = 'Image') {
    if (!base64String || base64String.trim() === '') {
        console.warn(`⚠️ No image data for ${altText}`);
        return `
            <div style="padding: 60px 40px; text-align: center; background: #f8f9fa; border: 2px dashed #dee2e6; border-radius: 8px; min-height: 350px; display: flex; flex-direction: column; align-items: center; justify-content: center;">
                <i class="fas fa-image" style="font-size: 64px; color: #adb5bd; margin-bottom: 20px;"></i>
                <p style="color: #6c757d; margin: 0; font-size: 16px; font-weight: 600;">No Image Available</p>
                <small style="color: #adb5bd; margin-top: 8px;">No base64 data provided</small>
            </div>
        `;
    }
    
    const base64Length = base64String.replace(/\s+/g, '').length;
    console.log(`🖼️ Processing ${altText}: ${base64Length} characters`);
    
    const imgSrc = formatBase64Image(base64String);
    
    if (!imgSrc) {
        console.error(`❌ Invalid base64 data for ${altText}. Length: ${base64Length}`);
        return `
            <div style="padding: 60px 40px; text-align: center; background: #fff3cd; border: 2px dashed #ffc107; border-radius: 8px; min-height: 350px; display: flex; flex-direction: column; align-items: center; justify-content: center;">
                <i class="fas fa-exclamation-triangle" style="font-size: 64px; color: #856404; margin-bottom: 20px;"></i>
                <p style="color: #856404; margin: 0; font-weight: 600; font-size: 16px;">Invalid Image Data</p>
                <small style="color: #856404; margin-top: 8px;">Base64 string is incomplete or corrupted</small>
                <div style="margin-top: 15px; padding: 10px 15px; background: rgba(133, 100, 4, 0.1); border-radius: 5px;">
                    <small style="color: #856404; font-family: monospace;">
                        Length: ${base64Length} chars<br>
                        Expected: 10,000+ chars for valid images
                    </small>
                </div>
            </div>
        `;
    }
    
    return `
        <img 
            src="${imgSrc}" 
            alt="${altText}"
            style="width: auto; max-width: 140px; height: auto; max-height: 180px; min-height: 120px; object-fit: contain; border-radius: 6px; box-shadow: 0 1px 6px rgba(0,0,0,0.08); cursor: pointer; background: #ffffff; display: block; margin: 0 auto; padding: 4px;"
            onerror="handleImageError(this, '${altText}', ${base64Length})"
            onload="console.log('✅ Image loaded successfully: ${altText} (${base64Length} chars)')"
            onclick="openImageModal(this.src, '${altText}')"
        >
    `;
}

// Handle image loading errors
function handleImageError(img, altText, base64Length = 0) {
    console.error(`❌ Failed to load image: ${altText} (${base64Length} chars)`);
    img.style.display = 'none';
    const errorDiv = document.createElement('div');
    errorDiv.innerHTML = `
        <div style="padding: 60px 40px; text-align: center; background: #f8d7da; border: 2px dashed #dc3545; border-radius: 8px; min-height: 350px; display: flex; flex-direction: column; align-items: center; justify-content: center;">
            <i class="fas fa-times-circle" style="font-size: 64px; color: #721c24; margin-bottom: 20px;"></i>
            <p style="color: #721c24; margin: 0; font-weight: 600; font-size: 16px;">Failed to Load Image</p>
            <small style="color: #721c24; margin-top: 8px;">The image data may be corrupted or incomplete</small>
            ${base64Length > 0 ? `
            <div style="margin-top: 15px; padding: 10px 15px; background: rgba(114, 28, 36, 0.1); border-radius: 5px;">
                <small style="color: #721c24; font-family: monospace;">
                    Base64 length: ${base64Length} characters<br>
                    ${base64Length < 10000 ? '⚠️ Too short for a valid image!' : ''}
                </small>
            </div>
            ` : ''}
        </div>
    `;
    img.parentNode.appendChild(errorDiv);
}

// Function to open image in modal
function openImageModal(imageSrc, title) {
    const modalHtml = `
        <div id="imageModal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.9); z-index: 9999; display: flex; align-items: center; justify-content: center;" onclick="this.remove()">
            <div style="max-width: 90%; max-height: 90%; background: white; padding: 20px; border-radius: 10px; position: relative;">
                <h3 style="margin-top: 0; color: var(--primary-blue);">${title}</h3>
                <img src="${imageSrc}" style="max-width: 100%; max-height: 70vh; display: block;">
                <button onclick="this.closest('#imageModal').remove()" style="position: absolute; top: 10px; right: 10px; background: #dc3545; color: white; border: none; padding: 10px 15px; border-radius: 5px; cursor: pointer; font-size: 18px;">&times;</button>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

// Get authentication headers
function getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
}

// Check authentication
function checkAuth() {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    
    if (!token || role !== 'admin') {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

// Show alert message
function showAlert(message, type = 'info') {
    const alertDiv = document.getElementById('alertMessage');
    alertDiv.textContent = message;
    alertDiv.className = `alert alert-${type}`;
    alertDiv.style.display = 'block';
    
    setTimeout(() => {
        alertDiv.style.display = 'none';
    }, 5000);
}

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.clear();
        window.location.href = 'index.html';
    }
}

// Show section
function showSection(section) {
    // Hide all sections
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('attendanceSection').style.display = 'none';
    document.getElementById('usersSection').style.display = 'none';
    document.getElementById('profileSection').style.display = 'none';
    
    // Remove active class from all nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Show selected section
    if (section === 'dashboard') {
        document.getElementById('dashboardSection').style.display = 'block';
        loadDashboardData();
    } else if (section === 'attendance') {
        document.getElementById('attendanceSection').style.display = 'block';
        loadAllAttendance();
    } else if (section === 'users') {
        document.getElementById('usersSection').style.display = 'block';
        loadUsers();
    } else if (section === 'profile') {
        document.getElementById('profileSection').style.display = 'block';
        loadProfile();
    }
    
    // Add active class to clicked link
    event.target.closest('.nav-link').classList.add('active');
}

// Load admin info
async function loadAdminInfo() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/me`, {
            headers: getAuthHeaders()
        });
        
        const data = await response.json();
        
        if (data.success) {
            document.getElementById('adminEmail').textContent = data.user.email;
        }
    } catch (error) {
        console.error('Error loading admin info:', error);
    }
}

// Load dashboard data
async function loadDashboardData() {
    try {
        // Load attendance stats
        const attendanceResponse = await fetch(`${API_BASE_URL}/api/all-attendance?per_page=10`, {
            headers: getAuthHeaders()
        });
        
        const attendanceData = await attendanceResponse.json();
        
        if (attendanceData.success) {
            const total = attendanceData.total;
            const matched = attendanceData.data.filter(r => r.match_status === 'matched').length;
            const notMatched = attendanceData.data.filter(r => r.match_status === 'nomatched').length;
            
            document.getElementById('totalAttendance').textContent = total;
            document.getElementById('matchedCount').textContent = matched;
            document.getElementById('notMatchedCount').textContent = notMatched;
            
            // Display recent attendance
            displayRecentAttendance(attendanceData.data);
        }
        
        // Load users stats
        const usersResponse = await fetch(`${API_BASE_URL}/api/users`, {
            headers: getAuthHeaders()
        });
        
        const usersData = await usersResponse.json();
        
        if (usersData.success) {
            document.getElementById('totalUsers').textContent = usersData.total;
            
            // Cache all users so Recent Users eye icon can show full API key in popup
            allUsers = usersData.users;
            
            displayRecentUsers(usersData.users.slice(0, 5));
        }
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

// Display recent attendance
function displayRecentAttendance(records) {
    const container = document.getElementById('recentAttendance');
    
    if (records.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <h3>No Records Found</h3>
                <p>Attendance records will appear here</p>
            </div>
        `;
        return;
    }
    
    let html = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Date & Time</th>
                    <th>Name</th>
                    <th>Aadhaar No</th>
                    <th>API Key</th>
                    <th>Match Status</th>
                    <th>Match Ratio</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    records.forEach(record => {
        const statusBadge = record.match_status === 'matched' 
            ? '<span class="badge badge-success">Matched</span>' 
            : '<span class="badge badge-danger">Not Matched</span>';
        
        html += `
            <tr>
                <td>${record.id}</td>
                <td>${record.created_at || '-'}</td>
                <td>${record.aadhaar_name || '-'}</td>
                <td>${record.aadhaar_no || '-'}</td>
                <td><code style="font-size: 11px;">${record.api_key ? record.api_key.substring(0, 10) + '...' : '-'}</code></td>
                <td>${statusBadge}</td>
                <td>${record.match_ratio || '-'}%</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon btn-view" onclick="viewDetails(${record.id})" title="View Details">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += `
            </tbody>
        </table>
    `;
    
    container.innerHTML = html;
}

// Display recent users
function displayRecentUsers(users) {
    const container = document.getElementById('recentUsers');
    
    if (users.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <h3>No Users Found</h3>
                <p>Registered users will appear here</p>
            </div>
        `;
        return;
    }
    
    let html = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Email</th>
                    <th>API Key</th>
                    <th>Status</th>
                    <th>Registered</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    users.forEach(user => {
        const statusBadge = user.status === 'active' 
            ? '<span class="badge badge-success">Active</span>' 
            : '<span class="badge badge-danger">Inactive</span>';
        
        html += `
            <tr>
                <td>${user.id}</td>
                <td>${user.email}</td>
                <td><code style="font-size: 11px;">${user.api_key ? user.api_key.substring(0, 15) + '...' : '-'}</code></td>
                <td>${statusBadge}</td>
                <td>${user.created_at || '-'}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon btn-view" onclick="viewUserDetails(${user.id})" title="View Details">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += `
            </tbody>
        </table>
    `;
    
    container.innerHTML = html;
}

// Load all attendance with pagination and filters
let currentPage = 1;
async function loadAllAttendance(page = 1) {
    currentPage = page;
    
    try {
        const filterApiKey = document.getElementById('filterApiKey')?.value.trim() || '';
        const filterDate = document.getElementById('filterDate')?.value || '';
        const filterStatus = document.getElementById('filterStatus')?.value || '';
        
        let url = `${API_BASE_URL}/api/all-attendance?page=${page}&per_page=20`;
        if (filterApiKey) {
            url += `&api_key=${filterApiKey}`;
        }
        
        const response = await fetch(url, {
            headers: getAuthHeaders()
        });
        
        const data = await response.json();
        
        if (data.success) {
            let filteredData = data.data;
            
            // Apply client-side filters
            if (filterDate) {
                filteredData = filteredData.filter(r => {
                    if (r.created_at) {
                        return r.created_at.startsWith(filterDate);
                    }
                    return false;
                });
            }
            
            if (filterStatus) {
                filteredData = filteredData.filter(r => r.match_status === filterStatus);
            }
            
            displayAttendanceTable(filteredData, data);
        }
    } catch (error) {
        console.error('Error loading attendance:', error);
        document.getElementById('attendanceTable').innerHTML = '<p style="text-align: center; color: red;">Error loading data</p>';
    }
}

// Clear filters
function clearFilters() {
    document.getElementById('filterApiKey').value = '';
    document.getElementById('filterDate').value = '';
    document.getElementById('filterStatus').value = '';
    loadAllAttendance();
}

// Display attendance table
function displayAttendanceTable(records, paginationData) {
    const container = document.getElementById('attendanceTable');
    
    if (records.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <h3>No Records Found</h3>
                <p>No attendance records match your criteria</p>
            </div>
        `;
        return;
    }
    
    let html = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Date & Time</th>
                    <th>API Key</th>
                    <th>Name</th>
                    <th>Aadhaar No</th>
                    <th>Gender</th>
                    <th>Location</th>
                    <th>Match Status</th>
                    <th>Match Ratio</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    records.forEach(record => {
        const statusBadge = record.match_status === 'matched' 
            ? '<span class="badge badge-success">Matched</span>' 
            : '<span class="badge badge-danger">Not Matched</span>';
        
        html += `
            <tr>
                <td>${record.id}</td>
                <td>${record.created_at || '-'}</td>
                <td><code style="font-size: 10px;">${record.api_key ? record.api_key.substring(0, 12) + '...' : '-'}</code></td>
                <td>${record.aadhaar_name || '-'}</td>
                <td>${record.aadhaar_no || '-'}</td>
                <td>${record.aadhaar_gender || '-'}</td>
                <td>${record.start_location ? record.start_location.substring(0, 25) + '...' : '-'}</td>
                <td>${statusBadge}</td>
                <td>${record.match_ratio || '-'}%</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon btn-view" onclick="viewDetails(${record.id})" title="View Details">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += `
            </tbody>
        </table>
    `;
    
    // Add pagination
    if (paginationData.total_pages > 1) {
        html += `
            <div class="pagination">
                <button class="page-btn" onclick="loadAllAttendance(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>
                    <i class="fas fa-chevron-left"></i>
                </button>
                <span class="page-info">Page ${paginationData.page} of ${paginationData.total_pages} (Total: ${paginationData.total})</span>
                <button class="page-btn" onclick="loadAllAttendance(${currentPage + 1})" ${currentPage === paginationData.total_pages ? 'disabled' : ''}>
                    <i class="fas fa-chevron-right"></i>
                </button>
            </div>
        `;
    }
    
    container.innerHTML = html;
}

// Cached attendance records used for detail modal
let allRecords = [];

// View attendance details (fetches/caches records like user dashboard)
async function viewDetails(recordId) {
    try {
        // Fetch all records if not already cached
        if (!allRecords || allRecords.length === 0) {
            const response = await fetch(`${API_BASE_URL}/api/all-attendance?per_page=1000`, {
                headers: getAuthHeaders()
            });
            const data = await response.json();
            if (data.success) {
                allRecords = data.data;
            }
        }
        
        const record = allRecords.find(r => Number(r.id) === Number(recordId));
        if (!record) {
            showAlert('Record not found', 'error');
            return;
        }
        
        const modalBody = document.getElementById('modalBody');
        
        let html = `
            <div class="detail-grid">
                <div class="detail-item">
                    <label>Record ID</label>
                    <p>${record.id}</p>
                </div>
                <div class="detail-item">
                    <label>API Key</label>
                    <p><code>${record.api_key || '-'}</code></p>
                </div>
                <div class="detail-item">
                    <label>Created At</label>
                    <p>${record.created_at || '-'}</p>
                </div>
                <div class="detail-item">
                    <label>Match Status</label>
                    <p>${record.match_status === 'matched' ? '<span class="badge badge-success">Matched</span>' : '<span class="badge badge-danger">Not Matched</span>'}</p>
                </div>
                <div class="detail-item">
                    <label>Match Ratio</label>
                    <p>${record.match_ratio || '-'}%</p>
                </div>
            </div>
            
            <h3 style="color: var(--primary-blue); margin: 30px 0 15px;">Aadhaar Information</h3>
            <div class="detail-grid">
                <div class="detail-item">
                    <label>Name</label>
                    <p>${record.aadhaar_name || '-'}</p>
                </div>
                <div class="detail-item">
                    <label>Aadhaar Number</label>
                    <p>${record.aadhaar_no || '-'}</p>
                </div>
                <div class="detail-item">
                    <label>Gender</label>
                    <p>${record.aadhaar_gender || '-'}</p>
                </div>
                <div class="detail-item">
                    <label>Date of Birth</label>
                    <p>${record.aadhaar_dob || '-'}</p>
                </div>
                <div class="detail-item">
                    <label>Mobile</label>
                    <p>${record.aadhaar_mobile || '-'}</p>
                </div>
                <div class="detail-item" style="grid-column: 1 / -1;">
                    <label>Address</label>
                    <p>${record.aadhaar_address || '-'}</p>
                </div>
            </div>
            
            <h3 style="color: var(--primary-blue); margin: 30px 0 15px;">Location Details</h3>
            <div class="detail-grid">
                <div class="detail-item" style="grid-column: 1 / -1;">
                    <label>Start Location</label>
                    <p>${record.start_location || '-'}</p>
                </div>
                <div class="detail-item">
                    <label>Start Coordinates</label>
                    <p>Lat: ${record.start_latitude || '-'}, Lng: ${record.start_longitude || '-'}</p>
                </div>
                <div class="detail-item">
                    <label>Aadhaar Coordinates</label>
                    <p>Lat: ${record.aadhaar_latitude || '-'}, Lng: ${record.aadhaar_longitude || '-'}</p>
                </div>
            </div>
            
            <h3 style="color: var(--primary-blue); margin: 30px 0 15px;">Timestamps</h3>
            <div class="detail-grid">
                <div class="detail-item">
                    <label>Start DateTime</label>
                    <p>${record.start_datetime || '-'}</p>
                </div>
                <div class="detail-item">
                    <label>Aadhaar DateTime</label>
                    <p>${record.aadhaar_datetime || '-'}</p>
                </div>
                <div class="detail-item">
                    <label>Live Face DateTime</label>
                    <p>${record.liveface_datetime || '-'}</p>
                </div>
                <div class="detail-item">
                    <label>Matching DateTime</label>
                    <p>${record.matching_datetime || '-'}</p>
                </div>
                <div class="detail-item">
                    <label>Diff with Start (Aadhaar)</label>
                    <p>${record.aadhaar_diff_with_start || '-'}</p>
                </div>
                <div class="detail-item">
                    <label>Diff with Start (Live Face)</label>
                    <p>${record.liveface_diff_with_start || '-'}</p>
                </div>
            </div>
        `;
        
        // Add images if available (same compact passport-style layout as user dashboard)
        if (record.aadhaar_image_base64 || record.liveface_image_base64) {
            html += '<h3 style="color: var(--primary-blue); margin: 30px 0 15px;">Images</h3>';
            html += '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; margin-bottom: 12px;">';
            
            if (record.aadhaar_image_base64) {
                html += `
                    <div style="border: 1px solid var(--medium-gray); border-radius: 8px; padding: 10px; background: var(--light-gray);">
                        <label style="display: block; margin-bottom: 10px; font-weight: 600; color: var(--primary-blue); font-size: 16px; text-align: center;">
                            <i class="fas fa-id-card"></i> Aadhaar Image
                        </label>
                        <div style="min-height: 140px; display: flex; align-items: center; justify-content: center; background: white; border-radius: 6px; padding: 8px;">
                            ${createImageElement(record.aadhaar_image_base64, 'Aadhaar Photo')}
                        </div>
                    </div>
                `;
            }
            
            if (record.liveface_image_base64) {
                html += `
                    <div style="border: 1px solid var(--medium-gray); border-radius: 8px; padding: 10px; background: var(--light-gray);">
                        <label style="display: block; margin-bottom: 10px; font-weight: 600; color: var(--primary-blue); font-size: 16px; text-align: center;">
                            <i class="fas fa-camera"></i> Live Face Image
                        </label>
                        <div style="min-height: 140px; display: flex; align-items: center; justify-content: center; background: white; border-radius: 6px; padding: 8px;">
                            ${createImageElement(record.liveface_image_base64, 'Live Face Photo')}
                        </div>
                    </div>
                `;
            }
            
            html += '</div>';
        }
        
        modalBody.innerHTML = html;
        document.getElementById('detailsModal').classList.add('active');
    } catch (error) {
        console.error('Error loading details:', error);
        showAlert('Error loading details', 'error');
    }
}

// Close modal
function closeModal() {
    document.getElementById('detailsModal').classList.remove('active');
}

// Load users
let allUsers = [];
async function loadUsers() {
    try {
        const searchTerm = document.getElementById('searchUser')?.value.toLowerCase().trim() || '';
        
        const response = await fetch(`${API_BASE_URL}/api/users`, {
            headers: getAuthHeaders()
        });
        
        const data = await response.json();
        
        if (data.success) {
            allUsers = data.users;
            
            // Filter users by search term
            let filteredUsers = allUsers;
            if (searchTerm) {
                filteredUsers = allUsers.filter(u => 
                    u.email.toLowerCase().includes(searchTerm) || 
                    u.api_key.toLowerCase().includes(searchTerm)
                );
            }
            
            displayUsersTable(filteredUsers);
        }
    } catch (error) {
        console.error('Error loading users:', error);
        document.getElementById('usersTable').innerHTML = '<p style="text-align: center; color: red;">Error loading data</p>';
    }
}

// Display users table
function displayUsersTable(users) {
    const container = document.getElementById('usersTable');
    
    if (users.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <h3>No Users Found</h3>
                <p>No users match your search criteria</p>
            </div>
        `;
        return;
    }
    
    let html = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Email</th>
                    <th>API Key</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Created At</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    users.forEach(user => {
        const statusBadge = user.status === 'active' 
            ? '<span class="badge badge-success">Active</span>' 
            : '<span class="badge badge-danger">Inactive</span>';
        
        const roleBadge = user.role === 'admin'
            ? '<span class="badge badge-danger">Admin</span>'
            : '<span class="badge badge-primary">User</span>';
        
        html += `
            <tr>
                <td>${user.id}</td>
                <td>${user.email}</td>
                <td><code style="font-size: 11px;">${user.api_key ? user.api_key.substring(0, 20) + '...' : '-'}</code></td>
                <td>${roleBadge}</td>
                <td>${statusBadge}</td>
                <td>${user.created_at || '-'}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon btn-view" onclick="viewUserDetails(${user.id})" title="View Details">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-icon btn-view" onclick="copyUserApiKey('${user.api_key}')" title="Copy API Key">
                            <i class="fas fa-copy"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += `
            </tbody>
        </table>
    `;
    
    container.innerHTML = html;
}

// View user details
async function viewUserDetails(userId) {
    const user = allUsers.find(u => u.id === userId);
    
    if (!user) {
        showAlert('User not found', 'error');
        return;
    }
    
    const modalBody = document.getElementById('userModalBody');
    
    const statusBadge = user.status === 'active' 
        ? '<span class="badge badge-success">Active</span>' 
        : '<span class="badge badge-danger">Inactive</span>';
    
    const roleBadge = user.role === 'admin'
        ? '<span class="badge badge-danger">Admin</span>'
        : '<span class="badge badge-primary">User</span>';
    
    let html = `
        <div class="detail-grid">
            <div class="detail-item">
                <label>User ID</label>
                <p>${user.id}</p>
            </div>
            <div class="detail-item">
                <label>Email</label>
                <p>${user.email}</p>
            </div>
            <div class="detail-item">
                <label>Role</label>
                <p>${roleBadge}</p>
            </div>
            <div class="detail-item">
                <label>Status</label>
                <p>${statusBadge}</p>
            </div>
            <div class="detail-item">
                <label>Created At</label>
                <p>${user.created_at || '-'}</p>
            </div>
            <div class="detail-item">
                <label>Updated At</label>
                <p>${user.updated_at || '-'}</p>
            </div>
            <div class="detail-item" style="grid-column: 1 / -1;">
                <label>API Key</label>
                <div style="display: flex; gap: 10px; align-items: center; margin-top: 10px;">
                    <input type="text" value="${user.api_key}" readonly style="flex: 1; padding: 12px; border: 2px solid #E0E0E0; border-radius: 8px; font-family: monospace; font-size: 12px;">
                    <button class="btn-icon btn-view" onclick="copyUserApiKey('${user.api_key}')" title="Copy API Key">
                        <i class="fas fa-copy"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
    
    modalBody.innerHTML = html;
    document.getElementById('userModal').classList.add('active');
}

// Close user modal
function closeUserModal() {
    document.getElementById('userModal').classList.remove('active');
}

// Copy user API key
function copyUserApiKey(apiKey) {
    navigator.clipboard.writeText(apiKey).then(() => {
        showAlert('API Key copied to clipboard!', 'success');
    }).catch(err => {
        console.error('Failed to copy:', err);
        showAlert('Failed to copy API Key', 'error');
    });
}

// Load profile
async function loadProfile() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/me`, {
            headers: getAuthHeaders()
        });
        
        const data = await response.json();
        
        if (data.success) {
            document.getElementById('profileEmail').textContent = data.user.email;
            document.getElementById('profileRole').textContent = data.user.role.toUpperCase();
            document.getElementById('profileStatus').textContent = data.user.status.toUpperCase();
            document.getElementById('currentApiKey').value = data.user.api_key;
        }
    } catch (error) {
        console.error('Error loading profile:', error);
        showAlert('Error loading profile', 'error');
    }
}

// Copy API key
function copyApiKey() {
    const apiKeyInput = document.getElementById('currentApiKey');
    apiKeyInput.select();
    document.execCommand('copy');
    showAlert('API Key copied to clipboard!', 'success');
}

// Update API key
async function updateApiKey() {
    const newApiKey = document.getElementById('newApiKey').value.trim();
    
    if (newApiKey && (newApiKey.length < 8 || newApiKey.length > 100)) {
        showAlert('API key must be between 8 and 100 characters', 'error');
        return;
    }
    
    if (!confirm('Are you sure you want to update your API key? Your old API key will no longer work.')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/update-api-key`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ api_key: newApiKey || undefined })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Update stored API key
            localStorage.setItem('api_key', data.new_api_key);
            localStorage.setItem('token', data.new_api_key);
            
            showAlert(data.message + ' Please save your new API key!', 'success');
            
            // Reload profile to show new key
            loadProfile();
            document.getElementById('newApiKey').value = '';
        } else {
            showAlert(data.error || 'Failed to update API key', 'error');
        }
    } catch (error) {
        console.error('Error updating API key:', error);
        showAlert('Connection error. Please try again.', 'error');
    }
}

// Initialize
window.addEventListener('DOMContentLoaded', () => {
    if (checkAuth()) {
        loadAdminInfo();
        loadDashboardData();
    }
});

// Close modals when clicking outside
window.addEventListener('click', (event) => {
    const detailsModal = document.getElementById('detailsModal');
    const userModal = document.getElementById('userModal');
    
    if (event.target === detailsModal) {
        closeModal();
    }
    if (event.target === userModal) {
        closeUserModal();
    }
});

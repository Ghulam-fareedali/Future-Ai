/**
 * Future AI Admin Command Center
 * Client Logic: Authentication, Analytics, Live Audit & WhatsApp Integration
 */

// State
let authToken = localStorage.getItem('future_ai_admin_token') || null;
let currentAdmin = null;
let currentPage = 1;
let currentLimit = 15;
let currentStatus = 'all';
let currentAddon = 'all';
let currentSearch = '';
let activeModalRegistration = null;

// DOM Elements
const loginOverlay = document.getElementById('login-overlay');
const loginForm = document.getElementById('login-form');
const loginErrorMsg = document.getElementById('login-error-msg');
const adminEmailInput = document.getElementById('admin-email');
const adminPasswordInput = document.getElementById('admin-password');
const btnLoginSubmit = document.getElementById('btn-login-submit');

const dashboardApp = document.getElementById('dashboard-app');
const adminUserDisplay = document.getElementById('admin-user-display');
const btnLogout = document.getElementById('btn-logout');
const btnRefresh = document.getElementById('btn-refresh');
const btnExportCsv = document.getElementById('btn-export-csv');
const liveClock = document.getElementById('live-clock');

// KPI elements
const statTotalOrders = document.getElementById('stat-total-orders');
const statPendingOrders = document.getElementById('stat-pending-orders');
const statReviewOrders = document.getElementById('stat-review-orders');
const statApprovedRevenue = document.getElementById('stat-approved-revenue');
const statApprovedCount = document.getElementById('stat-approved-count');
const statAvailableSeats = document.getElementById('stat-available-seats');
const statUpsellRate = document.getElementById('stat-upsell-rate');
const statUpsellCount = document.getElementById('stat-upsell-count');
const statLeadsCount = document.getElementById('stat-leads-count');

// Toolbar elements
const filterSearch = document.getElementById('filter-search');
const filterAddon = document.getElementById('filter-addon');
const segButtons = document.querySelectorAll('.seg-btn');

// Table & Pagination
const tableBody = document.getElementById('registrations-table-body');
const paginationInfo = document.getElementById('pagination-info');
const btnPagePrev = document.getElementById('btn-page-prev');
const btnPageNext = document.getElementById('btn-page-next');
const paginationCurrentPage = document.getElementById('pagination-current-page');

// Modal elements
const receiptModal = document.getElementById('receipt-modal');
const receiptModalImg = document.getElementById('receipt-modal-img');
const modalRefTitle = document.getElementById('modal-ref-title');
const receiptMetaDetails = document.getElementById('receipt-meta-details');
const btnCloseReceiptModal = document.getElementById('btn-close-receipt-modal');
const modalBtnApprove = document.getElementById('modal-btn-approve');
const modalBtnReject = document.getElementById('modal-btn-reject');
const modalBtnWhatsapp = document.getElementById('modal-btn-whatsapp');

// Toast
const toastEl = document.getElementById('toast');

// ---------------------------------------------------------------------------
// 1. Initial Load & Clock
// ---------------------------------------------------------------------------
function updateLiveClock() {
  if (liveClock) {
    const now = new Date();
    liveClock.textContent = now.toLocaleTimeString('en-US', { hour12: false }) + ' PKT';
  }
}
setInterval(updateLiveClock, 1000);
updateLiveClock();

// Check if already authenticated
if (authToken) {
  verifySession();
} else {
  showLogin();
}

// ---------------------------------------------------------------------------
// 2. Authentication Handlers
// ---------------------------------------------------------------------------
async function verifySession() {
  try {
    const res = await fetch('/api/admin/me', {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    const data = await res.json();
    if (data.success && data.admin) {
      currentAdmin = data.admin;
      showDashboard();
      loadAllDashboardData();
    } else {
      logout();
    }
  } catch (err) {
    console.error('Session check failed:', err);
    logout();
  }
}

function showLogin() {
  loginOverlay.classList.remove('hidden');
  dashboardApp.classList.add('hidden');
}

function showDashboard() {
  loginOverlay.classList.add('hidden');
  dashboardApp.classList.remove('hidden');
  if (adminUserDisplay && currentAdmin) {
    adminUserDisplay.textContent = currentAdmin.name || currentAdmin.email;
  }
}

function logout() {
  authToken = null;
  currentAdmin = null;
  localStorage.removeItem('future_ai_admin_token');
  showLogin();
}

if (btnLogout) {
  btnLogout.addEventListener('click', (e) => {
    e.preventDefault();
    logout();
    showToast('Signed out successfully.');
  });
}

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginErrorMsg.classList.add('hidden');
    btnLoginSubmit.disabled = true;
    btnLoginSubmit.innerHTML = 'Authorizing...';

    const email = adminEmailInput.value.trim();
    const password = adminPasswordInput.value;

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (data.success && data.token) {
        authToken = data.token;
        currentAdmin = data.admin;
        localStorage.setItem('future_ai_admin_token', authToken);
        showDashboard();
        loadAllDashboardData();
        showToast(`Welcome back, ${data.admin.name || 'Admin'}!`);
      } else {
        loginErrorMsg.textContent = data.error || 'Authorization failed.';
        loginErrorMsg.classList.remove('hidden');
      }
    } catch (err) {
      loginErrorMsg.textContent = 'Server connection error. Please ensure backend is running.';
      loginErrorMsg.classList.remove('hidden');
    } finally {
      btnLoginSubmit.disabled = false;
      btnLoginSubmit.innerHTML = '<span>Authorize Access</span><span class="arrow-icon">&rarr;</span>';
    }
  });
}

// ---------------------------------------------------------------------------
// 3. Data Fetching: Stats & Registrations
// ---------------------------------------------------------------------------
async function loadAllDashboardData() {
  await Promise.all([
    fetchStats(),
    fetchRegistrations()
  ]);
}

async function fetchStats() {
  try {
    const res = await fetch('/api/admin/stats', {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    const result = await res.json();
    if (!result.success) return;

    const s = result.data;
    if (statTotalOrders) statTotalOrders.textContent = s.totalRegistrations;
    if (statPendingOrders) statPendingOrders.textContent = s.pendingCount;
    if (statReviewOrders) statReviewOrders.textContent = s.requiresReviewCount || 0;
    if (statApprovedRevenue) statApprovedRevenue.textContent = `PKR ${s.approvedRevenuePKR.toLocaleString()}`;
    if (statApprovedCount) statApprovedCount.textContent = s.approvedCount;
    if (statAvailableSeats) statAvailableSeats.textContent = s.availableSeats || 0;
    if (statUpsellRate) statUpsellRate.textContent = s.upsellConversionRate;
    if (statUpsellCount) statUpsellCount.textContent = s.upsellCount;
    if (statLeadsCount) statLeadsCount.textContent = s.totalLeads;
  } catch (err) {
    console.error('Failed to fetch stats:', err);
  }
}

async function fetchRegistrations() {
  try {
    const params = new URLSearchParams({
      page: currentPage,
      limit: currentLimit,
      status: currentStatus,
      addon: currentAddon,
      search: currentSearch
    });

    const res = await fetch(`/api/admin/registrations?${params.toString()}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    const result = await res.json();

    if (!result.success) {
      tableBody.innerHTML = `<tr><td colspan="9" class="table-loading text-red">${result.error || 'Failed to load records.'}</td></tr>`;
      return;
    }

    renderRegistrations(result.data.registrations, result.data.pagination);
  } catch (err) {
    console.error('Fetch error:', err);
    tableBody.innerHTML = `<tr><td colspan="9" class="table-loading text-red">Connection error loading registrations.</td></tr>`;
  }
}

// ---------------------------------------------------------------------------
// 4. Table Rendering
// ---------------------------------------------------------------------------
function renderRegistrations(list, pagination) {
  if (!list || list.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="9" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
          No registrations match the selected criteria.
        </td>
      </tr>
    `;
    updatePaginationUI(pagination);
    return;
  }

  let rowsHtml = '';
  list.forEach(r => {
    const addonBadge = r.addon_selected 
      ? `<div class="badge-addon">+ 7-Day Foundation</div>` 
      : '';

    const statusPill = `<span class="status-pill status-${r.payment_status}">${r.payment_status.replace('_', ' ')}</span>`;
    const aiStatus = r.ai_analysis_status || 'pending';
    const aiBadge = `<div class="ai-badge ai-badge-${aiStatus}" style="margin-top: 4px;">AI: ${aiStatus}</div>`;

    const proofThumb = r.payment_proof_path 
      ? `<img src="${r.payment_proof_path}" class="receipt-thumb" title="Click to view full receipt" data-reg-id="${r.id}">`
      : `<span class="no-proof-text">No proof</span>`;

    const fullPhone = `${r.country_code || '+92'}${r.phone}`;
    const cleanPhone = fullPhone.replace(/\+/g, '');
    const waText = encodeURIComponent(`Hi ${r.full_name}, your seat for Future AI 2-Hour Live Masterclass (Ref: ${r.reference_id}) is confirmed! Meeting link & WhatsApp Group invite: https://chat.whatsapp.com/sample`);
    const waLink = `https://wa.me/${cleanPhone}?text=${waText}`;

    const dateFormatted = new Date(r.created_at).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    rowsHtml += `
      <tr data-row-id="${r.id}">
        <td><span class="ref-code">${r.reference_id}</span></td>
        <td class="participant-cell">
          <div class="name">${escapeHtml(r.full_name)}</div>
          <div class="email">${escapeHtml(r.email)}</div>
        </td>
        <td class="phone-cell">
          <a href="${waLink}" target="_blank" rel="noopener" title="Open WhatsApp Chat">
            <span>&#128172;</span>
            <span>${r.country_code || '+92'} ${r.phone}</span>
          </a>
        </td>
        <td>
          <div style="font-weight: 500;">Live Masterclass</div>
          ${addonBadge}
        </td>
        <td style="font-family: var(--font-mono); font-weight: 600;">${r.total_payable}</td>
        <td>${proofThumb}</td>
        <td>
          ${statusPill}
          ${aiBadge}
        </td>
        <td style="color: var(--text-muted); font-size: 0.75rem;">${dateFormatted}</td>
        <td>
          <div class="table-actions">
            <button class="action-btn approve" title="Approve Registration" data-action="approve" data-id="${r.id}">&#10003;</button>
            <button class="action-btn review" title="Mark for Review" data-action="review" data-id="${r.id}" style="color: #fb923c;">&#9888;</button>
            <button class="action-btn reject" title="Reject Registration" data-action="reject" data-id="${r.id}">&#10005;</button>
            <button class="action-btn delete" title="Delete Registration" data-action="delete" data-id="${r.id}">&#128465;</button>
          </div>
        </td>
      </tr>
    `;
  });

  tableBody.innerHTML = rowsHtml;
  updatePaginationUI(pagination);
  attachRowListeners(list);
}

function updatePaginationUI(p) {
  if (!p) return;
  const start = p.total === 0 ? 0 : (p.page - 1) * p.limit + 1;
  const end = Math.min(p.page * p.limit, p.total);
  if (paginationInfo) paginationInfo.textContent = `Showing ${start}-${end} of ${p.total}`;
  if (paginationCurrentPage) paginationCurrentPage.textContent = p.page;
  if (btnPagePrev) btnPagePrev.disabled = p.page <= 1;
  if (btnPageNext) btnPageNext.disabled = p.page >= p.totalPages;
}

// ---------------------------------------------------------------------------
// 5. Row Actions & Modal
// ---------------------------------------------------------------------------
function attachRowListeners(list) {
  // Thumbnail click -> Open Lightbox
  document.querySelectorAll('.receipt-thumb').forEach(thumb => {
    thumb.addEventListener('click', () => {
      const regId = parseInt(thumb.getAttribute('data-reg-id'), 10);
      const reg = list.find(item => item.id === regId);
      if (reg) openReceiptModal(reg);
    });
  });

  // Action buttons
  document.querySelectorAll('.action-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');

      if (action === 'approve') {
        await updateRegistrationStatus(id, 'approved');
      } else if (action === 'review') {
        const note = prompt('Optional internal review note:');
        if (note !== null) {
          await updateRegistrationStatus(id, 'requires_review', note);
        }
      } else if (action === 'reject') {
        const reason = prompt('Optional rejection note (e.g. Invalid bank slip or wrong amount):');
        if (reason !== null) {
          await updateRegistrationStatus(id, 'rejected', reason);
        }
      } else if (action === 'delete') {
        if (confirm('Are you sure you want to permanently delete this registration?')) {
          await deleteRegistration(id);
        }
      }
    });
  });
}

function openReceiptModal(reg) {
  activeModalRegistration = reg;
  if (!reg) return;

  modalRefTitle.textContent = `Audit Receipt: ${reg.reference_id}`;
  receiptModalImg.src = reg.payment_proof_path || '';

  const waNumber = `${reg.country_code || '+92'}${reg.phone}`.replace(/\+/g, '');
  const message = encodeURIComponent(`Hi ${reg.full_name}, your registration for Future AI Masterclass (${reg.reference_id}) is approved! See you in the live session.`);

  modalBtnWhatsapp.onclick = () => {
    window.open(`https://wa.me/${waNumber}?text=${message}`, '_blank');
  };

  const aiStatus = reg.ai_analysis_status || 'pending';
  const flags = reg.ai_flag_reasons ? reg.ai_flag_reasons.split('|').map(f => f.trim()).filter(Boolean) : [];
  const flagsHtml = flags.length > 0 
    ? `<div class="ai-flags-banner"><strong>⚠️ AI Flags / Anomalies:</strong><ul style="margin: 4px 0 0 16px; padding: 0;">${flags.map(f => `<li>${escapeHtml(f)}</li>`).join('')}</ul></div>`
    : '';

  const expectedAmount = reg.expected_amount_num || (reg.addon_selected ? 4748 : 49);
  const extractedAmount = reg.extracted_amount !== null && reg.extracted_amount !== undefined ? reg.extracted_amount : 'Not Detected';
  const amountMatch = (reg.extracted_amount !== null && Math.abs(reg.extracted_amount - expectedAmount) <= 2);
  const amountMatchBadge = reg.extracted_amount !== null
    ? (amountMatch ? '<span style="color: #4ade80;">(Exact Match ✓)</span>' : '<span style="color: #f87171;">(Mismatch ✗)</span>')
    : '';

  receiptMetaDetails.innerHTML = `
    <div><strong>Participant:</strong> ${escapeHtml(reg.full_name)}</div>
    <div><strong>Email:</strong> ${escapeHtml(reg.email)}</div>
    <div><strong>WhatsApp:</strong> ${reg.country_code || '+92'} ${reg.phone}</div>
    <div><strong>Selected Package:</strong> ${reg.addon_selected ? 'Workshop + 7-Day Software Suite' : 'Workshop Only (PKR 49)'}</div>
    <div><strong>Payment Status:</strong> <span class="status-pill status-${reg.payment_status}">${reg.payment_status}</span></div>

    <div class="ai-forensics-box">
      <div class="ai-forensics-title">
        <span>🤖 AI Vision Forensics (Gemini)</span>
        <span class="ai-badge ai-badge-${aiStatus}">${aiStatus}</span>
      </div>

      ${flagsHtml}

      <div class="ai-comparison-grid">
        <div class="ai-comp-item">
          <div class="ai-comp-label">Expected Amount</div>
          <div class="ai-comp-val">PKR ${expectedAmount.toLocaleString()}</div>
        </div>
        <div class="ai-comp-item">
          <div class="ai-comp-label">Extracted Amount</div>
          <div class="ai-comp-val">PKR ${extractedAmount} ${amountMatchBadge}</div>
        </div>
        <div class="ai-comp-item">
          <div class="ai-comp-label">Transaction Reference</div>
          <div class="ai-comp-val">${escapeHtml(reg.extracted_tx_ref || 'Not Detected')}</div>
        </div>
        <div class="ai-comp-item">
          <div class="ai-comp-label">Receiving Bank</div>
          <div class="ai-comp-val">${escapeHtml(reg.extracted_receiving_bank || 'Meezan Bank Limited')}</div>
        </div>
        <div class="ai-comp-item">
          <div class="ai-comp-label">Beneficiary Name</div>
          <div class="ai-comp-val">${escapeHtml(reg.extracted_receiver_name || 'Future AI Labs (Pvt) Ltd')}</div>
        </div>
        <div class="ai-comp-item">
          <div class="ai-comp-label">Sending Bank / Date</div>
          <div class="ai-comp-val">${escapeHtml(reg.extracted_sender_bank || 'N/A')} • ${escapeHtml(reg.extracted_date || 'N/A')}</div>
        </div>
      </div>

      ${reg.payment_proof_hash ? `<div style="margin-top: 8px; font-size: 0.65rem; color: var(--text-muted); font-family: var(--font-mono); word-break: break-all;">SHA-256: ${reg.payment_proof_hash}</div>` : ''}
      ${reg.admin_notes ? `<div style="margin-top: 8px; font-size: 0.75rem; color: #fbbf24;"><strong>Admin Notes:</strong> ${escapeHtml(reg.admin_notes)}</div>` : ''}
    </div>
  `;

  receiptModal.classList.remove('hidden');
}

if (btnCloseReceiptModal) {
  btnCloseReceiptModal.addEventListener('click', () => {
    receiptModal.classList.add('hidden');
    activeModalRegistration = null;
  });
}

const modalBtnReview = document.getElementById('modal-btn-review');
if (modalBtnReview) {
  modalBtnReview.addEventListener('click', async () => {
    if (activeModalRegistration) {
      const note = prompt('Internal review note / reason:');
      if (note !== null) {
        await updateRegistrationStatus(activeModalRegistration.id, 'requires_review', note);
        receiptModal.classList.add('hidden');
      }
    }
  });
}

if (modalBtnApprove) {
  modalBtnApprove.addEventListener('click', async () => {
    if (activeModalRegistration) {
      await updateRegistrationStatus(activeModalRegistration.id, 'approved');
      receiptModal.classList.add('hidden');
    }
  });
}

if (modalBtnReject) {
  modalBtnReject.addEventListener('click', async () => {
    if (activeModalRegistration) {
      const reason = prompt('Optional rejection note:');
      if (reason !== null) {
        await updateRegistrationStatus(activeModalRegistration.id, 'rejected', reason);
        receiptModal.classList.add('hidden');
      }
    }
  });
}

// ---------------------------------------------------------------------------
// 6. Status Mutation APIs
// ---------------------------------------------------------------------------
async function updateRegistrationStatus(id, status, notes = '') {
  try {
    const res = await fetch(`/api/admin/registrations/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify({ status, adminNotes: notes })
    });
    const data = await res.json();

    if (data.success) {
      showToast(`Status updated to ${status}.`);
      await loadAllDashboardData();
    } else {
      showToast(data.error || 'Update failed.', true);
    }
  } catch (err) {
    showToast('Failed to connect to backend server.', true);
  }
}

async function deleteRegistration(id) {
  try {
    const res = await fetch(`/api/admin/registrations/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` }
    });
    const data = await res.json();
    if (data.success) {
      showToast('Registration deleted.');
      await loadAllDashboardData();
    } else {
      showToast(data.error || 'Delete failed.', true);
    }
  } catch (err) {
    showToast('Failed to connect to backend server.', true);
  }
}

// ---------------------------------------------------------------------------
// 7. Filtering & Search Listeners
// ---------------------------------------------------------------------------
let searchDebounce = null;
if (filterSearch) {
  filterSearch.addEventListener('input', (e) => {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      currentSearch = e.target.value.trim();
      currentPage = 1;
      fetchRegistrations();
    }, 300);
  });
}

segButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    segButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentStatus = btn.getAttribute('data-status');
    currentPage = 1;
    fetchRegistrations();
  });
});

if (filterAddon) {
  filterAddon.addEventListener('change', (e) => {
    currentAddon = e.target.value;
    currentPage = 1;
    fetchRegistrations();
  });
}

if (btnRefresh) {
  btnRefresh.addEventListener('click', () => {
    btnRefresh.classList.add('loading');
    loadAllDashboardData().finally(() => {
      btnRefresh.classList.remove('loading');
      showToast('Data refreshed.');
    });
  });
}

if (btnPagePrev) {
  btnPagePrev.addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      fetchRegistrations();
    }
  });
}

if (btnPageNext) {
  btnPageNext.addEventListener('click', () => {
    currentPage++;
    fetchRegistrations();
  });
}

// CSV Export
if (btnExportCsv) {
  btnExportCsv.addEventListener('click', async () => {
    try {
      const res = await fetch('/api/admin/export', {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (!res.ok) throw new Error('Export failed');

      const blob = await res.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `future-ai-registrations-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast('CSV downloaded successfully.');
    } catch (err) {
      showToast('Could not download CSV export.', true);
    }
  });
}

// ---------------------------------------------------------------------------
// 8. Toast Helper & Sanitization
// ---------------------------------------------------------------------------
function showToast(message, isError = false) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.style.borderColor = isError ? 'var(--color-red)' : 'var(--color-lime)';
  toastEl.classList.remove('hidden');

  setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 3500);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

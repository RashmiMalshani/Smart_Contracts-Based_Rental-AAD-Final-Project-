/* =============================================
   SmartRent — app.js | Shared across ALL pages
   ============================================= */

/* ── Page map ── */
const NAV_PAGES = [
    'index.html',
    'contracts.html',
    'tenants.html',
    'properties.html',
    'payments.html',
    'smart-engine.html',
    'settlements.html',
    'alerts.html',
    'reports.html',
    'Setting.html'
];

/* ── Navigate to page + highlight ── */
function setNav(el) {
    const items = Array.from(document.querySelectorAll('.nav-item'));
    const idx   = items.indexOf(el);
    if (idx !== -1 && NAV_PAGES[idx]) {
        location.href = NAV_PAGES[idx];   // <-- navigate
    }
}

/* ── Auto-highlight active nav on page load ── */
function highlightNav() {
    const current = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-item').forEach((item, idx) => {
        item.classList.toggle('active', NAV_PAGES[idx] === current);
    });
}

/* ══════════════════════════════════════

══════════════════════════════════════ */

/* ── Tab Switching ── */
function setTab(el) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
}

/* ── Modal Open / Close ── */
function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('show');
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('show');
}

/* ── Init ── */
document.addEventListener('DOMContentLoaded', () => {
    highlightNav();
    document.querySelectorAll('.overlay').forEach(o => {
        o.addEventListener('click', e => {
            if (e.target === o) o.classList.remove('show');
        });
    });
});
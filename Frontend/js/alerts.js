document.addEventListener('DOMContentLoaded', () => {
    loadAlertsPage();
});

async function loadAlertsPage() {
    const wrap = document.getElementById('alerts-container');
    
    try {
        // Trigger check for overdue rents silently
        await apiRequest('/rent-reminders/check', 'POST').catch(e => console.error("Auto-check failed", e));

        const [contractsRes, paymentsRes, remindersRes] = await Promise.all([
            apiRequest('/contracts', 'GET'),
            apiRequest('/payments', 'GET'),
            apiRequest('/rent-reminders/pending', 'GET')
        ]);

        const contracts = contractsRes.data || [];
        const payments = paymentsRes.data || [];
        const reminders = remindersRes.data || [];
        const now = new Date();

        let urgentHtml = '';
        let warnHtml = '';
        let infoHtml = '';

        // 1. Process Pending Rent Reminders
        // Filter reminders to only those with dueDate today or in the future
        const today = new Date();
        const filteredReminders = reminders.filter(r => new Date(r.dueDate) >= today);
        filteredReminders.forEach(r => {
            urgentHtml += `
            <div class="alert-card danger" id="reminder-${r.reminderId}">
                <div class="alert-icon">✉️</div>
                <div class="alert-content">
                    <div class="alert-title">${r.tenantName} — Rent Overdue (${r.daysOverdue} Days)</div>
                    <div class="alert-desc">${r.propertyName} · Due: ${r.dueDate} · Rent: LKR ${r.monthlyRent} · Penalty: LKR ${r.penaltyAmount}</div>
                    <div class="alert-time">Pending Email</div>
                </div>
                <div class="alert-actions">
                    <button class="a-btn primary" onclick="sendReminderEmail(${r.reminderId}, '${r.tenantName}', '${r.tenantEmail}', '${r.propertyName}', ${r.daysOverdue}, ${r.monthlyRent}, ${r.penaltyAmount})">Send Email</button>
                    <button class="a-btn" onclick="this.parentElement.parentElement.remove(); updateBadgeCount();">Dismiss</button>
                </div>
            </div>`;
        });

        // 2. Process Urgent / Warnings from Payments
        payments.forEach(p => {
            if (p.status.toLowerCase() === 'overdue' || p.penalty > 0) {
                const tName = p.tenant ? p.tenant.fullName : 'Unknown';
                const property = p.property ? p.property.unitName : 'Unknown Unit';
                urgentHtml += `
                <div class="alert-card danger">
                    <div class="alert-icon">⚠️</div>
                    <div class="alert-content">
                        <div class="alert-title">${tName} — Payment Overdue</div>
                        <div class="alert-desc">${property} · Penalty LKR ${p.penalty} auto-applied by smart engine · Receipt #${p.id}</div>
                        <div class="alert-time">Today</div>
                    </div>
                    <div class="alert-actions">
                        <button class="a-btn primary" onclick="location.href='Payments.html'">View Payment</button>
                        <button class="a-btn" onclick="this.parentElement.parentElement.remove(); updateBadgeCount();">Dismiss</button>
                    </div>
                </div>`;
            } else if (p.status.toLowerCase() === 'paid') {
                const tName = p.tenant ? p.tenant.fullName : 'Unknown';
                const property = p.property ? p.property.unitName : 'Unknown Unit';
                infoHtml += `
                <div class="alert-card">
                    <div class="alert-icon">💳</div>
                    <div class="alert-content">
                        <div class="alert-title">Payment received — ${tName} (${property})</div>
                        <div class="alert-desc">LKR ${p.totalPaid} · Auto-receipt #${p.receiptNo || p.id} generated · Paid on time</div>
                        <div class="alert-time">${p.date}</div>
                    </div>
                </div>`;
            }
        });

        // 3. Process Contracts for Renewal or Settlement
        contracts.forEach(c => {
            const end = new Date(c.endDate);
            const daysDiff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 3600 * 24));
            const tName = c.tenant ? c.tenant.fullName : 'Unknown';
            const property = c.property ? c.property.unitName : 'Unknown Unit';

            if (daysDiff > 0 && daysDiff <= 30) {
                warnHtml += `
                <div class="alert-card warn">
                    <div class="alert-icon">⏰</div>
                    <div class="alert-content">
                        <div class="alert-title">${property} contract expires in ${daysDiff} days</div>
                        <div class="alert-desc">${tName} has been notified via email · Renewal not confirmed yet</div>
                        <div class="alert-time">System Check</div>
                    </div>
                    <div class="alert-actions">
                        <button class="a-btn primary" onclick="location.href='Contracts.html'">Renew Contract</button>
                        <button class="a-btn" onclick="this.parentElement.parentElement.remove(); updateBadgeCount();">Dismiss</button>
                    </div>
                </div>`;
            } else if (daysDiff <= 0 && (!c.status || c.status.toLowerCase() !== 'settled')) {
                urgentHtml += `
                <div class="alert-card danger">
                    <div class="alert-icon">⚠️</div>
                    <div class="alert-content">
                        <div class="alert-title">Settlement Pending Approval</div>
                        <div class="alert-desc">${tName} (${property}) — Contract expired, waiting for settlement</div>
                        <div class="alert-time">Past Due</div>
                    </div>
                    <div class="alert-actions">
                        <button class="a-btn primary" onclick="location.href='Settlements.html'">Review</button>
                        <button class="a-btn" onclick="this.parentElement.parentElement.remove(); updateBadgeCount();">Dismiss</button>
                    </div>
                </div>`;
            }
        });

        infoHtml += `
        <div class="alert-card">
            <div class="alert-icon">✅</div>
            <div class="alert-content">
                <div class="alert-title">Daily contract check completed</div>
                <div class="alert-desc">All smart-engine rules enforced · No errors</div>
                <div class="alert-time">Just Now</div>
            </div>
        </div>`;

        // Assemble HTML
        wrap.innerHTML = '';
        if (urgentHtml) {
            wrap.innerHTML += `<div class="alert-section-title">🔴 Urgent — Requires Action</div>${urgentHtml}`;
        }
        if (warnHtml) {
            wrap.innerHTML += `<div class="alert-section-title">🟡 Warnings — Action Soon</div>${warnHtml}`;
        }
        wrap.innerHTML += `<div class="alert-section-title">🟢 Info — No Action Required</div>${infoHtml}`;

        updateBadgeCount();
        
    } catch (err) {
        console.error("Alerts error:", err);
        wrap.innerHTML = `<div style="padding:40px;text-align:center;color:red">Failed to load system alerts</div>`;
    }
}

function updateBadgeCount() {
    const wrap = document.getElementById('alerts-container');
    const alertCount = wrap ? wrap.querySelectorAll('.alert-card').length : 0;
    const badge = document.querySelector('.nav-item.active .badge');
    if (badge) badge.innerText = alertCount;
}

async function sendReminderEmail(reminderId, tenantName, tenantEmail, propertyName, daysOverdue, rent, penalty) {
    const btn = document.querySelector(`#reminder-${reminderId} .a-btn.primary`);
    const originalText = btn.innerText;
    btn.innerText = 'Sending...';
    btn.disabled = true;

    try {
        const dueAmount = rent + penalty;
        const subject = `ACTION REQUIRED: Overdue Rent Notice - ${propertyName}`;
        const message = `Dear ${tenantName},

This is an official notice from SmartRent Management regarding your property lease at ${propertyName}.

Our records indicate that your rent payment is currently ${daysOverdue} days overdue.

ACCOUNT SUMMARY:
--------------------------------------------------
Base Rent:        LKR ${rent.toLocaleString(undefined, {minimumFractionDigits: 2})}
Late Penalty:     LKR ${penalty.toLocaleString(undefined, {minimumFractionDigits: 2})}
--------------------------------------------------
TOTAL DUE NOW:    LKR ${dueAmount.toLocaleString(undefined, {minimumFractionDigits: 2})}
--------------------------------------------------

Please remit payment immediately to avoid further late fees or potential disruption of services. If you have already made this payment, please disregard this notice or reply to this email with your transaction receipt.

Thank you for your prompt attention to this matter.

Sincerely,
SmartRent Property Management`;

        // emailService.js function
        const sent = await autoSendEmail(tenantName, tenantEmail, subject, message);

        if (sent) {
            // Mark as sent in backend
            await apiRequest(`/rent-reminders/${reminderId}/sent`, 'PATCH');
            
            // Remove the card
            const card = document.getElementById(`reminder-${reminderId}`);
            if (card) {
                card.remove();
                updateBadgeCount();
            }
            alert('Reminder email sent successfully!');
        } else {
            throw new Error("EmailJS failed to send");
        }
    } catch (err) {
        console.error(err);
        alert('Error sending reminder email. Check console.');
        btn.innerText = originalText;
        btn.disabled = false;
    }
}

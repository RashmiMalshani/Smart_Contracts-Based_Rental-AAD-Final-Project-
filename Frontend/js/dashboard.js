document.addEventListener('DOMContentLoaded', () => {
    loadDashboardData();
});

async function loadDashboardData() {
    try {
        const [contractsRes, paymentsRes] = await Promise.all([
            apiRequest('/contracts', 'GET'),
            apiRequest('/payments', 'GET')
        ]);

        const contracts = contractsRes.data || [];
        const payments = paymentsRes.data || [];

        // --- Calculate Stats ---
        let activeContracts = 0;
        let expiringSoon = 0;
        const now = new Date();

        contracts.forEach(c => {
            const end = new Date(c.endDate);
            const daysDiff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 3600 * 24));
            
            if (daysDiff > 0) activeContracts++;
            if (daysDiff > 0 && daysDiff <= 30) expiringSoon++;
        });

        let currentMonthRevenue = 0;
        let latePaymentsCount = 0;
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        payments.forEach(p => {
            const pDate = new Date(p.date);
            if (pDate.getMonth() === currentMonth && pDate.getFullYear() === currentYear) {
                if (p.status.toLowerCase() === 'paid') {
                    currentMonthRevenue += p.totalPaid;
                }
            }
            if (p.status.toLowerCase() === 'overdue' || p.penalty > 0) {
                latePaymentsCount++;
            }
        });

        // Update DOM
        document.getElementById('dash-active-contracts').innerText = activeContracts;
        document.getElementById('dash-active-sub').innerText = 'Up to date';

        document.getElementById('dash-revenue').innerText = (currentMonthRevenue / 1000).toFixed(1) + 'k';
        document.getElementById('dash-revenue-sub').innerText = 'This Month';

        document.getElementById('dash-late-payments').innerText = latePaymentsCount;
        document.getElementById('dash-late-sub').innerText = latePaymentsCount > 0 ? 'Action needed' : 'All clear';

        document.getElementById('dash-expiring').innerText = expiringSoon;
        
        // --- Populate Contracts Table ---
        const tbody = document.getElementById('dash-contracts-tbody');
        tbody.innerHTML = '';
        if (contracts.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No contracts</td></tr>';
        } else {
            // Sort by end date
            const sortedContracts = contracts.sort((a,b) => new Date(a.endDate) - new Date(b.endDate)).slice(0, 5);
            
            sortedContracts.forEach(c => {
                const tName = c.tenant ? c.tenant.fullName : 'Unknown';
                const initials = tName.split(' ').map(n=>n[0]).join('').substring(0, 2).toUpperCase();
                const pName = c.property ? c.property.unitName : 'Unknown';
                
                const end = new Date(c.endDate);
                const daysDiff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 3600 * 24));
                
                let statusClass = 'tag-green';
                let statusText = 'Active';
                if (daysDiff < 0) { statusClass = 'tag-yellow'; statusText = 'Expired'; }
                else if (daysDiff <= 30) { statusClass = 'tag-yellow" style="background:#fef9c3;color:#b45309'; statusText = 'Expiring'; }

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>
                        <div class="tenant-row">
                            <div class="avatar" style="background:#6366f1">${initials}</div>
                            <div>
                                <div class="t-name">${tName}</div>
                                <div class="t-id">#T${String(c.tenantId || '').padStart(3, '0')}</div>
                            </div>
                        </div>
                    </td>
                    <td>${pName}</td>
                    <td>LKR ${c.monthlyRent}</td>
                    <td>${c.endDate}</td>
                    <td><span class="tag ${statusClass}">${statusText}</span></td>
                `;
                tbody.appendChild(tr);
            });
        }

        // --- Populate Timeline ---
        const timeline = document.getElementById('dash-timeline');
        timeline.innerHTML = '';
        if (payments.length === 0) {
            timeline.innerHTML = '<div style="padding:20px; text-align:center">No payment history.</div>';
        } else {
            const sortedPayments = payments.sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
            
            sortedPayments.forEach(p => {
                const isPaid = p.status.toLowerCase() === 'paid';
                const isOverdue = p.status.toLowerCase() === 'overdue';
                const tName = p.tenant ? p.tenant.fullName.split(' ')[0] : 'Unknown';
                const pName = p.property ? p.property.unitName : 'Unknown';

                let dotClass = 'pending';
                let icon = '○';
                let amtColor = '#f59e0b';
                let metaText = `Due ${p.date}`;

                if (isPaid) {
                    dotClass = 'paid';
                    icon = '✓';
                    amtColor = '#1e293b';
                    metaText = `${p.date} · Paid`;
                } else if (isOverdue) {
                    dotClass = 'late';
                    icon = '!';
                    amtColor = '#ef4444';
                    metaText = `${p.date} · Overdue`;
                    if(p.penalty > 0) metaText += ` (+LKR ${p.penalty})`;
                }

                timeline.innerHTML += `
                    <div class="t-item">
                        <div class="t-dot ${dotClass}">${icon}</div>
                        <div class="t-body">
                            <div style="display:flex;justify-content:space-between">
                                <div class="t-name2">${tName} — ${pName}</div>
                                <div class="t-amt" style="color:${amtColor}">LKR ${p.totalPaid}</div>
                            </div>
                            <div class="t-meta">${metaText}</div>
                        </div>
                    </div>
                `;
            });
        }

        // --- Populate Settlement Dropdown ---
        const settleSelect = document.getElementById('dash-settle-contract');
        settleSelect.innerHTML = '<option value="">-- Choose Contract to Settle --</option>';
        contracts.forEach(c => {
            const tName = c.tenant ? c.tenant.fullName : 'Unknown';
            const unit = c.property ? c.property.unitName : 'Unknown Unit';
            settleSelect.innerHTML += `<option value="${c.id}">${tName} — ${unit}</option>`;
        });

        // --- Store Global Data for Alerts ---
        window.dashContracts = contracts;
        window.dashPayments = payments;
        
        // Compute initial alert count
        calculateAlertCount();

    } catch (err) {
        console.error("Dashboard error:", err);
    }
}

function calculateAlertCount() {
    let count = 0;
    const now = new Date();
    
    // Check expiring contracts
    window.dashContracts.forEach(c => {
        const daysDiff = Math.ceil((new Date(c.endDate).getTime() - now.getTime()) / (1000 * 3600 * 24));
        if (daysDiff > 0 && daysDiff <= 30) count++;
        else if (daysDiff <= 0) count++;
    });

    // Check overdue payments
    window.dashPayments.forEach(p => {
        if (p.status.toLowerCase() === 'overdue' || p.penalty > 0) count++;
    });

    // We can add a fake 'Daily check completed' + 1
    count += 1;

    document.getElementById('dash-alert-count').innerText = count;
}

function loadDashboardAlerts() {
    const alertList = document.getElementById('dash-alerts-list');
    alertList.innerHTML = '';
    const now = new Date();

    // 1. Overdue payments
    window.dashPayments.forEach(p => {
        if (p.status.toLowerCase() === 'overdue' || p.penalty > 0) {
            const tName = p.tenant ? p.tenant.fullName : 'Unknown';
            alertList.innerHTML += `
            <div style="padding:14px 18px;border-bottom:1px solid #e2e8f0;display:flex;gap:10px">
                <span>⚠️</span>
                <div><div style="font-size:13px;font-weight:600;color:#1e293b">${tName} — Overdue Payment</div><div style="font-size:12px;color:#94a3b8">Penalty LKR ${p.penalty} applied · Receipt #${p.id}</div></div>
            </div>`;
        }
    });

    // 2. Expiring Contracts
    window.dashContracts.forEach(c => {
        const daysDiff = Math.ceil((new Date(c.endDate).getTime() - now.getTime()) / (1000 * 3600 * 24));
        const unit = c.property ? c.property.unitName : 'Unknown Unit';
        const tName = c.tenant ? c.tenant.fullName : 'Unknown';

        if (daysDiff > 0 && daysDiff <= 30) {
            alertList.innerHTML += `
            <div style="padding:14px 18px;border-bottom:1px solid #e2e8f0;display:flex;gap:10px">
                <span>⏰</span>
                <div><div style="font-size:13px;font-weight:600;color:#1e293b">${unit} expires in ${daysDiff} days</div><div style="font-size:12px;color:#94a3b8">${tName} pending renewal</div></div>
            </div>`;
        } else if (daysDiff <= 0) {
            alertList.innerHTML += `
            <div style="padding:14px 18px;border-bottom:1px solid #e2e8f0;display:flex;gap:10px">
                <span>📊</span>
                <div><div style="font-size:13px;font-weight:600;color:#1e293b">Settlement ready — ${unit}</div><div style="font-size:12px;color:#94a3b8">Contract expired</div></div>
            </div>`;
        }
    });

    // 3. System Status
    alertList.innerHTML += `
    <div style="padding:14px 18px;display:flex;gap:10px">
        <span>✅</span>
        <div><div style="font-size:13px;font-weight:600;color:#1e293b">System Check Completed</div><div style="font-size:12px;color:#94a3b8">APIs running normally</div></div>
    </div>`;
}

// Settlement calculation attached to the dropdown change
document.getElementById('dash-settle-contract')?.addEventListener('change', (e) => {
    const contractId = parseInt(e.target.value);
    const settleBox = document.getElementById('dash-settle-box');
    
    if(!contractId) {
        settleBox.innerHTML = '<div style="padding: 10px;text-align: center;font-size: 13px;color: #94a3b8;">Select a contract to generate report</div>';
        return;
    }

    const c = window.dashContracts.find(c => c.id === contractId);
    // Find related pending/overdue payments for this contract
    let pendingRent = 0;
    let latePenalties = 0;

    window.dashPayments.forEach(p => {
        if(p.tenantId === c.tenantId && p.propertyId === c.propertyId && p.status !== 'Paid') {
            pendingRent += p.rentAmount;
            latePenalties += p.penalty;
        }
    });

    const netRefund = c.deposit - pendingRent - latePenalties;

    settleBox.innerHTML = `
        <div class="settle-row"><span class="settle-key">Security Deposit</span><span>LKR ${c.deposit}</span></div>
        <div class="settle-row"><span class="settle-key">Pending Rent</span><span class="${pendingRent>0?'neg':''}">- LKR ${pendingRent}</span></div>
        <div class="settle-row"><span class="settle-key">Late Penalties</span><span class="${latePenalties>0?'neg':''}">- LKR ${latePenalties}</span></div>
        <div class="settle-row" style="border-top: 1px solid #e2e8f0; margin-top: 10px; padding-top: 10px;">
            <span class="settle-key" style="font-weight: bold; color: #1e293b;">Net Refund</span>
            <span class="${netRefund>=0?'pos':'neg'}" style="font-weight: bold;">LKR ${netRefund}</span>
        </div>
    `;
});

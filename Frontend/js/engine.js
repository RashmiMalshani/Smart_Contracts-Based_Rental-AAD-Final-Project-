document.addEventListener('DOMContentLoaded', () => {
    runEngineChecks();
});

async function runEngineChecks() {
    const logBox = document.getElementById('engine-log-container');
    const lastRunEl = document.getElementById('engine-last-run');
    const checkedEl = document.getElementById('engine-checked');
    const penaltiesEl = document.getElementById('engine-penalties');

    try {
        const [contractsRes, paymentsRes] = await Promise.all([
            apiRequest('/contracts', 'GET'),
            apiRequest('/payments', 'GET')
        ]);

        const contracts = contractsRes.data || [];
        const payments = paymentsRes.data || [];

        let logHtml = '';
        let penaltiesCount = 0;
        let emailsSentCount = 0;
        const now = new Date();
        const runId = Math.random().toString(36).substring(7).toUpperCase();

        const logStoreKey = 'engineLastRun_' + new Date().toDateString();
        const hasRunToday = localStorage.getItem(logStoreKey) === "true";

        // Logic 1: Find overdue payments & simulate penalty applications
        payments.forEach(p => {
            if (p.status.toLowerCase() === 'overdue' || p.penalty > 0) {
                penaltiesCount++;
                const tName = p.tenant ? p.tenant.fullName : 'Unknown Tenant';
                const property = p.property ? p.property.unitName : 'Unknown Unit';
                logHtml += `
                <div class="log-item">
                    <div class="log-dot" style="background:#dc2626"></div>
                    <div>
                        <div class="log-text">Penalty logged for ${tName} (${property}) — Current Penalty LKR ${p.penalty}</div>
                        <div class="log-meta">Just Now · Auto-enforced by engine rule</div>
                    </div>
                </div>`;

                if (!hasRunToday && p.tenant && p.tenant.email) {
                    autoSendEmail(p.tenant.fullName, p.tenant.email, "⚠️ Payment Overdue Warning", 
                        `Please note that your payment for ${property} is overdue. A penalty of LKR ${p.penalty} has been applied.`);
                    emailsSentCount++;
                }
            }
        });

        // Logic 2: Find expiring contracts & simulate reminders
        contracts.forEach(c => {
            const daysDiff = Math.ceil((new Date(c.endDate).getTime() - now.getTime()) / (1000 * 3600 * 24));
            const tName = c.tenant ? c.tenant.fullName : 'Unknown Tenant';
            const property = c.property ? c.property.unitName : 'Unknown Unit';

            if (daysDiff > 0 && daysDiff <= 30) {
                logHtml += `
                <div class="log-item">
                    <div class="log-dot" style="background:#f59e0b"></div>
                    <div>
                        <div class="log-text">Expiry reminder scheduled for ${tName} (${property}) — expires in ${daysDiff} days</div>
                        <div class="log-meta">Just Now · Email notification rule triggered</div>
                    </div>
                </div>`;

                if (!hasRunToday && c.tenant && c.tenant.email) {
                    autoSendEmail(c.tenant.fullName, c.tenant.email, "⏰ Contract Expiring Soon", 
                        `Your lease for ${property} expires in ${daysDiff} days. Please contact management to renew.`);
                    emailsSentCount++;
                }
            } else if (daysDiff <= 0 && (!c.status || c.status.toLowerCase() !== 'settled')) {
                logHtml += `
                <div class="log-item">
                    <div class="log-dot" style="background:#16a34a"></div>
                    <div>
                        <div class="log-text">Settlement evaluation queued for ${tName} (${property})</div>
                        <div class="log-meta">Just Now · Contract expired</div>
                    </div>
                </div>`;
            }
        });

        logHtml += `
        <div class="log-item">
            <div class="log-dot" style="background:#0ea5e9"></div>
            <div>
                <div class="log-text">Daily engine check complete [RUN #${runId}]</div>
                <div class="log-meta">Just Now · ${contracts.length} contracts checked · ${penaltiesCount} penalties recorded · ${emailsSentCount} emails sent</div>
            </div>
        </div>`;

        // Update DOM
        logBox.innerHTML = logHtml;
        lastRunEl.innerText = 'Just Now';
        checkedEl.innerText = contracts.length;
        penaltiesEl.innerText = `${penaltiesCount} active`;

        if (!hasRunToday) {
            localStorage.setItem(logStoreKey, "true");
        }

    } catch (err) {
        console.error("Engine script error:", err);
        logBox.innerHTML = '<div style="padding:20px;text-align:center;color:red">Engine API link failure</div>';
    }
}

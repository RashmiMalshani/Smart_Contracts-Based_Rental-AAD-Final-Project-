document.addEventListener('DOMContentLoaded', () => {
    loadReportSummary();
});

async function loadReportSummary() {
    const box = document.getElementById('report-summary-box');
    const title = document.getElementById('report-month-title');

    const now = new Date();
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    title.innerText = `${monthNames[now.getMonth()]} ${now.getFullYear()}`;

    try {
        const [contractsRes, paymentsRes] = await Promise.all([
            apiRequest('/contracts', 'GET'),
            apiRequest('/payments', 'GET')
        ]);

        const contracts = contractsRes.data || [];
        const payments = paymentsRes.data || [];

        let totalRentCollected = 0;
        let pendingPayments = 0;
        let penaltiesCollected = 0;
        
        let activeContracts = 0;
        let newContracts = 0;
        let expiredContracts = 0;
        let settlementsProcessed = 0;

        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        // Payments Logic
        payments.forEach(p => {
            const pDate = new Date(p.date);
            const isThisMonth = pDate.getMonth() === currentMonth && pDate.getFullYear() === currentYear;

            if (p.status.toLowerCase() === 'paid') {
                if (isThisMonth) {
                    totalRentCollected += p.rentAmount;
                    penaltiesCollected += p.penalty || 0;
                }
            } else {
                pendingPayments += p.rentAmount;
            }
        });

        // Contracts Logic
        contracts.forEach(c => {
            const sDate = new Date(c.startDate);
            const eDate = new Date(c.endDate);
            
            // Check active
            if (eDate.getTime() > now.getTime()) {
                activeContracts++;
            } else {
                expiredContracts++;
                if (c.status && c.status.toLowerCase() === 'settled') {
                    settlementsProcessed++;
                }
            }

            // Check new this month
            if (sDate.getMonth() === currentMonth && sDate.getFullYear() === currentYear) {
                newContracts++;
            }
        });

        box.innerHTML = `
            <div class="s-row"><span class="s-key">Total Rent Collected</span><span class="s-val" style="color:#16a34a">LKR ${totalRentCollected.toLocaleString()}</span></div>
            <div class="s-row"><span class="s-key">Pending Payments</span><span class="s-val" style="color:#f59e0b">LKR ${pendingPayments.toLocaleString()}</span></div>
            <div class="s-row"><span class="s-key">Penalties Collected</span><span class="s-val" style="color:#dc2626">LKR ${penaltiesCollected.toLocaleString()}</span></div>
            <div class="s-row"><span class="s-key">Active Contracts</span><span class="s-val">${activeContracts}</span></div>
            <div class="s-row"><span class="s-key">New Contracts</span><span class="s-val">${newContracts}</span></div>
            <div class="s-row"><span class="s-key">Expired Contracts</span><span class="s-val">${expiredContracts}</span></div>
            <div class="s-row"><span class="s-key">Settlements Processed</span><span class="s-val">${settlementsProcessed}</span></div>
        `;

    } catch (err) {
        console.error("Reports error:", err);
        box.innerHTML = `<div style="padding: 20px; text-align: center; color: red;">Failed to load metrics</div>`;
    }
}

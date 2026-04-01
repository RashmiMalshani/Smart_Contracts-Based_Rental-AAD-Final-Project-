document.addEventListener('DOMContentLoaded', () => {
    loadPayments();
    loadSelectData();
});

async function loadPayments() {
    const tbody = document.getElementById('payment-tbody');
    tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">Loading...</td></tr>';
    
    try {
        const response = await apiRequest('/payments', 'GET');
        const payments = response.data;
        tbody.innerHTML = '';

        if (payments.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">No payments found.</td></tr>';
            return;
        }

        payments.forEach(p => {
            const tName = p.tenant ? p.tenant.fullName : 'Unknown';
            const initials = tName.split(' ').map(n=>n[0]).join('').substring(0, 2).toUpperCase();
            const pName = p.property ? p.property.unitName : 'Unknown Unit';
            
            const isOverdue = p.status.toLowerCase() === 'overdue';
            const isPaid = p.status.toLowerCase() === 'paid';
            
            let statusClass = 'tag-yellow'; // Pending
            if (isPaid) statusClass = 'tag-green';
            else if (isOverdue) statusClass = 'tag-red';

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="color:#0ea5e9;font-weight:600">#R${String(p.id).padStart(4, '0')}</td>
                <td>
                    <div class="tenant-row">
                        <div class="avatar" style="background:${isOverdue ? '#ef4444' : '#6366f1'};width:28px;height:28px;font-size:11px">${initials}</div>
                        <span style="margin-left:8px;font-weight:600;color:#1e293b">${tName}</span>
                    </div>
                </td>
                <td>${pName}</td>
                <td>LKR ${p.rentAmount}</td>
                <td style="color:${p.penalty > 0 ? '#dc2626;font-weight:600' : '#94a3b8'}">${p.penalty > 0 ? 'LKR ' + p.penalty : '—'}</td>
                <td style="font-weight:700;color:${isOverdue ? '#dc2626' : (isPaid ? '#16a34a' : '#f59e0b')}">LKR ${p.totalPaid}</td>
                <td style="color:${isOverdue ? '#dc2626' : (isPaid ? 'inherit' : '#f59e0b')}">${p.date}</td>
                <td><span class="tag ${statusClass}">${p.status}</span></td>
                <td>
                    <button class="action-btn" onclick="deletePayment(${p.id})">Delete</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        console.error(err);
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; color: red;">Failed to load payments</td></tr>';
    }
}

async function loadSelectData() {
    try {
        const tenantRes = await apiRequest('/tenants', 'GET');
        const propRes = await apiRequest('/properties', 'GET');
        
        const tenantSelect = document.getElementById('pay-tenant');
        tenantSelect.innerHTML = '<option value="">-- Choose Tenant --</option>';
        tenantRes.data.forEach(t => {
            tenantSelect.innerHTML += `<option value="${t.id}">${t.fullName} (${t.nic})</option>`;
        });

        const propSelect = document.getElementById('pay-property');
        propSelect.innerHTML = '<option value="">-- Choose Unit --</option>';
        propRes.data.forEach(p => {
            propSelect.innerHTML += `<option value="${p.id}">${p.unitName} - ${p.type}</option>`;
        });
    } catch (err) {
        console.error("Failed to load select dropdowns", err);
    }
}

async function savePayment() {
    const tenantId = document.getElementById('pay-tenant').value;
    const propertyId = document.getElementById('pay-property').value;
    const date = document.getElementById('pay-date').value;
    const rentAmount = parseFloat(document.getElementById('pay-rent').value);
    const penalty = parseFloat(document.getElementById('pay-penalty').value) || 0;
    const paymentMethod = document.getElementById('pay-method').value;
    const reference = document.getElementById('pay-ref').value;

    if (!tenantId || !propertyId || !date || isNaN(rentAmount)) {
        alert("Please fill all required fields");
        return;
    }

    const payload = {
        tenantId: parseInt(tenantId),
        propertyId: parseInt(propertyId),
        rentAmount,
        penalty,
        totalPaid: rentAmount + penalty,
        date,
        status: "Paid",
        paymentMethod,
        reference
    };

    try {
        await apiRequest('/payments', 'POST', payload);
        closeModal('add-payment-modal');
        loadPayments();
    } catch (err) {
        console.error(err);
        alert('Failed to record payment: ' + err.message);
    }
}

async function deletePayment(id) {
    if(!confirm("Delete this payment record?")) return;
    try {
        await apiRequest('/payments/' + id, 'DELETE');
        loadPayments();
    } catch(err) {
        alert("Action failed: " + err.message);
    }
}

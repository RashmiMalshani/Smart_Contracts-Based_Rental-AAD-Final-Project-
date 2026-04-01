document.addEventListener('DOMContentLoaded', () => {
    loadContracts();
    loadSelectData();
});

window.allContracts = [];

async function loadContracts() {
    const tbody = document.getElementById('contract-tbody');
    tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">Loading...</td></tr>';
    
    try {
        const response = await apiRequest('/contracts', 'GET');
        window.allContracts = response.data || [];
        renderContracts();
    } catch (err) {
        console.error(err);
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; color: red;">Failed to load contracts</td></tr>';
    }
}

function renderContracts() {
    const tbody = document.getElementById('contract-tbody');
    tbody.innerHTML = '';

    if (window.allContracts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">No contracts found. Add one!</td></tr>';
        document.querySelectorAll('.c-stat-val').forEach(el => el.innerText = '0');
        return;
    }

    const query = (document.getElementById('contract-search')?.value || '').toLowerCase();
    const statusFilter = (document.getElementById('contract-filter-status')?.value || 'all').toLowerCase();

    let active = 0, expired = 0, expiring = 0;

    // First loop computes stats for ALL contracts, not just filtered
    window.allContracts.forEach(c => {
        const end = new Date(c.endDate);
        const daysDiff = Math.ceil((end.getTime() - new Date().getTime()) / (1000 * 3600 * 24));
        if (daysDiff < 0) expired++;
        else if (daysDiff <= 30) expiring++;
        else active++;
    });

    // Filtering logic
    const filtered = window.allContracts.filter(c => {
        const tName = c.tenant ? c.tenant.fullName : 'Unknown';
        const pName = c.property ? c.property.unitName : 'Unknown Unit';
        const strId = `#C${String(c.id).padStart(3, '0')}`.toLowerCase();
        
        const matchQuery = tName.toLowerCase().includes(query) || 
                           pName.toLowerCase().includes(query) || 
                           strId.includes(query);
                           
        const end = new Date(c.endDate);
        const daysDiff = Math.ceil((end.getTime() - new Date().getTime()) / (1000 * 3600 * 24));
        let computedStatus = 'active';
        if (daysDiff < 0) computedStatus = 'expired';
        else if (daysDiff <= 30) computedStatus = 'expiring soon';

        const matchStatus = statusFilter === 'all' || computedStatus === statusFilter;
        return matchQuery && matchStatus;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">No contracts match your criteria.</td></tr>';
    }

    filtered.forEach(c => {
        const tName = c.tenant ? c.tenant.fullName : 'Unknown Tenant';
        const initials = tName.split(' ').map(n=>n[0]).join('').substring(0, 2).toUpperCase();
        const pName = c.property ? c.property.unitName : 'Unknown Unit';
        
        let statusText = 'Active';
        let statusClass = 'tag-green';
        const end = new Date(c.endDate);
        const daysDiff = Math.ceil((end.getTime() - new Date().getTime()) / (1000 * 3600 * 24));

        if (daysDiff < 0) {
            statusText = 'Expired';
            statusClass = 'tag-red';
        } else if (daysDiff <= 30) {
            statusText = 'Expiring';
            statusClass = 'tag-yellow';
        }

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="color:#0ea5e9;font-weight:600">#C${String(c.id).padStart(3, '0')}</td>
            <td>
                <div class="tenant-row">
                    <div class="avatar" style="background:#6366f1">${initials}</div>
                    <div><div class="t-name">${tName}</div></div>
                </div>
            </td>
            <td>${pName}</td>
            <td>${c.startDate}</td>
            <td>${c.endDate}</td>
            <td>LKR ${c.monthlyRent}</td>
            <td>LKR ${c.deposit}</td>
            <td>
                <button class="action-btn danger" onclick="deleteContract(${c.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    // Update stats globally
    const statVals = document.querySelectorAll('.c-stat-val');
    if(statVals.length === 4) {
        statVals[0].innerText = window.allContracts.length;
        statVals[1].innerText = active;
        statVals[2].innerText = expired;
        statVals[3].innerText = expiring;
    }
}

function clearContractFilters() {
    const search = document.getElementById('contract-search');
    const status = document.getElementById('contract-filter-status');
    if (search) search.value = '';
    if (status) status.value = 'all';
    renderContracts();
}

document.getElementById('contract-search')?.addEventListener('input', renderContracts);
document.getElementById('contract-filter-status')?.addEventListener('change', renderContracts);

function exportContractsData() {
    const headers = ['ID', 'Tenant', 'Property', 'Start Date', 'End Date', 'Rent', 'Deposit', 'Actions'];
    
    const query = (document.getElementById('contract-search')?.value || '').toLowerCase();
    const statusFilter = (document.getElementById('contract-filter-status')?.value || 'all').toLowerCase();

    const filtered = window.allContracts.filter(c => {
        const tName = c.tenant ? c.tenant.fullName.toLowerCase() : '';
        const pName = c.property ? c.property.unitName.toLowerCase() : '';
        const matchQuery = tName.includes(query) || pName.includes(query);
        const daysDiff = Math.ceil((new Date(c.endDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
        let computedStatus = 'active';
        if (daysDiff < 0) computedStatus = 'expired';
        else if (daysDiff <= 30) computedStatus = 'expiring soon';
        const matchStatus = statusFilter === 'all' || computedStatus === statusFilter;
        return matchQuery && matchStatus;
    });

    const rows = filtered.map(c => {
        const daysDiff = Math.ceil((new Date(c.endDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
        let statusText = 'Active';
        if (daysDiff < 0) statusText = 'Expired';
        else if (daysDiff <= 30) statusText = 'Expiring Soon';

        return [
            `#C${String(c.id).padStart(3, '0')}`,
            c.tenant ? c.tenant.fullName : 'Unknown',
            c.property ? c.property.unitName : 'Unknown',
            c.startDate,
            c.endDate,
            c.monthlyRent,
            c.deposit
        ];
    });

    exportTableToPDF('Contract Registry', headers, rows);
}

async function loadSelectData() {
    try {
        const tenantRes = await apiRequest('/tenants', 'GET');
        const propRes = await apiRequest('/properties', 'GET');
        
        const tenantSelect = document.getElementById('c-tenant');
        tenantSelect.innerHTML = '<option value="">-- Choose Tenant --</option>';
        tenantRes.data.forEach(t => {
            tenantSelect.innerHTML += `<option value="${t.id}">${t.fullName} (${t.nic})</option>`;
        });

        const propSelect = document.getElementById('c-property');
        propSelect.innerHTML = '<option value="">-- Choose Unit --</option>';
        propRes.data.forEach(p => {
            // Only show vacant ones ideally, but we'll show all
            propSelect.innerHTML += `<option value="${p.id}">${p.unitName} - ${p.type}</option>`;
        });
    } catch (err) {
        console.error("Failed to load select dropdowns", err);
    }
}

async function saveContract() {
    const tenantId = document.getElementById('c-tenant').value;
    const propertyId = document.getElementById('c-property').value;
    const monthlyRent = parseFloat(document.getElementById('c-rent').value);
    const startDate = document.getElementById('c-start').value;
    const endDate = document.getElementById('c-end').value;
    const deposit = parseFloat(document.getElementById('c-deposit').value);
    const penaltyRate = parseFloat(document.getElementById('c-penalty').value);
    const specialConditions = document.getElementById('c-conditions').value;

    if (!tenantId || !propertyId || !startDate || !endDate || isNaN(monthlyRent)) {
        alert("Please fill all required fields");
        return;
    }

    const payload = {
        tenantId: parseInt(tenantId),
        propertyId: parseInt(propertyId),
        monthlyRent,
        startDate,
        endDate,
        deposit: deposit || 0,
        penaltyRate: penaltyRate || 0,
        specialConditions,
        status: "Active"
    };

    try {
        await apiRequest('/contracts', 'POST', payload);
        closeModal('new-contract-modal');
        loadContracts();
    } catch (err) {
        console.error(err);
        alert('Failed to create contract: ' + err.message);
    }
}

async function deleteContract(id) {
    if(!confirm("Delete this contract?")) return;
    try {
        await apiRequest('/contracts/' + id, 'DELETE');
        loadContracts();
    } catch(err) {
        alert("Action failed: " + err.message);
    }
}

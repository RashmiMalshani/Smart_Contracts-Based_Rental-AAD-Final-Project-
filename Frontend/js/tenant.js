document.addEventListener('DOMContentLoaded', () => {
    loadTenants();
});

window.allTenants = []; // Store fetched data for filtering

async function loadTenants() {
    const grid = document.getElementById('tenant-grid');
    grid.innerHTML = '<p>Loading tenants...</p>';
    try {
        const response = await apiRequest('/tenants', 'GET');
        window.allTenants = response.data || [];
        renderTenants();
    } catch (err) {
        console.error(err);
        grid.innerHTML = '<p style="color:red;">Failed to load tenants. Ensure backend is running.</p>';
    }
}

function renderTenants() {
    const grid = document.getElementById('tenant-grid');
    grid.innerHTML = '';
    
    // Filtering logic
    const query = (document.getElementById('tenant-search')?.value || '').toLowerCase();
    
    const filtered = window.allTenants.filter(t => {
        const matchQuery = t.fullName.toLowerCase().includes(query) || 
                           t.nic.toLowerCase().includes(query) || 
                           (t.phone || '').includes(query);
                           
        return matchQuery;
    });

    if (filtered.length === 0) {
        grid.innerHTML = '<p>No tenants match your criteria.</p>';
        return;
    }

    filtered.forEach(t => {
        const initials = t.fullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        
        const card = document.createElement('div');
        card.className = 'tenant-card';
        card.innerHTML = `
            <div class="tc-top">
                <div class="tc-avatar" style="background:#6366f1">${initials}</div>
                <div>
                    <div class="tc-name">${t.fullName}</div>
                    <div class="tc-id">#T${String(t.id).padStart(3, '0')}</div>
                </div>
            </div>
            <div class="tc-row"><span class="tc-key">NIC</span><span class="tc-val">${t.nic}</span></div>
            <div class="tc-row"><span class="tc-key">Phone</span><span class="tc-val">${t.phone}</span></div>
            <div class="tc-row"><span class="tc-key">Email</span><span class="tc-val">${t.email || '-'}</span></div>
            <div class="tc-row"><span class="tc-key">Emergency</span><span class="tc-val">${t.emergencyContact || '-'}</span></div>
            <div class="tc-foot">
                <button class="action-btn" onclick="deleteTenant(${t.id})">Delete</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Attach event listeners for filtering
document.getElementById('tenant-search')?.addEventListener('input', renderTenants);
document.getElementById('tenant-filter')?.addEventListener('change', renderTenants);

function exportTenantsData() {
    const headers = ['ID', 'Full Name', 'NIC', 'Phone', 'Email', 'Emergency Contact'];
    
    // Use the actively filtered data, not the whole DB!
    const query = (document.getElementById('tenant-search')?.value || '').toLowerCase();
    const filtered = window.allTenants.filter(t => {
        return t.fullName.toLowerCase().includes(query) || 
               t.nic.toLowerCase().includes(query) || 
               (t.phone || '').includes(query);
    });

    const rows = filtered.map(t => [
        `#T${String(t.id).padStart(3, '0')}`,
        t.fullName,
        t.nic,
        t.phone,
        t.email || '-',
        t.emergencyContact || '-'
    ]);

    exportTableToPDF('Tenant Dictionary', headers, rows);
}

async function saveTenant() {
    const fullName = document.getElementById('t-name').value;
    const nic = document.getElementById('t-nic').value;
    const phone = document.getElementById('t-phone').value;
    const email = document.getElementById('t-email').value;
    const permanentAddress = document.getElementById('t-address').value;
    const emergencyContact = document.getElementById('t-emergency').value;

    if (!fullName || !nic || !phone) {
        alert("Please fill required fields (Name, NIC, Phone)");
        return;
    }

    const payload = {
        fullName, nic, phone, email, permanentAddress, emergencyContact
    };

    try {
        await apiRequest('/tenants', 'POST', payload);
        closeModal('add-tenant-modal');
        
        // Clear form
        document.getElementById('t-name').value = '';
        document.getElementById('t-nic').value = '';
        document.getElementById('t-phone').value = '';
        document.getElementById('t-email').value = '';
        document.getElementById('t-address').value = '';
        document.getElementById('t-emergency').value = '';

        loadTenants(); // Reload the list
    } catch (err) {
        console.error(err);
        alert('Failed to save tenant: ' + err.message);
    }
}

async function deleteTenant(id) {
    if (!confirm("Are you sure you want to delete this tenant?")) return;
    try {
        await apiRequest('/tenants/' + id, 'DELETE');
        loadTenants();
    } catch (err) {
        alert("Failed to delete tenant: " + err.message);
    }
}

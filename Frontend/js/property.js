document.addEventListener('DOMContentLoaded', () => {
    loadProperties();
});

window.allProperties = [];

async function loadProperties() {
    const grid = document.getElementById('prop-grid');
    grid.innerHTML = '<p>Loading properties...</p>';
    try {
        const response = await apiRequest('/properties', 'GET');
        window.allProperties = response.data || [];
        renderProperties();
    } catch (err) {
        console.error(err);
        grid.innerHTML = '<p style="color:red;">Failed to load properties. Ensure backend is running.</p>';
    }
}

function renderProperties() {
    const grid = document.getElementById('prop-grid');
    grid.innerHTML = '';
    
    // Filtering logic
    const query = (document.getElementById('prop-search')?.value || '').toLowerCase();
    const statusFilter = (document.getElementById('prop-filter-status')?.value || 'all').toLowerCase();
    const floorFilter = (document.getElementById('prop-filter-floor')?.value || 'all').toLowerCase();
    
    const filtered = window.allProperties.filter(p => {
        const matchQuery = p.unitName.toLowerCase().includes(query) || 
                           (p.address || '').toLowerCase().includes(query);
                           
        const matchStatus = statusFilter === 'all' || (p.status || 'Vacant').toLowerCase() === statusFilter;
        
        let matchFloor = floorFilter === 'all';
        if (floorFilter !== 'all') {
            matchFloor = (p.floor || '').toLowerCase().includes(floorFilter);
        }
                           
        return matchQuery && matchStatus && matchFloor;
    });

    if (filtered.length === 0) {
        grid.innerHTML = '<p>No properties match your criteria.</p>';
        return;
    }

    filtered.forEach(p => {
        const isVacant = !p.status || p.status.toLowerCase() === 'vacant';
        const statusTag = isVacant ? '<span class="tag tag-blue">Vacant</span>' : `<span class="tag tag-green">${p.status}</span>`;
        
        const card = document.createElement('div');
        card.className = 'prop-card';
        card.innerHTML = `
            <div class="prop-img" style="background:#eff6ff">🏠</div>
            <div class="prop-body">
                <div class="prop-name">${p.unitName}</div>
                <div class="prop-addr">${p.floor} · ${p.address}</div>
                <div class="prop-row"><span class="prop-key">Type</span><span class="prop-val">${p.type}</span></div>
                <div class="prop-row"><span class="prop-key">Rent</span><span class="prop-val">LKR ${p.monthlyRent}/mo</span></div>
                <div class="prop-row"><span class="prop-key">Status</span><span class="prop-val">${statusTag}</span></div>
            </div>
            <div class="prop-foot">
                <button class="action-btn" onclick="deleteProperty(${p.id})">Delete</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Attach event listeners for filtering
document.getElementById('prop-search')?.addEventListener('input', renderProperties);
document.getElementById('prop-filter-status')?.addEventListener('change', renderProperties);
document.getElementById('prop-filter-floor')?.addEventListener('change', renderProperties);

function exportPropertiesData() {
    const headers = ['ID', 'Unit Name', 'Floor', 'Type', 'Address', 'Monthly Rent (LKR)', 'Status'];
    
    // Use actively filtered data
    const query = (document.getElementById('prop-search')?.value || '').toLowerCase();
    const statusFilter = (document.getElementById('prop-filter-status')?.value || 'all').toLowerCase();
    const floorFilter = (document.getElementById('prop-filter-floor')?.value || 'all').toLowerCase();
    
    const filtered = window.allProperties.filter(p => {
        const matchQuery = p.unitName.toLowerCase().includes(query) || (p.address || '').toLowerCase().includes(query);
        const matchStatus = statusFilter === 'all' || (p.status || 'Vacant').toLowerCase() === statusFilter;
        const matchFloor = floorFilter === 'all' || (p.floor || '').toLowerCase().includes(floorFilter);
        return matchQuery && matchStatus && matchFloor;
    });

    const rows = filtered.map(p => [
        `#P${String(p.id).padStart(3, '0')}`,
        p.unitName,
        p.floor || '-',
        p.type || '-',
        p.address || '-',
        p.monthlyRent,
        p.status || 'Vacant'
    ]);

    exportTableToPDF('Property Dictionary', headers, rows);
}

async function saveProperty() {
    const unitName = document.getElementById('p-unitName').value;
    const floor = document.getElementById('p-floor').value;
    const type = document.getElementById('p-type').value;
    const monthlyRent = parseFloat(document.getElementById('p-rent').value);
    const address = document.getElementById('p-address').value;

    if (!unitName || !monthlyRent) {
        alert("Please fill required fields (Unit Name, Rent)");
        return;
    }

    const payload = {
        unitName, floor, type, monthlyRent, address, status: "Vacant"
    };

    try {
        await apiRequest('/properties', 'POST', payload);
        closeModal('add-prop-modal');
        
        // Clear form
        document.getElementById('p-unitName').value = '';
        document.getElementById('p-floor').value = '';
        document.getElementById('p-type').value = '1 Bedroom';
        document.getElementById('p-rent').value = '';
        document.getElementById('p-address').value = '';

        loadProperties(); // Reload the list
    } catch (err) {
        console.error(err);
        alert('Failed to save property: ' + err.message);
    }
}

async function deleteProperty(id) {
    if (!confirm("Are you sure you want to delete this property?")) return;
    try {
        await apiRequest('/properties/' + id, 'DELETE');
        loadProperties();
    } catch (err) {
        alert("Failed to delete property: " + err.message);
    }
}

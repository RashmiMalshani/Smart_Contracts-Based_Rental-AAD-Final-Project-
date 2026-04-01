document.addEventListener('DOMContentLoaded', () => {
    loadUserProfile();
});

let currentUserId = null;
let currentUsername = null; // Store the original username — must never change (it's the JWT subject)

async function loadUserProfile() {
    try {
        const response = await apiRequest('/users', 'GET');
        const users = response.data;
        if (users && users.length > 0) {
            const user = users[0];
            currentUserId = user.id;
            currentUsername = user.username; // Save original, this is what's in the JWT

            // Map backend UserDTO fields → frontend inputs
            document.getElementById('prof-name').value = user.username || '';
            document.getElementById('prof-email').value = user.email || '';
            document.getElementById('prof-phone').value = '';

            // Role enum values from backend: ADMIN, MANAGER, STAFF
            const roleSelect = document.getElementById('prof-role');
            if (user.role) {
                for (let i = 0; i < roleSelect.options.length; i++) {
                    if (roleSelect.options[i].value === user.role) {
                        roleSelect.selectedIndex = i;
                        break;
                    }
                }
            }

            console.log('✅ Profile loaded:', user.username, user.email, user.role);
        } else {
            document.getElementById('prof-name').placeholder = 'No users found';
            document.getElementById('prof-email').placeholder = 'No users found';
        }
    } catch (err) {
        console.error("Failed to load user profile:", err);
        document.getElementById('prof-name').placeholder = 'Error loading profile';
        document.getElementById('prof-email').placeholder = 'Check backend connection';
    }
}

async function saveProfile() {
    if (!currentUserId) {
        alert("Profile hasn't loaded yet. Please wait or check that your backend is running on localhost:8080.");
        return;
    }

    const email = document.getElementById('prof-email').value.trim();
    const role = document.getElementById('prof-role').value;

    if (!email) {
        alert("Email cannot be empty.");
        return;
    }

    // IMPORTANT: Always send the ORIGINAL username back.
    // The JWT token's subject is the username — if we change it in the DB,
    // every subsequent API call will get 401 because the old token can't find the new username.
    const payload = {
        username: currentUsername,  // Keep original username (JWT subject)
        email: email,
        role: role
    };

    const btn = document.querySelector('.topbar-actions .btn-primary');

    try {
        btn.innerText = "Saving...";
        btn.disabled = true;

        await apiRequest('/users/' + currentUserId, 'PUT', payload);

        // Success feedback
        btn.innerText = "✓ Saved!";
        btn.style.background = "#16a34a";
        btn.style.borderColor = "#16a34a";

        console.log('✅ Profile updated successfully (email:', email, ', role:', role, ')');

        setTimeout(() => {
            btn.innerText = "Save Changes";
            btn.style.background = "";
            btn.style.borderColor = "";
            btn.disabled = false;
        }, 2000);

    } catch (err) {
        console.error("Failed to update profile:", err);
        btn.innerText = "Save Changes";
        btn.style.background = "";
        btn.style.borderColor = "";
        btn.disabled = false;
        alert("Failed to update profile: " + (err.message || 'Unknown error'));
    }
}

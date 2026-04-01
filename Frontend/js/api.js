const BASE_URL = 'http://localhost:8080/api/v1';

/**
 * Perform a generic API request
 * @param {string} endpoint - The endpoint e.g., '/tenants'
 * @param {string} method - HTTP Method e.g., 'GET', 'POST'
 * @param {object} [data] - Optional request body data
 * @returns {Promise<any>} - The response data or throws an error
 */
async function apiRequest(endpoint, method = 'GET', data = null) {
    const headers = {
        'Content-Type': 'application/json',
    };

    const token = localStorage.getItem('token');
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        method: method,
        headers: headers,
    };

    if (data) {
        config.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${BASE_URL}${endpoint}`, config);

        if (response.status === 401 || response.status === 403) {
            // Unauthorized or Forbidden, redirect to login
            localStorage.removeItem('token');
            localStorage.removeItem('isAuthenticated');
            window.location.href = 'login.html';
            throw new Error('Unauthorized');
        }

        const json = await response.json();
        
        if (!response.ok) {
           throw new Error(json.message || 'API request failed');
        }
        
        return json; // Assuming the backend returns standard APIResponse
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

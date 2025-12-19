// Check if user is logged in
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user'));

if (!token || !user) {
    window.location.href = 'login.html';
}

// Display user information
document.getElementById('userName').textContent = user.name;
document.getElementById('userEmail').textContent = user.email;

// Load user statistics
async function loadStats() {
    try {
        const response = await fetch('/api/orders/my-orders', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            const orders = data.orders || [];
            
            document.getElementById('totalOrders').textContent = orders.length;
            
            const activeOrders = orders.filter(order => 
                order.status !== 'delivered' && order.status !== 'cancelled'
            ).length;
            document.getElementById('activeOrders').textContent = activeOrders;
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Logout function
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

// Check for token in URL (from Google OAuth)
const urlParams = new URLSearchParams(window.location.search);
const urlToken = urlParams.get('token');

if (urlToken) {
    // Parse user data from URL
    const userName = urlParams.get('name');
    const userEmail = urlParams.get('email');
    const userProvider = urlParams.get('provider');
    
    // Store in localStorage
    localStorage.setItem('token', urlToken);
    localStorage.setItem('user', JSON.stringify({
        id: urlParams.get('id'),
        name: userName,
        email: userEmail,
        provider: userProvider
    }));
    
    // Update display
    document.getElementById('userName').textContent = userName;
    document.getElementById('userEmail').textContent = userEmail;
    
    // Clean URL
    window.history.replaceState({}, document.title, 'home.html');
}

// Load stats on page load
loadStats();

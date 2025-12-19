async function loadOrders() {
    const token = localStorage.getItem('token');
    const ordersList = document.getElementById('ordersList');
    
    if (!token) {
        location.href = 'login.html';
        return;
    }
    
    try {
        const response = await fetch('/api/orders/my-orders', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const data = await response.json();
        
        if (data.success && data.orders.length > 0) {
            ordersList.innerHTML = data.orders.map(order => `
                <div class="order-card" onclick="viewOrder('${order.orderId}', '${order.customerId}')">
                    <div class="order-header">
                        <span class="order-id">${order.orderId}</span>
                        <span class="status-badge status-${order.status}">${order.status.replace('_', ' ').toUpperCase()}</span>
                    </div>
                    <div class="order-details">
                        <p><strong>Service:</strong> ${order.serviceType}</p>
                        <p><strong>Description:</strong> ${order.description || 'N/A'}</p>
                        <p><strong>Address:</strong> ${order.customerLocation.address || 'N/A'}</p>
                        <p><strong>Created:</strong> ${new Date(order.createdAt).toLocaleString()}</p>
                    </div>
                </div>
            `).join('');
        } else {
            ordersList.innerHTML = '<p class="empty-state">No orders found. <a href="create-order.html">Create your first order</a></p>';
        }
    } catch (error) {
        console.error('Error loading orders:', error);
        ordersList.innerHTML = '<p class="empty-state" style="color: #e74c3c;">Failed to load orders</p>';
    }
}

function viewOrder(orderId, customerId) {
    const user = JSON.parse(localStorage.getItem('user'));
    
    // If user is the customer, show customer tracking page
    // If user is the provider, show provider tracking page
    if (user.id === customerId) {
        location.href = `track-customer.html?orderId=${orderId}`;
    } else {
        location.href = `track-provider.html?orderId=${orderId}`;
    }
}

loadOrders();

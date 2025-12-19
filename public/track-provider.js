const socket = io();
let map, providerMarker, customerMarker;
let orderId, watchId;

// Get orderId from URL
const urlParams = new URLSearchParams(window.location.search);
orderId = urlParams.get('orderId');

if (!orderId) {
    alert('No order ID provided!');
    location.href = 'home.html';
}

// Initialize map
function initMap(customerLat, customerLng) {
    map = L.map('map').setView([customerLat, customerLng], 13);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Customer marker (destination)
    customerMarker = L.marker([customerLat, customerLng], {
        icon: L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41]
        })
    }).addTo(map).bindPopup('Customer Location');
}

// Load order details
async function loadOrder() {
    try {
        const response = await fetch(`/api/orders/${orderId}`);
        const data = await response.json();
        
        if (data.success) {
            const order = data.order;
            document.getElementById('orderId').textContent = order.orderId;
            document.getElementById('orderStatus').textContent = order.status;
            document.getElementById('customerAddress').textContent = 
                order.customerLocation.address || `${order.customerLocation.latitude}, ${order.customerLocation.longitude}`;
            
            // Initialize map with customer location
            initMap(order.customerLocation.latitude, order.customerLocation.longitude);
            
            // Join order room for real-time updates
            socket.emit('join-order', orderId);
        }
    } catch (error) {
        console.error('Error loading order:', error);
    }
}

// Start location tracking
function startTracking() {
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser');
        return;
    }

    // Watch position continuously
    watchId = navigator.geolocation.watchPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            
            // Update UI
            document.getElementById('providerLocation').textContent = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
            document.getElementById('lastUpdate').textContent = new Date().toLocaleTimeString();
            
            // Update marker on map
            if (providerMarker) {
                providerMarker.setLatLng([lat, lng]);
            } else {
                providerMarker = L.marker([lat, lng], {
                    icon: L.icon({
                        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
                        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                        iconSize: [25, 41],
                        iconAnchor: [12, 41]
                    })
                }).addTo(map).bindPopup('You are here');
                
                map.setView([lat, lng], 13);
            }
            
            // Send location to server via Socket.IO
            socket.emit('location-update', {
                orderId: orderId,
                latitude: lat,
                longitude: lng
            });
            
            // Also save to database
            fetch('/api/orders/update-location', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    orderId: orderId,
                    latitude: lat,
                    longitude: lng
                })
            });
        },
        (error) => {
            console.error('Error getting location:', error);
            alert('Unable to get your location. Please enable location services.');
        },
        {
            enableHighAccuracy: true,
            maximumAge: 0,
            timeout: 5000
        }
    );
}

// Update order status
async function updateStatus(status) {
    const token = localStorage.getItem('token');
    
    try {
        const response = await fetch('/api/orders/update-status', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ orderId, status })
        });
        
        const data = await response.json();
        
        if (data.success) {
            document.getElementById('orderStatus').textContent = status;
            socket.emit('status-update', { orderId, status });
            
            if (status === 'delivered') {
                alert('Order marked as delivered!');
                if (watchId) {
                    navigator.geolocation.clearWatch(watchId);
                }
            }
        }
    } catch (error) {
        console.error('Error updating status:', error);
    }
}

// Load order on page load
loadOrder();

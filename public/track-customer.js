const socket = io();
let map, providerMarker, customerMarker, routeLine;
let orderId;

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

    // Customer marker (your location)
    customerMarker = L.marker([customerLat, customerLng], {
        icon: L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41]
        })
    }).addTo(map).bindPopup('Your Location');
}

// Calculate distance between two points
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of Earth in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    return distance.toFixed(2);
}

// Calculate estimated time of arrival
function calculateETA(distanceKm) {
    // Assume average speed of 30 km/h in city
    const avgSpeed = 30;
    const timeInHours = distanceKm / avgSpeed;
    const timeInMinutes = Math.ceil(timeInHours * 60);
    
    if (timeInMinutes < 1) {
        return "Arriving now!";
    } else if (timeInMinutes < 60) {
        return `${timeInMinutes} min`;
    } else {
        const hours = Math.floor(timeInMinutes / 60);
        const mins = timeInMinutes % 60;
        return `${hours}h ${mins}min`;
    }
}

// Load order details
async function loadOrder() {
    try {
        const response = await fetch(`/api/orders/${orderId}`);
        const data = await response.json();
        
        if (data.success) {
            const order = data.order;
            document.getElementById('orderId').textContent = order.orderId;
            document.getElementById('serviceType').textContent = order.serviceType;
            updateStatus(order.status);
            
            // Initialize map with customer location
            initMap(order.customerLocation.latitude, order.customerLocation.longitude);
            
            // If provider location exists, show it
            if (order.providerLocation && order.providerLocation.latitude) {
                updateProviderLocation({
                    latitude: order.providerLocation.latitude,
                    longitude: order.providerLocation.longitude,
                    timestamp: order.providerLocation.lastUpdated
                });
            }
            
            // Join order room for real-time updates
            socket.emit('join-order', orderId);
        }
    } catch (error) {
        console.error('Error loading order:', error);
    }
}

// Update provider location on map
function updateProviderLocation(data) {
    const lat = data.latitude;
    const lng = data.longitude;
    
    // Update UI
    document.getElementById('providerLocation').textContent = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    document.getElementById('lastUpdate').textContent = new Date(data.timestamp).toLocaleTimeString();
    
    // Calculate distance and ETA
    const customerPos = customerMarker.getLatLng();
    const distance = calculateDistance(customerPos.lat, customerPos.lng, lat, lng);
    const eta = calculateETA(distance);
    
    document.getElementById('distance').textContent = `${distance} km away`;
    
    // Add ETA display
    const etaElement = document.getElementById('eta');
    if (etaElement) {
        etaElement.textContent = eta;
        if (distance < 0.5) {
            etaElement.style.color = '#27ae60';
            etaElement.style.fontWeight = 'bold';
        }
    }
    
    // Update or create provider marker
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
        }).addTo(map).bindPopup('Service Provider');
    }
    
    // Draw route line
    if (routeLine) {
        map.removeLayer(routeLine);
    }
    routeLine = L.polyline([
        [lat, lng],
        customerMarker.getLatLng()
    ], {
        color: '#667eea',
        weight: 3,
        opacity: 0.7,
        dashArray: '10, 10'
    }).addTo(map);
    
    // Fit bounds to show both markers
    const bounds = L.latLngBounds([
        [lat, lng],
        customerMarker.getLatLng()
    ]);
    map.fitBounds(bounds, { padding: [50, 50] });
}

// Update status badge
function updateStatus(status) {
    const statusElement = document.getElementById('orderStatus');
    statusElement.textContent = status.replace('_', ' ').toUpperCase();
    statusElement.className = `status-badge status-${status}`;
    
    if (status === 'in_progress') {
        statusElement.classList.add('pulse');
    }
}

// Listen for real-time location updates
socket.on('provider-location', (data) => {
    updateProviderLocation(data);
});

// Listen for status updates
socket.on('order-status', (data) => {
    updateStatus(data.status);
    
    if (data.status === 'delivered') {
        setTimeout(() => {
            alert('Your order has been delivered! 🎉');
        }, 500);
    }
});

// Load order on page load
loadOrder();

// Auto-refresh every 30 seconds as fallback
setInterval(() => {
    loadOrder();
}, 30000);

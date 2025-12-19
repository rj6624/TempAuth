let map, marker, circle, watchId;
let isTracking = false;

// Initialize map
function initMap(lat, lng) {
    if (!map) {
        map = L.map('map').setView([lat, lng], 15);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(map);
    }
}

// Update marker position
function updateMarker(lat, lng, accuracy) {
    if (marker) {
        marker.setLatLng([lat, lng]);
        circle.setLatLng([lat, lng]);
        circle.setRadius(accuracy);
    } else {
        // Create marker
        marker = L.marker([lat, lng], {
            icon: L.icon({
                iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34]
            })
        }).addTo(map).bindPopup('📍 You are here!').openPopup();
        
        // Create accuracy circle
        circle = L.circle([lat, lng], {
            radius: accuracy,
            color: '#667eea',
            fillColor: '#667eea',
            fillOpacity: 0.1,
            weight: 2
        }).addTo(map);
    }
    
    map.setView([lat, lng], map.getZoom());
}

// Update info display
function updateInfo(position) {
    document.getElementById('latitude').textContent = position.coords.latitude.toFixed(6);
    document.getElementById('longitude').textContent = position.coords.longitude.toFixed(6);
    document.getElementById('accuracy').textContent = position.coords.accuracy.toFixed(0) + ' meters';
    document.getElementById('timestamp').textContent = new Date(position.timestamp).toLocaleTimeString();
}

// Success callback
function locationSuccess(position) {
    const lat = position.coords.latitude;
    const lng = position.coords.longitude;
    const accuracy = position.coords.accuracy;
    
    // Initialize map if first time
    if (!map) {
        initMap(lat, lng);
    }
    
    // Update marker and info
    updateMarker(lat, lng, accuracy);
    updateInfo(position);
    
    // Update status
    const statusBox = document.getElementById('statusBox');
    statusBox.textContent = '✅ Location Tracking Active';
    statusBox.style.background = '#27ae60';
    statusBox.classList.add('pulse');
}

// Error callback
function locationError(error) {
    const statusBox = document.getElementById('statusBox');
    let message = '';
    
    switch(error.code) {
        case error.PERMISSION_DENIED:
            message = '❌ Location access denied. Please enable location permissions.';
            break;
        case error.POSITION_UNAVAILABLE:
            message = '⚠️ Location information unavailable.';
            break;
        case error.TIMEOUT:
            message = '⏱️ Location request timed out.';
            break;
        default:
            message = '❌ An unknown error occurred.';
    }
    
    statusBox.textContent = message;
    statusBox.style.background = '#e74c3c';
    statusBox.classList.remove('pulse');
    
    alert(message + '\n\nPlease check your browser settings and enable location access.');
}

// Start tracking
function startTracking() {
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser');
        return;
    }
    
    isTracking = true;
    document.getElementById('startBtn').style.display = 'none';
    document.getElementById('stopBtn').style.display = 'inline-block';
    
    const statusBox = document.getElementById('statusBox');
    statusBox.textContent = '🔄 Getting your location...';
    statusBox.style.background = '#667eea';
    
    // Watch position continuously
    watchId = navigator.geolocation.watchPosition(
        locationSuccess,
        locationError,
        {
            enableHighAccuracy: true,
            maximumAge: 0,
            timeout: 10000
        }
    );
}

// Stop tracking
function stopTracking() {
    if (watchId) {
        navigator.geolocation.clearWatch(watchId);
        isTracking = false;
        
        document.getElementById('startBtn').style.display = 'inline-block';
        document.getElementById('stopBtn').style.display = 'none';
        
        const statusBox = document.getElementById('statusBox');
        statusBox.textContent = '⏸️ Tracking Paused';
        statusBox.style.background = '#ffc107';
        statusBox.classList.remove('pulse');
    }
}

// Auto-start on page load
window.onload = function() {
    // Show instructions
    setTimeout(() => {
        const response = confirm('Would you like to start tracking your location now?\n\nClick OK to allow location access.');
        if (response) {
            startTracking();
        }
    }, 500);
};

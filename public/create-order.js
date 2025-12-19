let latitude, longitude;

function getLocation() {
    const statusEl = document.getElementById('locationStatus');
    
    if (!navigator.geolocation) {
        statusEl.textContent = 'Geolocation is not supported by your browser';
        statusEl.style.color = '#e74c3c';
        return;
    }

    statusEl.textContent = 'Getting your location...';
    statusEl.style.color = '#667eea';

    navigator.geolocation.getCurrentPosition(
        (position) => {
            latitude = position.coords.latitude;
            longitude = position.coords.longitude;
            statusEl.textContent = `✓ Location captured: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
            statusEl.style.color = '#27ae60';
        },
        (error) => {
            statusEl.textContent = 'Unable to get location. Please enable location services.';
            statusEl.style.color = '#e74c3c';
            console.error('Error getting location:', error);
        }
    );
}

document.getElementById('orderForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const serviceType = document.getElementById('serviceType').value;
    const description = document.getElementById('description').value;
    const address = document.getElementById('address').value;
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');
    const token = localStorage.getItem('token');
    
    if (!token) {
        alert('Please login first');
        location.href = 'login.html';
        return;
    }
    
    if (!latitude || !longitude) {
        errorMessage.textContent = 'Please capture your location first';
        return;
    }
    
    errorMessage.textContent = '';
    successMessage.textContent = '';
    
    try {
        const response = await fetch('/api/orders/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                serviceType,
                description,
                address,
                latitude,
                longitude
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            successMessage.textContent = 'Order created successfully! Redirecting...';
            setTimeout(() => {
                window.location.href = data.trackingUrl;
            }, 2000);
        } else {
            errorMessage.textContent = data.message || 'Failed to create order';
        }
    } catch (error) {
        errorMessage.textContent = 'An error occurred. Please try again.';
        console.error('Error:', error);
    }
});

// Add CSS for select and textarea
const style = document.createElement('style');
style.textContent = `
    select, textarea {
        width: 100%;
        padding: 12px;
        border: 2px solid #e0e0e0;
        border-radius: 5px;
        font-size: 14px;
        font-family: inherit;
        transition: border-color 0.3s;
    }
    select:focus, textarea:focus {
        outline: none;
        border-color: #667eea;
    }
    textarea {
        resize: vertical;
    }
`;
document.head.appendChild(style);

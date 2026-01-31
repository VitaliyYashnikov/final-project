const user = JSON.parse(localStorage.getItem('user'));
if (!user) window.location.href = 'login.html';

function logout() {
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

async function createService() {
    const data = {
        serviceName: document.getElementById('serviceName').value,
        description: document.getElementById('description').value,
        price: document.getElementById('price').value,
        duration: document.getElementById('duration').value
    };

    try {
        const response = await fetch('http://localhost:3002/auth/services', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            showMessage('Service created successfully', 'success');
            clearForm();
        } else {
            showMessage('Create failed', 'error');
        }
    } catch (error) {
        showMessage('Error: ' + error.message, 'error');
    }
}

async function searchService() {
    const id = document.getElementById('serviceId').value;
    if (!id) {
        showMessage('Enter Service ID to search');
        return;
    }

    try {
        const response = await fetch(`http://localhost:3002/auth/services/${id}`);
        if (response.ok) {
            const data = await response.json();
            const service = data.service || data;

            // Показываем результат
            document.getElementById('resultId').textContent = service.serviceId;
            document.getElementById('resultServiceName').textContent = service.serviceName;
            document.getElementById('resultDuration').textContent = service.duration;
            document.getElementById('resultPrice').textContent = service.price;
            document.getElementById('searchResult').style.display = 'block';

            showMessage('Service found', 'success');
        } else {
            document.getElementById('searchResult').style.display = 'none';
            showMessage('Service not found', 'error');
        }
    } catch (error) {
        document.getElementById('searchResult').style.display = 'none';
        showMessage('Error: ' + error.message, 'error');
    }
}

async function updateService() {
    const id = document.getElementById('serviceId').value;
    if (!id) {
        showMessage('Search for a service first', 'error');
        return;
    }

    const data = {
        serviceName: document.getElementById('serviceName').value,
        description: document.getElementById('description').value,
        price: document.getElementById('price').value,
        duration: document.getElementById('duration').value
    };

    try {
        const response = await fetch(`http://localhost:3002/auth/services/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            showMessage('Service updated successfully', 'success');
        } else {
            showMessage('Update failed', 'error');
        }
    } catch (error) {
        showMessage('Error: ' + error.message, 'error');
    }
}

async function deleteService() {
    const id = document.getElementById('serviceId').value;
    if (!id) {
        showMessage('Search for a service first', 'error');
        return;
    }

    if (!confirm('Delete this service?')) return;

    try {
        const response = await fetch(`http://localhost:3002/auth/services/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showMessage('Service deleted', 'success');
            clearForm();
        } else {
            showMessage('Delete failed', 'error');
        }
    } catch (error) {
        showMessage('Error: ' + error.message, 'error');
    }
}

function clearForm() {
    document.getElementById('serviceId').value = '';
    document.getElementById('serviceName').value = '';
    document.getElementById('description').value = '';
    document.getElementById('price').value = '';
    document.getElementById('duration').value = '';
}

function showMessage(text, type = 'info') {
    const message = document.getElementById('message');
    message.textContent = text;
    if (type === 'success') {
        message.style.background = '#d4edda';
        message.style.borderColor = '#28a745';
    } else if (type === 'error') {
        message.style.background = '#f8d7da';
        message.style.borderColor = '#dc3545';
    }
}

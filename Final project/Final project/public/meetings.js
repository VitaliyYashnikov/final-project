const user = JSON.parse(localStorage.getItem('user'));
if (!user) window.location.href = 'login.html';

function logout() {
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

async function createMeeting() {
    const data = {
        clientId: document.getElementById('clientId').value,
        workerId: document.getElementById('workerId').value,
        serviceId: document.getElementById('serviceId').value,
        meetingDate: document.getElementById('meetingDate').value,
        startTime: document.getElementById('startTime').value,
        endTime: document.getElementById('endTime').value,
        status: document.getElementById('status').value
    };

    try {
        const response = await fetch('http://localhost:3002/auth/meetings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            showMessage('Meeting created successfully', 'success');
            clearForm();
        } else {
            showMessage('Create failed', 'error');
        }
    } catch (error) {
        showMessage('Error: ' + error.message, 'error');
    }
}

async function searchMeeting() {
    const id = document.getElementById('meetingId').value;
    const searchResult = document.getElementById('searchResult');

    try {
        let response;
        if (!id) {
            // Получаем все встречи
            response = await fetch('http://localhost:3002/auth/meetings');
        } else {
            // Получаем конкретную встречу
            response = await fetch(`http://localhost:3002/auth/meetings/${id}`);
        }

        if (response.ok) {
            const data = await response.json();

            if (!id) {
                // Показываем список всех встреч
                let html = '<h3>All Meetings:</h3>';
                data.forEach(meeting => {
                    html += `
                        <div style="border-bottom: 1px solid #ddd; padding: 10px 0;">
                            <p><strong>ID:</strong> ${meeting.meetingId} | <strong>Date:</strong> ${meeting.meetingDate.split('T')[0]}</p>
                            <p><strong>Client ID:</strong> ${meeting.clientId} | <strong>Worker ID:</strong> ${meeting.workerId}</p>
                            <p><strong>Time:</strong> ${meeting.startTime} - ${meeting.endTime} | <strong>Status:</strong> ${meeting.status}</p>
                        </div>
                    `;
                });
                searchResult.innerHTML = html;
                searchResult.style.display = 'block';
                showMessage(`Found ${data.length} meetings`, 'success');
            } else {
                // Показываем одну встречу
                const meeting = data.meeting || data;
                searchResult.innerHTML = `
                    <h3>Meeting Details:</h3>
                    <p><strong>ID:</strong> ${meeting.meetingId}</p>
                    <p><strong>Client ID:</strong> ${meeting.clientId}</p>
                    <p><strong>Worker ID:</strong> ${meeting.workerId}</p>
                    <p><strong>Service ID:</strong> ${meeting.serviceId || 'N/A'}</p>
                    <p><strong>Date:</strong> ${meeting.meetingDate.split('T')[0]}</p>
                    <p><strong>Time:</strong> ${meeting.startTime} - ${meeting.endTime}</p>
                    <p><strong>Status:</strong> ${meeting.status}</p>
                `;
                searchResult.style.display = 'block';
                showMessage('Meeting found', 'success');
            }
        } else {
            searchResult.style.display = 'none';
            showMessage('Meeting not found', 'error');
        }
    } catch (error) {
        searchResult.style.display = 'none';
        showMessage('Error: ' + error.message, 'error');
    }
}

async function updateMeeting() {
    const id = document.getElementById('meetingId').value;
    if (!id) {
        showMessage('Search for a meeting first', 'error');
        return;
    }

    const data = {
        clientId: document.getElementById('clientId').value,
        workerId: document.getElementById('workerId').value,
        serviceId: document.getElementById('serviceId').value,
        meetingDate: document.getElementById('meetingDate').value,
        startTime: document.getElementById('startTime').value,
        endTime: document.getElementById('endTime').value,
        status: document.getElementById('status').value
    };

    try {
        const response = await fetch(`http://localhost:3002/auth/meetings/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            showMessage('Meeting updated successfully', 'success');
        } else {
            showMessage('Update failed', 'error');
        }
    } catch (error) {
        showMessage('Error: ' + error.message, 'error');
    }
}

async function deleteMeeting() {
    const id = document.getElementById('meetingId').value;
    if (!id) {
        showMessage('Search for a meeting first', 'error');
        return;
    }

    if (!confirm('Delete this meeting?')) return;

    try {
        const response = await fetch(`http://localhost:3002/auth/meetings/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showMessage('Meeting deleted', 'success');
            clearForm();
        } else {
            showMessage('Delete failed', 'error');
        }
    } catch (error) {
        showMessage('Error: ' + error.message, 'error');
    }
}

function clearForm() {
    document.getElementById('meetingId').value = '';
    document.getElementById('clientId').value = '';
    document.getElementById('workerId').value = '';
    document.getElementById('serviceId').value = '';
    document.getElementById('meetingDate').value = '';
    document.getElementById('startTime').value = '';
    document.getElementById('endTime').value = '';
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

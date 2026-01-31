const user = JSON.parse(localStorage.getItem('user'));
if (!user) window.location.href = 'login.html';

function logout() {
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

async function searchUser() {
    const id = document.getElementById('userId').value;
    const searchResult = document.getElementById('searchResult');

    try {
        let response;
        if (!id) {
            // Если ID пустой - получаем всех пользователей
            response = await fetch('http://localhost:3002/auth/users');
        } else {
            // Если ID указан - ищем конкретного пользователя
            response = await fetch(`http://localhost:3002/auth/users/${id}`);
        }

        if (response.ok) {
            const data = await response.json();

            if (!id) {
                // Показываем список всех пользователей
                let html = '<h3>All Users:</h3>';
                data.forEach(user => {
                    html += `
                        <div style="border-bottom: 1px solid #ddd; padding: 10px 0;">
                            <p><strong>ID:</strong> ${user.id} | <strong>Username:</strong> ${user.username}</p>
                            <p><strong>Name:</strong> ${user.fullName} | <strong>Email:</strong> ${user.email}</p>
                            <p><strong>Phone:</strong> ${user.phoneNumber} | <strong>Type:</strong> ${user.userType}</p>
                        </div>
                    `;
                });
                searchResult.innerHTML = html;
                searchResult.style.display = 'block';
                showMessage(`Found ${data.length} users`, 'success');
            } else {
                // Показываем одного пользователя
                const client = data.client || data;
                searchResult.innerHTML = `
                    <h3>User Details:</h3>
                    <p><strong>ID:</strong> ${client.id}</p>
                    <p><strong>Username:</strong> ${client.username}</p>
                    <p><strong>Full Name:</strong> ${client.fullName}</p>
                    <p><strong>Phone:</strong> ${client.phoneNumber}</p>
                    <p><strong>Email:</strong> ${client.email}</p>
                    <p><strong>User Type:</strong> ${client.userType}</p>
                `;
                searchResult.style.display = 'block';
                showMessage('User found', 'success');
            }
        } else {
            searchResult.style.display = 'none';
            showMessage('User not found', 'error');
        }
    } catch (error) {
        searchResult.style.display = 'none';
        showMessage('Error: ' + error.message, 'error');
    }
}

async function updateUser() {
    const id = document.getElementById('userId').value;
    if (!id) {
        showMessage('Search for a user first', 'error');
        return;
    }

    const data = {
        username: document.getElementById('username').value,
        fullName: document.getElementById('fullName').value,
        phoneNumber: document.getElementById('phoneNumber').value,
        email: document.getElementById('email').value,
        userType: document.getElementById('userType').value
    };

    try {
        const response = await fetch(`http://localhost:3002/auth/users/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            showMessage('User updated successfully', 'success');
        } else {
            showMessage('Update failed', 'error');
        }
    } catch (error) {
        showMessage('Error: ' + error.message, 'error');
    }
}

async function deleteUser() {
    const id = document.getElementById('userId').value;
    if (!id) {
        showMessage('Search for a user first', 'error');
        return;
    }

    if (!confirm('Delete this user?')) return;

    try {
        const response = await fetch(`http://localhost:3002/auth/users/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showMessage('User deleted', 'success');
            clearForm();
        } else {
            showMessage('Delete failed', 'error');
        }
    } catch (error) {
        showMessage('Error: ' + error.message, 'error');
    }
}

function clearForm() {
    document.getElementById('userId').value = '';
    document.getElementById('username').value = '';
    document.getElementById('fullName').value = '';
    document.getElementById('phoneNumber').value = '';
    document.getElementById('email').value = '';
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

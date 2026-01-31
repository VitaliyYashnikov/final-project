let isRegister = false;

document.getElementById('toggleBtn').addEventListener('click', () => {
    isRegister = !isRegister;
    const registerFields = document.getElementById('registerFields');
    const formTitle = document.getElementById('formTitle');
    const submitBtn = document.getElementById('submitBtn');
    const toggleBtn = document.getElementById('toggleBtn');

    if (isRegister) {
        registerFields.style.display = 'block';
        formTitle.textContent = 'Register';
        submitBtn.textContent = 'Register';
        toggleBtn.textContent = 'Already have an account? Login';
    } else {
        registerFields.style.display = 'none';
        formTitle.textContent = 'Login';
        submitBtn.textContent = 'Login';
        toggleBtn.textContent = "Don't have an account? Register";
    }
});

document.getElementById('authForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const message = document.getElementById('message');

    if (isRegister) {
        const fullName = document.getElementById('fullName').value;
        const email = document.getElementById('email').value;
        const phoneNumber = document.getElementById('phoneNumber').value;
        const userType = document.getElementById('userType').value;

        try {
            const response = await fetch('http://localhost:3000/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, fullName, email, phoneNumber, userType })
            });

            const data = await response.json();

            if (response.ok) {
                message.textContent = 'Registration successful! Please login.';
                message.style.background = '#d4edda';
                message.style.borderColor = '#28a745';
                setTimeout(() => {
                    document.getElementById('toggleBtn').click();
                }, 1500);
            } else {
                message.textContent = data.error || 'Registration failed';
                message.style.background = '#f8d7da';
                message.style.borderColor = '#dc3545';
            }
        } catch (error) {
            message.textContent = 'Error: ' + error.message;
            message.style.background = '#f8d7da';
            message.style.borderColor = '#dc3545';
        }
    } else {
        try {
            const response = await fetch('http://localhost:3000/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('user', JSON.stringify(data.user || data));
                window.location.href = 'index.html';
            } else {
                message.textContent = data.error || 'Login failed';
                message.style.background = '#f8d7da';
                message.style.borderColor = '#dc3545';
            }
        } catch (error) {
            message.textContent = 'Error: ' + error.message;
            message.style.background = '#f8d7da';
            message.style.borderColor = '#dc3545';
        }
    }
});

document.addEventListener('DOMContentLoaded', () => {

    const loginForm = document.getElementById('login-form');

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    const registerForm = document.getElementById('register-form');

    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            handleRegister(e, 'USER');
        });
    }

    const ownerRegisterForm = document.getElementById('owner-register-form');

    if (ownerRegisterForm) {
        ownerRegisterForm.addEventListener('submit', handleOwnerRegister);
    }

});


// =====================================================
// LOGIN
// =====================================================

async function handleLogin(e) {

    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    const errorDiv = document.getElementById('login-error');

    // Clear previous error
    if (errorDiv) {
        errorDiv.textContent = '';
    }

    console.log('🔥 LOGIN BUTTON CLICKED');
    console.log('📧 Login Email:', email);

    try {

        console.log('🔥 Sending login request...');
        console.log('🌐 Login API: http://localhost:5000/api/auth/login');

        const data = await apiFetch('/auth/login', {

            method: 'POST',

            body: JSON.stringify({
                email: email,
                password: password
            })

        });

        console.log('✅ LOGIN RESPONSE RECEIVED');
        console.log('👤 User:', data.user);

        // Save authentication information
        localStorage.setItem('token', data.token);

        localStorage.setItem('role', data.user.role);

        localStorage.setItem(
            'user',
            JSON.stringify(data.user)
        );

        console.log('✅ Token saved');
        console.log('✅ Role saved:', data.user.role);

        // Redirect to home page
        window.location.href = 'index.html';

    } catch (error) {

        console.error('❌ LOGIN ERROR:', error);

        if (errorDiv) {
            errorDiv.textContent = error.message;
        }

    }

}


// =====================================================
// USER REGISTRATION
// =====================================================

async function handleRegister(e, role) {

    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const password = document.getElementById('password').value;
    const confirm_password =
        document.getElementById('confirm_password').value;

    const errorDiv =
        document.getElementById('register-error');

    if (errorDiv) {
        errorDiv.textContent = '';
    }

    // Password confirmation
    if (password !== confirm_password) {

        if (errorDiv) {
            errorDiv.textContent =
                'Passwords do not match';
        }

        return;
    }

    try {

        console.log('🔥 USER REGISTRATION STARTED');

        const data = await apiFetch('/auth/register', {

            method: 'POST',

            body: JSON.stringify({

                name,
                email,
                phone,
                password,
                role

            })

        });

        console.log('✅ USER REGISTRATION SUCCESSFUL');

        alert(
            'Registration successful! Please login.'
        );

        window.location.href = 'login.html';

    } catch (error) {

        console.error(
            '❌ USER REGISTRATION ERROR:',
            error
        );

        if (errorDiv) {
            errorDiv.textContent = error.message;
        }

    }

}


// =====================================================
// OWNER REGISTRATION
// =====================================================

async function handleOwnerRegister(e) {

    e.preventDefault();

    const name =
        document.getElementById('name').value.trim();

    const email =
        document.getElementById('email').value.trim();

    const phone =
        document.getElementById('phone').value.trim();

    const password =
        document.getElementById('password').value;

    const confirm_password =
        document.getElementById('confirm_password').value;

    const id_document =
        document.getElementById('id_document').files[0];

    const errorDiv =
        document.getElementById('owner-register-error');

    if (errorDiv) {
        errorDiv.textContent = '';
    }

    // Password confirmation
    if (password !== confirm_password) {

        if (errorDiv) {
            errorDiv.textContent =
                'Passwords do not match';
        }

        return;
    }

    const formData = new FormData();

    formData.append('name', name);
    formData.append('email', email);
    formData.append('phone', phone);
    formData.append('password', password);
    formData.append('role', 'OWNER');

    if (id_document) {
        formData.append(
            'id_document',
            id_document
        );
    }

    try {

        console.log(
            '🔥 OWNER REGISTRATION STARTED'
        );

        const data = await apiFetch(
            '/auth/register-owner',
            {
                method: 'POST',
                body: formData
            }
        );

        console.log(
            '✅ OWNER REGISTRATION SUBMITTED'
        );

        alert(
            'Owner Registration submitted! Please wait for Admin approval.'
        );

        window.location.href = 'login.html';

    } catch (error) {

        console.error(
            '❌ OWNER REGISTRATION ERROR:',
            error
        );

        if (errorDiv) {
            errorDiv.textContent =
                error.message;
        }

    }

}
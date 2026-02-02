
/**
 auth.js
Handles User Login and Registration with Auto-Login functionality
 */

//registration logic..
const registerBtn = document.getElementById('registerBtn');
if (registerBtn) {
    registerBtn.addEventListener('click', async () => {
        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        // basic client-side validation
        if (!username || !email || !password) {
            return alert('Please fill in all fields');
        }

        try {
            const res = await fetch('/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password })
            });

            if (res.ok) {
                //sucess: now perform Auto-Login so we don't have to see login.html
                console.log('Registration successful, logging in...');
                await loginUser(email, password);
            } else {
                const data = await res.json();
                alert(data.msg || 'Registration failed. Email might already be in use.');
            }
        } catch (err) {
            console.error('Registration Error:', err);
            alert('Server error during registration.');
        }
    });
}

// login...
const loginBtn = document.getElementById('loginBtn');
if (loginBtn) {
    loginBtn.addEventListener('click', async () => {
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        if (!email || !password) {
            return alert('Please enter both email and password');
        }

        await loginUser(email, password);
    });
}

/**
 reusable login function
 sets the cookie and redirects to chat
 */
async function loginUser(email, password) {
    try {
        const res = await fetch('/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        if (res.ok) {
            //  backend sends a cookie (httpOnly), so the browser stores it automatically.
            // We just need to move the user to the chat page.
            window.location.href = '/chat.html';
        } else {
            const data = await res.json();
            alert(data.msg || 'Invalid credentials');
        }
    } catch (err) {
        console.error('Login Error:', err);
        alert('Server error during login.');
    }
}
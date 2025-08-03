// fitzone/auth/login.js

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const errorMessage = document.getElementById('error-message');
  const loadingSpinner = document.getElementById('loading-spinner');

  // Redirect if already logged in
  if (localStorage.getItem('token')) {
    redirectToDashboard();
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      errorMessage.textContent = '';
      loadingSpinner.style.display = 'block';

      const email = emailInput.value.trim();
      const password = passwordInput.value;

      try {
        if (!email || !password) {
          throw new Error('Please fill in all fields');
        }

        // Send login request
        const res = await fetch('http://localhost:5000/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || 'Login failed');
        }

        // Store token and user
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        redirectToDashboard();
      } catch (err) {
        errorMessage.textContent = err.message || 'Login failed';
        console.error('Login error:', err);
      } finally {
        loadingSpinner.style.display = 'none';
      }
    });
  }

  function redirectToDashboard() {
    window.location.href = 'dashboard.html';
  }
});

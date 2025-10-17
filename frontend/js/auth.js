// Authentication functionality
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const mobile = this.querySelector('input[name="mobile"]').value;
    const password = this.querySelector('input[name="password"]').value;
    
    simulateLogin(mobile, password);
});

document.getElementById('signupForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const name = this.querySelector('input[name="name"]').value;
    const mobile = this.querySelector('input[name="mobile"]').value;
    const email = this.querySelector('input[name="email"]').value;
    const userType = document.getElementById('userType').value;
    
    simulateSignup(name, mobile, email, userType);
});

function simulateLogin(mobile, password) {
    console.log('Login attempt:', { mobile, password });
    
    setTimeout(() => {
        alert('Login successful!');
        document.getElementById('loginModal').style.display = 'none';
        updateUIForLoggedInUser();
    }, 1000);
}

function simulateSignup(name, mobile, email, userType) {
    console.log('Signup attempt:', { name, mobile, email, userType });
    
    setTimeout(() => {
        alert('Account created successfully!');
        document.getElementById('signupModal').style.display = 'none';
    }, 1000);
}

function updateUIForLoggedInUser() {
    const navMenu = document.querySelector('.nav-menu');
    navMenu.innerHTML = `
        <a href="#home" class="nav-link">Home</a>
        <a href="#marketplace" class="nav-link">Marketplace</a>
        <a href="#dashboard" class="nav-link">Dashboard</a>
        <a href="#profile" class="nav-link">Profile</a>
        <button class="btn-logout" onclick="logout()">Logout</button>
    `;
}

function logout() {
    location.reload();
}
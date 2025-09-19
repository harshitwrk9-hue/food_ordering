// Global variables
let currentUser = null;
let menuItems = [];
let cart = [];
let orders = [];
let currentCategory = 'all';

// API Base URL
const API_BASE = 'http://localhost:8080/api';

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Check if user is logged in
    checkAuthStatus();
    
    // Load menu items from local JSON
    loadMenuItemsFromFile();
    
    // Setup event listeners
    setupEventListeners();
    
    // Load cart from localStorage
    loadCartFromStorage();
}

function setupEventListeners() {
    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Register form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
    
    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
}

// Render menu items on the page
function renderMenuItems() {
    const menuGrid = document.getElementById('menuGrid');
    if (!menuGrid) return;
    
    menuGrid.innerHTML = '';
    
    // Filter items based on current category
    const filteredItems = currentCategory === 'all' ? menuItems : menuItems.filter(item => item.category === currentCategory);
    
    if (filteredItems.length === 0) {
        menuGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-utensils"></i>
                <p>No items found in this category</p>
            </div>
        `;
        return;
    }
    
    filteredItems.forEach(item => {
        // Ensure image and available properties are defined
        const image = item.image || item.imageUrl || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjZjhmOWZhIi8+Cjx0ZXh0IHg9IjE1MCIgeT0iMTAwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkb21pbmFudC1iYXNlbGluZT0iY2VudHJhbCIgZmlsbD0iIzZjNzU3ZCIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjE0Ij4ke2l0ZW0ubmFtZX08L3RleHQ+Cjwvc3ZnPg==';
        const available = typeof item.available === 'undefined' || item.available;
        
        const menuItem = document.createElement('div');
        menuItem.className = 'menu-item fade-in';
        menuItem.innerHTML = `
            <img src="${image}" 
                 alt="${item.name}" 
                 loading="lazy"
                 onload="this.removeAttribute('data-loading')"
                 onerror="this.setAttribute('data-error', 'true'); this.removeAttribute('data-loading'); this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjZjhmOWZhIi8+Cjx0ZXh0IHg9IjE1MCIgeT0iMTAwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkb21pbmFudC1iYXNlbGluZT0iY2VudHJhbCIgZmlsbD0iIzZjNzU3ZCIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjE0Ij4ke2l0ZW0ubmFtZX08L3RleHQ+Cjwvc3ZnPg==';"
                 data-loading="true">
            <div class="menu-item-content">
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                <div class="menu-item-footer">
                    <span class="price">₹${item.price}</span>
                    ${available ? 
                        `<button class="add-to-cart" onclick="addToCart(${item.id})">Add to Cart</button>` :
                        `<button class="add-to-cart" disabled>Unavailable</button>`
                    }
                </div>
            </div>
        `;
        
        menuGrid.appendChild(menuItem);
    });
}

// Load menu items from local JSON file
function loadMenuItemsFromFile() {
    fetch('sample-menu.json')
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load sample menu data');
            }
            return response.json();
        })
        .then(data => {
            menuItems = data.menuItems;
            renderMenuItems();
        })
        .catch(error => {
            console.error('Error loading menu:', error);
            // Show mock menu items directly if JSON file fails
            menuItems = [
                { id: 1, name: "Veggie Burger", description: "Delicious veggie patty", price: 120, category: "lunch", imageUrl: "https://images.unsplash.com/photo-1541643600914-78b084683601" },
                { id: 2, name: "Classic Pizza", description: "Traditional cheese pizza", price: 250, category: "dinner", imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591" },
                { id: 3, name: "Fruit Smoothie", description: "Fresh blended fruits", price: 80, category: "beverages", imageUrl: "https://images.unsplash.com/photo-1504450758481-7338eba7524a" }
            ];
            renderMenuItems();
        });
}

// Authentication functions
function checkAuthStatus() {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');
    
    if (token && userData) {
        currentUser = JSON.parse(userData);
        updateAuthUI();
    }
}

function updateAuthUI() {
    const authButtons = document.querySelector('.auth-buttons');
    const userMenu = document.getElementById('userMenu');
    const userName = document.getElementById('userName');
    
    if (currentUser) {
        // Hide login/register buttons
        document.querySelector('.btn-login').style.display = 'none';
        document.querySelector('.btn-register').style.display = 'none';
        
        // Show user menu
        userMenu.style.display = 'flex';
        userName.textContent = currentUser.name;
    } else {
        // Show login/register buttons
        document.querySelector('.btn-login').style.display = 'inline-block';
        document.querySelector('.btn-register').style.display = 'inline-block';
        
        // Hide user menu
        userMenu.style.display = 'none';
    }
}

async function handleLogin(event) {
    event.preventDefault();
    
    if (!validateLoginForm()) {
        return;
    }
    
    const submitButton = event.target.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;
    
    // Show loading state
    submitButton.disabled = true;
    submitButton.innerHTML = '<div class="spinner-small"></div> Logging in...';
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const userType = document.querySelector('input[name="userType"]:checked')?.value || 'customer';
    
    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password, userType })
        });
        
        if (response.ok) {
            const data = await response.json();
            
            // Store auth data
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('userData', JSON.stringify(data.user));
            
            currentUser = data.user;
            updateAuthUI();
            closeModal('loginModal');
            
            // Clear form
            document.getElementById('loginForm').reset();
            
            // Load user-specific data
            loadUserOrders();
            
            showNotification('Login successful!', 'success');
        } else {
            const error = await response.text();
            showNotification(error || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification('Network error. Please check your connection and try again.', 'error');
    } finally {
        // Reset button state
        submitButton.disabled = false;
        submitButton.textContent = originalText;
    }
}

async function handleRegister(event) {
    event.preventDefault();
    
    if (!validateRegisterForm()) {
        return;
    }
    
    const submitButton = event.target.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;
    
    // Show loading state
    submitButton.disabled = true;
    submitButton.innerHTML = '<div class="spinner-small"></div> Creating Account...';
    
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const phone = document.getElementById('registerPhone').value.trim();
    const userType = document.querySelector('input[name="registerUserType"]:checked')?.value || 'customer';
    
    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password, phone, userType })
        });
        
        if (response.ok) {
            closeModal('registerModal');
            
            // Clear form
            document.getElementById('registerForm').reset();
            
            showNotification('Registration successful! Please login.', 'success');
            showLogin();
        } else {
            const error = await response.text();
            showNotification(error || 'Registration failed', 'error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showNotification('Network error. Please check your connection and try again.', 'error');
    } finally {
        // Reset button state
        submitButton.disabled = false;
        submitButton.textContent = originalText;
    }
}

function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    currentUser = null;
    cart = [];
    orders = [];
    
    updateAuthUI();
    updateCartUI();
    updateOrdersUI();
    
    showNotification('Logged out successfully', 'success');
}

// Menu functions
async function loadMenuItems() {
    const menuGrid = document.getElementById('menuGrid');
    showLoading(menuGrid, 'Loading menu items...');
    
    try {
        const response = await fetch(`${API_BASE}/menu/items`);
        if (response.ok) {
            menuItems = await response.json();
            displayMenuItems(menuItems);
        } else {
            throw new Error('Failed to load menu from server');
        }
    } catch (error) {
        console.error('Error loading menu:', error);
        // Use sample data as fallback
        menuItems = getSampleMenuItems();
        displayMenuItems(menuItems);
        showNotification('Using sample menu data. Server may be unavailable.', 'info');
    }
}

// Enhanced checkout with better error handling
async function checkout() {
    if (!currentUser) {
        showNotification('Please login to place an order', 'error');
        showLogin();
        return;
    }
    
    if (cart.length === 0) {
        showNotification('Your cart is empty', 'error');
        return;
    }
    
    const checkoutButton = document.querySelector('.checkout-btn');
    const originalText = checkoutButton.textContent;
    
    // Show loading state
    checkoutButton.disabled = true;
    checkoutButton.innerHTML = '<div class="spinner-small"></div> Processing Order...';
    
    try {
        const orderData = {
            userId: currentUser.id,
            items: cart.map(item => ({
                menuItemId: item.id,
                quantity: item.quantity,
                price: item.price
            })),
            totalAmount: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
        };
        
        const response = await fetch(`${API_BASE}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(orderData)
        });
        
        if (response.ok) {
            const order = await response.json();
            
            // Clear cart
            cart = [];
            updateCartUI();
            saveCartToStorage();
            toggleCart();
            
            // Reload orders
            loadUserOrders();
            
            showNotification('Order placed successfully!', 'success');
            
            // Scroll to orders section
            document.getElementById('orders').scrollIntoView({ behavior: 'smooth' });
        } else {
            const error = await response.text();
            showNotification(error || 'Failed to place order', 'error');
        }
    } catch (error) {
        console.error('Checkout error:', error);
        showNotification('Network error. Please check your connection and try again.', 'error');
    } finally {
        // Reset button state
        checkoutButton.disabled = false;
        checkoutButton.textContent = originalText;
    }
}

// Enhanced orders loading
async function loadUserOrders() {
    if (!currentUser) return;
    
    const ordersList = document.getElementById('ordersList');
    showLoading(ordersList, 'Loading your orders...');
    
    try {
        const response = await fetch(`${API_BASE}/orders/user/${currentUser.id}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });
        
        if (response.ok) {
            orders = await response.json();
            updateOrdersUI();
        } else {
            throw new Error('Failed to load orders from server');
        }
    } catch (error) {
        console.error('Error loading orders:', error);
        // Use sample orders for demo
        orders = getSampleOrders();
        updateOrdersUI();
        showNotification('Using sample order data. Server may be unavailable.', 'info');
    }
}

function getSampleOrders() {
    return [
        {
            id: 1,
            orderDate: new Date().toISOString(),
            status: 'CONFIRMED',
            totalAmount: 25.98,
            items: [
                { menuItem: { name: 'Classic Burger' }, quantity: 2, price: 12.99 }
            ]
        }
    ];
}

function updateOrdersUI() {
    const ordersList = document.getElementById('ordersList');
    if (!ordersList) return;
    
    if (!currentUser) {
        ordersList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-sign-in-alt"></i>
                <p>Please login to view your orders</p>
            </div>
        `;
        return;
    }
    
    if (orders.length === 0) {
        ordersList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-receipt"></i>
                <p>No orders found</p>
            </div>
        `;
        return;
    }
    
    ordersList.innerHTML = orders.map(order => `
        <div class="order-card fade-in">
            <div class="order-header">
                <div>
                    <h4>Order #${order.id}</h4>
                    <p>${new Date(order.orderDate).toLocaleDateString()}</p>
                </div>
                <span class="order-status status-${order.status.toLowerCase()}">${order.status}</span>
            </div>
            <div class="order-items">
                ${order.items.map(item => `
                    <div class="order-item">
                        <span>${item.menuItem.name} x${item.quantity}</span>
                        <span>₹${((item.price * item.quantity) / 100).toFixed(0)}</span>
                    </div>
                `).join('')}
            </div>
            <div class="order-total">
                 <strong>Total: ₹${(order.totalAmount / 100).toFixed(0)}</strong>
             </div>
        </div>
    `).join('');
}

// Modal functions
function showLogin() {
    document.getElementById('loginModal').style.display = 'block';
}

function showRegister() {
    document.getElementById('registerModal').style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Utility functions
function scrollToMenu() {
    document.getElementById('menu').scrollIntoView({ behavior: 'smooth' });
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    
    // Add styles if not already added
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 100px;
                right: 20px;
                padding: 1rem 1.5rem;
                border-radius: 5px;
                color: white;
                z-index: 1003;
                display: flex;
                align-items: center;
                gap: 1rem;
                animation: slideIn 0.3s ease-out;
            }
            .notification-success { background: #28a745; }
            .notification-error { background: #dc3545; }
            .notification-info { background: #17a2b8; }
            .notification button {
                background: none;
                border: none;
                color: white;
                font-size: 1.2rem;
                cursor: pointer;
            }
            @keyframes slideIn {
                from { transform: translateX(100%); }
                to { transform: translateX(0); }
            }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Handle scroll to show/hide navigation
let lastScrollTop = 0;
window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    if (scrollTop > lastScrollTop && scrollTop > 100) {
        // Scrolling down
        navbar.style.transform = 'translateY(-100%)';
    } else {
        // Scrolling up
        navbar.style.transform = 'translateY(0)';
    }
    
    lastScrollTop = scrollTop;
});

// Add loading state management
function showLoading(element, text = 'Loading...') {
    if (typeof element === 'string') {
        element = document.getElementById(element);
    }
    if (element) {
        element.innerHTML = `
            <div class="loading-state">
                <div class="spinner"></div>
                <p>${text}</p>
            </div>
        `;
    }
}

function hideLoading(element) {
    if (typeof element === 'string') {
        element = document.getElementById(element);
    }
    if (element && element.querySelector('.loading-state')) {
        element.querySelector('.loading-state').remove();
    }
}

// Enhanced form validation
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePhone(phone) {
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    return phoneRegex.test(phone);
}

function validatePassword(password) {
    return password.length >= 6;
}

function showFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    
    // Remove existing error
    const existingError = field.parentElement.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
    
    // Add error styling
    field.classList.add('error');
    
    // Add error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    field.parentElement.appendChild(errorDiv);
}

function clearFieldError(fieldId) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    
    field.classList.remove('error');
    const errorDiv = field.parentElement.querySelector('.field-error');
    if (errorDiv) {
        errorDiv.remove();
    }
}

function validateLoginForm() {
    let isValid = true;
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    // Clear previous errors
    clearFieldError('loginEmail');
    clearFieldError('loginPassword');
    
    if (!email) {
        showFieldError('loginEmail', 'Email is required');
        isValid = false;
    } else if (!validateEmail(email)) {
        showFieldError('loginEmail', 'Please enter a valid email');
        isValid = false;
    }
    
    if (!password) {
        showFieldError('loginPassword', 'Password is required');
        isValid = false;
    }
    
    return isValid;
}

function validateRegisterForm() {
    let isValid = true;
    
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const phone = document.getElementById('registerPhone').value.trim();
    
    // Clear previous errors
    clearFieldError('registerName');
    clearFieldError('registerEmail');
    clearFieldError('registerPassword');
    clearFieldError('registerPhone');
    
    if (!name) {
        showFieldError('registerName', 'Name is required');
        isValid = false;
    }
    
    if (!email) {
        showFieldError('registerEmail', 'Email is required');
        isValid = false;
    } else if (!validateEmail(email)) {
        showFieldError('registerEmail', 'Please enter a valid email');
        isValid = false;
    }
    
    if (!password) {
        showFieldError('registerPassword', 'Password is required');
        isValid = false;
    } else if (!validatePassword(password)) {
        showFieldError('registerPassword', 'Password must be at least 6 characters');
        isValid = false;
    }
    
    if (!phone) {
        showFieldError('registerPhone', 'Phone number is required');
        isValid = false;
    } else if (!validatePhone(phone)) {
        showFieldError('registerPhone', 'Please enter a valid phone number');
        isValid = false;
    }
    
    return isValid;
}

function getSampleMenuItems() {
    return [
        {
            id: 1,
            name: 'Classic Burger',
            description: 'Juicy beef patty with lettuce, tomato, and cheese',
            price: 1099,
            category: 'lunch',
            image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80',
            available: true
        },
        {
            id: 2,
            name: 'Pancakes',
            description: 'Fluffy pancakes with maple syrup and butter',
            price: 749,
            category: 'breakfast',
            image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80',
            available: true
        },
        {
            id: 3,
            name: 'Caesar Salad',
            description: 'Fresh romaine lettuce with caesar dressing and croutons',
            price: 849,
            category: 'lunch',
            image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80',
            available: true
        },
        {
            id: 4,
            name: 'Grilled Salmon',
            description: 'Fresh salmon with herbs and lemon',
            price: 1599,
            category: 'dinner',
            image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80',
            available: true
        },
        {
            id: 5,
            name: 'Coffee',
            description: 'Freshly brewed coffee',
            price: 349,
            category: 'beverages',
            image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80',
            available: true
        },
        {
            id: 6,
            name: 'Chicken Sandwich',
            description: 'Grilled chicken breast with avocado and bacon',
            price: 999,
            category: 'lunch',
            image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80',
            available: true
        },
        {
            id: 7,
            name: 'Masala Dosa',
            description: 'Crispy South Indian crepe with spiced potato filling',
            price: 299,
            category: 'breakfast',
            image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80',
            available: true
        },
        {
            id: 8,
            name: 'Butter Chicken',
            description: 'Tender chicken in rich tomato and cream sauce',
            price: 1299,
            category: 'dinner',
            image: 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80',
            available: true
        },
        {
            id: 9,
            name: 'Masala Chai',
            description: 'Traditional Indian spiced tea with milk',
            price: 149,
            category: 'beverages',
            image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80',
            available: true
        },
        {
            id: 10,
            name: 'Biryani',
            description: 'Aromatic basmati rice with spiced chicken and herbs',
            price: 1199,
            category: 'dinner',
            image: 'https://images.unsplash.com/photo-1563379091339-03246963d96c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80',
            available: true
        }
    ];
}

function displayMenuItems(items) {
    const menuGrid = document.getElementById('menuGrid');
    if (!menuGrid) return;
    
    // Filter items based on current category
    const filteredItems = currentCategory === 'all' ? items : items.filter(item => item.category === currentCategory);
    
    if (filteredItems.length === 0) {
        menuGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-utensils"></i>
                <p>No items found in this category</p>
            </div>
        `;
        return;
    }
    
    menuGrid.innerHTML = filteredItems.map(item => `
        <div class="menu-item fade-in">
            <img src="${item.image}" 
                 alt="${item.name}" 
                 loading="lazy"
                 onload="this.removeAttribute('data-loading')"
                 onerror="this.setAttribute('data-error', 'true'); this.removeAttribute('data-loading'); this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjZjhmOWZhIi8+Cjx0ZXh0IHg9IjE1MCIgeT0iMTAwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkb21pbmFudC1iYXNlbGluZT0iY2VudHJhbCIgZmlsbD0iIzZjNzU3ZCIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjE0Ij4ke2l0ZW0ubmFtZX08L3RleHQ+Cjwvc3ZnPg=='"
                 data-loading="true">
            <div class="menu-item-content">
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                <div class="menu-item-footer">
                    <span class="price">₹${(item.price / 100).toFixed(0)}</span>
                    ${item.available ? 
                        `<button class="add-to-cart" onclick="addToCart(${item.id})">Add to Cart</button>` :
                        `<button class="add-to-cart" disabled>Unavailable</button>`
                    }
                </div>
            </div>
        </div>
    `).join('');
}

function filterMenu(category) {
    currentCategory = category;
    
    // Update active tab
    document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
    
    // Find the clicked button and make it active
    const clickedButton = document.querySelector(`[onclick="filterMenu('${category}')"]`);
    if (clickedButton) {
        clickedButton.classList.add('active');
    }
    
    // Display filtered items
    renderMenuItems();
}

// Cart functions
function addToCart(itemId) {
    const item = menuItems.find(item => item.id === itemId);
    if (!item) return;
    
    const existingItem = cart.find(cartItem => cartItem.id === itemId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...item, quantity: 1 });
    }
    
    updateCartUI();
    saveCartToStorage();
    showNotification(`${item.name} added to cart!`, 'success');
}

function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    updateCartUI();
    saveCartToStorage();
}

function updateQuantity(itemId, change) {
    const item = cart.find(cartItem => cartItem.id === itemId);
    if (!item) return;
    
    item.quantity += change;
    
    if (item.quantity <= 0) {
        removeFromCart(itemId);
    } else {
        updateCartUI();
        saveCartToStorage();
    }
}

function updateCartUI() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    // Update cart items
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-shopping-cart"></i>
                <p>Your cart is empty</p>
            </div>
        `;
        cartTotal.textContent = '0.00';
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/60x60?text=${encodeURIComponent(item.name)}'">
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
                <div class="cart-item-price">₹${((item.price * item.quantity) / 100).toFixed(0)}</div>
            </div>
            <button class="close-cart" onclick="removeFromCart(${item.id})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
    
    // Update total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = (total / 100).toFixed(0);
}

function toggleCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    const cartOverlay = document.getElementById('cartOverlay');
    
    cartSidebar.classList.toggle('open');
    cartOverlay.classList.toggle('active');
}

function saveCartToStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCartFromStorage() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartUI();
    }
}

// Mobile menu toggle function
function toggleMobileMenu() {
    const navbar = document.querySelector('.navbar');
    navbar.classList.toggle('mobile-open');
}

// Enhanced scroll to section function
function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        element.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
        
        // Close mobile menu if open
        const navbar = document.querySelector('.navbar');
        navbar.classList.remove('mobile-open');
        
        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        const activeLink = document.querySelector(`[href="#${sectionId}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }
    }
}

// Close mobile menu when clicking outside
document.addEventListener('click', function(event) {
    const navbar = document.querySelector('.navbar');
    const mobileToggle = document.querySelector('.mobile-menu-toggle');
    
    if (mobileToggle && !navbar.contains(event.target) && !mobileToggle.contains(event.target)) {
        navbar.classList.remove('mobile-open');
    }
});

// Handle window resize
window.addEventListener('resize', function() {
    const navbar = document.querySelector('.navbar');
    if (window.innerWidth > 768) {
        navbar.classList.remove('mobile-open');
    }
});

// Enhanced navigation functionality
function initializeNavigation() {
    // Add click handlers to navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            scrollToSection(targetId);
        });
    });
    
    // Add active class to current section on scroll
    window.addEventListener('scroll', updateActiveNavLink);
}

function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPos = window.scrollY + 100;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        
        if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
            });
            const activeLink = document.querySelector(`[href="#${sectionId}"]`);
            if (activeLink) {
                activeLink.classList.add('active');
            }
        }
    });
}

// Initialize navigation when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
});
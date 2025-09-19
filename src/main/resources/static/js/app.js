// Global variables
let currentUser = null;
let authToken = localStorage.getItem('authToken');
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentSection = 'home';
let menuItems = [];
let categories = [];
let orders = [];

// API Configuration
const API_BASE_URL = 'http://localhost:8080/api';

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize application
function initializeApp() {
    setupEventListeners();
    checkAuthStatus();
    updateCartUI();
    loadInitialData();
    initializeFormValidation();
    showSection('home');
}

// Setup event listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', handleNavigation);
    });

    // Enhanced Mobile menu toggle with animations
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navAuth = document.querySelector('.nav-auth');
    const navUser = document.querySelector('.nav-user');
    
    if (navToggle) {
        navToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMobileMenu();
        });
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
                closeMobileMenu();
            }
        });
        
        // Close mobile menu on window resize if screen becomes large
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) {
                closeMobileMenu();
            }
        });
    }
    
    function toggleMobileMenu() {
        const isActive = navToggle.classList.contains('active');
        
        if (isActive) {
            closeMobileMenu();
        } else {
            openMobileMenu();
        }
    }
    
    function openMobileMenu() {
        navToggle.classList.add('active');
        navMenu.classList.add('active');
        if (navAuth) navAuth.classList.add('active');
        if (navUser) navUser.classList.add('active');
        
        // Add overlay
        const overlay = document.createElement('div');
        overlay.className = 'mobile-menu-overlay';
        overlay.addEventListener('click', closeMobileMenu);
        document.body.appendChild(overlay);
        
        // Prevent body scroll
        document.body.style.overflow = 'hidden';
        
        // Animate menu items
        const menuItems = navMenu.querySelectorAll('.nav-link');
        menuItems.forEach((item, index) => {
            item.style.animationDelay = `${index * 0.1}s`;
            item.classList.add('menu-item-animate');
        });
    }
    
    function closeMobileMenu() {
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
        if (navAuth) navAuth.classList.remove('active');
        if (navUser) navUser.classList.remove('active');
        
        // Remove overlay
        const overlay = document.querySelector('.mobile-menu-overlay');
        if (overlay) {
            overlay.remove();
        }
        
        // Restore body scroll
        document.body.style.overflow = '';
        
        // Remove animation classes
        const menuItems = navMenu.querySelectorAll('.nav-link');
        menuItems.forEach(item => {
            item.classList.remove('menu-item-animate');
            item.style.animationDelay = '';
        });
    }

    // User dropdown
    const userBtn = document.querySelector('.user-btn');
    const dropdownMenu = document.querySelector('.dropdown-menu');
    if (userBtn && dropdownMenu) {
        userBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdownMenu.classList.toggle('show');
        });

        document.addEventListener('click', () => {
            dropdownMenu.classList.remove('show');
        });
    }

    // Modal close buttons
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', closeModal);
    });

    // Modal background click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
    });

    // Auth forms
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    // Menu filters and search
    const menuSearch = document.getElementById('menuSearch');
    if (menuSearch) {
        menuSearch.addEventListener('input', debounce(filterMenu, 300));
    }

    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterMenu);
    }

    const sortBy = document.getElementById('sortBy');
    if (sortBy) {
        sortBy.addEventListener('change', filterMenu);
    }

    // Dietary filters
    document.querySelectorAll('.dietary-filter').forEach(checkbox => {
        checkbox.addEventListener('change', filterMenu);
    });

    // Order filters
    document.querySelectorAll('.order-filter').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.order-filter').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            filterOrders(e.target.dataset.status);
        });
    });

    // Admin tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tabId = e.target.dataset.tab;
            showAdminTab(tabId);
        });
    });

    // Checkout form
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', handleCheckout);
    }
}

// Navigation handler
function handleNavigation(e) {
    e.preventDefault();
    const section = e.target.dataset.section || e.target.closest('[data-section]').dataset.section;
    
    if (section === 'admin' && (!currentUser || currentUser.role !== 'ADMIN')) {
        showToast('Access denied. Admin privileges required.', 'error');
        return;
    }
    
    showSection(section);
}

// Show section
function showSection(sectionName) {
    // Update navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    const activeLink = document.querySelector(`[data-section="${sectionName}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }

    // Update sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
        currentSection = sectionName;
    }

    // Load section-specific data
    switch (sectionName) {
        case 'menu':
            loadMenu();
            break;
        case 'orders':
            loadOrders();
            break;
        case 'admin':
            loadAdminData();
            break;
    }

    // Close mobile menu
    const navMenu = document.querySelector('.nav-menu');
    const navToggle = document.querySelector('.nav-toggle');
    if (navMenu && navToggle) {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
    }
}

// Authentication functions
function checkAuthStatus() {
    if (authToken) {
        validateToken();
    } else {
        updateAuthUI(false);
    }
}

async function validateToken() {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/validate-token`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            const result = await response.json();
            if (result.success) {
                currentUser = result.user || { username: result.username };
                updateAuthUI(true);
                // Load cart from backend after token validation
                await loadCartFromBackend();
            } else {
                logout();
            }
        } else {
            logout();
        }
    } catch (error) {
        console.error('Token validation failed:', error);
        logout();
    }
}

async function handleLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const loginData = {
        username: formData.get('username'),
        password: formData.get('password')
    };

    try {
        showLoading(true);
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(loginData)
        });

        const result = await response.json();

        if (response.ok && result.success) {
            authToken = result.token;
            currentUser = result.user || { username: loginData.username };
            localStorage.setItem('authToken', authToken);
            updateAuthUI(true);
            closeModal();
            showToast('Login successful!', 'success');
            // Sync cart after login
            await syncCartWithBackend();
        } else {
            showToast(result.message || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showToast('Login failed. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const registerData = {
        username: formData.get('username'),
        email: formData.get('email'),
        password: formData.get('password'),
        fullName: formData.get('fullName'),
        phoneNumber: formData.get('phoneNumber')
    };

    // Validate password confirmation
    const confirmPassword = formData.get('confirmPassword');
    if (registerData.password !== confirmPassword) {
        showToast('Passwords do not match', 'error');
        return;
    }

    try {
        showLoading(true);
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(registerData)
        });

        const result = await response.json();

        if (response.ok && result.success) {
            showToast('Registration successful! Please login.', 'success');
            closeModal();
            showModal('loginModal');
        } else {
            showToast(result.message || 'Registration failed', 'error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showToast('Registration failed. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

function logout() {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    cart = [];
    localStorage.removeItem('cart');
    updateAuthUI(false);
    updateCartUI();
    showSection('home');
    showToast('Logged out successfully', 'success');
}

function updateAuthUI(isAuthenticated) {
    const authButtons = document.querySelector('.auth-buttons');
    const userDropdown = document.querySelector('.user-dropdown');
    const adminNav = document.querySelector('[data-section="admin"]');

    if (isAuthenticated && currentUser) {
        if (authButtons) authButtons.style.display = 'none';
        if (userDropdown) {
            userDropdown.style.display = 'block';
            const userName = userDropdown.querySelector('.user-name');
            if (userName) userName.textContent = currentUser.fullName || currentUser.username;
        }
        if (adminNav) {
            adminNav.style.display = currentUser.role === 'ADMIN' ? 'block' : 'none';
        }
    } else {
        if (authButtons) authButtons.style.display = 'flex';
        if (userDropdown) userDropdown.style.display = 'none';
        if (adminNav) adminNav.style.display = 'none';
    }
}

// Menu functions
async function loadMenu() {
    try {
        showLoading(true);
        
        // Load categories
        const categoriesResponse = await fetch(`${API_BASE_URL}/menu/categories`);
        if (categoriesResponse.ok) {
            categories = await categoriesResponse.json();
            populateCategoryFilter();
        }

        // Load menu items
        const menuResponse = await fetch(`${API_BASE_URL}/menu/items`);
        if (menuResponse.ok) {
            const result = await menuResponse.json();
            menuItems = result.items || result;
            displayMenuItems(menuItems);
        }
    } catch (error) {
        console.error('Error loading menu:', error);
        showToast('Failed to load menu', 'error');
    } finally {
        showLoading(false);
    }
}

function populateCategoryFilter() {
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter && categories) {
        categoryFilter.innerHTML = '<option value="">All Categories</option>';
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            categoryFilter.appendChild(option);
        });
    }
}

function displayMenuItems(items) {
    const menuGrid = document.querySelector('.menu-grid');
    if (!menuGrid) return;

    if (items.length === 0) {
        menuGrid.innerHTML = '<div class="text-center"><p>No menu items found.</p></div>';
        return;
    }

    menuGrid.innerHTML = items.map(item => `
        <div class="menu-item" onclick="showItemDetails(${item.id})">
            <div class="menu-item-image">
                <i class="fas fa-utensils"></i>
            </div>
            <div class="menu-item-content">
                <div class="menu-item-header">
                    <h4 class="menu-item-name">${item.name}</h4>
                    <span class="menu-item-price">$${item.price.toFixed(2)}</span>
                </div>
                <p class="menu-item-description">${item.description}</p>
                <div class="menu-item-meta">
                    <span><i class="fas fa-clock"></i> ${item.preparationTime} min</span>
                    <span><i class="fas fa-fire"></i> ${item.calories} cal</span>
                </div>
                ${item.isVegetarian || item.isVegan || item.isGlutenFree ? `
                    <div class="dietary-badges">
                        ${item.isVegetarian ? '<span class="dietary-badge">Vegetarian</span>' : ''}
                        ${item.isVegan ? '<span class="dietary-badge">Vegan</span>' : ''}
                        ${item.isGlutenFree ? '<span class="dietary-badge">Gluten-Free</span>' : ''}
                    </div>
                ` : ''}
                <div class="menu-item-actions">
                    <div class="quantity-selector">
                        <button class="quantity-btn" onclick="event.stopPropagation(); changeQuantity(${item.id}, -1)">-</button>
                        <input type="number" class="quantity-input" id="qty-${item.id}" value="1" min="1" readonly>
                        <button class="quantity-btn" onclick="event.stopPropagation(); changeQuantity(${item.id}, 1)">+</button>
                    </div>
                    <button class="btn btn-primary" onclick="event.stopPropagation(); addToCart(${item.id})">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function filterMenu() {
    const searchTerm = document.getElementById('menuSearch')?.value.toLowerCase() || '';
    const categoryId = document.getElementById('categoryFilter')?.value || '';
    const sortBy = document.getElementById('sortBy')?.value || 'name';
    
    const dietaryFilters = {
        vegetarian: document.getElementById('vegetarianFilter')?.checked || false,
        vegan: document.getElementById('veganFilter')?.checked || false,
        glutenFree: document.getElementById('glutenFreeFilter')?.checked || false
    };

    // Add loading state
    const menuGrid = document.querySelector('.menu-grid');
    if (menuGrid) {
        menuGrid.classList.add('filtering');
        
        // Add shimmer effect to existing items
        const existingItems = menuGrid.querySelectorAll('.menu-item');
        existingItems.forEach(item => {
            item.style.opacity = '0.5';
            item.style.transform = 'scale(0.95)';
        });
    }

    // Simulate processing time for smooth animation
    setTimeout(() => {
        let filteredItems = menuItems.filter(item => {
            // Search filter with highlighting
            const matchesSearch = item.name.toLowerCase().includes(searchTerm) ||
                                item.description.toLowerCase().includes(searchTerm);
            
            // Category filter
            const matchesCategory = !categoryId || item.categoryId.toString() === categoryId;
            
            // Dietary filters
            const matchesDietary = (!dietaryFilters.vegetarian || item.isVegetarian) &&
                                  (!dietaryFilters.vegan || item.isVegan) &&
                                  (!dietaryFilters.glutenFree || item.isGlutenFree);
            
            return matchesSearch && matchesCategory && matchesDietary;
        });

        // Sort items
        filteredItems.sort((a, b) => {
            switch (sortBy) {
                case 'price-low':
                    return a.price - b.price;
                case 'price-high':
                    return b.price - a.price;
                case 'name':
                default:
                    return a.name.localeCompare(b.name);
            }
        });

        // Display with animation
        displayMenuItemsAnimated(filteredItems, searchTerm);
        
        // Update results count
        updateResultsCount(filteredItems.length, menuItems.length);
        
        // Remove loading state
        if (menuGrid) {
            menuGrid.classList.remove('filtering');
        }
    }, 150);
}

function displayMenuItemsAnimated(items, searchTerm = '') {
    const menuGrid = document.querySelector('.menu-grid');
    if (!menuGrid) return;

    // Fade out existing items
    const existingItems = menuGrid.querySelectorAll('.menu-item');
    existingItems.forEach((item, index) => {
        setTimeout(() => {
            item.style.opacity = '0';
            item.style.transform = 'translateY(-20px) scale(0.9)';
        }, index * 20);
    });

    // Clear and populate with new items after animation
    setTimeout(() => {
        menuGrid.innerHTML = '';
        
        if (items.length === 0) {
            menuGrid.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-search"></i>
                    <h3>No items found</h3>
                    <p>Try adjusting your search or filters</p>
                </div>
            `;
            return;
        }

        items.forEach((item, index) => {
            const menuItem = createMenuItemElement(item, searchTerm);
            menuGrid.appendChild(menuItem);
            
            // Animate in with stagger
            setTimeout(() => {
                menuItem.style.opacity = '1';
                menuItem.style.transform = 'translateY(0) scale(1)';
            }, index * 50);
        });
    }, existingItems.length * 20 + 100);
}

function createMenuItemElement(item, searchTerm = '') {
    const menuItem = document.createElement('div');
    menuItem.className = 'menu-item';
    menuItem.style.opacity = '0';
    menuItem.style.transform = 'translateY(20px) scale(0.9)';
    menuItem.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
    
    // Highlight search terms
    const highlightedName = highlightSearchTerm(item.name, searchTerm);
    const highlightedDescription = highlightSearchTerm(item.description, searchTerm);
    
    menuItem.innerHTML = `
        <div class="menu-item-image">
            <img src="${item.imageUrl || '/images/placeholder-food.jpg'}" alt="${item.name}" loading="lazy">
            <div class="item-overlay">
                <button class="quick-add-btn" onclick="addToCart(${item.id}, 1)" title="Quick Add">
                    <i class="fas fa-plus"></i>
                </button>
                <button class="view-details-btn" onclick="showItemDetails(${item.id})" title="View Details">
                    <i class="fas fa-eye"></i>
                </button>
            </div>
        </div>
        <div class="menu-item-content">
            <div class="menu-item-header">
                <h3 class="menu-item-name">${highlightedName}</h3>
                <div class="menu-item-badges">
                    ${item.isVegetarian ? '<span class="badge vegetarian">V</span>' : ''}
                    ${item.isVegan ? '<span class="badge vegan">VG</span>' : ''}
                    ${item.isGlutenFree ? '<span class="badge gluten-free">GF</span>' : ''}
                </div>
            </div>
            <p class="menu-item-description">${highlightedDescription}</p>
            <div class="menu-item-meta">
                <span class="menu-item-price">$${item.price.toFixed(2)}</span>
                <span class="menu-item-calories">${item.calories} cal</span>
                <span class="menu-item-time">${item.preparationTime} min</span>
            </div>
        </div>
    `;
    
    return menuItem;
}

function highlightSearchTerm(text, searchTerm) {
    if (!searchTerm) return text;
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.replace(regex, '<mark class="search-highlight">$1</mark>');
}

function updateResultsCount(filtered, total) {
    let resultsCount = document.querySelector('.results-count');
    if (!resultsCount) {
        resultsCount = document.createElement('div');
        resultsCount.className = 'results-count';
        const menuHeader = document.querySelector('.menu-header');
        if (menuHeader) {
            menuHeader.appendChild(resultsCount);
        }
    }
    
    resultsCount.innerHTML = `
        <span class="count-text">
            Showing ${filtered} of ${total} items
            ${filtered !== total ? '<i class="fas fa-filter"></i>' : ''}
        </span>
    `;
    
    // Animate count update
    resultsCount.style.transform = 'scale(1.1)';
    setTimeout(() => {
        resultsCount.style.transform = 'scale(1)';
    }, 200);
}

function showItemDetails(itemId) {
    const item = menuItems.find(i => i.id === itemId);
    if (!item) return;

    const modal = document.getElementById('itemModal');
    if (!modal) return;

    // Populate modal with item details
    modal.querySelector('.modal-title').textContent = item.name;
    modal.querySelector('.item-description').textContent = item.description;
    modal.querySelector('.item-price').textContent = `$${item.price.toFixed(2)}`;
    modal.querySelector('.item-calories').textContent = `${item.calories} calories`;
    modal.querySelector('.item-prep-time').textContent = `${item.preparationTime} minutes`;
    
    // Set quantity and add to cart button
    const quantityInput = modal.querySelector('.item-quantity');
    const addButton = modal.querySelector('.add-to-cart-btn');
    
    quantityInput.value = 1;
    addButton.onclick = () => {
        addToCart(itemId, parseInt(quantityInput.value));
        closeModal();
    };

    showModal('itemModal');
}

function changeQuantity(itemId, change) {
    const input = document.getElementById(`qty-${itemId}`);
    if (input) {
        const currentValue = parseInt(input.value);
        const newValue = Math.max(1, currentValue + change);
        input.value = newValue;
    }
}

// Enhanced Cart functions with animations
function addToCart(itemId, quantity = null) {
    if (!currentUser) {
        showToast('Please login to add items to cart', 'warning');
        showModal('loginModal');
        return;
    }

    const item = menuItems.find(i => i.id === itemId);
    if (!item) return;

    const qty = quantity || parseInt(document.getElementById(`qty-${itemId}`)?.value) || 1;
    
    // Show add to cart animation
    showAddToCartAnimation(itemId);
    
    // Use synchronized version for logged-in users
    addToCartWithSync(itemId, qty);
}

function showAddToCartAnimation(itemId) {
    // Find the item element
    const itemElement = document.querySelector(`[data-item-id="${itemId}"]`) || 
                       document.querySelector('.menu-item:hover') ||
                       document.querySelector('.menu-item');
    
    if (!itemElement) return;

    // Create floating animation element
    const floatingItem = document.createElement('div');
    floatingItem.className = 'cart-float-animation';
    floatingItem.innerHTML = '<i class="fas fa-plus"></i>';
    
    // Position it at the item
    const itemRect = itemElement.getBoundingClientRect();
    floatingItem.style.left = itemRect.left + itemRect.width / 2 + 'px';
    floatingItem.style.top = itemRect.top + itemRect.height / 2 + 'px';
    
    document.body.appendChild(floatingItem);
    
    // Find cart icon
    const cartIcon = document.querySelector('.nav-link[data-section="cart"]');
    if (cartIcon) {
        const cartRect = cartIcon.getBoundingClientRect();
        
        // Animate to cart
        setTimeout(() => {
            floatingItem.style.left = cartRect.left + cartRect.width / 2 + 'px';
            floatingItem.style.top = cartRect.top + cartRect.height / 2 + 'px';
            floatingItem.style.transform = 'scale(0.5)';
            floatingItem.style.opacity = '0';
        }, 50);
        
        // Remove element and show cart bounce
        setTimeout(() => {
            floatingItem.remove();
            cartIcon.classList.add('cart-bounce');
            setTimeout(() => cartIcon.classList.remove('cart-bounce'), 600);
        }, 800);
    } else {
        // Fallback - just fade out
        setTimeout(() => {
            floatingItem.style.opacity = '0';
            floatingItem.style.transform = 'scale(0) translateY(-50px)';
        }, 50);
        setTimeout(() => floatingItem.remove(), 500);
    }
}

function removeFromCart(itemId) {
    // Show removal animation
    const cartItem = document.querySelector(`[data-cart-item-id="${itemId}"]`);
    if (cartItem) {
        cartItem.classList.add('removing');
        setTimeout(() => {
            if (currentUser) {
                removeFromCartWithSync(itemId);
                displayCartItems();
            } else {
                // Fallback for non-logged-in users
                cart = cart.filter(item => item.id !== itemId);
                localStorage.setItem('cart', JSON.stringify(cart));
                updateCartUI();
                displayCartItems();
            }
        }, 300);
    } else {
        if (currentUser) {
            removeFromCartWithSync(itemId);
            displayCartItems();
        } else {
            // Fallback for non-logged-in users
            cart = cart.filter(item => item.id !== itemId);
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartUI();
            displayCartItems();
        }
    }
}

function updateCartQuantity(itemId, quantity) {
    // Add quantity change animation
    const quantityElement = document.querySelector(`[data-quantity-id="${itemId}"]`);
    if (quantityElement) {
        quantityElement.classList.add('quantity-updating');
        setTimeout(() => quantityElement.classList.remove('quantity-updating'), 300);
    }

    if (currentUser) {
        updateCartQuantityWithSync(itemId, quantity);
        displayCartItems();
        return;
    }
    
    // Fallback for non-logged-in users
    const item = cart.find(cartItem => cartItem.id === itemId);
    if (item) {
        if (quantity <= 0) {
            removeFromCart(itemId);
        } else {
            item.quantity = quantity;
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartUI();
            displayCartItems();
        }
    }
}

function updateCartUI() {
    const cartCount = document.querySelector('.cart-count');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    if (cartCount) {
        const previousCount = parseInt(cartCount.textContent) || 0;
        cartCount.textContent = totalItems;
        cartCount.style.display = totalItems > 0 ? 'block' : 'none';
        
        // Animate count change
        if (totalItems !== previousCount) {
            cartCount.classList.add('count-updated');
            setTimeout(() => cartCount.classList.remove('count-updated'), 300);
        }
    }

    if (currentSection === 'cart') {
        displayCartItems();
    }
}

function displayCartItems() {
    const cartItems = document.querySelector('.cart-items');
    const cartSummary = document.querySelector('.cart-summary');
    
    if (!cartItems || !cartSummary) return;

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <div class="empty-cart-icon">
                    <i class="fas fa-shopping-cart"></i>
                </div>
                <h3>Your cart is empty</h3>
                <p>Add some delicious items to get started!</p>
                <button class="btn btn-primary" onclick="showSection('menu')">
                    <i class="fas fa-utensils"></i>
                    Browse Menu
                </button>
            </div>
        `;
        cartSummary.innerHTML = '';
        return;
    }

    // Display cart items with animations
    cartItems.innerHTML = cart.map((item, index) => `
        <div class="cart-item" data-cart-item-id="${item.id}" style="animation-delay: ${index * 0.1}s">
            <div class="cart-item-image">
                <img src="${item.imageUrl || '/images/placeholder-food.jpg'}" alt="${item.name}" loading="lazy">
            </div>
            <div class="cart-item-details">
                <h4 class="cart-item-name">${item.name}</h4>
                <p class="cart-item-price">$${item.price.toFixed(2)} each</p>
                <div class="cart-item-meta">
                    <span class="item-calories">${item.calories} cal</span>
                    <span class="item-time">${item.preparationTime} min</span>
                </div>
            </div>
            <div class="cart-item-actions">
                <div class="quantity-selector">
                    <button class="quantity-btn decrease" onclick="updateCartQuantity(${item.id}, ${item.quantity - 1})" 
                            ${item.quantity <= 1 ? 'disabled' : ''}>
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="quantity-display" data-quantity-id="${item.id}">${item.quantity}</span>
                    <button class="quantity-btn increase" onclick="updateCartQuantity(${item.id}, ${item.quantity + 1})">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                <div class="item-total">$${(item.price * item.quantity).toFixed(2)}</div>
                <button class="remove-btn" onclick="removeFromCart(${item.id})" title="Remove item">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>`).join('');

    // Update cart summary with animation
    updateCartSummary();
}

function updateCartSummary() {
    const cartSummary = document.querySelector('.cart-summary');
    if (!cartSummary) return;

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.08; // 8% tax
    const deliveryFee = subtotal > 25 ? 0 : 3.99;
    const total = subtotal + tax + deliveryFee;

    cartSummary.innerHTML = `
        <div class="summary-card">
            <h3>Order Summary</h3>
            <div class="summary-line">
                <span>Subtotal</span>
                <span class="amount">$${subtotal.toFixed(2)}</span>
            </div>
            <div class="summary-line">
                <span>Tax</span>
                <span class="amount">$${tax.toFixed(2)}</span>
            </div>
            <div class="summary-line">
                <span>Delivery Fee</span>
                <span class="amount ${deliveryFee === 0 ? 'free' : ''}">
                    ${deliveryFee === 0 ? 'FREE' : '$' + deliveryFee.toFixed(2)}
                </span>
            </div>
            ${deliveryFee > 0 ? `
                <div class="free-delivery-notice">
                    <i class="fas fa-info-circle"></i>
                    Free delivery on orders over $25
                </div>
            ` : ''}
            <div class="summary-line total">
                <span>Total</span>
                <span class="amount">$${total.toFixed(2)}</span>
            </div>
            <button class="btn btn-primary checkout-btn" onclick="proceedToCheckout()">
                <i class="fas fa-credit-card"></i>
                Proceed to Checkout
            </button>
        </div>
    `;
}
                    <input type="number" class="quantity-input" value="${item.quantity}" readonly>
                    <button class="quantity-btn" onclick="updateCartQuantity(${item.id}, ${item.quantity + 1})">+</button>
                </div>
                <button class="btn btn-error btn-small" onclick="removeFromCart(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');

    // Display cart summary
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + tax;

    cartSummary.innerHTML = `
        <div class="summary-card">
            <h3>Order Summary</h3>
            <div class="summary-row">
                <span>Subtotal</span>
                <span>$${subtotal.toFixed(2)}</span>
            </div>
            <div class="summary-row">
                <span>Tax (8%)</span>
                <span>$${tax.toFixed(2)}</span>
            </div>
            <div class="summary-divider"></div>
            <div class="summary-row total">
                <span>Total</span>
                <span>$${total.toFixed(2)}</span>
            </div>
            <button class="btn btn-primary btn-full btn-large" onclick="showModal('checkoutModal')">
                <i class="fas fa-credit-card"></i> Proceed to Checkout
            </button>
        </div>
    `;
}

// Checkout function
async function handleCheckout(e) {
    e.preventDefault();
    
    if (cart.length === 0) {
        showToast('Your cart is empty', 'warning');
        return;
    }

    const formData = new FormData(e.target);
    const orderData = {
        items: cart.map(item => ({
            menuItemId: item.id,
            quantity: item.quantity,
            price: item.price
        })),
        deliveryAddress: formData.get('address'),
        paymentMethod: formData.get('paymentMethod'),
        specialInstructions: formData.get('specialInstructions') || ''
    };

    try {
        showLoading(true);
        const response = await fetch(`${API_BASE_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify(orderData)
        });

        const result = await response.json();

        if (response.ok) {
            cart = [];
            localStorage.removeItem('cart');
            updateCartUI();
            closeModal();
            showToast('Order placed successfully!', 'success');
            showSection('orders');
        } else {
            showToast(result.message || 'Failed to place order', 'error');
        }
    } catch (error) {
        console.error('Checkout error:', error);
        showToast('Failed to place order. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

// Orders functions
async function loadOrders() {
    if (!currentUser) {
        document.querySelector('.orders-list').innerHTML = `
            <div class="text-center">
                <p>Please login to view your orders.</p>
                <button class="btn btn-primary" onclick="showModal('loginModal')">Login</button>
            </div>
        `;
        return;
    }

    try {
        showLoading(true);
        const response = await fetch(`${API_BASE_URL}/orders`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            const result = await response.json();
            orders = result.orders || result;
            displayOrders(orders);
        } else {
            showToast('Failed to load orders', 'error');
        }
    } catch (error) {
        console.error('Error loading orders:', error);
        showToast('Failed to load orders', 'error');
    } finally {
        showLoading(false);
    }
}

function displayOrders(ordersList) {
    const ordersContainer = document.querySelector('.orders-list');
    if (!ordersContainer) return;

    if (ordersList.length === 0) {
        ordersContainer.innerHTML = `
            <div class="text-center">
                <i class="fas fa-receipt" style="font-size: 3rem; color: var(--border-color); margin-bottom: 1rem;"></i>
                <h3>No orders yet</h3>
                <p>Start by browsing our delicious menu!</p>
                <button class="btn btn-primary" onclick="showSection('menu')">Browse Menu</button>
            </div>
        `;
        return;
    }

    ordersContainer.innerHTML = ordersList.map(order => `
        <div class="order-card">
            <div class="order-header">
                <div>
                    <div class="order-number">#${order.orderNumber}</div>
                    <div class="order-date">${new Date(order.orderDate).toLocaleDateString()}</div>
                </div>
                <div class="order-status ${order.status.toLowerCase()}">${order.status}</div>
            </div>
            <div class="order-details">
                <div class="order-items">
                    ${order.items.map(item => `
                        <div class="order-item">
                            <div>
                                <span class="order-item-name">${item.menuItemName}</span>
                                <span class="order-item-quantity">x${item.quantity}</span>
                            </div>
                            <span>$${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="order-summary">
                    <div class="order-total">$${order.totalAmount.toFixed(2)}</div>
                    <div class="order-date">${new Date(order.orderDate).toLocaleString()}</div>
                </div>
            </div>
        </div>
    `).join('');
}

function filterOrders(status) {
    if (status === 'all') {
        displayOrders(orders);
    } else {
        const filteredOrders = orders.filter(order => order.status.toLowerCase() === status);
        displayOrders(filteredOrders);
    }
}

// Admin functions
async function loadAdminData() {
    if (!currentUser || currentUser.role !== 'ADMIN') {
        showToast('Access denied', 'error');
        return;
    }

    try {
        showLoading(true);
        
        // Load dashboard stats
        const statsResponse = await fetch(`${API_BASE_URL}/admin/dashboard/stats`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (statsResponse.ok) {
            const stats = await statsResponse.json();
            displayAdminStats(stats);
        }

        // Load users, menu items, and orders for management
        await Promise.all([
            loadAdminUsers(),
            loadAdminMenu(),
            loadAdminOrders()
        ]);
    } catch (error) {
        console.error('Error loading admin data:', error);
        showToast('Failed to load admin data', 'error');
    } finally {
        showLoading(false);
    }
}

function displayAdminStats(stats) {
    const statsContainer = document.querySelector('.stats-grid');
    if (!statsContainer) return;

    statsContainer.innerHTML = `
        <div class="stat-card">
            <div class="stat-icon users">
                <i class="fas fa-users"></i>
            </div>
            <div class="stat-value">${stats.totalUsers || 0}</div>
            <div class="stat-label">Total Users</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon menu">
                <i class="fas fa-utensils"></i>
            </div>
            <div class="stat-value">${stats.totalMenuItems || 0}</div>
            <div class="stat-label">Menu Items</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon orders">
                <i class="fas fa-shopping-bag"></i>
            </div>
            <div class="stat-value">${stats.totalOrders || 0}</div>
            <div class="stat-label">Total Orders</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon revenue">
                <i class="fas fa-dollar-sign"></i>
            </div>
            <div class="stat-value">$${(stats.totalRevenue || 0).toFixed(2)}</div>
            <div class="stat-label">Revenue</div>
        </div>
    `;
}

function showAdminTab(tabId) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabId).classList.add('active');
}

async function loadAdminUsers() {
    try {
        const response = await fetch(`${API_BASE_URL}/users/admin/all`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            const result = await response.json();
            const users = result.users || result;
            displayAdminUsers(users);
        }
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

async function loadAdminMenu() {
    try {
        const response = await fetch(`${API_BASE_URL}/menu/admin/items`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            const result = await response.json();
            const items = result.items || result;
            displayAdminMenuItems(items);
        }
    } catch (error) {
        console.error('Error loading menu items:', error);
    }
}

async function loadAdminOrders() {
    try {
        const response = await fetch(`${API_BASE_URL}/orders/admin/all`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            const result = await response.json();
            const orders = result.orders || result;
            displayAdminOrders(orders);
        }
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

function displayAdminUsers(users) {
    const container = document.querySelector('#users .table-container');
    if (!container) return;

    container.innerHTML = `
        <table class="admin-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Full Name</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${users.map(user => `
                    <tr>
                        <td>${user.id}</td>
                        <td>${user.username}</td>
                        <td>${user.email}</td>
                        <td>${user.fullName || 'N/A'}</td>
                        <td><span class="badge ${user.role.toLowerCase()}">${user.role}</span></td>
                        <td><span class="badge ${user.isActive ? 'active' : 'inactive'}">${user.isActive ? 'Active' : 'Inactive'}</span></td>
                        <td>
                            <button class="btn btn-small ${user.isActive ? 'btn-warning' : 'btn-success'}" 
                                    onclick="toggleUserStatus(${user.id}, ${!user.isActive})">
                                ${user.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function displayAdminMenuItems(items) {
    const container = document.querySelector('#menu-items .table-container');
    if (!container) return;

    container.innerHTML = `
        <div class="admin-actions">
            <button class="btn btn-primary" onclick="showAddMenuItemModal()">Add New Item</button>
        </div>
        <table class="admin-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Available</th>
                    <th>Featured</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${items.map(item => `
                    <tr>
                        <td>${item.id}</td>
                        <td>${item.name}</td>
                        <td>${item.categoryName || 'N/A'}</td>
                        <td>$${item.price.toFixed(2)}</td>
                        <td><span class="badge ${item.isAvailable ? 'active' : 'inactive'}">${item.isAvailable ? 'Yes' : 'No'}</span></td>
                        <td><span class="badge ${item.isFeatured ? 'featured' : 'normal'}">${item.isFeatured ? 'Yes' : 'No'}</span></td>
                        <td>
                            <button class="btn btn-small btn-primary" onclick="editMenuItem(${item.id})">Edit</button>
                            <button class="btn btn-small ${item.isAvailable ? 'btn-warning' : 'btn-success'}" 
                                    onclick="toggleMenuItemAvailability(${item.id}, ${!item.isAvailable})">
                                ${item.isAvailable ? 'Hide' : 'Show'}
                            </button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function displayAdminOrders(orders) {
    const container = document.querySelector('#orders-admin .table-container');
    if (!container) return;

    container.innerHTML = `
        <table class="admin-table">
            <thead>
                <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Payment</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${orders.map(order => `
                    <tr>
                        <td>#${order.orderNumber}</td>
                        <td>${order.customerName || 'N/A'}</td>
                        <td>${new Date(order.orderDate).toLocaleDateString()}</td>
                        <td>$${order.totalAmount.toFixed(2)}</td>
                        <td><span class="badge ${order.status.toLowerCase()}">${order.status}</span></td>
                        <td><span class="badge ${order.paymentStatus.toLowerCase()}">${order.paymentStatus}</span></td>
                        <td>
                            <select onchange="updateOrderStatus(${order.id}, this.value)">
                                <option value="PENDING" ${order.status === 'PENDING' ? 'selected' : ''}>Pending</option>
                                <option value="CONFIRMED" ${order.status === 'CONFIRMED' ? 'selected' : ''}>Confirmed</option>
                                <option value="PREPARING" ${order.status === 'PREPARING' ? 'selected' : ''}>Preparing</option>
                                <option value="READY" ${order.status === 'READY' ? 'selected' : ''}>Ready</option>
                                <option value="DELIVERED" ${order.status === 'DELIVERED' ? 'selected' : ''}>Delivered</option>
                                <option value="CANCELLED" ${order.status === 'CANCELLED' ? 'selected' : ''}>Cancelled</option>
                            </select>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

async function toggleUserStatus(userId, isActive) {
    try {
        const response = await fetch(`${API_BASE_URL}/users/admin/${userId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ isActive })
        });

        if (response.ok) {
            showToast('User status updated successfully', 'success');
            loadAdminUsers();
        } else {
            showToast('Failed to update user status', 'error');
        }
    } catch (error) {
        console.error('Error updating user status:', error);
        showToast('Failed to update user status', 'error');
    }
}

async function toggleMenuItemAvailability(itemId, isAvailable) {
    try {
        const response = await fetch(`${API_BASE_URL}/menu/admin/items/${itemId}/availability`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ isAvailable })
        });

        if (response.ok) {
            showToast('Menu item updated successfully', 'success');
            loadAdminMenu();
        } else {
            showToast('Failed to update menu item', 'error');
        }
    } catch (error) {
        console.error('Error updating menu item:', error);
        showToast('Failed to update menu item', 'error');
    }
}

async function updateOrderStatus(orderId, status) {
    try {
        const response = await fetch(`${API_BASE_URL}/orders/admin/${orderId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ status })
        });

        if (response.ok) {
            showToast('Order status updated successfully', 'success');
            loadAdminOrders();
        } else {
            showToast('Failed to update order status', 'error');
        }
    } catch (error) {
        console.error('Error updating order status:', error);
        showToast('Failed to update order status', 'error');
    }
}

// Enhanced Modal functions with animations and improved UX
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        // Add backdrop blur effect
        document.body.classList.add('modal-open');
        document.body.style.overflow = 'hidden';
        
        // Show modal with animation
        modal.classList.add('show');
        modal.style.display = 'flex';
        
        // Animate modal content
        const modalContent = modal.querySelector('.modal-content');
        if (modalContent) {
            modalContent.style.transform = 'scale(0.7) translateY(-50px)';
            modalContent.style.opacity = '0';
            
            // Trigger animation
            requestAnimationFrame(() => {
                modalContent.style.transition = 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)';
                modalContent.style.transform = 'scale(1) translateY(0)';
                modalContent.style.opacity = '1';
            });
        }
        
        // Add escape key listener
        document.addEventListener('keydown', handleModalEscape);
        
        // Focus management for accessibility
        const firstFocusable = modal.querySelector('input, button, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (firstFocusable) {
            setTimeout(() => firstFocusable.focus(), 100);
        }
        
        // Add modal show animation class
        setTimeout(() => modal.classList.add('modal-animated'), 50);
    }
}

function closeModal(modalId = null) {
    const modalsToClose = modalId ? 
        [document.getElementById(modalId)].filter(Boolean) : 
        document.querySelectorAll('.modal.show');
    
    modalsToClose.forEach(modal => {
        const modalContent = modal.querySelector('.modal-content');
        
        if (modalContent) {
            // Animate out
            modalContent.style.transition = 'all 0.25s ease-out';
            modalContent.style.transform = 'scale(0.9) translateY(-20px)';
            modalContent.style.opacity = '0';
        }
        
        // Remove modal classes after animation
        setTimeout(() => {
            modal.classList.remove('show', 'modal-animated');
            modal.style.display = 'none';
            
            // Reset modal content styles
            if (modalContent) {
                modalContent.style.transform = '';
                modalContent.style.opacity = '';
                modalContent.style.transition = '';
            }
        }, 250);
    });
    
    // Remove body classes and restore scroll
    document.body.classList.remove('modal-open');
    document.body.style.overflow = 'auto';
    
    // Remove escape key listener
    document.removeEventListener('keydown', handleModalEscape);
}

function handleModalEscape(e) {
    if (e.key === 'Escape') {
        closeModal();
    }
}

// Enhanced modal for menu item details
function showMenuItemModal(item) {
    const modal = document.getElementById('item-modal') || createItemModal();
    
    // Sample item data enhancement
    const enhancedItem = {
        id: item.id || 1,
        name: item.name || "Margherita Pizza",
        price: item.price || 12.99,
        image: item.image || "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=400",
        description: item.description || "Fresh mozzarella, tomato sauce, and basil on our signature thin crust",
        category: item.category || "Pizza",
        prepTime: item.prepTime || "15-20 min",
        calories: item.calories || 280,
        rating: item.rating || 4.8,
        reviews: item.reviews || 124,
        ingredients: item.ingredients || ["Fresh Mozzarella", "Tomato Sauce", "Fresh Basil", "Olive Oil"],
        allergens: item.allergens || ["Gluten", "Dairy"],
        isVegetarian: item.isVegetarian || true,
        isPopular: item.isPopular || true
    };

    // Populate modal with enhanced content
    const modalBody = modal.querySelector('.modal-body');
    modalBody.innerHTML = `
        <div class="item-modal-content">
            <div class="item-modal-image">
                <img src="${enhancedItem.image}" alt="${enhancedItem.name}" class="modal-item-image">
                <div class="item-badges">
                    ${enhancedItem.isVegetarian ? '<span class="badge badge-green">Vegetarian</span>' : ''}
                    ${enhancedItem.isPopular ? '<span class="badge badge-gold">Popular</span>' : ''}
                </div>
            </div>
            <div class="item-modal-details">
                <h4>${enhancedItem.name}</h4>
                <p class="item-description">${enhancedItem.description}</p>
                
                <div class="item-info-grid">
                    <div class="info-item">
                        <i class="fas fa-clock"></i>
                        <div>
                            <div class="info-label">Prep Time</div>
                            <div class="info-value">${enhancedItem.prepTime}</div>
                        </div>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-fire"></i>
                        <div>
                            <div class="info-label">Calories</div>
                            <div class="info-value">${enhancedItem.calories}</div>
                        </div>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-star"></i>
                        <div>
                            <div class="info-label">Rating</div>
                            <div class="info-value">${enhancedItem.rating} (${enhancedItem.reviews})</div>
                        </div>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-dollar-sign"></i>
                        <div>
                            <div class="info-label">Price</div>
                            <div class="info-value">$${enhancedItem.price}</div>
                        </div>
                    </div>
                </div>
                
                <div class="item-customization">
                    <div class="form-group quantity-section">
                        <label>Quantity</label>
                        <div class="quantity-controls">
                            <button type="button" class="btn btn-outline" onclick="updateQuantity(-1)">-</button>
                            <input type="number" id="itemQuantity" value="1" min="1" max="10">
                            <button type="button" class="btn btn-outline" onclick="updateQuantity(1)">+</button>
                        </div>
                    </div>
                    
                    <div class="form-group special-instructions">
                        <label for="specialInstructions">Special Instructions</label>
                        <textarea id="specialInstructions" placeholder="Any special requests or modifications..."></textarea>
                    </div>
                </div>
                
                <div class="modal-actions">
                    <button type="button" class="btn btn-outline" onclick="closeModal('item-modal')">Cancel</button>
                    <button type="button" class="btn btn-primary" onclick="addToCartFromModal(${enhancedItem.id})">
                        <i class="fas fa-cart-plus"></i> Add to Cart - $${enhancedItem.price}
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Update modal header
    const modalTitle = modal.querySelector('.modal-header h3');
    if (modalTitle) {
        modalTitle.textContent = enhancedItem.name;
    }
    
    showModal('item-modal');
}

function createItemModal() {
    const modal = document.createElement('div');
    modal.id = 'item-modal';
    modal.className = 'modal modal-large';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Item Details</h3>
                <button type="button" class="modal-close" onclick="closeModal('item-modal')">&times;</button>
            </div>
            <div class="modal-body">
                <!-- Content will be populated by showMenuItemModal -->
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    return modal;
}

// Quantity update function
function updateQuantity(change) {
    const quantityInput = document.getElementById('itemQuantity');
    if (!quantityInput) return;
    
    let currentValue = parseInt(quantityInput.value) || 1;
    let newValue = currentValue + change;
    
    if (newValue < 1) newValue = 1;
    if (newValue > 10) newValue = 10;
    
    quantityInput.value = newValue;
    
    // Add animation to quantity input
    quantityInput.style.animation = 'pulse 0.2s ease';
    setTimeout(() => quantityInput.style.animation = '', 200);
    
    // Update price in button
    const addButton = document.querySelector('.modal-actions .btn-primary');
    if (addButton) {
        const priceMatch = addButton.textContent.match(/\$(\d+\.?\d*)/);
        if (priceMatch) {
            const basePrice = parseFloat(priceMatch[1]);
            const totalPrice = (basePrice * newValue).toFixed(2);
            addButton.innerHTML = `<i class="fas fa-cart-plus"></i> Add to Cart - $${totalPrice}`;
        }
    }
}

// Confirmation Modal
function showConfirmationModal(title, message, onConfirm, onCancel = null) {
    const modal = document.getElementById('confirmation-modal') || createConfirmationModal();
    
    modal.querySelector('.modal-header h3').textContent = title;
    modal.querySelector('.modal-body').innerHTML = `<p>${message}</p>`;
    
    const confirmBtn = modal.querySelector('.btn-danger');
    const cancelBtn = modal.querySelector('.btn-outline');
    
    // Remove existing listeners by cloning nodes
    const newConfirmBtn = confirmBtn.cloneNode(true);
    const newCancelBtn = cancelBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
    cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
    
    // Add new listeners
    newConfirmBtn.addEventListener('click', () => {
        closeModal('confirmation-modal');
        if (onConfirm) onConfirm();
    });
    
    newCancelBtn.addEventListener('click', () => {
        closeModal('confirmation-modal');
        if (onCancel) onCancel();
    });
    
    showModal('confirmation-modal');
}

function createConfirmationModal() {
    const modal = document.createElement('div');
    modal.id = 'confirmation-modal';
    modal.className = 'modal confirmation-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Confirm Action</h3>
                <button type="button" class="modal-close" onclick="closeModal('confirmation-modal')">&times;</button>
            </div>
            <div class="modal-body">
                <p>Are you sure you want to proceed?</p>
            </div>
            <div class="modal-actions">
                <button type="button" class="btn btn-outline">Cancel</button>
                <button type="button" class="btn btn-danger">Confirm</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    return modal;
}

// Add to cart with enhanced feedback
function addToCartFromModal(itemId) {
    const quantity = document.getElementById('itemQuantity')?.value || 1;
    const instructions = document.getElementById('specialInstructions')?.value || '';
    
    // Add loading state to button
    const addButton = document.querySelector('.modal-actions .btn-primary');
    if (addButton) {
        const originalText = addButton.innerHTML;
        addButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
        addButton.disabled = true;
        
        // Simulate API call
        setTimeout(() => {
            showToast('Item added to cart successfully!', 'success');
            closeModal('item-modal');
            
            // Update cart count with animation
            updateCartCount(parseInt(quantity));
            
            // Reset button
            addButton.innerHTML = originalText;
            addButton.disabled = false;
        }, 800);
    }
}

function updateCartCount(quantity) {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const currentCount = parseInt(cartCount.textContent) || 0;
        const newCount = currentCount + quantity;
        
        // Animate count change
        cartCount.style.animation = 'bounce 0.6s ease';
        cartCount.textContent = newCount;
        
        // Reset animation
        setTimeout(() => cartCount.style.animation = '', 600);
    }
}

// Enhanced logout confirmation
function confirmLogout() {
    showConfirmationModal(
        'Confirm Logout',
        'Are you sure you want to log out? You will need to sign in again to access your account.',
        () => {
            // Add loading state
            showToast('Logging out...', 'info');
            
            // Simulate logout process
            setTimeout(() => {
                showToast('Logged out successfully', 'success');
                // In real app, this would call logout API and redirect
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            }, 1000);
        }
    );
}

// Delete confirmation with enhanced UX
function confirmDelete(itemId, itemName, onConfirm) {
    showConfirmationModal(
        'Delete Item',
        `Are you sure you want to delete "<strong>${itemName}</strong>"? This action cannot be undone.`,
        () => {
            // Show loading toast
            showToast('Deleting item...', 'info');
            
            // Simulate delete operation
            setTimeout(() => {
                if (onConfirm) onConfirm();
                showToast('Item deleted successfully', 'success');
                
                // Remove item from DOM with animation
                const itemElement = document.querySelector(`[data-item-id="${itemId}"]`);
                if (itemElement) {
                    itemElement.style.animation = 'slideOut 0.3s ease';
                    setTimeout(() => itemElement.remove(), 300);
                }
            }, 800);
        }
    );
}
    
    if (modalTitle) modalTitle.textContent = item.name;
    
    if (modalBody) {
        modalBody.innerHTML = `
            <div class="item-modal-content">
                <div class="item-modal-image">
                    <img src="${item.image || '/images/default-food.jpg'}" alt="${item.name}" class="modal-item-image">
                    <div class="item-badges">
                        ${item.isVegetarian ? '<span class="badge badge-green">Vegetarian</span>' : ''}
                        ${item.isSpicy ? '<span class="badge badge-red">Spicy</span>' : ''}
                        ${item.isPopular ? '<span class="badge badge-gold">Popular</span>' : ''}
                    </div>
                </div>
                <div class="item-modal-details">
                    <div class="item-description">
                        <h4>Description</h4>
                        <p>${item.description}</p>
                    </div>
                    <div class="item-info-grid">
                        <div class="info-item">
                            <i class="fas fa-dollar-sign"></i>
                            <span class="info-label">Price</span>
                            <span class="info-value">$${item.price.toFixed(2)}</span>
                        </div>
                        <div class="info-item">
                            <i class="fas fa-fire"></i>
                            <span class="info-label">Calories</span>
                            <span class="info-value">${item.calories}</span>
                        </div>
                        <div class="info-item">
                            <i class="fas fa-clock"></i>
                            <span class="info-label">Prep Time</span>
                            <span class="info-value">${item.preparationTime} min</span>
                        </div>
                        <div class="info-item">
                            <i class="fas fa-star"></i>
                            <span class="info-label">Rating</span>
                            <span class="info-value">${item.rating || '4.5'} ⭐</span>
                        </div>
                    </div>
                    <div class="item-customization">
                        <h4>Customize Your Order</h4>
                        <div class="quantity-section">
                            <label for="modal-quantity">Quantity:</label>
                            <div class="quantity-controls">
                                <button type="button" class="quantity-btn minus" onclick="updateModalQuantity(-1)">-</button>
                                <input type="number" id="modal-quantity" value="1" min="1" max="10" readonly>
                                <button type="button" class="quantity-btn plus" onclick="updateModalQuantity(1)">+</button>
                            </div>
                        </div>
                        <div class="special-instructions">
                            <label for="special-notes">Special Instructions:</label>
                            <textarea id="special-notes" placeholder="Any special requests or dietary restrictions..."></textarea>
                        </div>
                    </div>
                    <div class="modal-actions">
                        <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
                        <button class="btn btn-primary glow-on-hover" onclick="addToCartFromModal('${item.id}')">
                            <i class="fas fa-cart-plus"></i>
                            Add to Cart - $${item.price.toFixed(2)}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    showModal('item-modal');
}

// Update quantity in modal
function updateModalQuantity(change) {
    const quantityInput = document.getElementById('modal-quantity');
    if (quantityInput) {
        const currentValue = parseInt(quantityInput.value);
        const newValue = Math.max(1, Math.min(10, currentValue + change));
        quantityInput.value = newValue;
        
        // Update price in button
        const addButton = document.querySelector('.modal-actions .btn-primary');
        if (addButton) {
            const basePrice = parseFloat(addButton.textContent.match(/\$(\d+\.\d+)/)[1]);
            const totalPrice = (basePrice * newValue).toFixed(2);
            addButton.innerHTML = `
                <i class="fas fa-cart-plus"></i>
                Add to Cart - $${totalPrice}
            `;
        }
        
        // Add animation feedback
        quantityInput.style.transform = 'scale(1.1)';
        setTimeout(() => {
            quantityInput.style.transform = 'scale(1)';
        }, 150);
    }
}

// Add to cart from modal
function addToCartFromModal(itemId) {
    const quantity = parseInt(document.getElementById('modal-quantity').value);
    const specialNotes = document.getElementById('special-notes').value;
    
    // Add item with customization
    addToCart(itemId, quantity, specialNotes);
    
    // Show success animation
    const addButton = document.querySelector('.modal-actions .btn-primary');
    if (addButton) {
        addButton.innerHTML = '<i class="fas fa-check"></i> Added!';
        addButton.classList.add('success-checkmark');
        
        setTimeout(() => {
            closeModal();
        }, 1000);
    }
}

// Confirmation modal
function showConfirmationModal(title, message, onConfirm, onCancel = null) {
    const modal = document.createElement('div');
    modal.className = 'modal confirmation-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>${title}</h3>
            </div>
            <div class="modal-body">
                <p>${message}</p>
            </div>
            <div class="modal-actions">
                <button class="btn btn-outline cancel-btn">Cancel</button>
                <button class="btn btn-primary confirm-btn">Confirm</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add event listeners
    modal.querySelector('.cancel-btn').addEventListener('click', () => {
        document.body.removeChild(modal);
        if (onCancel) onCancel();
    });
    
    modal.querySelector('.confirm-btn').addEventListener('click', () => {
        document.body.removeChild(modal);
        if (onConfirm) onConfirm();
    });
    
    // Show modal
    modal.style.display = 'flex';
    setTimeout(() => modal.classList.add('show'), 10);
}

// Toast notifications
function showToast(message, type = 'info') {
    const toastContainer = document.querySelector('.toast-container') || createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fas ${
                type === 'success' ? 'fa-check-circle' :
                type === 'error' ? 'fa-exclamation-circle' :
                type === 'warning' ? 'fa-exclamation-triangle' :
                'fa-info-circle'
            }"></i>
        </div>
        <div class="toast-content">
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    toastContainer.appendChild(toast);
    
    // Show toast
    setTimeout(() => toast.classList.add('show'), 100);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}

function createToastContainer() {
    const container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
    return container;
}

// Enhanced Loading Functions with Progress Indicators
function showLoading(show, message = 'Loading...', showProgress = false) {
    let overlay = document.querySelector('.loading-overlay');
    
    if (show) {
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'loading-overlay';
            overlay.innerHTML = `
                <div class="loading-spinner">
                    <i class="fas fa-spinner fa-spin"></i>
                    <p>${message}</p>
                </div>
            `;
            document.body.appendChild(overlay);
        }
        
        // Update message if overlay already exists
        const messageElement = overlay.querySelector('p');
        if (messageElement) {
            messageElement.textContent = message;
        }
        
        // Add progress bar if requested
        if (showProgress) {
            let progressContainer = overlay.querySelector('.progress-container');
            if (!progressContainer) {
                progressContainer = document.createElement('div');
                progressContainer.className = 'progress-container';
                progressContainer.innerHTML = `
                    <div class="progress-bar" style="width: 0%"></div>
                `;
                overlay.querySelector('.loading-spinner').appendChild(progressContainer);
            }
        }
        
        overlay.classList.add('show');
        document.body.style.overflow = 'hidden';
    } else {
        if (overlay) {
            overlay.classList.remove('show');
            document.body.style.overflow = '';
            
            // Clean up progress bar
            const progressContainer = overlay.querySelector('.progress-container');
            if (progressContainer) {
                progressContainer.remove();
            }
        }
    }
}

function updateProgress(percentage, message = null) {
    const progressBar = document.querySelector('.loading-overlay .progress-bar');
    if (progressBar) {
        progressBar.style.width = `${Math.min(100, Math.max(0, percentage))}%`;
    }
    
    if (message) {
        const messageElement = document.querySelector('.loading-overlay .loading-spinner p');
        if (messageElement) {
            messageElement.textContent = message;
        }
    }
}

// Button Loading States
function setButtonLoading(button, loading = true) {
    if (loading) {
        button.classList.add('loading');
        button.disabled = true;
        button.dataset.originalText = button.textContent;
    } else {
        button.classList.remove('loading');
        button.disabled = false;
        if (button.dataset.originalText) {
            button.textContent = button.dataset.originalText;
            delete button.dataset.originalText;
        }
    }
}

// Skeleton Loading for Cards
function showSkeletonLoading(container, count = 3) {
    const skeletonHTML = `
        <div class="skeleton skeleton-card"></div>
    `.repeat(count);
    
    container.innerHTML = skeletonHTML;
}

// Upload Progress Indicator
function createUploadProgress(filename) {
    const progressHTML = `
        <div class="upload-progress" data-filename="${filename}">
            <div class="upload-progress-header">
                <span class="upload-filename">${filename}</span>
                <span class="upload-percentage">0%</span>
            </div>
            <div class="upload-progress-bar">
                <div class="upload-progress-fill" style="width: 0%"></div>
            </div>
        </div>
    `;
    return progressHTML;
}

function updateUploadProgress(filename, percentage) {
    const uploadProgress = document.querySelector(`[data-filename="${filename}"]`);
    if (uploadProgress) {
        const percentageElement = uploadProgress.querySelector('.upload-percentage');
        const fillElement = uploadProgress.querySelector('.upload-progress-fill');
        
        percentageElement.textContent = `${Math.round(percentage)}%`;
        fillElement.style.width = `${percentage}%`;
        
        if (percentage >= 100) {
            setTimeout(() => {
                uploadProgress.style.opacity = '0';
                setTimeout(() => uploadProgress.remove(), 300);
            }, 1000);
        }
    }
}

// Enhanced Form Loading States
function setFormLoading(form, loading = true) {
    const inputs = form.querySelectorAll('input, textarea, select, button');
    
    inputs.forEach(input => {
        if (loading) {
            input.disabled = true;
            if (input.type !== 'submit' && input.tagName !== 'BUTTON') {
                input.closest('.form-group')?.classList.add('loading');
            }
        } else {
            input.disabled = false;
            input.closest('.form-group')?.classList.remove('loading');
        }
    });
    
    const submitButton = form.querySelector('button[type="submit"], input[type="submit"]');
    if (submitButton) {
        setButtonLoading(submitButton, loading);
    }
}

// Simulate API Loading with Progress
function simulateApiCall(duration = 3000, onProgress = null) {
    return new Promise((resolve) => {
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress > 100) progress = 100;
            
            if (onProgress) {
                onProgress(progress);
            }
            
            if (progress >= 100) {
                clearInterval(interval);
                resolve();
            }
        }, duration / 20);
    });
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Load initial data
async function loadInitialData() {
    try {
        // Load categories for the home page or any initial setup
        const categoriesResponse = await fetch(`${API_BASE_URL}/menu/categories`);
        if (categoriesResponse.ok) {
            categories = await categoriesResponse.json();
        }
    } catch (error) {
        console.error('Error loading initial data:', error);
    }
}

// Cart synchronization with backend
async function syncCartWithBackend() {
    if (!currentUser) return;
    
    try {
        // First get current cart from backend
        const getResponse = await fetch(`${API_BASE_URL}/cart`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (getResponse.ok) {
            const result = await getResponse.json();
            const backendCart = result.items || [];
            
            // Merge local cart with backend cart
            const mergedCart = [...backendCart];
            
            // Add local items that aren't in backend
            cart.forEach(localItem => {
                const existingItem = mergedCart.find(item => item.menuItemId === localItem.menuItemId);
                if (!existingItem) {
                    mergedCart.push(localItem);
                } else {
                    // Use the higher quantity
                    existingItem.quantity = Math.max(existingItem.quantity, localItem.quantity);
                }
            });
            
            // Sync the merged cart back to backend
            for (const item of mergedCart) {
                await fetch(`${API_BASE_URL}/cart/add`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${authToken}`
                    },
                    body: JSON.stringify({
                        menuItemId: item.menuItemId,
                        quantity: item.quantity
                    })
                });
            }
            
            cart = mergedCart;
            updateCartUI();
        }
    } catch (error) {
        console.error('Error syncing cart:', error);
    }
}

// Load cart from backend
async function loadCartFromBackend() {
    if (!currentUser) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/cart`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (response.ok) {
            const result = await response.json();
            cart = result.items || [];
            updateCartUI();
        }
    } catch (error) {
        console.error('Error loading cart:', error);
    }
}

// Add missing admin functions
function showAddMenuItemModal() {
    // This would show a modal for adding new menu items
    showToast('Add menu item functionality coming soon', 'info');
}

function editMenuItem(itemId) {
    // This would show a modal for editing menu items
    showToast('Edit menu item functionality coming soon', 'info');
}

// Enhanced cart management with backend sync
async function addToCartWithSync(menuItemId, quantity = 1) {
    if (!currentUser) {
        showToast('Please login to add items to cart', 'warning');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/cart/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ menuItemId, quantity })
        });
        
        if (response.ok) {
            const result = await response.json();
            // Update local cart
            const existingItem = cart.find(item => item.id === menuItemId);
            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                const menuItem = menuItems.find(item => item.id === menuItemId);
                if (menuItem) {
                    cart.push({
                        id: menuItem.id,
                        name: menuItem.name,
                        price: menuItem.price,
                        quantity: quantity
                    });
                }
            }
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartUI();
            const item = menuItems.find(i => i.id === menuItemId);
            showToast(`${item?.name || 'Item'} added to cart!`, 'success');
        } else {
            showToast('Failed to add item to cart', 'error');
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
        showToast('Failed to add item to cart', 'error');
    }
}

async function removeFromCartWithSync(menuItemId) {
    if (!currentUser) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/cart/remove/${menuItemId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (response.ok) {
            cart = cart.filter(item => item.id !== menuItemId);
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartUI();
            showToast('Item removed from cart', 'success');
        } else {
            showToast('Failed to remove item from cart', 'error');
        }
    } catch (error) {
        console.error('Error removing from cart:', error);
        showToast('Failed to remove item from cart', 'error');
    }
}

async function updateCartQuantityWithSync(menuItemId, quantity) {
    if (!currentUser) return;
    
    if (quantity <= 0) {
        removeFromCartWithSync(menuItemId);
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/cart/update`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ menuItemId, quantity })
        });
        
        if (response.ok) {
            const existingItem = cart.find(item => item.id === menuItemId);
            if (existingItem) {
                existingItem.quantity = quantity;
            }
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartUI();
        } else {
            showToast('Failed to update cart', 'error');
        }
    } catch (error) {
        console.error('Error updating cart:', error);
        showToast('Failed to update cart', 'error');
    }
}

// Enhanced Form Validation with Real-time Feedback
class FormValidator {
    constructor(form) {
        this.form = form;
        this.rules = {};
        this.messages = {};
        this.init();
    }
    
    init() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        this.form.addEventListener('input', (e) => this.handleInput(e));
        this.form.addEventListener('blur', (e) => this.handleBlur(e), true);
        this.form.addEventListener('focus', (e) => this.handleFocus(e), true);
    }
    
    addRule(fieldName, rule, message) {
        if (!this.rules[fieldName]) {
            this.rules[fieldName] = [];
            this.messages[fieldName] = [];
        }
        this.rules[fieldName].push(rule);
        this.messages[fieldName].push(message);
        return this;
    }
    
    validateField(field) {
        const fieldName = field.name || field.id;
        const value = field.value.trim();
        const formGroup = field.closest('.form-group');
        
        if (!this.rules[fieldName]) return true;
        
        // Clear previous validation state
        this.clearFieldValidation(formGroup);
        
        // Show validating state
        formGroup.classList.add('validating');
        
        // Simulate async validation delay
        setTimeout(() => {
            formGroup.classList.remove('validating');
            
            for (let i = 0; i < this.rules[fieldName].length; i++) {
                const rule = this.rules[fieldName][i];
                const message = this.messages[fieldName][i];
                
                if (!rule(value, field)) {
                    this.showFieldError(formGroup, message);
                    return false;
                }
            }
            
            this.showFieldSuccess(formGroup);
        }, 300);
        
        return true;
    }
    
    validateForm() {
        let isValid = true;
        const fields = this.form.querySelectorAll('input, select, textarea');
        
        fields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });
        
        return isValid;
    }
    
    handleSubmit(e) {
        e.preventDefault();
        
        if (this.validateForm()) {
            this.form.classList.add('form-submitting');
            
            // Simulate form submission
            setTimeout(() => {
                this.form.classList.remove('form-submitting');
                // Continue with actual form submission
                this.submitForm();
            }, 2000);
        }
    }
    
    handleInput(e) {
        if (e.target.matches('input, select, textarea')) {
            const field = e.target;
            const formGroup = field.closest('.form-group');
            
            // Clear validation state on input
            if (formGroup.classList.contains('invalid') || formGroup.classList.contains('valid')) {
                this.clearFieldValidation(formGroup);
            }
            
            // Special handling for password fields
            if (field.type === 'password' && field.name === 'password') {
                this.updatePasswordStrength(field);
            }
            
            // Real-time validation with debounce
            clearTimeout(this.validationTimeout);
            this.validationTimeout = setTimeout(() => {
                this.validateField(field);
            }, 500);
        }
    }
    
    handleBlur(e) {
        if (e.target.matches('input, select, textarea')) {
            this.validateField(e.target);
        }
    }
    
    handleFocus(e) {
        if (e.target.matches('input, select, textarea')) {
            const formGroup = e.target.closest('.form-group');
            this.clearFieldValidation(formGroup);
        }
    }
    
    clearFieldValidation(formGroup) {
        formGroup.classList.remove('valid', 'invalid', 'validating');
        const errorMsg = formGroup.querySelector('.error-message');
        const successMsg = formGroup.querySelector('.success-message');
        if (errorMsg) errorMsg.textContent = '';
        if (successMsg) successMsg.textContent = '';
    }
    
    showFieldError(formGroup, message) {
        formGroup.classList.add('invalid');
        formGroup.classList.remove('valid');
        
        let errorMsg = formGroup.querySelector('.error-message');
        if (!errorMsg) {
            errorMsg = document.createElement('span');
            errorMsg.className = 'error-message';
            formGroup.appendChild(errorMsg);
        }
        errorMsg.textContent = message;
    }
    
    showFieldSuccess(formGroup, message = 'Valid') {
        formGroup.classList.add('valid');
        formGroup.classList.remove('invalid');
        
        let successMsg = formGroup.querySelector('.success-message');
        if (!successMsg) {
            successMsg = document.createElement('span');
            successMsg.className = 'success-message';
            formGroup.appendChild(successMsg);
        }
        successMsg.textContent = message;
    }
    
    updatePasswordStrength(passwordField) {
        const password = passwordField.value;
        const formGroup = passwordField.closest('.form-group');
        
        let strengthIndicator = formGroup.querySelector('.password-strength');
        if (!strengthIndicator) {
            strengthIndicator = this.createPasswordStrengthIndicator();
            formGroup.appendChild(strengthIndicator);
        }
        
        const strength = this.calculatePasswordStrength(password);
        const strengthBar = strengthIndicator.querySelector('.password-strength-bar');
        
        strengthBar.className = `password-strength-bar ${strength.level}`;
        strengthIndicator.classList.toggle('show', password.length > 0);
        
        this.updatePasswordRequirements(formGroup, password);
    }
    
    createPasswordStrengthIndicator() {
        const indicator = document.createElement('div');
        indicator.className = 'password-strength';
        indicator.innerHTML = `
            <div class="password-strength-bar"></div>
            <div class="password-requirements">
                <div class="password-requirement" data-requirement="length">At least 8 characters</div>
                <div class="password-requirement" data-requirement="uppercase">One uppercase letter</div>
                <div class="password-requirement" data-requirement="lowercase">One lowercase letter</div>
                <div class="password-requirement" data-requirement="number">One number</div>
                <div class="password-requirement" data-requirement="special">One special character</div>
            </div>
        `;
        return indicator;
    }
    
    calculatePasswordStrength(password) {
        let score = 0;
        const checks = {
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /\d/.test(password),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
        };
        
        Object.values(checks).forEach(check => {
            if (check) score++;
        });
        
        let level = 'weak';
        if (score >= 5) level = 'strong';
        else if (score >= 4) level = 'good';
        else if (score >= 3) level = 'fair';
        
        return { score, level, checks };
    }
    
    updatePasswordRequirements(formGroup, password) {
        const requirements = formGroup.querySelector('.password-requirements');
        if (!requirements) return;
        
        const strength = this.calculatePasswordStrength(password);
        requirements.classList.toggle('show', password.length > 0);
        
        Object.keys(strength.checks).forEach(requirement => {
            const element = requirements.querySelector(`[data-requirement="${requirement}"]`);
            if (element) {
                element.classList.toggle('met', strength.checks[requirement]);
            }
        });
    }
    
    submitForm() {
        // Override this method in specific form implementations
        console.log('Form submitted successfully');
    }
}

// Validation Rules
const ValidationRules = {
    required: (value) => value.length > 0,
    email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    minLength: (min) => (value) => value.length >= min,
    maxLength: (max) => (value) => value.length <= max,
    pattern: (regex) => (value) => regex.test(value),
    match: (otherFieldId) => (value, field) => {
        const otherField = field.form.querySelector(`#${otherFieldId}`);
        return otherField ? value === otherField.value : false;
    },
    phone: (value) => /^[\+]?[1-9][\d]{0,15}$/.test(value.replace(/\s/g, '')),
    strongPassword: (value) => {
        return value.length >= 8 && 
               /[A-Z]/.test(value) && 
               /[a-z]/.test(value) && 
               /\d/.test(value) && 
               /[!@#$%^&*(),.?":{}|<>]/.test(value);
    }
};

// Initialize form validation for login and register forms
function initializeFormValidation() {
    // Login form validation
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        const loginValidator = new FormValidator(loginForm);
        loginValidator
            .addRule('username', ValidationRules.required, 'Username is required')
            .addRule('username', ValidationRules.minLength(3), 'Username must be at least 3 characters')
            .addRule('password', ValidationRules.required, 'Password is required')
            .addRule('password', ValidationRules.minLength(6), 'Password must be at least 6 characters');
        
        loginValidator.submitForm = function() {
            // Call existing login function
            login();
        };
    }
    
    // Register form validation
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        const registerValidator = new FormValidator(registerForm);
        registerValidator
            .addRule('username', ValidationRules.required, 'Username is required')
            .addRule('username', ValidationRules.minLength(3), 'Username must be at least 3 characters')
            .addRule('username', ValidationRules.maxLength(20), 'Username must be less than 20 characters')
            .addRule('email', ValidationRules.required, 'Email is required')
            .addRule('email', ValidationRules.email, 'Please enter a valid email address')
            .addRule('fullName', ValidationRules.required, 'Full name is required')
            .addRule('fullName', ValidationRules.minLength(2), 'Full name must be at least 2 characters')
            .addRule('phoneNumber', ValidationRules.required, 'Phone number is required')
            .addRule('phoneNumber', ValidationRules.phone, 'Please enter a valid phone number')
            .addRule('password', ValidationRules.required, 'Password is required')
            .addRule('password', ValidationRules.strongPassword, 'Password must be strong (8+ chars, uppercase, lowercase, number, special char)')
            .addRule('confirmPassword', ValidationRules.required, 'Please confirm your password')
            .addRule('confirmPassword', ValidationRules.match('password'), 'Passwords do not match');
        
        registerValidator.submitForm = function() {
            // Call existing register function
            register();
        };
    }
}

// Initialize the app
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}
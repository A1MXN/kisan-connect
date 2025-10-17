// Main JavaScript for Kisan Connect
class KisanConnect {
    constructor() {
        this.currentUser = null;
        this.currentLanguage = 'en';
        this.API_BASE_URL = 'http://localhost:5000/api';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadCategories();
        this.loadProducts();
        this.checkAuthentication();
    }

    setupEventListeners() {
        // Navigation
        document.getElementById('loginBtn').addEventListener('click', () => this.showLoginModal());
        document.getElementById('signupBtn').addEventListener('click', () => this.showSignupModal());
        document.getElementById('buyProduce').addEventListener('click', () => this.scrollToMarketplace());
        document.getElementById('sellProduce').addEventListener('click', () => this.showSignupModal());

        // Modals
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', () => this.closeModals());
        });

        document.getElementById('switchToSignup').addEventListener('click', (e) => {
            e.preventDefault();
            this.switchToSignup();
        });

        // Forms
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('signupForm').addEventListener('submit', (e) => this.handleSignup(e));

        // User type change
        document.getElementById('userType').addEventListener('change', (e) => {
            this.toggleFarmerFields(e.target.value === 'farmer');
        });

        // Search
        document.getElementById('searchBtn').addEventListener('click', () => this.searchProducts());
        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.searchProducts();
        });

        // Filters
        document.getElementById('categoryFilter').addEventListener('change', () => this.searchProducts());
        document.getElementById('stateFilter').addEventListener('change', () => this.searchProducts());
        document.getElementById('certificationFilter').addEventListener('change', () => this.searchProducts());
    }

    async loadCategories() {
        try {
            const response = await fetch(`${this.API_BASE_URL}/products/categories?lang=${this.currentLanguage}`);
            const categories = await response.json();
            
            const categoryFilter = document.getElementById('categoryFilter');
            categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category.id;
                option.textContent = category.name;
                categoryFilter.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    }

    async loadProducts(filters = {}) {
        try {
            console.log("Loading products...");
            const queryParams = new URLSearchParams(filters).toString();
            const response = await fetch(`${this.API_BASE_URL}/products?${queryParams}&lang=${this.currentLanguage}`);
            console.log("Response status:", response.status);
            
            const products = await response.json();
            console.log("Products received:", products);
            
            this.renderProducts(products);
        } catch (error) {
            console.error('Error loading products:', error);
            // Fallback to hardcoded products
            this.loadHardcodedProducts();
        }
    }

    loadHardcodedProducts() {
        const products = [
            {
                "id": 1,
                "name_en": "Fresh Tomatoes",
                "price_per_unit": 30.0,
                "unit_type": "kg",
                "farm_name": "Green Valley Farms",
                "district": "Pune",
                "image": "https://images.unsplash.com/photo-1607305387299-a3d9611cd469?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8dG9tYXRvfGVufDB8fDB8fHww&fm=jpg&q=60&w=3000",
                "category": "vegetables"
            },
            {
                "id": 2, 
                "name_en": "Organic Potatoes",
                "price_per_unit": 20.0,
                "unit_type": "kg", 
                "farm_name": "Happy Farms",
                "district": "Nashik",
                "image": "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&h=300&fit=crop",
                "category": "vegetables"
            },
            {
                "id": 3,
                "name_en": "Sweet Apples", 
                "price_per_unit": 80.0,
                "unit_type": "kg",
                "farm_name": "Apple Orchards",
                "district": "Shimla",
                "image": "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=400&h=300&fit=crop",
                "category": "fruits"
            },
            {
                "id": 7,
                "name_en": "Fresh Cow Milk",
                "price_per_unit": 60.0,
                "unit_type": "litre",
                "farm_name": "Dairy Delight Farms",
                "district": "Anand",
                "image": "https://nutritionsource.hsph.harvard.edu/wp-content/uploads/2024/11/AdobeStock_354060824-1024x683.jpeg",
                "category": "dairy"
            },
            {
                "id": 8,
                "name_en": "Pure Natural Honey", 
                "price_per_unit": 500.0,
                "unit_type": "kg",
                "farm_name": "Sweet Bee Farms",
                "district": "Dehradun",
                "image": "https://i0.wp.com/post.healthline.com/wp-content/uploads/2021/04/honey-1296x728-header.jpg?w=1155&h=1528",
                "category": "spices"
            },
            {
                "id": 9,
                "name_en": "Farm Fresh Eggs",
                "price_per_unit": 80.0,
                "unit_type": "dozen",
                "farm_name": "Happy Hens Poultry", 
                "district": "Ludhiana",
                "image": "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400&h=300&fit=crop",
                "category": "dairy"
            }
        ];
        
        console.log("Showing hardcoded products:", products);
        this.renderProducts(products);
    }

    renderProducts(products) {
        const productsGrid = document.getElementById('productsGrid');
        productsGrid.innerHTML = '';

        if (products.length === 0) {
            productsGrid.innerHTML = '<div class="no-products">No products found</div>';
            return;
        }

        products.forEach(product => {
            const productCard = this.createProductCard(product);
            productsGrid.appendChild(productCard);
        });
    }

    createProductCard(product) {
        const card = document.createElement('div');
        card.className = 'product-card';
        
        const badges = [];
        if (product.is_organic) badges.push('Organic');
        if (product.quality_grade === 'A1') badges.push('Premium');
        
        const productImage = product.image || this.getProductImage(product.name_en);
        const category = product.category || 'vegetables';
        
        card.innerHTML = `
            ${badges.map(badge => `<div class="product-badge">${badge}</div>`).join('')}
            
            <div class="product-image">
                <img src="${productImage}" alt="${product.name_en}" 
                     onerror="this.src='${this.getFallbackImage(category)}'">
                <div class="image-overlay">
                    <i class="fas fa-search-plus"></i>
                    <span>View Details</span>
                </div>
                <div class="product-category">${this.getCategoryIcon(category)} ${category}</div>
            </div>
            
            <div class="product-info">
                <h3>${product.name_en}</h3>
                <p class="product-description">${product.description_en || 'Fresh farm produce directly from local farmers'}</p>
                
                <div class="product-price">
                    <span class="price">₹${product.price_per_unit}</span>
                    <span class="unit">/${product.unit_type}</span>
                </div>
                
                <div class="product-meta">
                    <div class="farmer-info">
                        <i class="fas fa-user"></i>
                        <span>${product.farm_name}</span>
                    </div>
                    <div class="location-info">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${product.district}</span>
                    </div>
                </div>
                
                <div class="product-rating">
                    ${this.generateStarRating(4.2)}
                    <span class="review-count">(24 reviews)</span>
                </div>
                
                <div class="product-actions">
                    <button class="btn-small btn-outline" onclick="kisanConnect.viewProduct(${product.id})">
                        <i class="fas fa-eye"></i> Details
                    </button>
                    <button class="btn-small btn-primary" onclick="kisanConnect.addToCart(${product.id})">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
            </div>
        `;
        
        return card;
    }

    // Helper functions for images and icons
    getProductImage(productName) {
        const imageMap = {
            'tomato': 'https://images.unsplash.com/photo-1607305387299-a3d9611cd469?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8dG9tYXRvfGVufDB8fDB8fHww&fm=jpg&q=60&w=3000',
            'potato': 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&h=300&fit=crop',
            'carrot': 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400&h=300&fit=crop',
            'spinach': 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=300&fit=crop',
            'apple': 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=400&h=300&fit=crop',
            'banana': 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=300&fit=crop',
            'orange': 'https://images.unsplash.com/photo-1547514701-42782101795e?w=400&h=300&fit=crop',
            'milk': 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&h=300&fit=crop',
            'honey': 'https://i0.wp.com/post.healthline.com/wp-content/uploads/2021/04/honey-1296x728-header.jpg?w=1155&h=1528',
            'egg': 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400&h=300&fit=crop',
            'eggs': 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400&h=300&fit=crop'
        };
        
        const lowerName = productName.toLowerCase();
        for (const [key, image] of Object.entries(imageMap)) {
            if (lowerName.includes(key)) {
                return image;
            }
        }
        
        return this.getFallbackImage('vegetables');
    }

    getFallbackImage(category) {
        const fallbackImages = {
            'vegetables': 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&h=300&fit=crop',
            'fruits': 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=400&h=300&fit=crop',
            'dairy': 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&h=300&fit=crop',
            'spices': 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&h=300&fit=crop'
        };
        return fallbackImages[category] || fallbackImages.vegetables;
    }

    getCategoryIcon(category) {
        const icons = {
            'vegetables': '🥦',
            'fruits': '🍎', 
            'grains': '🌾',
            'spices': '🌶️',
            'dairy': '🥛'
        };
        return icons[category] || '🌱';
    }

    generateStarRating(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        
        let stars = '';
        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="fas fa-star"></i>';
        }
        if (hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        }
        const emptyStars = 5 - Math.ceil(rating);
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="far fa-star"></i>';
        }
        return stars;
    }

    async searchProducts() {
        const searchTerm = document.getElementById('searchInput').value;
        const categoryId = document.getElementById('categoryFilter').value;
        const state = document.getElementById('stateFilter').value;
        const certification = document.getElementById('certificationFilter').value;

        const filters = {
            q: searchTerm,
            category_id: categoryId,
            state: state,
            certification: certification
        };

        Object.keys(filters).forEach(key => {
            if (!filters[key]) delete filters[key];
        });

        await this.loadProducts(filters);
    }

    scrollToMarketplace() {
        document.getElementById('marketplace').scrollIntoView({ behavior: 'smooth' });
    }

    showLoginModal() {
        document.getElementById('loginModal').style.display = 'block';
    }

    showSignupModal() {
        document.getElementById('signupModal').style.display = 'block';
    }

    closeModals() {
        document.getElementById('loginModal').style.display = 'none';
        document.getElementById('signupModal').style.display = 'none';
    }

    switchToSignup() {
        document.getElementById('loginModal').style.display = 'none';
        document.getElementById('signupModal').style.display = 'block';
    }

    toggleFarmerFields(show) {
        const farmerFields = document.getElementById('farmerFields');
        farmerFields.classList.toggle('hidden', !show);
    }

    async handleLogin(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const mobile = formData.get('mobile');
        const password = formData.get('password');

        try {
            const response = await fetch(`${this.API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mobile, password })
            });

            const data = await response.json();

            if (response.ok) {
                this.currentUser = data.user;
                this.closeModals();
                this.updateUIForLoggedInUser();
                this.showNotification('Login successful!', 'success');
            } else {
                this.showNotification(data.error, 'error');
            }
        } catch (error) {
            this.showNotification('Login failed. Please try again.', 'error');
        }
    }

    async handleSignup(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const userType = document.getElementById('userType').value;

        const userData = {
            name: formData.get('name'),
            mobile: formData.get('mobile'),
            email: formData.get('email'),
            password: 'default123',
            user_type: userType
        };

        if (userType === 'farmer') {
            userData.farmer_profile = {
                farm_name: formData.get('farm_name'),
                village_town: formData.get('village_town'),
                district: formData.get('district'),
                state: document.getElementById('stateSelect').value,
                pincode: formData.get('pincode'),
                total_land_area: parseFloat(formData.get('land_area')) || 0,
                farming_type: document.getElementById('farmingType').value
            };
        }

        try {
            const response = await fetch(`${this.API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });

            const data = await response.json();

            if (response.ok) {
                this.closeModals();
                this.showNotification('Account created successfully! Please login.', 'success');
            } else {
                this.showNotification(data.error, 'error');
            }
        } catch (error) {
            this.showNotification('Registration failed. Please try again.', 'error');
        }
    }

    updateUIForLoggedInUser() {
        const navMenu = document.querySelector('.nav-menu');
        navMenu.innerHTML = `
            <a href="#home" class="nav-link" data-lang="nav_home">Home</a>
            <a href="#marketplace" class="nav-link" data-lang="nav_marketplace">Marketplace</a>
            <a href="#dashboard" class="nav-link" data-lang="nav_dashboard">Dashboard</a>
            <a href="#profile" class="nav-link" data-lang="nav_profile">Profile</a>
            <div class="user-menu">
                <span>Welcome, ${this.currentUser.name}</span>
                <button class="btn-logout" onclick="kisanConnect.logout()" data-lang="btn_logout">Logout</button>
            </div>
        `;
    }

    logout() {
        this.currentUser = null;
        location.reload();
    }

    viewProduct(productId) {
        this.showNotification(`Viewing product ${productId}`, 'info');
    }

    addToCart(productId) {
        this.showNotification('Product added to cart!', 'success');
    }

    showNotification(message, type = 'info') {
        alert(`${type.toUpperCase()}: ${message}`);
    }

    checkAuthentication() {
        const savedUser = localStorage.getItem('kisanConnectUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.updateUIForLoggedInUser();
        }
    }
}

// Initialize the application
const kisanConnect = new KisanConnect();

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    const loginModal = document.getElementById('loginModal');
    const signupModal = document.getElementById('signupModal');
    
    if (e.target === loginModal) loginModal.style.display = 'none';
    if (e.target === signupModal) signupModal.style.display = 'none';
});
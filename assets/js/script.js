// Welcome to NailArt Pro's JavaScript
// This file powers all the interactive features on our site

window.addEventListener('load', () => {
    const loader = document.getElementById('pageLoader');
    if (loader) {
        loader.style.opacity = '0';
        setTimeout(() => loader.style.display = 'none', 300);
    }
    preloadImages();
});

// Preload key images for smoother experience
function preloadImages() {
    const images = [
        './assets/images/home/nail-art-2688470_1280.jpg',
        './assets/images/hero/front image Rose Gold Luxury Set.png',
        './assets/images/hero/nailio diamonshine frontimage.png'
    ];

    images.forEach(src => {
        const img = new Image();
        img.src = src;
    });
}

// Debounce function to limit how often things fire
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

// Main app state
const appState = {
    cart: [],
    wishlist: [],
    currentUser: null,
    cartTotal: 0,
    shippingCost: 0,
};

// Load wishlist from localStorage
function loadWishlist() {
    const saved = localStorage.getItem('nailartpro_wishlist');
    if (saved) {
        try {
            appState.wishlist = JSON.parse(saved);
        } catch (error) {
            console.log('Error loading wishlist, starting fresh');
            appState.wishlist = [];
        }
    }
}

// Save wishlist to localStorage
function saveWishlist() {
    try {
        localStorage.setItem('nailartpro_wishlist', JSON.stringify(appState.wishlist));
    } catch (error) {
        console.log('Could not save wishlist');
    }
}

// Our product catalog
const products = [
    {
        id: 1,
        name: "Rose Gold Luxury Set",
        price: 1299,
        rating: 5,
        reviews: 124,
        category: "polish",
        image: "rose-gold"
    },
    {
        id: 2,
        name: "Diamond Shine Polish",
        price: 599,
        rating: 5,
        reviews: 98,
        category: "polish",
        image: "diamond"
    },
    {
        id: 3,
        name: "Pro Artist Brush Set",
        price: 899,
        rating: 5,
        reviews: 156,
        category: "tools",
        image: "brush-set"
    },
    {
        id: 4,
        name: "UV Gel Base & Top Coat",
        price: 749,
        rating: 5,
        reviews: 87,
        category: "gel",
        image: "uv-gel"
    },
    {
        id: 5,
        name: "Premium Matte Black Polish",
        price: 549,
        rating: 5,
        reviews: 64,
        category: "polish",
        image: "matte-black"
    },
    {
        id: 6,
        name: "Glitter Collection - 6 Pack",
        price: 1099,
        rating: 5,
        reviews: 132,
        category: "art",
        image: "glitter"
    },
    {
        id: 7,
        name: "Professional Nail Buffer",
        price: 299,
        rating: 5,
        reviews: 76,
        category: "tools",
        image: "buffer"
    },
    {
        id: 8,
        name: "Cuticle Oil Luxury Bottle",
        price: 449,
        rating: 5,
        reviews: 89,
        category: "care",
        image: "cuticle-oil"
    },
    {
        id: 9,
        name: "Stamping Plate Set Pro",
        price: 799,
        rating: 5,
        reviews: 112,
        category: "art",
        image: "stamping"
    },
    {
        id: 10,
        name: "Metallic Gold Foil",
        price: 399,
        rating: 5,
        reviews: 54,
        category: "accessories",
        image: "foil"
    },
];

// DOM elements
const cartBadge = document.getElementById('cartBadge');
const wishlistBadge = document.getElementById('wishlistBadge');

const cartItems = document.getElementById('cartItems');
const subtotalEl = document.getElementById('subtotal');
const shippingEl = document.getElementById('shipping');
const totalEl = document.getElementById('total');
const productsGrid = document.getElementById('productsGrid');
const categoryFilter = document.getElementById('categoryFilter');
const priceRange = document.getElementById('priceRange');
const priceValue = document.getElementById('priceValue');
const sortFilter = document.getElementById('sortFilter');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const logoutBtn = document.getElementById('logoutBtn');
const contactForm = document.getElementById('contactForm');
const galleryUploadForm = document.getElementById('galleryUploadForm');
const galleryGrid = document.getElementById('galleryGrid');
const addToCartBtn = document.getElementById('addToCartBtn');
const productQty = document.getElementById('productQty');
const payNowBtn = document.getElementById('payNowBtn');

// Initialize everything when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
    loadWishlist();
    renderProducts();
    setupEventListeners();
    updateCartUI();
    updateWishlistUI();
    initializeGalleryLikes();
    checkCookieConsent();
    updateWishlistBadgeOnPage();
});

// Cookie consent handling
function checkCookieConsent() {
    const cookieConsent = localStorage.getItem('nailartpro_cookie_consent');
    const banner = document.getElementById('cookieConsent');

    if (!cookieConsent && banner) {
        // Show banner after a short delay
        setTimeout(() => {
            banner.classList.add('show');
            banner.style.display = 'block';
            banner.style.visibility = 'visible';
            banner.style.opacity = '1';
        }, 1000);
    } else if (banner) {
        banner.style.display = 'none';
        banner.classList.remove('show');
    }
}

// Accept cookies
function acceptCookies() {
    localStorage.setItem('nailartpro_cookie_consent', 'accepted');
    const banner = document.getElementById('cookieConsent');
    if (banner) {
        banner.classList.remove('show');
        banner.style.opacity = '0';
        setTimeout(() => {
            banner.style.display = 'none';
        }, 300);
    }
    showToast('Cookies accepted! 🍪', 'success');
}

// Reject non-essential cookies
function rejectCookies() {
    localStorage.setItem('nailartpro_cookie_consent', 'rejected');
    const banner = document.getElementById('cookieConsent');
    if (banner) {
        banner.classList.remove('show');
        banner.style.opacity = '0';
        setTimeout(() => {
            banner.style.display = 'none';
        }, 300);
    }
    showToast('Non-essential cookies rejected', 'info');
}

// Setup event listeners
function setupEventListeners() {
    // Product filters
    categoryFilter?.addEventListener('change', renderProducts);
    priceRange?.addEventListener('input', debounce((e) => {
        priceValue.textContent = e.target.value;
        renderProducts();
    }, 200));
    sortFilter?.addEventListener('change', renderProducts);

    // Form submissions
    loginForm?.addEventListener('submit', handleLogin);
    signupForm?.addEventListener('submit', handleSignup);
    contactForm?.addEventListener('submit', handleContactSubmit);
    galleryUploadForm?.addEventListener('submit', handleGalleryUpload);
    logoutBtn?.addEventListener('click', handleLogout);

    // Add to cart buttons
    addToCartBtn?.addEventListener('click', addProductToCart);

    // Payment button
    payNowBtn?.addEventListener('click', processPayment);
    
    // Payment method toggle
    initPaymentMethodToggle();

    // Quantity buttons
    document.querySelectorAll('.qty-decrease')?.forEach(btn => {
        btn.addEventListener('click', () => decreaseQty());
    });
    document.querySelectorAll('.qty-increase')?.forEach(btn => {
        btn.addEventListener('click', () => increaseQty());
    });

    // Quick view buttons
    document.querySelectorAll('.quick-view').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const productId = parseInt(btn.getAttribute('data-product-id'));
            if (productId) {
                loadProductDetail(productId);
            }
        });
    });

    // Handle add to cart clicks
    document.addEventListener('click', (e) => {
        if (e.target.textContent.includes('Add to Cart') && !e.target.id) {
            const productCard = e.target.closest('.product-card');
            if (productCard) {
                const productName = productCard.querySelector('.product-name').textContent;
                const priceText = productCard.querySelector('.product-price').textContent;
                const price = parseInt(priceText.replace('$', ''));
                addToCartDirect({ name: productName, price: price, quantity: 1 });
            }
        }
    });

    // Use event delegation for wishlist buttons - this is the key fix!
    document.addEventListener('click', function(e) {
        const wishlistBtn = e.target.closest('.wishlist-toggle');
        if (wishlistBtn) {
            e.preventDefault();
            e.stopPropagation();
            handleWishlistToggle(wishlistBtn);
        }
    });
}

// Handle wishlist toggle - extracted from attachWishlistHandlers
function handleWishlistToggle(button) {
    const productCard = button.closest('.product-card');
    if (!productCard) return;
    
    // Get product ID from button or parent card
    const productId = parseInt(button.getAttribute('data-product-id')) || 
                      parseInt(productCard.getAttribute('data-product-id'));
    
    if (!productId) return;
    
    // Get product details from the DOM
    const productName = productCard.querySelector('.product-name')?.textContent || 'Product';
    const priceText = productCard.querySelector('.product-price')?.textContent || '$0';
    const productPrice = parseFloat(priceText.replace('$', '').replace(',', ''));
    const productImg = productCard.querySelector('.product-img');
    const productImage = productImg ? productImg.src : './assets/images/products/placeholder.jpg';
    const productCategory = productCard.getAttribute('data-category') || 'Nail Polish';
    
    // Get current wishlist
    let wishlist = JSON.parse(localStorage.getItem('nailartpro_wishlist')) || [];
    const existingIndex = wishlist.findIndex(item => item.id === productId);
    const icon = button.querySelector('i');
    
    if (existingIndex > -1) {
        // Remove from wishlist
        wishlist.splice(existingIndex, 1);
        if (icon) {
            icon.classList.remove('fas');
            icon.classList.add('far');
        }
        showToast('❤️ Removed from wishlist', 'info');
    } else {
        // Add to wishlist
        wishlist.push({
            id: productId,
            name: productName,
            price: productPrice,
            image: productImage,
            category: productCategory,
            addedAt: new Date().toISOString()
        });
        if (icon) {
            icon.classList.remove('far');
            icon.classList.add('fas');
        }
        showToast('💖 Added to wishlist!', 'success');
        
        // Animation
        button.style.transform = 'scale(1.3)';
        setTimeout(() => {
            button.style.transform = 'scale(1)';
        }, 200);
    }
    
    // Save and update
    localStorage.setItem('nailartpro_wishlist', JSON.stringify(wishlist));
    appState.wishlist = wishlist;
    updateWishlistBadge();
    updateWishlistUI();
    updateWishlistBadgeOnPage();
}

// Render products with filters
function renderProducts() {
    const category = categoryFilter?.value || '';
    const maxPrice = parseInt(priceRange?.value || '5000');
    const sort = sortFilter?.value || 'popular';

    // Filter products
    let filtered = products.filter(p => {
        return (!category || p.category === category) && p.price <= maxPrice;
    });

    // Sort products
    switch (sort) {
        case 'price-low':
            filtered.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filtered.sort((a, b) => b.price - a.price);
            break;
        case 'newest':
            filtered.reverse();
            break;
        case 'rating':
            filtered.sort((a, b) => b.rating - a.rating);
            break;
    }

    if (!productsGrid) return;

    // Product images mapping
    const productImagePaths = {
        1: './assets/images/hero/front image Rose Gold Luxury Set.png',
        2: './assets/images/hero/nailio diamonshine frontimage.png',
        3: './assets/images/hero/Pro Artist Brush Set front image.png',
        4: './assets/images/hero/UV Gel Base Top Coat front image.png',
        5: './assets/images/hero/Premium Matte Black Polish front image.png',
        6: './assets/images/hero/Glitter Collection 6 Pack front image.png',
        7: './assets/images/hero/Professional Nail Buffer front image.png',
        8: './assets/images/hero/Cuticle Oil Luxury Bottle front image.png',
        9: './assets/images/hero/Stamping Plate Set Pro front image.png',
        10: './assets/images/hero/Metallic Gold Foil front image.png'
    };

    // Get current wishlist to set initial heart state
    const wishlist = JSON.parse(localStorage.getItem('nailartpro_wishlist')) || [];

    productsGrid.innerHTML = filtered.map(product => {
        const imagePath = productImagePaths[product.id];
        const imageHtml = imagePath
            ? `<img src="${imagePath}" alt="${product.name}" class="product-img" loading="lazy" onerror="this.style.display='none'; this.parentElement.querySelector('.image-placeholder-small').style.display='flex';">`
            : '';
        
        // Check if this product is in wishlist
        const isInWishlist = wishlist.some(item => item.id === product.id);
        const heartClass = isInWishlist ? 'fas' : 'far';

        return `
        <div class="col-md-6 col-lg-3">
            <div class="product-card" data-product-id="${product.id}" data-category="${product.category}">
                <div class="product-image">
                    ${imageHtml}
                    <div class="image-placeholder-small" style="${imagePath ? 'display: none;' : ''}">
                        <i class="fas fa-nail-polish"></i>
                    </div>
                    <div class="product-hover-icons">
                        <a href="#" class="hover-icon wishlist-toggle" data-product-id="${product.id}" title="Add to Wishlist">
                            <i class="${heartClass} fa-heart"></i>
                        </a>
                        <a href="#" class="hover-icon quick-view" data-bs-toggle="modal" data-bs-target="#productDetailModal"
                           onclick="loadProductDetail(${product.id})" title="Quick View">
                            <i class="fas fa-eye"></i>
                        </a>
                    </div>
                </div>
                <div class="product-info">
                    <h5 class="product-name">${product.name}</h5>
                    <div class="product-rating">
                        <span class="stars">★★★★★</span>
                        <span class="rating-text">(${product.reviews} reviews)</span>
                    </div>
                    <p class="product-price">$${product.price}</p>
                    <button class="btn btn-sm btn-outline-luxury w-100">Add to Cart</button>
                </div>
            </div>
        </div>
        `;
    }).join('');
}

// Cart functions
function addToCartDirect(item) {
    const existingItem = appState.cart.find(i => i.name === item.name);
    
    if (existingItem) {
        existingItem.quantity += item.quantity;
    } else {
        const product = products.find(p => p.name === item.name);
        if (product && !item.id) {
            item.id = product.id;
        }
        if (product && !item.image) {
            const productImagePaths = {
                1: './assets/images/hero/front image Rose Gold Luxury Set.png',
                2: './assets/images/hero/nailio diamonshine frontimage.png',
                3: './assets/images/hero/Pro Artist Brush Set front image.png',
                4: './assets/images/hero/UV Gel Base Top Coat front image.png',
                5: './assets/images/hero/Premium Matte Black Polish front image.png',
                6: './assets/images/hero/Glitter Collection 6 Pack front image.png',
                7: './assets/images/hero/Professional Nail Buffer front image.png',
                8: './assets/images/hero/Cuticle Oil Luxury Bottle front image.png',
                9: './assets/images/hero/Stamping Plate Set Pro front image.png',
                10: './assets/images/hero/Metallic Gold Foil front image.png'
            };
            item.image = productImagePaths[product.id];
        }
        appState.cart.push(item);
    }
    
    saveCart();
    updateCartUI();
    showCartNotification();
}

function addProductToCart() {
    const qty = parseInt(productQty?.value || 1);
    const modalTitle = document.querySelector('.modal-body .product-detail-name');
    const modalPrice = document.querySelector('.modal-body .product-detail-price');
    
    if (modalTitle && modalPrice) {
        const name = modalTitle.textContent;
        const price = parseInt(modalPrice.textContent.replace('$', ''));
        
        addToCartDirect({ name, price, quantity: qty });
        productQty.value = 1;
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('productDetailModal'));
        modal?.hide();
    }
}

function increaseQty() {
    const qty = productQty;
    if (qty && parseInt(qty.value) < 10) {
        qty.value = parseInt(qty.value) + 1;
    }
}

function decreaseQty() {
    const qty = productQty;
    if (qty && parseInt(qty.value) > 1) {
        qty.value = parseInt(qty.value) - 1;
    }
}

function updateCartUI() {
    const itemCount = appState.cart.reduce((sum, item) => sum + item.quantity, 0);
    cartBadge.textContent = itemCount;

    const subtotal = appState.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = itemCount > 0 ? 99 : 0;
    const total = subtotal + shipping;

    appState.cartTotal = subtotal;
    appState.shippingCost = shipping;

    if (subtotalEl) subtotalEl.textContent = `$${subtotal}`;
    if (shippingEl) shippingEl.textContent = `$${shipping}`;
    if (totalEl) totalEl.textContent = `$${total}`;

    // Update checkout page
    const checkoutSubtotal = document.getElementById('checkoutSubtotal');
    const checkoutShipping = document.getElementById('checkoutShipping');
    const checkoutTotal = document.getElementById('checkoutTotal');
    const checkoutSummary = document.getElementById('checkoutSummary');

    if (checkoutSubtotal) {
        checkoutSubtotal.textContent = `$${subtotal}`;
        checkoutShipping.textContent = `$${shipping}`;
        checkoutTotal.textContent = `$${total}`;
        
        checkoutSummary.innerHTML = appState.cart.map((item, i) => `
            <div class="summary-row">
                <span>${item.name} x${item.quantity}</span>
                <span>$${item.price * item.quantity}</span>
            </div>
        `).join('');
    }

    // Render cart items
    if (cartItems) {
        if (appState.cart.length === 0) {
            cartItems.innerHTML = '<p class="text-muted text-center py-5">Your cart is empty</p>';
        } else {
            const productImagePaths = {
                1: './assets/images/hero/front image Rose Gold Luxury Set.png',
                2: './assets/images/hero/nailio diamonshine frontimage.png',
                3: './assets/images/hero/Pro Artist Brush Set front image.png',
                4: './assets/images/hero/UV Gel Base Top Coat front image.png',
                5: './assets/images/hero/Premium Matte Black Polish front image.png',
                6: './assets/images/hero/Glitter Collection 6 Pack front image.png',
                7: './assets/images/hero/Professional Nail Buffer front image.png',
                8: './assets/images/hero/Cuticle Oil Luxury Bottle front image.png',
                9: './assets/images/hero/Stamping Plate Set Pro front image.png',
                10: './assets/images/hero/Metallic Gold Foil front image.png'
            };
            
            cartItems.innerHTML = appState.cart.map((item, index) => {
                const imagePath = item.image || (item.id ? productImagePaths[item.id] : null);
                const imageHtml = imagePath 
                    ? `<img src="${imagePath}" alt="${item.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;">` 
                    : `<i class="fas fa-nail-polish"></i>`;
                
                return `
                <div class="cart-item">
                    <div class="cart-item-image">
                        ${imageHtml}
                    </div>
                    <div class="cart-item-details">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-price">$${item.price}</div>
                        <div class="cart-item-qty">
                            <button onclick="updateCartItemQty(${index}, -1)">−</button>
                            <span>${item.quantity}</span>
                            <button onclick="updateCartItemQty(${index}, 1)">+</button>
                        </div>
                        <div class="cart-remove" onclick="removeFromCart(${index})">Remove</div>
                    </div>
                </div>
                `;
            }).join('');
        }
    }
}

function saveCart() {
    localStorage.setItem('nailartpro_cart', JSON.stringify(appState.cart));
}

function loadCart() {
    const saved = localStorage.getItem('nailartpro_cart');
    if (saved) {
        appState.cart = JSON.parse(saved);
    }
}

// Load product details in modal
function loadProductDetail(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const modalTitle = document.getElementById('productModalTitle');
    const modalName = document.getElementById('productDetailName');
    const modalPrice = document.getElementById('productDetailPrice');
    const modalStars = document.getElementById('productDetailStars');
    const modalReviews = document.getElementById('productDetailReviews');

    if (modalTitle) modalTitle.textContent = product.name;
    if (modalName) modalName.textContent = product.name;
    if (modalPrice) modalPrice.textContent = `$${product.price}`;
    
    const starsCount = product.rating;
    const starsHtml = '★'.repeat(starsCount) + '☆'.repeat(5 - starsCount);
    if (modalStars) modalStars.textContent = starsHtml;
    if (modalReviews) modalReviews.textContent = `(${product.reviews} reviews)`;
    
    if (productQty) productQty.value = 1;

    const mainImg = document.getElementById('mainProductImg');
    const thumbnails = document.querySelectorAll('.thumbnail-item');
    
    const productImageMap = {
        1: { main: './assets/images/hero/front image Rose Gold Luxury Set.png', thumbs: ['./assets/images/hero/Rose Gold Luxury Set 1.png', './assets/images/hero/Rose Gold Luxury Set image 2.png', './assets/images/hero/Rose Gold Luxury Set3.png'] },
        2: { main: './assets/images/hero/nailio diamonshine frontimage.png', thumbs: ['./assets/images/hero/Diamond Shine Polish 1 image.png', './assets/images/hero/diamond sine 2nd image.png', './assets/images/hero/diamonshone 3rd image.png'] },
        3: { main: './assets/images/hero/Pro Artist Brush Set front image.png', thumbs: ['./assets/images/hero/Pro Artist Brush Set image 1.png', './assets/images/hero/Pro Artist Brush Set imag 2.png', './assets/images/hero/Pro Artist Brush Setlast image 3.png'] },
        4: { main: './assets/images/hero/UV Gel Base Top Coat front image.png', thumbs: ['./assets/images/hero/UV Gel Base Top Coat 1.png', './assets/images/hero/UV Gel Base Top Coat 2.png', './assets/images/hero/UV Gel Base Top Coat 3.png'] },
        5: { main: './assets/images/hero/Premium Matte Black Polish front image.png', thumbs: ['./assets/images/hero/Premium Matte Black Polish 1.png', './assets/images/hero/Premium Matte Black Polish 2.png', './assets/images/hero/Premium Matte Black Polish 3.png'] },
        6: { main: './assets/images/hero/Glitter Collection 6 Pack front image.png', thumbs: ['./assets/images/hero/Glitter Collection 6 Pack 1.png', './assets/images/hero/Glitter Collection 6 Pack 2.png', './assets/images/hero/Glitter Collection 6 Pack 3.png'] },
        7: { main: './assets/images/hero/Professional Nail Buffer front image.png', thumbs: ['./assets/images/hero/Professional Nail Buffer 1.png', './assets/images/hero/Professional Nail Buffer 2.png', './assets/images/hero/Professional Nail Buffer 3.png'] },
        8: { main: './assets/images/hero/Cuticle Oil Luxury Bottle front image.png', thumbs: ['./assets/images/hero/Cuticle Oil Luxury Bottle 1.png', './assets/images/hero/Cuticle Oil Luxury Bottle 2.png', './assets/images/hero/Cuticle Oil Luxury Bottle 3.png'] },
        9: { main: './assets/images/hero/Stamping Plate Set Pro front image.png', thumbs: ['./assets/images/hero/Stamping Plate Set Pro 1.png', './assets/images/hero/Stamping Plate Set Pro 2.png', './assets/images/hero/Stamping Plate Set Pro 3.png'] },
        10: { main: './assets/images/hero/Metallic Gold Foil front image.png', thumbs: ['./assets/images/hero/Metallic Gold Foil 1.png', './assets/images/hero/Metallic Gold Foil 2.png', './assets/images/hero/Metallic Gold Foil 3.png'] }
    };

    const imageData = productImageMap[productId] || {
        main: '',
        thumbs: ['', '', '']
    };

    if (mainImg) {
        mainImg.src = imageData.main;
    }

    thumbnails.forEach((thumb, index) => {
        const img = thumb.querySelector('.gallery-thumb-img');
        if (img) {
            img.src = imageData.thumbs[index] || './assets/images/products/placeholder-thumb-' + (index + 1) + '.jpg';
        }
        
        thumb.classList.remove('active');
        thumb.style.borderColor = '#ddd';
        
        if (index === 0) {
            thumb.classList.add('active');
            thumb.style.borderColor = 'var(--primary-color)';
        }
    });
}

// Update main image when thumbnail is clicked
function updateMainImage(thumbnail) {
    const img = thumbnail.querySelector('.gallery-thumb-img');
    if (img) {
        const mainImg = document.getElementById('mainProductImg');
        if (mainImg) {
            mainImg.src = img.src;
        }
    }
    
    // Update active state
    document.querySelectorAll('.thumbnail-item').forEach(t => {
        t.classList.remove('active');
        t.style.borderColor = '#ddd';
    });
    thumbnail.classList.add('active');
    thumbnail.style.borderColor = 'var(--primary-color)';
}

// Navigation
function navigateTo(sectionId) {
    const specialSections = ['checkout', 'wishlist', 'dashboard'];
    
    specialSections.forEach(id => {
        const section = document.getElementById(id);
        if (section) {
            section.classList.add('hidden');
        }
    });
    
    if (specialSections.includes(sectionId)) {
        const target = document.getElementById(sectionId);
        if (target) {
            target.classList.remove('hidden');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    } else {
        const target = document.getElementById(sectionId);
        if (target) {
            const navbar = document.querySelector('.navbar');
            const navbarHeight = navbar ? navbar.offsetHeight : 0;
            const targetPosition = target.offsetTop - navbarHeight;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    }

    const offcanvas = bootstrap.Offcanvas.getInstance(document.getElementById('cartOffcanvas'));
    offcanvas?.hide();
}

// Auth functions
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        alert('Please fill in all fields');
        return;
    }

    appState.currentUser = { email, name: email.split('@')[0] };
    localStorage.setItem('nailartpro_user', JSON.stringify(appState.currentUser));
    
    alert('Welcome back! Logged in successfully.');
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
    modal.hide();

    loginForm.reset();
    
    setTimeout(() => navigateTo('dashboard'), 500);
}

function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;

    if (!name || !email || !password) {
        alert('Please fill in all fields');
        return;
    }

    if (password.length < 6) {
        alert('Password must be at least 6 characters');
        return;
    }

    appState.currentUser = { email, name };
    localStorage.setItem('nailartpro_user', JSON.stringify(appState.currentUser));
    
    alert(`Welcome, ${name}! Your account has been created.`);
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('signupModal'));
    modal.hide();

    signupForm.reset();
    
    setTimeout(() => navigateTo('dashboard'), 500);
}

function handleLogout() {
    appState.currentUser = null;
    localStorage.removeItem('nailartpro_user');
    alert('Logged out successfully');
    navigateTo('home');
}

function checkUserSession() {
    const saved = localStorage.getItem('nailartpro_user');
    if (saved) {
        appState.currentUser = JSON.parse(saved);
    }
}

// Update wishlist badge on page
function updateWishlistBadgeOnPage() {
    const wishlistBadge = document.getElementById('wishlistBadge');
    if (wishlistBadge) {
        const wishlist = JSON.parse(localStorage.getItem('nailartpro_wishlist')) || [];
        wishlistBadge.textContent = wishlist.length;
    }
}

// Update wishlist UI
function updateWishlistUI() {
    const wishlistCount = appState.wishlist.length;
    if (wishlistBadge) {
        wishlistBadge.textContent = wishlistCount;
    }
    
    renderWishlistPage();
}

// Render wishlist page
function renderWishlistPage() {
    const wishlistGrid = document.getElementById('wishlistGrid');
    const wishlistEmpty = document.getElementById('wishlistEmpty');
    
    if (!wishlistGrid || !wishlistEmpty) return;
    
    if (appState.wishlist.length === 0) {
        wishlistEmpty.style.display = 'block';
        wishlistGrid.innerHTML = '';
    } else {
        wishlistEmpty.style.display = 'none';
        
        const productImagePaths = {
            1: './assets/images/hero/front image Rose Gold Luxury Set.png',
            2: './assets/images/hero/nailio diamonshine frontimage.png',
            3: './assets/images/hero/Pro Artist Brush Set front image.png',
            4: './assets/images/hero/UV Gel Base Top Coat front image.png',
            5: './assets/images/hero/Premium Matte Black Polish front image.png',
            6: './assets/images/hero/Glitter Collection 6 Pack front image.png',
            7: './assets/images/hero/Professional Nail Buffer front image.png',
            8: './assets/images/hero/Cuticle Oil Luxury Bottle front image.png',
            9: './assets/images/hero/Stamping Plate Set Pro front image.png',
            10: './assets/images/hero/Metallic Gold Foil front image.png'
        };
        
        wishlistGrid.innerHTML = appState.wishlist.map((item, index) => {
            const imagePath = productImagePaths[item.id];
            const imageHtml = imagePath 
                ? `<img src="${imagePath}" alt="${item.name}" loading="lazy" onerror="this.style.display='none';">`
                : `<div class="image-placeholder-small"><i class="fas fa-nail-polish"></i></div>`;
            
            return `
            <div class="col-md-6 col-lg-3">
                <div class="wishlist-item-card">
                    <div class="wishlist-item-image">
                        ${imageHtml}
                        <button class="wishlist-remove-btn" onclick="removeFromWishlist(${index})" title="Remove from wishlist">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="wishlist-item-info">
                        <h5 class="wishlist-item-name">${item.name}</h5>
                        <div class="wishlist-item-rating">
                            <span class="stars">★★★★★</span>
                            <span class="text-muted">(${item.reviews || 0})</span>
                        </div>
                        <p class="wishlist-item-price">$${item.price}</p>
                        <div class="wishlist-actions">
                            <button class="btn btn-sm btn-primary btn-luxury" onclick="addWishlistItemToCart(${index})">
                                <i class="fas fa-shopping-cart me-1"></i> Add to Cart
                            </button>
                            <button class="btn btn-sm btn-outline-luxury" onclick="loadProductDetail(${item.id}); document.querySelector('[data-bs-target=\\'#productDetailModal\\']').click();">
                                <i class="fas fa-eye"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            `;
        }).join('');
    }
}

function removeFromWishlist(index) {
    if (appState.wishlist[index]) {
        appState.wishlist.splice(index, 1);
        saveWishlist();
        updateWishlistUI();
        showToast('Removed from wishlist', 'info');
    }
}

function addWishlistItemToCart(index) {
    const item = appState.wishlist[index];
    if (item) {
        addToCartDirect({ name: item.name, price: item.price, quantity: 1 });
    }
}

// Gallery functions
function toggleGalleryLikeOld(btn) {
    const icon = btn.querySelector('i');
    const likeCount = btn.closest('.gallery-item').querySelector('.gallery-likes');
    
    btn.classList.toggle('liked');
    
    if (btn.classList.contains('liked')) {
        icon.classList.remove('far');
        icon.classList.add('fas');
        let count = parseInt(likeCount.textContent);
        likeCount.textContent = `❤ ${count + 1} likes`;
    } else {
        icon.classList.remove('fas');
        icon.classList.add('far');
        let count = parseInt(likeCount.textContent);
        likeCount.textContent = `${count - 1} likes`;
    }
}

function handleGalleryUpload(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const newItem = document.createElement('div');
    newItem.className = 'col-md-6 col-lg-4';
    newItem.innerHTML = `
        <div class="gallery-item">
            <div class="gallery-image">
                <div class="image-placeholder-gallery" style="background-color: var(--bg-blush);">
                    <i class="fas fa-check-circle" style="color: var(--primary-color); font-size: 2rem;"></i>
                </div>
                <div class="gallery-overlay">
                    <button class="gallery-like-btn" onclick="toggleGalleryLikeOld(this)">
                        <i class="far fa-heart"></i>
                    </button>
                </div>
            </div>
            <div class="gallery-info">
                <h6>Your Uploaded Design</h6>
                <p class="gallery-likes"><i class="far fa-heart"></i> 0 likes</p>
            </div>
        </div>
    `;
    
    galleryGrid.insertBefore(newItem, galleryGrid.firstChild);
    alert('Design uploaded successfully!');
    galleryUploadForm.reset();
}

// Contact form
function handleContactSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(contactForm);
    const name = formData.get('name') || document.querySelector('#contactForm input[type="text"]')?.value;
    const email = formData.get('email') || document.querySelector('#contactForm input[type="email"]')?.value;
    const message = formData.get('message') || document.querySelector('#contactForm textarea')?.value;
    
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Sending...';
    
    setTimeout(() => {
        const subject = encodeURIComponent('Contact Form Submission from ' + name);
        const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
        const mailtoLink = `mailto:info@nailartpro.com?subject=${subject}&body=${body}`;
        
        window.location.href = mailtoLink;
        
        submitBtn.innerHTML = '<i class="fas fa-check me-2"></i>Sent!';
        submitBtn.style.background = '#28a745';
        
        const toast = document.createElement('div');
        toast.className = 'alert alert-success';
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        toast.innerHTML = '<i class="fas fa-envelope me-2"></i>Thank you! Your message has been sent.';
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
            contactForm.reset();
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
            submitBtn.style.background = '';
        }, 3000);
    }, 1000);
}

// Payment functions
function initPaymentMethodToggle() {
    const cardRadio = document.getElementById('card');
    const mobileRadio = document.getElementById('easypaisajazzcash');
    const codRadio = document.getElementById('cod');
    
    const cardForm = document.getElementById('cardDetailsForm');
    const mobileForm = document.getElementById('mobileDetailsForm');
    const codForm = document.getElementById('codDetailsForm');
    
    if (!cardRadio || !mobileRadio || !codRadio) return;
    
    if (cardForm) cardForm.style.display = 'block';
    if (mobileForm) mobileForm.style.display = 'none';
    if (codForm) codForm.style.display = 'none';
    
    cardRadio.addEventListener('change', () => {
        if (cardForm) cardForm.style.display = 'block';
        if (mobileForm) mobileForm.style.display = 'none';
        if (codForm) codForm.style.display = 'none';
    });
    
    mobileRadio.addEventListener('change', () => {
        if (cardForm) cardForm.style.display = 'none';
        if (mobileForm) mobileForm.style.display = 'block';
        if (codForm) codForm.style.display = 'none';
    });
    
    codRadio.addEventListener('change', () => {
        if (cardForm) cardForm.style.display = 'none';
        if (mobileForm) mobileForm.style.display = 'none';
        if (codForm) codForm.style.display = 'block';
    });
}

function processPayment() {
    const billingForm = document.getElementById('billingForm');
    
    if (!billingForm.checkValidity()) {
        alert('Please fill in all billing details');
        billingForm.reportValidity();
        return;
    }

    const selectedPayment = document.querySelector('input[name="payment"]:checked');
    const paymentMethod = selectedPayment ? selectedPayment.value : 'card';
    
    let paymentText = 'Credit/Debit Card';
    if (paymentMethod === 'mobile') paymentText = 'EasyPaisa/JazzCash';
    if (paymentMethod === 'cod') paymentText = 'Cash on Delivery';

    const payNowBtn = document.getElementById('payNowBtn');
    const originalText = payNowBtn.innerHTML;
    payNowBtn.disabled = true;
    payNowBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Processing...';
    
    setTimeout(() => {
        const orderNumber = Math.floor(100000 + Math.random() * 900000);
        const total = document.getElementById('checkoutTotal').textContent;
        
        appState.cart = [];
        saveCart();
        updateCartUI();
        
        billingForm.reset();
        
        payNowBtn.innerHTML = '<i class="fas fa-check me-2"></i>Success!';
        payNowBtn.style.background = '#28a745';
        
        setTimeout(() => {
            window.location.href = `payment-success.html?amount=${total.replace('$', '')}&method=${encodeURIComponent(paymentText)}&order=${orderNumber}`;
        }, 1000);
    }, 2000);
}

// Notification functions
function showCartNotification() {
    const toast = document.createElement('div');
    toast.className = 'alert alert-success';
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    toast.textContent = '✓ Added to cart';
    document.body.appendChild(toast);
    
    setTimeout(() => toast.remove(), 2000);
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `alert alert-${type}`;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.remove(), 2000);
}

// Gallery hearts
function initializeGalleryHearts() {
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    galleryItems.forEach((item, index) => {
        const overlay = item.querySelector('.gallery-overlay');
        const heart = overlay ? overlay.querySelector('.fa-heart') : null;
        
        if (overlay && heart) {
            const likedKey = `gallery_liked_${index}`;
            const isLiked = localStorage.getItem(likedKey) === 'true';
            
            if (isLiked) {
                heart.classList.remove('far');
                heart.classList.add('fas');
                heart.style.color = '#dc3545';
            }
            
            overlay.style.cursor = 'pointer';
            overlay.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                if (heart.classList.contains('far')) {
                    heart.classList.remove('far');
                    heart.classList.add('fas');
                    heart.style.color = '#dc3545';
                    localStorage.setItem(likedKey, 'true');
                    showGalleryLikeNotification('Added to favorites!');
                } else {
                    heart.classList.remove('fas');
                    heart.classList.add('far');
                    heart.style.color = '#fff';
                    localStorage.setItem(likedKey, 'false');
                    showGalleryLikeNotification('Removed from favorites');
                }
            });
        }
    });
}

function showGalleryLikeNotification(message) {
    const toast = document.createElement('div');
    toast.className = 'alert alert-info';
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    toast.innerHTML = `<i class="fas fa-heart me-2"></i>${message}`;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.remove(), 2000);
}

// Feedback form
document.addEventListener('DOMContentLoaded', function() {
    const feedbackForm = document.getElementById('feedbackForm');
    if (feedbackForm) {
        feedbackForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const rating = document.querySelector('input[name="rating"]:checked')?.value;
            const name = document.getElementById('feedbackName').value;
            const email = document.getElementById('feedbackEmail').value;
            const product = document.getElementById('feedbackProduct').value;
            const feedbackType = document.querySelector('input[name="feedbackType"]:checked')?.value;
            const message = document.getElementById('feedbackMessage').value;
            const recommend = document.querySelector('input[name="recommend"]:checked')?.value;
            const allowPublication = document.getElementById('allowPublication').checked;
            
            if (message.length < 20) {
                showToast('Please provide detailed feedback (minimum 20 characters)', 'warning');
                return;
            }
            
            const feedback = {
                rating,
                name,
                email,
                product,
                feedbackType,
                message,
                recommend,
                allowPublication,
                timestamp: new Date().toISOString()
            };
            
            const feedbacks = JSON.parse(localStorage.getItem('customerFeedbacks') || '[]');
            feedbacks.push(feedback);
            localStorage.setItem('customerFeedbacks', JSON.stringify(feedbacks));
            
            document.getElementById('feedbackForm').classList.add('hidden');
            document.getElementById('feedbackSuccess').classList.remove('hidden');
            
            showToast('Thank you for your feedback!', 'success');
        });
    }
});

function resetFeedbackForm() {
    const form = document.getElementById('feedbackForm');
    const success = document.getElementById('feedbackSuccess');
    
    form.reset();
    form.classList.remove('hidden');
    success.classList.add('hidden');
    
    document.getElementById('feedback').scrollIntoView({ behavior: 'smooth' });
}

// Membership
document.addEventListener('DOMContentLoaded', function() {
    const membershipModal = document.getElementById('membershipPaymentModal');
    
    if (membershipModal) {
        membershipModal.addEventListener('show.bs.modal', function(event) {
            const button = event.relatedTarget;
            const plan = button.getAttribute('data-plan');
            const price = button.getAttribute('data-price');
            
            document.getElementById('selectedPlanName').textContent = plan;
            document.getElementById('planNameDisplay').textContent = plan + ' Membership';
            document.getElementById('planPriceDisplay').textContent = price;
            document.getElementById('summaryMonthly').textContent = price;
            document.getElementById('summaryTotal').textContent = price;
            document.getElementById('summaryRecurring').textContent = price;
        });
    }
    
    const membershipCardRadio = document.getElementById('membershipCard');
    const membershipMobileRadio = document.getElementById('membershipMobile');
    const cardDetailsDiv = document.getElementById('membershipCardDetails');
    const mobileDetailsDiv = document.getElementById('membershipMobileDetails');
    
    if (membershipCardRadio && membershipMobileRadio) {
        membershipCardRadio.addEventListener('change', function() {
            if (this.checked) {
                cardDetailsDiv.classList.remove('hidden');
                mobileDetailsDiv.classList.add('hidden');
            }
        });
        
        membershipMobileRadio.addEventListener('change', function() {
            if (this.checked) {
                cardDetailsDiv.classList.add('hidden');
                mobileDetailsDiv.classList.remove('hidden');
            }
        });
    }
    
    const membershipPayBtn = document.getElementById('membershipPayBtn');
    if (membershipPayBtn) {
        membershipPayBtn.addEventListener('click', function() {
            processMembershipPayment();
        });
    }
});

function processMembershipPayment() {
    const form = document.getElementById('membershipPaymentForm');
    
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const termsCheckbox = document.getElementById('membershipTerms');
    if (!termsCheckbox.checked) {
        showToast('Please accept the Terms & Conditions to proceed', 'warning');
        return;
    }
    
    const formData = {
        name: document.getElementById('membershipName').value,
        email: document.getElementById('membershipEmail').value,
        phone: document.getElementById('membershipPhone').value,
        country: document.getElementById('membershipCountry').value,
        address: document.getElementById('membershipAddress').value,
        city: document.getElementById('membershipCity').value,
        postal: document.getElementById('membershipPostal').value,
        paymentMethod: document.querySelector('input[name="membershipPayment"]:checked')?.value,
        plan: document.getElementById('selectedPlanName').textContent,
        price: document.getElementById('planPriceDisplay').textContent,
        autoRenew: document.getElementById('membershipAutoRenew').checked,
        timestamp: new Date().toISOString()
    };
    
    if (formData.paymentMethod === 'card') {
        formData.cardNumber = document.getElementById('membershipCardNumber').value;
        formData.cardMonth = document.getElementById('membershipCardMonth').value;
        formData.cardYear = document.getElementById('membershipCardYear').value;
        formData.cardCVV = document.getElementById('membershipCardCVV').value;
        formData.cardName = document.getElementById('membershipCardName').value;
        
        if (!formData.cardNumber || !formData.cardMonth || !formData.cardYear || !formData.cardCVV || !formData.cardName) {
            showToast('Please fill in all card details', 'warning');
            return;
        }
    } else if (formData.paymentMethod === 'mobile') {
        formData.walletProvider = document.getElementById('membershipWalletProvider').value;
        formData.walletAccount = document.getElementById('membershipWalletAccount').value;
        
        if (!formData.walletProvider || !formData.walletAccount) {
            showToast('Please fill in wallet details', 'warning');
            return;
        }
    }
    
    const payBtn = document.getElementById('membershipPayBtn');
    payBtn.disabled = true;
    payBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Processing Payment...';
    
    setTimeout(() => {
        localStorage.setItem('membershipData', JSON.stringify(formData));
        localStorage.setItem('membershipActive', 'true');
        localStorage.setItem('membershipPlan', formData.plan);
        
        const modalElement = document.getElementById('membershipPaymentModal');
        const modal = bootstrap.Modal.getInstance(modalElement);
        modal.hide();
        
        payBtn.disabled = false;
        payBtn.innerHTML = '<i class="fas fa-lock me-2"></i>Complete Payment';
        
        form.reset();
        
        showMembershipSuccessNotification(formData.plan, formData.price);
        
        setTimeout(() => {
            window.location.href = 'payment-success.html';
        }, 3000);
        
    }, 2000);
}

function showMembershipSuccessNotification(plan, price) {
    const notification = document.createElement('div');
    notification.className = 'membership-success-notification';
    notification.innerHTML = `
        <div class="alert alert-success alert-dismissible fade show shadow-lg" role="alert" style="position: fixed; top: 100px; right: 20px; z-index: 9999; min-width: 350px; animation: slideInRight 0.5s ease;">
            <div class="d-flex align-items-center">
                <i class="fas fa-check-circle fa-3x text-success me-3"></i>
                <div>
                    <h5 class="alert-heading mb-1">Payment Successful!</h5>
                    <p class="mb-1">Welcome to ${plan} Membership</p>
                    <small class="text-muted">Monthly charge: $${price}</small>
                </div>
            </div>
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// Smooth scroll
function smoothScrollTo(sectionId) {
    event.preventDefault();
    
    const targetSection = document.getElementById(sectionId);
    
    if (targetSection) {
        const navbar = document.querySelector('.navbar');
        const navbarHeight = navbar ? navbar.offsetHeight : 0;
        
        const targetPosition = targetSection.offsetTop - navbarHeight;
        
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
        
        const navbarCollapse = document.getElementById('navbarNav');
        if (navbarCollapse && navbarCollapse.classList.contains('show')) {
            const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
            if (bsCollapse) {
                bsCollapse.hide();
            }
        }
    }
}

// Window load
window.addEventListener('load', () => {
    checkUserSession();
    renderProducts();
    loadCart();
    loadWishlist();
    updateCartUI();
    updateWishlistUI();
    initializeTutorialToggles();
    initializeGalleryHearts();
});

// Tutorial toggles
function initializeTutorialToggles() {
    document.querySelectorAll('.tutorial-toggle-btn').forEach(button => {
        button.addEventListener('click', function (e) {
            e.preventDefault();
            const tutorialId = this.getAttribute('data-tutorial-id');
            const descriptionElement = document.getElementById(`tutorial-desc-${tutorialId}`);
            
            if (descriptionElement) {
                const isActive = descriptionElement.classList.contains('active');
                descriptionElement.classList.toggle('active');
                
                if (isActive) {
                    this.textContent = 'Read More';
                } else {
                    this.textContent = 'Read Less';
                }
            }
        });
    });
}

// Anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && document.querySelector(href)) {
            e.preventDefault();
        }
    });
});

// Search functions
function toggleSearch(event) {
    event.preventDefault();
    const searchModal = document.getElementById('searchModal');
    searchModal.classList.toggle('active');
    
    if (searchModal.classList.contains('active')) {
        document.getElementById('searchInput').focus();
    }
}

document.getElementById('searchModal')?.addEventListener('click', function(e) {
    if (e.target === this) {
        toggleSearch(e);
    }
});

function performSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    const query = searchInput.value.toLowerCase().trim();
    
    if (!query) {
        searchResults.innerHTML = '<p style="text-align: center; color: #666;">Please enter a search term</p>';
        return;
    }
    
    const products = [
        { id: 1, name: 'Rose Gold Luxury Set', price: 89.99, image: './assets/images/hero/front image Rose Gold Luxury Set.png', category: 'polish' },
        { id: 2, name: 'Diamond Shine Polish', price: 29.99, image: './assets/images/hero/nailio diamonshine frontimage.png', category: 'polish' },
        { id: 3, name: 'Pro Artist Brush Set', price: 49.99, image: './assets/images/hero/Pro Artist Brush Set front image.png', category: 'brushes' },
        { id: 4, name: 'UV Gel Base Top Coat', price: 34.99, image: './assets/images/hero/UV Gel Base Top Coat front image.png', category: 'gel' },
        { id: 5, name: 'Premium Matte Black Polish', price: 24.99, image: './assets/images/hero/Premium Matte Black Polish front image.png', category: 'polish' },
        { id: 6, name: 'Glitter Collection 6 Pack', price: 59.99, image: './assets/images/hero/Glitter Collection 6 Pack front image.png', category: 'accessories' },
        { id: 7, name: 'Professional Nail Buffer', price: 19.99, image: './assets/images/hero/Professional Nail Buffer front image.png', category: 'brushes' },
        { id: 8, name: 'Cuticle Oil Luxury Bottle', price: 15.99, image: './assets/images/hero/Cuticle Oil Luxury Bottle front image.png', category: 'accessories' }
    ];
    
    const filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(query) || 
        product.category.toLowerCase().includes(query)
    );
    
    if (filteredProducts.length === 0) {
        searchResults.innerHTML = '<p style="text-align: center; color: #666;">No products found for "' + query + '"</p>';
        return;
    }
    
    searchResults.innerHTML = filteredProducts.map(product => `
        <div class="search-result-item" onclick="scrollToProduct(${product.id})">
            <img src="${product.image}" alt="${product.name}" loading="lazy">
            <h5>${product.name}</h5>
            <p class="price">$${product.price}</p>
        </div>
    `).join('');
}

function scrollToProduct(productId) {
    const searchModal = document.getElementById('searchModal');
    searchModal.classList.remove('active');
    smoothScrollTo('shop');
}

document.getElementById('searchInput')?.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        performSearch();
    }
});

// Submit art form
document.getElementById('submitArtForm')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const artName = document.getElementById('artName').value;
    const artDescription = document.getElementById('artDescription').value;
    const artCategory = document.getElementById('artCategory').value;
    const artImage = document.getElementById('artImage').files[0];
    
    if (!artImage) {
        showToast('Please select an image', 'warning');
        return;
    }
    
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(artImage.type)) {
        showToast('Please upload a valid image file (JPG, PNG, WEBP)', 'warning');
        return;
    }
    
    if (artImage.size > 5 * 1024 * 1024) {
        showToast('Image size should be less than 5MB', 'warning');
        return;
    }
    
    const submitBtn = this.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Processing...';
    submitBtn.disabled = true;
    
    try {
        const compressedImage = await compressImage(artImage, 800, 0.8);
        
        let submissions = JSON.parse(localStorage.getItem('nailartpro_user_submissions')) || [];
        if (submissions.length >= 50) {
            submissions = submissions.slice(-49);
        }
        
        const artData = {
            id: Date.now(),
            name: artName,
            description: artDescription,
            category: artCategory,
            image: compressedImage,
            submittedAt: new Date().toISOString(),
            likes: 0,
            status: 'pending'
        };
        
        submissions.push(artData);
        localStorage.setItem('nailartpro_user_submissions', JSON.stringify(submissions));
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('submitArtModal'));
        if (modal) modal.hide();
        
        document.getElementById('submitArtForm').reset();
        document.getElementById('imagePreview').style.display = 'none';
        
        setTimeout(() => {
            const successAlert = document.createElement('div');
            successAlert.className = 'submission-success-alert';
            successAlert.innerHTML = `
                <div class="success-content">
                    <div class="success-icon">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <h2>Submission Successful!</h2>
                    <p>Thank you for sharing your beautiful nail art design!</p>
                    <div class="success-details">
                        <strong><i class="fas fa-brush me-2"></i>Design Name:</strong> ${artName}<br>
                        <strong><i class="fas fa-tag me-2"></i>Category:</strong> ${artCategory}<br>
                        <strong><i class="fas fa-clock me-2"></i>Status:</strong> Under Review
                    </div>
                    <p class="success-info">
                        <i class="fas fa-info-circle"></i>
                        Your submission will be reviewed by our team within 24-48 hours. 
                        Once approved, it will appear in the gallery!
                    </p>
                    <button class="btn-success-close" onclick="this.parentElement.parentElement.remove()">
                        <i class="fas fa-times me-2"></i>Close
                    </button>
                </div>
            `;
            
            document.body.appendChild(successAlert);
            
            setTimeout(() => {
                if (successAlert.parentElement) {
                    successAlert.style.opacity = '0';
                    setTimeout(() => successAlert.remove(), 300);
                }
            }, 12000);
        }, 500);
        
    } catch (error) {
        console.error('Submission error:', error);
        showToast('Error processing image. Please try again.', 'error');
    } finally {
        submitBtn.innerHTML = originalBtnText;
        submitBtn.disabled = false;
    }
});

// Image compression
function compressImage(file, maxWidth, quality) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = function(event) {
            const img = new Image();
            img.src = event.target.result;
            img.onload = function() {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;
                
                if (width > maxWidth) {
                    height = (height * maxWidth) / width;
                    width = maxWidth;
                }
                
                canvas.width = width;
                canvas.height = height;
                
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                
                const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
                resolve(compressedDataUrl);
            };
            img.onerror = reject;
        };
        reader.onerror = reject;
    });
}

// Image preview
document.getElementById('artImage')?.addEventListener('change', function(e) {
    const file = e.target.files[0];
    const preview = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            previewImg.src = e.target.result;
            preview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    } else {
        preview.style.display = 'none';
    }
});

// Gallery likes system
document.addEventListener('click', function(e) {
    const likeBtn = e.target.closest('.like-btn');
    if (likeBtn) {
        e.preventDefault();
        e.stopPropagation();
        
        const galleryId = likeBtn.getAttribute('data-gallery-id');
        if (!galleryId) return;
        
        toggleGalleryLike(galleryId, likeBtn);
    }
});

function toggleGalleryLike(galleryId, btn) {
    // Get stored likes from localStorage
    const galleryLikes = JSON.parse(localStorage.getItem('nailartpro_gallery_likes_v2')) || {};
    const likesCount = document.querySelector(`.likes-count[data-gallery-id="${galleryId}"]`);
    const icon = btn.querySelector('i');
    
    if (!galleryLikes[galleryId]) {
        galleryLikes[galleryId] = { count: 0, liked: false };
    }
    
    const isLiked = galleryLikes[galleryId].liked;
    
    if (isLiked) {
        // Unlike
        galleryLikes[galleryId].count = Math.max(0, galleryLikes[galleryId].count - 1);
        galleryLikes[galleryId].liked = false;
        
        // Update icon
        icon.classList.remove('fas');
        icon.classList.add('far');
        btn.classList.remove('liked');
        
        showToast('💔 Removed from favorites', 'info');
    } else {
        // Like
        galleryLikes[galleryId].count = (galleryLikes[galleryId].count || 0) + 1;
        galleryLikes[galleryId].liked = true;
        
        // Update icon
        icon.classList.remove('far');
        icon.classList.add('fas');
        btn.classList.add('liked');
        
        // Heart beat animation
        btn.style.transform = 'scale(1.4)';
        setTimeout(() => btn.style.transform = 'scale(1)', 200);
        
        showToast('❤️ Added to favorites!', 'success');
    }
    
    // Update count display
    if (likesCount) {
        likesCount.textContent = galleryLikes[galleryId].count;
    }
    
    // Save to localStorage
    localStorage.setItem('nailartpro_gallery_likes_v2', JSON.stringify(galleryLikes));
}

function initializeGalleryLikes() {
    const galleryLikes = JSON.parse(localStorage.getItem('nailartpro_gallery_likes_v2')) || {};
    
    document.querySelectorAll('.like-btn').forEach(btn => {
        const galleryId = btn.getAttribute('data-gallery-id');
        if (!galleryId) return;
        
        const likesCount = document.querySelector(`.likes-count[data-gallery-id="${galleryId}"]`);
        const icon = btn.querySelector('i');
        const data = galleryLikes[galleryId];
        
        if (data && likesCount) {
            // Set count
            likesCount.textContent = data.count || 0;
            
            // Set liked state
            if (data.liked) {
                icon.classList.remove('far');
                icon.classList.add('fas');
                btn.classList.add('liked');
            }
        }
    });
}

// Wishlist badge
function updateWishlistBadge() {
    const wishlist = JSON.parse(localStorage.getItem('nailartpro_wishlist')) || [];
    const badge = document.getElementById('wishlistBadge');
    if (badge) {
        badge.textContent = wishlist.length;
        badge.style.display = wishlist.length > 0 ? 'flex' : 'none';
    }
}

updateWishlistBadge();

// Keep for backwards compatibility
document.querySelectorAll('.quick-view').forEach(btn => {
    btn.addEventListener('click', function(e) {
        e.preventDefault();
        const productId = this.getAttribute('data-product-id');
    });
});

// Cart display
function updateCartDisplay() {
    const cart = JSON.parse(localStorage.getItem('nailartpro_cart')) || [];
    const cartItemsContainer = document.getElementById('cartItems');
    
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="text-center py-5">
                <i class="fas fa-shopping-bag fa-3x text-muted mb-3"></i>
                <p class="text-muted">Your cart is empty</p>
                <a href="#shop" class="btn btn-primary btn-sm" onclick="smoothScrollTo('shop')">Start Shopping</a>
            </div>
        `;
        return;
    }
    
    let total = 0;
    cartItemsContainer.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        return `
            <div class="cart-item d-flex gap-3 mb-3 p-3 border-bottom">
                <img src="${item.image}" alt="${item.name}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px;">
                <div class="flex-grow-1">
                    <h6 class="mb-1">${item.name}</h6>
                    <p class="mb-1 text-muted small">$${item.price.toFixed(2)} each</p>
                    <div class="d-flex align-items-center gap-2">
                        <button type="button" class="btn btn-sm btn-outline-secondary" onclick="updateCartQuantity(${item.id}, -1)">-</button>
                        <span class="fw-bold">${item.quantity}</span>
                        <button type="button" class="btn btn-sm btn-outline-secondary" onclick="updateCartQuantity(${item.id}, 1)">+</button>
                        <button type="button" class="btn btn-sm btn-outline-danger ms-auto" onclick="removeFromCart(${item.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="text-end">
                    <strong>$${itemTotal.toFixed(2)}</strong>
                </div>
            </div>
        `;
    }).join('');
    
    const cartTotalElement = document.getElementById('cartTotal');
    if (cartTotalElement) {
        cartTotalElement.textContent = `$${total.toFixed(2)}`;
    }
}

function updateCartQuantity(productId, change) {
    let cart = JSON.parse(localStorage.getItem('nailartpro_cart')) || [];
    const item = cart.find(i => i.id === productId);
    
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.id !== productId);
        }
        localStorage.setItem('nailartpro_cart', JSON.stringify(cart));
        updateCartDisplay();
        updateCartBadge();
    }
}

function removeFromCart(productId) {
    let cart = JSON.parse(localStorage.getItem('nailartpro_cart')) || [];
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('nailartpro_cart', JSON.stringify(cart));
    updateCartDisplay();
    updateCartBadge();
    showToast('Item removed from cart', 'info');
}

document.addEventListener('DOMContentLoaded', function() {
    updateCartDisplay();
});

// Newsletter
document.getElementById('newsletterForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const emailInput = this.querySelector('input[type="email"]');
    const email = emailInput.value.trim();
    
    if (!email) {
        showToast('Please enter your email address', 'warning');
        return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showToast('Please enter a valid email address', 'warning');
        return;
    }
    
    const subscribers = JSON.parse(localStorage.getItem('nailartpro_newsletter_subscribers')) || [];
    
    if (subscribers.includes(email)) {
        showToast('You are already subscribed!', 'info');
        emailInput.value = '';
        return;
    }
    
    subscribers.push(email);
    localStorage.setItem('nailartpro_newsletter_subscribers', JSON.stringify(subscribers));
    
    showToast('Thank you for subscribing!', 'success');
    emailInput.value = '';
    
    const submitBtn = this.querySelector('button[type="submit"]');
    submitBtn.innerHTML = '<i class="fas fa-check"></i>';
    submitBtn.style.background = '#28a745';
    
    setTimeout(() => {
        submitBtn.innerHTML = '<i class="fas fa-arrow-right"></i>';
        submitBtn.style.background = '';
    }, 2000);
});


// ============================================
// SUBMIT ART MODAL - MULTI-STEP FORM
// ============================================

let currentStep = 1;
let selectedFile = null;

// Step Navigation
function goToStep(step) {
    // Hide all steps
    document.querySelectorAll('.form-section').forEach(section => {
        section.classList.add('d-none');
    });
    
    // Show target step
    document.getElementById(`step${step}`).classList.remove('d-none');
    
    // Update progress
    updateProgress(step);
    
    // Update current step
    currentStep = step;
    
    // If going to step 3, populate review
    if (step === 3) {
        populateReview();
    }
}

function updateProgress(step) {
    const steps = document.querySelectorAll('.progress-step');
    const lines = document.querySelectorAll('.progress-line');
    
    steps.forEach((s, index) => {
        const stepNum = index + 1;
        s.classList.remove('active', 'completed');
        
        if (stepNum === step) {
            s.classList.add('active');
        } else if (stepNum < step) {
            s.classList.add('completed');
        }
    });
    
    lines.forEach((line, index) => {
        line.classList.remove('completed');
        if (index < step - 1) {
            line.classList.add('completed');
        }
    });
}

// Character Counters
const artNameInput = document.getElementById('artName');
const artDescInput = document.getElementById('artDescription');

if (artNameInput) {
    artNameInput.addEventListener('input', function() {
        const count = this.value.length;
        const counter = document.getElementById('nameCount');
        if (counter) {
            counter.textContent = count;
            const counterParent = counter.parentElement;
            counterParent.classList.remove('warning', 'danger');
            if (count >= 80) counterParent.classList.add('danger');
            else if (count >= 60) counterParent.classList.add('warning');
        }
    });
}

if (artDescInput) {
    artDescInput.addEventListener('input', function() {
        const count = this.value.length;
        const counter = document.getElementById('descCount');
        if (counter) {
            counter.textContent = count;
            const counterParent = counter.parentElement;
            counterParent.classList.remove('warning', 'danger');
            if (count >= 450) counterParent.classList.add('danger');
            else if (count >= 350) counterParent.classList.add('warning');
        }
    });
}

// Drag & Drop Upload
const uploadZone = document.getElementById('uploadZone');
const fileInput = document.getElementById('artImage');

if (uploadZone && fileInput) {
    // Click to browse
    uploadZone.addEventListener('click', () => fileInput.click());
    
    // File input change
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag events
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('dragover');
    });
    
    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('dragover');
    });
    
    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            fileInput.files = files;
            handleFileSelect({ target: fileInput });
        }
    });
}

function handleFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
        showToast('❌ Please upload a valid image (JPG, PNG, WEBP)', 'error');
        return;
    }
    
    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
        showToast('❌ Image size should be less than 5MB', 'error');
        return;
    }
    
    selectedFile = file;
    
    // Show preview
    const reader = new FileReader();
    reader.onload = function(event) {
        const previewImg = document.getElementById('previewImg');
        const previewContainer = document.getElementById('imagePreview');
        const uploadZone = document.getElementById('uploadZone');
        
        previewImg.src = event.target.result;
        previewContainer.style.display = 'block';
        uploadZone.classList.add('has-file');
        uploadZone.style.display = 'none';
        
        // Update file info
        document.getElementById('fileName').textContent = file.name;
        document.getElementById('fileSize').textContent = formatFileSize(file.size);
        
        // Enable next button
        document.getElementById('btnToStep3').disabled = false;
        
        showToast('✅ Image uploaded successfully!', 'success');
    };
    reader.readAsDataURL(file);
}

function removeImage() {
    const fileInput = document.getElementById('artImage');
    const previewContainer = document.getElementById('imagePreview');
    const uploadZone = document.getElementById('uploadZone');
    
    fileInput.value = '';
    selectedFile = null;
    previewContainer.style.display = 'none';
    uploadZone.classList.remove('has-file');
    uploadZone.style.display = 'block';
    document.getElementById('btnToStep3').disabled = true;
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Populate Review Step
function populateReview() {
    const name = document.getElementById('artName').value;
    const category = document.getElementById('artCategory');
    const categoryText = category.options[category.selectedIndex].text;
    const description = document.getElementById('artDescription').value;
    const previewImg = document.getElementById('previewImg').src;
    
    document.getElementById('reviewName').textContent = name;
    document.getElementById('reviewCategory').innerHTML = `<i class="fas fa-tag"></i> ${categoryText}`;
    document.getElementById('reviewDescription').textContent = description;
    document.getElementById('reviewImg').src = previewImg;
}

// Form Submission
document.getElementById('submitArtForm')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Validate agreement
    const agreed = document.getElementById('agreeGuidelines').checked;
    if (!agreed) {
        showToast('⚠️ Please agree to the Community Guidelines', 'warning');
        return;
    }
    
    const artName = document.getElementById('artName').value;
    const artDescription = document.getElementById('artDescription').value;
    const artCategory = document.getElementById('artCategory').value;
    const artImage = document.getElementById('artImage').files[0];
    
    // Show loading
    const submitBtn = this.querySelector('.btn-submit-art');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Uploading...';
    
    try {
        // Compress image
        const compressedImage = await compressImage(artImage, 800, 0.8);
        
        // Get existing submissions
        let submissions = JSON.parse(localStorage.getItem('nailartpro_user_submissions')) || [];
        if (submissions.length >= 50) {
            submissions = submissions.slice(-49);
        }
        
        const artData = {
            id: Date.now(),
            name: artName,
            description: artDescription,
            category: artCategory,
            image: compressedImage,
            submittedAt: new Date().toISOString(),
            likes: 0,
            status: 'pending'
        };
        
        submissions.push(artData);
        localStorage.setItem('nailartpro_user_submissions', JSON.stringify(submissions));
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('submitArtModal'));
        if (modal) modal.hide();
        
        // Reset form
        resetSubmitForm();
        
        // Show success
        showSubmitSuccess(artName, artCategory);
        
    } catch (error) {
        console.error('Submission error:', error);
        showToast('❌ Error uploading. Please try again.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
});

function resetSubmitForm() {
    document.getElementById('submitArtForm').reset();
    removeImage();
    document.getElementById('nameCount').textContent = '0';
    document.getElementById('descCount').textContent = '0';
    goToStep(1);
}

function showSubmitSuccess(artName, category) {
    const successAlert = document.createElement('div');
    successAlert.className = 'submission-success-alert';
    successAlert.innerHTML = `
        <div class="success-content">
            <div class="success-icon">
                <i class="fas fa-check-circle"></i>
            </div>
            <h2>🎉 Submission Successful!</h2>
            <p>Your nail art design has been submitted for review.</p>
            <div class="success-details">
                <div class="detail-item">
                    <i class="fas fa-paint-brush"></i>
                    <div>
                        <label>Design Name</label>
                        <span>${artName}</span>
                    </div>
                </div>
                <div class="detail-item">
                    <i class="fas fa-tag"></i>
                    <div>
                        <label>Category</label>
                        <span>${category}</span>
                    </div>
                </div>
                <div class="detail-item">
                    <i class="fas fa-clock"></i>
                    <div>
                        <label>Status</label>
                        <span class="status-pending">Under Review</span>
                    </div>
                </div>
            </div>
            <div class="success-note">
                <i class="fas fa-info-circle"></i>
                <p>Our team will review your submission within 24-48 hours. Once approved, it will appear in the gallery!</p>
            </div>
            <button class="btn-success-close" onclick="this.closest('.submission-success-alert').remove()">
                <i class="fas fa-times me-2"></i>Close
            </button>
        </div>
    `;
    
    document.body.appendChild(successAlert);
    
    // Auto remove after 10 seconds
    setTimeout(() => {
        if (successAlert.parentElement) {
            successAlert.style.opacity = '0';
            setTimeout(() => successAlert.remove(), 300);
        }
    }, 10000);
}

// Reset form when modal is closed
document.getElementById('submitArtModal')?.addEventListener('hidden.bs.modal', function() {
    setTimeout(() => {
        resetSubmitForm();
    }, 300);
});

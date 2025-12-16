// Telegram Bot Configuration
const TELEGRAM_BOT_TOKEN = '8309178501:AAG472IsYFuWBcZ-ZpD_0uG7c__yrSOo9B8';
const TELEGRAM_CHAT_ID = '6338092457';

// Firebase Configuration
const FIREBASE_CONFIG = {
    apiKey: "AIzaSyBJvYkPau8vL61DWWRpSlFV8X_X8pOtJJk",
    authDomain: "supershopnazar.firebaseapp.com",
    projectId: "supershopnazar",
    storageBucket: "supershopnazar.firebasestorage.app",
    messagingSenderId: "306008768856",
    appId: "1:306008768856:web:2b2063041d47dbae13a52d"
};

// EmailJS Configuration - для відправки кодів на пошту
const EMAILJS_CONFIG = {
    serviceId: "service_d60h15g",
    templateId: "template_e1elx8h",
    publicKey: "YYXpfIGctZo23U4MY"
};

// Admin Configuration
const ADMIN_CODE = 'giveacesstoremake227';
let isAdmin = false;
let db = null;
let firebaseInitialized = false;
let verificationCode = '';
let pendingUserData = null;

// Initialize Firebase
async function initFirebase() {
    try {
        // Load Firebase scripts
        await loadScript('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
        await loadScript('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore-compat.js');
        
        // Initialize Firebase
        firebase.initializeApp(FIREBASE_CONFIG);
        db = firebase.firestore();
        firebaseInitialized = true;
        console.log('✅ Firebase підключено успішно!');
        showNotification('Firebase підключено! Всі зміни зберігаються автоматично 🔥');
        return true;
    } catch (error) {
        console.error('Помилка ініціалізації Firebase:', error);
        showNotification('⚠️ Firebase не підключено. Використовується localStorage.');
        return false;
    }
}

// Initialize EmailJS
async function initEmailJS() {
    try {
        await loadScript('https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js');
        if (EMAILJS_CONFIG.publicKey !== "YOUR_PUBLIC_KEY") {
            emailjs.init(EMAILJS_CONFIG.publicKey);
            console.log('✅ EmailJS підключено!');
            return true;
        }
        return false;
    } catch (error) {
        console.error('Помилка ініціалізації EmailJS:', error);
        return false;
    }
}

function loadScript(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
}

// Site Settings
let siteSettings = {
    // Shop name
    shopName: 'Назар Shop',
    
    // Theme
    currentTheme: 'default',
    
    // Hero Section
    heroTitle1: 'Преміум',
    heroTitle2: 'Колекція',
    heroTitle3: '2025',
    heroSubtitle: 'Ексклюзивні товари для вибагливих покупців',
    
    // About Text
    aboutText: `Вітаємо вас у <strong>Назар Shop</strong> - вашому надійному партнері у світі якісних товарів!

Мене звати <strong>Назар</strong>, і я з гордістю представляю наш магазин, який базується в мальовничому селі <strong>Біла, Тернопільська область</strong>. Ми віримо, що якісні товари повинні бути доступні кожному, незалежно від місця проживання.

Наша місія - забезпечити наших клієнтів ексклюзивними товарами за найкращими цінами. Кожен продукт в нашому каталозі проходить ретельний відбір і перевірку якості.`,
    
    aboutValues: [
        { icon: '⭐', title: 'Якість', description: 'Тільки перевірені товари від надійних постачальників' },
        { icon: '🤝', title: 'Довіра', description: 'Прозорі умови співпраці та чесні відгуки' },
        { icon: '💚', title: 'Турбота', description: 'Індивідуальний підхід до кожного клієнта' }
    ],
    
    // About Stats
    aboutStats: [
        { number: '500+', label: 'Задоволених клієнтів' },
        { number: '1000+', label: 'Успішних доставок' },
        { number: '24/7', label: 'Підтримка' }
    ],
    
    // Contacts
    contactPhone: '+380688381886',
    contactEmail: 'kholiavanazar@gmail.com',
    contactAddress: 'село Біла, Тернопільська область, Україна',
    contactSchedule: 'Пн-Нд: 9:00 - 21:00'
};

// Theme configurations
const themes = {
    default: {
        name: '🎨 Звичайний',
        primary: '#6366f1',
        secondary: '#8b5cf6',
        accent: '#ec4899',
        icon: '✨'
    },
    christmas: {
        name: '🎄 Новорічний',
        primary: '#dc2626',
        secondary: '#16a34a',
        accent: '#fbbf24',
        icon: '🎅'
    },
    summer: {
        name: '☀️ Літній',
        primary: '#f59e0b',
        secondary: '#06b6d4',
        accent: '#10b981',
        icon: '🏖️'
    },
    spring: {
        name: '🌸 Весняний',
        primary: '#ec4899',
        secondary: '#a855f7',
        accent: '#84cc16',
        icon: '🦋'
    },
    autumn: {
        name: '🍂 Осінній',
        primary: '#ea580c',
        secondary: '#ca8a04',
        accent: '#dc2626',
        icon: '🍁'
    },
    valentine: {
        name: '💝 День закоханих',
        primary: '#ec4899',
        secondary: '#f43f5e',
        accent: '#be123c',
        icon: '💕'
    },
    halloween: {
        name: '🎃 Хеловін',
        primary: '#f97316',
        secondary: '#7c3aed',
        accent: '#000000',
        icon: '👻'
    },
    easter: {
        name: '🐰 Великдень',
        primary: '#a855f7',
        secondary: '#06b6d4',
        accent: '#fbbf24',
        icon: '🥚'
    }
};

// Products Data
let products = [
    {
        id: 1,
        name: 'Елітний годинник',
        price: 5999,
        oldPrice: 7999,
        images: [
            'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=500',
            'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=500',
            'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=500'
        ],
        category: 'accessories',
        badge: 'sale',
        discount: 25,
        description: 'Преміум швейцарський годинник з автоматичним механізмом. Водонепроникний до 100 метрів.'
    },
    {
        id: 2,
        name: 'Бездротові навушники',
        price: 3499,
        oldPrice: null,
        images: [
            'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
            'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=500'
        ],
        category: 'electronics',
        badge: 'new',
        discount: 0,
        description: 'Преміум звук з активним шумозаглушенням. Час роботи до 30 годин.'
    },
    {
        id: 3,
        name: 'Шкіряна сумка',
        price: 4299,
        oldPrice: 5999,
        images: [
            'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500'
        ],
        category: 'accessories',
        badge: 'sale',
        discount: 28,
        description: 'Італійська натуральна шкіра. Ручна робота. Множина відділень.'
    },
    {
        id: 4,
        name: 'Смарт-годинник Pro',
        price: 8999,
        oldPrice: null,
        images: [
            'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=500'
        ],
        category: 'electronics',
        badge: 'new',
        discount: 0,
        description: 'Найновіша модель з AMOLED дисплеєм. Моніторинг здоров\'я 24/7.'
    },
    {
        id: 5,
        name: 'Дизайнерські окуляри',
        price: 2799,
        oldPrice: 3999,
        images: [
            'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500'
        ],
        category: 'accessories',
        badge: 'sale',
        discount: 30,
        description: 'Захист UV400. Поляризовані лінзи. Титанова оправа.'
    },
    {
        id: 6,
        name: 'Портативна колонка',
        price: 1999,
        oldPrice: null,
        images: [
            'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500'
        ],
        category: 'electronics',
        badge: 'new',
        discount: 0,
        description: 'Потужний бас. Водонепроникна IPX7. Bluetooth 5.0.'
    },
    {
        id: 7,
        name: 'Пукікакі',
        price: 12345,
        oldPrice: null,
        images: [
            'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500'
        ],
        category: 'special',
        badge: 'new',
        discount: 0,
        description: 'Ексклюзивний преміум товар. Обмежена колекція. Унікальний дизайн та якість.'
    }
];

// State
let cart = [];
let currentUser = null;
let currentFilter = 'all';
let editingProductId = null;
let currentImageIndex = 0;

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    // Make sure overlay is not blocking anything
    const overlay = document.getElementById('overlay');
    if (overlay) {
        overlay.classList.remove('active');
    }
    
    await initFirebase();
    await initEmailJS();
    await loadProducts();
    await loadSiteSettings();
    await checkUserSession();
    createParticles();
    loadCart();
    checkAdminStatus();
    initializeApp();
});

function initializeApp() {
    renderProducts();
    setupEventListeners();
    updateCartUI();
    renderAboutPage();
    renderContactsPage();
    renderHeroSection();
    updateShopName();
    applyTheme();
}

// Load/Save Products with Firebase
async function loadProducts() {
    if (firebaseInitialized && db) {
        try {
            const doc = await db.collection('shop').doc('products').get();
            if (doc.exists) {
                const data = doc.data();
                products = data.products || products;
                console.log('✅ Товари завантажено з Firebase');
            } else {
                // Save default products to Firebase
                await saveProducts();
            }
        } catch (error) {
            console.error('Помилка завантаження з Firebase:', error);
            loadProductsFromLocalStorage();
        }
    } else {
        loadProductsFromLocalStorage();
    }
    renderProducts();
}

function loadProductsFromLocalStorage() {
    const saved = localStorage.getItem('products');
    if (saved) {
        try {
            products = JSON.parse(saved);
        } catch (e) {
            console.error('Помилка завантаження товарів:', e);
        }
    }
}

async function saveProducts() {
    // Save to Firebase
    if (firebaseInitialized && db) {
        try {
            await db.collection('shop').doc('products').set({
                products: products,
                lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
            });
            console.log('✅ Товари збережено в Firebase');
        } catch (error) {
            console.error('Помилка збереження в Firebase:', error);
        }
    }
    
    // Backup to localStorage
    try {
        localStorage.setItem('products', JSON.stringify(products));
        localStorage.setItem('products_backup', JSON.stringify(products));
        localStorage.setItem('products_timestamp', Date.now().toString());
    } catch (e) {
        console.error('Помилка збереження в localStorage:', e);
    }
}

async function loadSiteSettings() {
    if (firebaseInitialized && db) {
        try {
            const doc = await db.collection('shop').doc('settings').get();
            if (doc.exists) {
                const data = doc.data();
                siteSettings = data.settings || siteSettings;
                console.log('✅ Налаштування завантажено з Firebase');
            } else {
                await saveSiteSettings();
            }
        } catch (error) {
            console.error('Помилка завантаження налаштувань:', error);
            loadSettingsFromLocalStorage();
        }
    } else {
        loadSettingsFromLocalStorage();
    }
    renderAboutPage();
    renderContactsPage();
}

function loadSettingsFromLocalStorage() {
    const saved = localStorage.getItem('siteSettings');
    if (saved) {
        try {
            siteSettings = JSON.parse(saved);
        } catch (e) {
            console.error('Помилка завантаження налаштувань:', e);
        }
    }
}

async function saveSiteSettings() {
    // Save to Firebase
    if (firebaseInitialized && db) {
        try {
            await db.collection('shop').doc('settings').set({
                settings: siteSettings,
                lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
            });
            console.log('✅ Налаштування збережено в Firebase');
        } catch (error) {
            console.error('Помилка збереження налаштувань:', error);
        }
    }
    
    // Backup to localStorage
    try {
        localStorage.setItem('siteSettings', JSON.stringify(siteSettings));
        localStorage.setItem('siteSettings_backup', JSON.stringify(siteSettings));
    } catch (e) {
        console.error('Помилка збереження налаштувань:', e);
    }
}

function checkAdminStatus() {
    const adminStatus = localStorage.getItem('isAdmin');
    if (adminStatus === 'true') {
        isAdmin = true;
        showAdminPanel();
    }
}

// Particles Animation
function createParticles() {
    const container = document.getElementById('particles-container');
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 20 + 's';
        particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
        container.appendChild(particle);
    }
}

// Event Listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = e.target.dataset.page;
            navigateToPage(page);
        });
    });

    // Cart
    document.getElementById('cart-btn').addEventListener('click', toggleCart);
    document.getElementById('close-cart').addEventListener('click', toggleCart);
    
    // Checkout
    document.getElementById('checkout-btn').addEventListener('click', openCheckout);
    
    // Auth
    document.getElementById('user-btn').addEventListener('click', openAuthModal);
    
    // Modals
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', closeModals);
    });
    
    document.getElementById('overlay').addEventListener('click', (e) => {
        // Only close if clicking on overlay itself (not cart sidebar)
        if (e.target.id === 'overlay') {
            // Don't close if cart is open
            const cartSidebar = document.getElementById('cart-sidebar');
            if (!cartSidebar.classList.contains('active')) {
                closeModals();
            }
        }
    });
    
    // Auth tabs
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
            const tabName = e.target.dataset.tab;
            switchAuthTab(tabName);
        });
    });
    
    // Forms
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    document.getElementById('checkout-form').addEventListener('submit', handleCheckout);
    document.getElementById('contact-form').addEventListener('submit', handleContactForm);
    
    // Filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const filter = e.target.dataset.filter;
            filterProducts(filter);
        });
    });
    
    // Explore button
    document.getElementById('explore-btn').addEventListener('click', () => {
        navigateToPage('catalog');
    });
}

// Navigation
function navigateToPage(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    
    document.getElementById(`${page}-page`).classList.add('active');
    document.querySelector(`[data-page="${page}"]`).classList.add('active');
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Products
function renderProducts() {
    const grid = document.getElementById('products-grid');
    grid.innerHTML = '';
    
    let filteredProducts = products;
    
    if (currentFilter === 'sale') {
        filteredProducts = products.filter(p => p.badge === 'sale');
    } else if (currentFilter === 'new') {
        filteredProducts = products.filter(p => p.badge === 'new');
    }
    
    filteredProducts.forEach(product => {
        const productCard = createProductCard(product);
        grid.appendChild(productCard);
    });
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    const mainImage = Array.isArray(product.images) ? product.images[0] : (product.image || product.images);
    card.innerHTML = `
        <div class="product-image">
            <img src="${mainImage}" alt="${product.name}">
            ${product.badge ? `<span class="badge badge-${product.badge}">${product.badge === 'sale' ? '-' + product.discount + '%' : 'NEW'}</span>` : ''}
            ${isAdmin ? `<button class="btn-admin-edit" data-id="${product.id}">✏️</button>` : ''}
            <button class="btn-quick-view" data-id="${product.id}">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                </svg>
            </button>
        </div>
        <div class="product-info">
            <h3 class="product-name">${product.name}</h3>
            <div class="product-price">
                <span class="price">${product.price.toLocaleString()} грн</span>
                ${product.oldPrice ? `<span class="old-price">${product.oldPrice.toLocaleString()} грн</span>` : ''}
            </div>
            <button class="btn-add-cart" data-id="${product.id}">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <circle cx="9" cy="21" r="1"></circle>
                    <circle cx="20" cy="21" r="1"></circle>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                </svg>
                Додати в кошик
            </button>
        </div>
    `;
    
    card.querySelector('.btn-add-cart').addEventListener('click', (e) => {
        e.stopPropagation();
        addToCart(product.id);
    });
    
    card.querySelector('.btn-quick-view').addEventListener('click', (e) => {
        e.stopPropagation();
        openProductModal(product.id);
    });
    
    card.querySelector('.product-image').addEventListener('click', (e) => {
        if (!e.target.classList.contains('btn-admin-edit') && !e.target.closest('.btn-quick-view')) {
            openProductModal(product.id);
        }
    });
    
    if (isAdmin) {
        card.querySelector('.btn-admin-edit').addEventListener('click', (e) => {
            e.stopPropagation();
            openProductEditor(product.id);
        });
    }
    
    return card;
}

function filterProducts(filter) {
    currentFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
    renderProducts();
}

// Product Modal
function openProductModal(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    currentImageIndex = 0;
    const productImages = Array.isArray(product.images) ? product.images : [product.image || product.images];
    
    document.getElementById('modal-product-image').src = productImages[0];
    document.getElementById('modal-product-name').textContent = product.name;
    document.getElementById('modal-product-price').textContent = product.price.toLocaleString() + ' грн';
    document.getElementById('modal-product-description').textContent = product.description;
    
    const oldPriceEl = document.getElementById('modal-product-old-price');
    if (product.oldPrice) {
        oldPriceEl.textContent = product.oldPrice.toLocaleString() + ' грн';
        oldPriceEl.style.display = 'inline';
    } else {
        oldPriceEl.style.display = 'none';
    }
    
    const badgesEl = document.getElementById('modal-product-badges');
    badgesEl.innerHTML = product.badge ? `<span class="badge badge-${product.badge}">${product.badge === 'sale' ? 'ЗНИЖКА -' + product.discount + '%' : 'НОВИНКА'}</span>` : '';
    
    // Image gallery
    const imageGallery = document.getElementById('modal-image-gallery');
    if (productImages.length > 1) {
        imageGallery.innerHTML = productImages.map((img, index) => 
            `<img src="${img}" class="${index === 0 ? 'active' : ''}" data-index="${index}">`
        ).join('');
        imageGallery.style.display = 'flex';
        
        imageGallery.querySelectorAll('img').forEach(thumb => {
            thumb.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index);
                currentImageIndex = index;
                document.getElementById('modal-product-image').src = productImages[index];
                imageGallery.querySelectorAll('img').forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
            });
        });
    } else {
        imageGallery.style.display = 'none';
    }
    
    const addBtn = document.getElementById('modal-add-to-cart');
    addBtn.onclick = () => {
        addToCart(productId);
        closeModals();
    };
    
    document.getElementById('product-modal').classList.add('active');
    document.getElementById('overlay').classList.add('active');
}

// Admin Panel
function showAdminPanel() {
    const nav = document.querySelector('.nav-links');
    if (!document.querySelector('[data-page="admin"]')) {
        const adminLink = document.createElement('a');
        adminLink.href = '#';
        adminLink.className = 'nav-link';
        adminLink.dataset.page = 'admin';
        adminLink.textContent = '⚙️ Адмін';
        adminLink.style.color = '#f59e0b';
        nav.appendChild(adminLink);
        
        adminLink.addEventListener('click', (e) => {
            e.preventDefault();
            navigateToPage('admin');
        });
        
        createAdminPage();
    }
    renderProducts();
}

function createAdminPage() {
    const adminPage = document.createElement('section');
    adminPage.id = 'admin-page';
    adminPage.className = 'page';
    
    const firebaseStatus = firebaseInitialized ? 
        '<span style="color: #10b981;">✅ Firebase підключено</span>' : 
        '<span style="color: #f59e0b;">⚠️ Використовується localStorage</span>';
    
    adminPage.innerHTML = `
        <div class="admin-container">
            <h2 class="section-title">Панель адміністратора</h2>
            <div class="firebase-status">${firebaseStatus}</div>
            <div class="admin-tabs">
                <button class="admin-tab-btn active" data-tab="products">🛍️ Товари</button>
                <button class="admin-tab-btn" data-tab="settings">⚙️ Налаштування</button>
                <button class="admin-tab-btn" data-tab="hero">🏠 Головна</button>
                <button class="admin-tab-btn" data-tab="about">📄 Про нас</button>
                <button class="admin-tab-btn" data-tab="contacts">📞 Контакти</button>
                <button class="admin-tab-btn" data-tab="backup">💾 Backup</button>
                <button class="admin-tab-btn" data-tab="emailjs">📧 EmailJS</button>
                ${!firebaseInitialized ? '<button class="admin-tab-btn" data-tab="firebase">🔥 Firebase</button>' : ''}
            </div>
            
            <div class="admin-tab-content active" id="admin-products-tab">
                <div class="admin-actions">
                    <button class="btn-primary" id="add-product-btn">➕ Додати товар</button>
                    <button class="btn-danger" id="logout-admin-btn">🚪 Вийти з адмін-панелі</button>
                </div>
                <div class="admin-products-list" id="admin-products-list"></div>
            </div>
            
            <div class="admin-tab-content" id="admin-settings-tab">
                <div class="settings-section">
                    <h3>🏪 Назва магазину</h3>
                    <div class="form-group">
                        <input type="text" id="shop-name-input" value="${siteSettings.shopName || 'Назар Shop'}" placeholder="Назва магазину">
                        <button class="btn-primary" id="save-shop-name-btn">💾 Зберегти назву</button>
                    </div>
                </div>
                
                <div class="settings-section">
                    <h3>🎨 Стиль сайту</h3>
                    <p class="settings-desc">Оберіть тему оформлення для вашого магазину</p>
                    <div class="theme-grid">
                        ${Object.keys(themes).map(key => `
                            <div class="theme-card ${siteSettings.currentTheme === key ? 'active' : ''}" data-theme="${key}">
                                <div class="theme-icon">${themes[key].icon}</div>
                                <div class="theme-name">${themes[key].name}</div>
                                <div class="theme-colors">
                                    <span style="background: ${themes[key].primary}"></span>
                                    <span style="background: ${themes[key].secondary}"></span>
                                    <span style="background: ${themes[key].accent}"></span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
            
            <div class="admin-tab-content" id="admin-hero-tab">
                <div class="admin-actions">
                    <button class="btn-primary" id="edit-hero-btn">✏️ Редагувати головну сторінку</button>
                </div>
                <div class="admin-preview">
                    <h3>Поточний вигляд:</h3>
                    <div id="hero-preview"></div>
                </div>
            </div>
            
            <div class="admin-tab-content" id="admin-about-tab">
                <div class="admin-actions">
                    <button class="btn-primary" id="edit-about-btn">✏️ Редагувати "Про нас"</button>
                </div>
                <div class="admin-preview">
                    <h3>Поточний текст:</h3>
                    <div id="about-preview"></div>
                </div>
            </div>
            
            <div class="admin-tab-content" id="admin-contacts-tab">
                <div class="admin-actions">
                    <button class="btn-primary" id="edit-contacts-btn">✏️ Редагувати контакти</button>
                </div>
                <div class="admin-preview">
                    <h3>Поточні контакти:</h3>
                    <div id="contacts-preview"></div>
                </div>
            </div>
            
            <div class="admin-tab-content" id="admin-backup-tab">
                <div class="admin-backup-section">
                    <h3>📥 Експорт даних</h3>
                    <p>Збережіть всі товари та налаштування у файл</p>
                    <button class="btn-primary" id="export-data-btn">💾 Експортувати дані</button>
                </div>
                <div class="admin-backup-section">
                    <h3>📤 Імпорт даних</h3>
                    <p>Завантажте раніше збережені дані</p>
                    <input type="file" id="import-file-input" accept=".json" style="display: none;">
                    <button class="btn-primary" id="import-data-btn">📂 Імпортувати дані</button>
                </div>
                ${!firebaseInitialized ? `
                <div class="admin-backup-section">
                    <h3>⚠️ Відновлення з резервної копії</h3>
                    <p>Відновити останню автоматичну резервну копію</p>
                    <button class="btn-danger" id="restore-backup-btn">🔄 Відновити з backup</button>
                </div>
                ` : ''}
            </div>
            
            ${!firebaseInitialized ? `
            <div class="admin-tab-content" id="admin-firebase-tab">
                <div class="firebase-setup">
                    <h3>🔥 Налаштування Firebase</h3>
                    <p class="firebase-info">Firebase забезпечує постійне збереження даних на сервері. Після налаштування всі зміни будуть автоматично синхронізуватись.</p>
                    
                    <div class="setup-steps">
                        <h4>Як налаштувати:</h4>
                        <ol>
                            <li>Перейди на <a href="https://console.firebase.google.com/" target="_blank">Firebase Console</a></li>
                            <li>Створи новий проект або обери існуючий</li>
                            <li>Перейди в: Build → Firestore Database → Create database</li>
                            <li>Обери режим: "Start in test mode" (для тесту)</li>
                            <li>Перейди в: Project Settings (⚙️) → General</li>
                            <li>Прокрути до "Your apps" → Web app (</>) → Register app</li>
                            <li>Скопіюй конфігурацію та вставте нижче</li>
                        </ol>
                    </div>
                    
                    <div class="firebase-config-display">
                        <p><strong>Відкрий script.js та знайди цей блок на початку файлу:</strong></p>
                        <pre><code>const FIREBASE_CONFIG = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};</code></pre>
                        <p><strong>Заміни значення на свої з Firebase Console</strong></p>
                    </div>
                    
                    <div class="firebase-benefits">
                        <h4>Переваги Firebase:</h4>
                        <ul>
                            <li>✅ Дані зберігаються назавжди</li>
                            <li>✅ Доступ з будь-якого пристрою/браузера</li>
                            <li>✅ Автоматична синхронізація</li>
                            <li>✅ Безкоштовно до 1GB даних</li>
                            <li>✅ Резервне копіювання</li>
                        </ul>
                    </div>
                </div>
            </div>
            ` : ''}
            
            <div class="admin-tab-content" id="admin-emailjs-tab">
                <div class="firebase-setup">
                    <h3>📧 Налаштування EmailJS</h3>
                    <p class="firebase-info">EmailJS дозволяє відправляти коди підтвердження на пошту користувачів для безпечної реєстрації.</p>
                    
                    <div class="emailjs-status">
                        <p><strong>Поточний статус:</strong></p>
                        <span style="color: #10b981;">✅ EmailJS налаштовано і працює</span>
                    </div>
                    
                    <div class="setup-steps">
                        <h4>Швидке налаштування (5 хвилин):</h4>
                        <ol>
                            <li>Перейди на <a href="https://www.emailjs.com/" target="_blank">EmailJS.com</a></li>
                            <li>Зареєструйся через Google (найпростіше)</li>
                            <li>Add New Service → Gmail → Connect Account</li>
                            <li>Скопіюй <strong>Service ID</strong> (типу service_xxxxx)</li>
                            <li>Email Templates → Create New Template</li>
                            <li>Назва: "Verification Code", скопіюй <strong>Template ID</strong></li>
                            <li>В Template вставте: <code>Ваш код: {{verification_code}}</code></li>
                            <li>Account → General → скопіюй <strong>Public Key</strong></li>
                        </ol>
                    </div>
                    
                    <div class="firebase-config-display">
                        <p><strong>Відкрий script.js та знайди (близько рядка 10):</strong></p>
                        <pre><code>const EMAILJS_CONFIG = {
    serviceId: "service_gmail",
    templateId: "template_verify",
    publicKey: "YOUR_PUBLIC_KEY"
};</code></pre>
                        <p><strong>Вставте свої значення з EmailJS</strong></p>
                    </div>
                    
                    <div class="firebase-benefits">
                        <h4>Що дає EmailJS:</h4>
                        <ul>
                            <li>✅ Реальна відправка кодів на пошту</li>
                            <li>✅ Захист від фейкових реєстрацій</li>
                            <li>✅ 200 листів/місяць безкоштовно</li>
                            <li>✅ Професійний вигляд</li>
                            <li>✅ Без тестових модалок з кодом</li>
                        </ul>
                    </div>
                    
                    <div class="test-mode-warning">
                        <h4>⚠️ Тестовий режим</h4>
                        <p>Поки EmailJS не налаштовано, код підтвердження буде показуватись у спеціальному вікні. Це нормально для розробки!</p>
                        <p>Після налаштування EmailJS коди будуть приходити на пошту користувачів.</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.querySelector('body').appendChild(adminPage);
    
    document.getElementById('add-product-btn').addEventListener('click', () => openProductEditor(null));
    document.getElementById('logout-admin-btn').addEventListener('click', logoutAdmin);
    
    // Settings handlers
    const saveShopNameBtn = document.getElementById('save-shop-name-btn');
    if (saveShopNameBtn) {
        saveShopNameBtn.addEventListener('click', saveShopName);
    }
    
    const themeCards = document.querySelectorAll('.theme-card');
    themeCards.forEach(card => {
        card.addEventListener('click', () => {
            const theme = card.dataset.theme;
            changeTheme(theme);
        });
    });
    
    const editHeroBtn = document.getElementById('edit-hero-btn');
    if (editHeroBtn) {
        editHeroBtn.addEventListener('click', openHeroEditor);
    }
    
    const editAboutBtn = document.getElementById('edit-about-btn');
    if (editAboutBtn) {
        editAboutBtn.addEventListener('click', openAboutEditor);
    }
    
    const editContactsBtn = document.getElementById('edit-contacts-btn');
    if (editContactsBtn) {
        editContactsBtn.addEventListener('click', openContactsEditor);
    }
    
    document.getElementById('export-data-btn').addEventListener('click', exportData);
    document.getElementById('import-data-btn').addEventListener('click', () => document.getElementById('import-file-input').click());
    document.getElementById('import-file-input').addEventListener('change', importData);
    
    if (!firebaseInitialized) {
        const restoreBtn = document.getElementById('restore-backup-btn');
        if (restoreBtn) {
            restoreBtn.addEventListener('click', restoreBackup);
        }
    }
    
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tab = e.target.dataset.tab;
            switchAdminTab(tab);
        });
    });
    
    renderAdminProducts();
    renderHeroPreview();
    renderAboutPreview();
    renderContactsPreview();
}

function renderHeroPreview() {
    const preview = document.getElementById('hero-preview');
    if (!preview) return;
    
    preview.innerHTML = `
        <div class="preview-hero">
            <h2 class="preview-hero-title">
                ${siteSettings.heroTitle1}<br>
                ${siteSettings.heroTitle2}<br>
                ${siteSettings.heroTitle3}
            </h2>
            <p class="preview-hero-subtitle">${siteSettings.heroSubtitle}</p>
        </div>
    `;
}

function openHeroEditor() {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'hero-editor-modal';
    modal.innerHTML = `
        <div class="modal-content modal-large">
            <button class="btn-close modal-close">✕</button>
            <h3>Редагувати головну сторінку</h3>
            <form id="hero-editor-form">
                <h4>Заголовок (3 рядки)</h4>
                <div class="form-group">
                    <label>Рядок 1</label>
                    <input type="text" name="heroTitle1" value="${siteSettings.heroTitle1}" required>
                </div>
                <div class="form-group">
                    <label>Рядок 2</label>
                    <input type="text" name="heroTitle2" value="${siteSettings.heroTitle2}" required>
                </div>
                <div class="form-group">
                    <label>Рядок 3</label>
                    <input type="text" name="heroTitle3" value="${siteSettings.heroTitle3}" required>
                </div>
                
                <div class="form-group">
                    <label>Підзаголовок</label>
                    <input type="text" name="heroSubtitle" value="${siteSettings.heroSubtitle}" required>
                </div>
                
                <button type="submit" class="btn-primary btn-large">💾 Зберегти зміни</button>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    document.getElementById('overlay').classList.add('active');
    
    modal.querySelector('.modal-close').addEventListener('click', () => {
        modal.remove();
        closeModals();
    });
    
    document.getElementById('hero-editor-form').addEventListener('submit', handleHeroSave);
}

function handleHeroSave(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    siteSettings.heroTitle1 = formData.get('heroTitle1');
    siteSettings.heroTitle2 = formData.get('heroTitle2');
    siteSettings.heroTitle3 = formData.get('heroTitle3');
    siteSettings.heroSubtitle = formData.get('heroSubtitle');
    
    saveSiteSettings();
    renderHeroSection();
    renderHeroPreview();
    document.getElementById('hero-editor-modal').remove();
    closeModals();
    showNotification('Головну сторінку оновлено!');
}

function exportData() {
    const data = {
        products: products,
        siteSettings: siteSettings,
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `nazar-shop-backup-${Date.now()}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    showNotification('Дані експортовано успішно! 📥');
}

function importData(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target.result);
            
            if (data.products && Array.isArray(data.products)) {
                products = data.products;
                saveProducts();
                renderProducts();
                renderAdminProducts();
            }
            
            if (data.siteSettings) {
                siteSettings = data.siteSettings;
                saveSiteSettings();
                renderAboutPage();
                renderContactsPage();
                renderAboutPreview();
                renderContactsPreview();
            }
            
            showNotification('Дані імпортовано успішно! 📤');
        } catch (error) {
            console.error('Помилка імпорту:', error);
            alert('Помилка імпорту даних! Перевірте файл.');
        }
    };
    
    reader.readAsText(file);
    e.target.value = ''; // Reset input
}

function restoreBackup() {
    if (!confirm('Відновити дані з останньої резервної копії? Поточні дані будуть замінені.')) {
        return;
    }
    
    try {
        const productsBackup = localStorage.getItem('products_backup');
        const settingsBackup = localStorage.getItem('siteSettings_backup');
        
        if (productsBackup) {
            products = JSON.parse(productsBackup);
            saveProducts();
            renderProducts();
            renderAdminProducts();
        }
        
        if (settingsBackup) {
            siteSettings = JSON.parse(settingsBackup);
            saveSiteSettings();
            renderAboutPage();
            renderContactsPage();
            renderAboutPreview();
            renderContactsPreview();
        }
        
        showNotification('Дані відновлено з резервної копії! 🔄');
    } catch (error) {
        console.error('Помилка відновлення:', error);
        alert('Помилка відновлення даних!');
    }
}

function switchAdminTab(tab) {
    document.querySelectorAll('.admin-tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.admin-tab-content').forEach(content => content.classList.remove('active'));
    
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    document.getElementById(`admin-${tab}-tab`).classList.add('active');
}

function renderAboutPreview() {
    const preview = document.getElementById('about-preview');
    if (!preview) return;
    
    preview.innerHTML = `
        <div class="preview-text">${siteSettings.aboutText}</div>
        <div class="preview-values">
            ${siteSettings.aboutValues.map(v => `
                <div class="value-preview-item">
                    <div>${v.icon}</div>
                    <h4>${v.title}</h4>
                    <p>${v.description}</p>
                </div>
            `).join('')}
        </div>
        <h4 style="margin-top: 2rem; color: var(--primary);">Статистика:</h4>
        <div class="preview-stats">
            ${siteSettings.aboutStats.map(s => `
                <div class="stat-preview-item">
                    <div class="stat-preview-number">${s.number}</div>
                    <div class="stat-preview-label">${s.label}</div>
                </div>
            `).join('')}
        </div>
    `;
}

function renderContactsPreview() {
    const preview = document.getElementById('contacts-preview');
    if (!preview) return;
    
    preview.innerHTML = `
        <div class="preview-item"><strong>Телефон:</strong> ${siteSettings.contactPhone}</div>
        <div class="preview-item"><strong>Email:</strong> ${siteSettings.contactEmail}</div>
        <div class="preview-item"><strong>Адреса:</strong> ${siteSettings.contactAddress}</div>
        <div class="preview-item"><strong>Графік:</strong> ${siteSettings.contactSchedule}</div>
    `;
}

function renderAdminProducts() {
    const list = document.getElementById('admin-products-list');
    if (!list) return;
    
    list.innerHTML = products.map(product => {
        const mainImage = Array.isArray(product.images) ? product.images[0] : (product.image || product.images);
        return `
        <div class="admin-product-item">
            <img src="${mainImage}" alt="${product.name}">
            <div class="admin-product-info">
                <h3>${product.name}</h3>
                <p>${product.price.toLocaleString()} грн</p>
            </div>
            <div class="admin-product-actions">
                <button class="btn-edit" onclick="openProductEditor(${product.id})">✏️ Редагувати</button>
                <button class="btn-delete" onclick="deleteProduct(${product.id})">🗑️ Видалити</button>
            </div>
        </div>
    `}).join('');
}

function openAboutEditor() {
    console.log('openAboutEditor викликано');
    console.log('siteSettings:', siteSettings);
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'about-editor-modal';
    
    try {
        modal.innerHTML = `
            <div class="modal-content modal-large">
                <button class="btn-close modal-close">✕</button>
                <h3>Редагувати "Про нас"</h3>
                <form id="about-editor-form">
                    <div class="form-group">
                        <label>Основний текст (можна використовувати HTML теги)</label>
                        <textarea name="aboutText" rows="10" required>${siteSettings.aboutText || ''}</textarea>
                    </div>
                    
                    <h4>Цінності (до 3 штук)</h4>
                    ${(siteSettings.aboutValues || []).map((v, i) => `
                        <div class="value-editor">
                            <div class="form-row">
                                <div class="form-group">
                                    <label>Іконка (emoji)</label>
                                    <input type="text" name="value_icon_${i}" value="${v.icon || ''}" required>
                                </div>
                                <div class="form-group">
                                    <label>Заголовок</label>
                                    <input type="text" name="value_title_${i}" value="${v.title || ''}" required>
                                </div>
                            </div>
                            <div class="form-group">
                                <label>Опис</label>
                                <input type="text" name="value_desc_${i}" value="${v.description || ''}" required>
                            </div>
                        </div>
                    `).join('')}
                    
                    <h4>Статистика (до 3 пунктів)</h4>
                    ${(siteSettings.aboutStats || []).map((s, i) => `
                        <div class="value-editor">
                            <div class="form-row">
                                <div class="form-group">
                                    <label>Число/текст (наприклад: 500+, 24/7)</label>
                                    <input type="text" name="stat_number_${i}" value="${s.number || ''}" required>
                                </div>
                                <div class="form-group">
                                    <label>Підпис</label>
                                    <input type="text" name="stat_label_${i}" value="${s.label || ''}" required>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                    
                    <button type="submit" class="btn-primary btn-large">💾 Зберегти зміни</button>
                </form>
            </div>
        `;
        
        document.body.appendChild(modal);
        document.getElementById('overlay').classList.add('active');
        
        console.log('Modal додано до DOM');
        
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.remove();
            closeModals();
        });
        
        document.getElementById('about-editor-form').addEventListener('submit', handleAboutSave);
    } catch (error) {
        console.error('Помилка при створенні модалки:', error);
        showNotification('❌ Помилка відкриття редактора');
    }
}

function handleAboutSave(e) {
    e.preventDefault();
    const form = e.target;
    
    siteSettings.aboutText = form.querySelector('[name="aboutText"]').value;
    
    siteSettings.aboutValues = [0, 1, 2].map(i => {
        const icon = form.querySelector(`[name="value_icon_${i}"]`);
        const title = form.querySelector(`[name="value_title_${i}"]`);
        const desc = form.querySelector(`[name="value_desc_${i}"]`);
        
        return {
            icon: icon ? icon.value : '',
            title: title ? title.value : '',
            description: desc ? desc.value : ''
        };
    });
    
    siteSettings.aboutStats = [0, 1, 2].map(i => {
        const number = form.querySelector(`[name="stat_number_${i}"]`);
        const label = form.querySelector(`[name="stat_label_${i}"]`);
        
        return {
            number: number ? number.value : '',
            label: label ? label.value : ''
        };
    });
    
    saveSiteSettings();
    renderAboutPage();
    renderAboutPreview();
    document.getElementById('about-editor-modal').remove();
    closeModals();
    showNotification('Інформацію "Про нас" оновлено!');
}

function openContactsEditor() {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'contacts-editor-modal';
    modal.innerHTML = `
        <div class="modal-content modal-large">
            <button class="btn-close modal-close">✕</button>
            <h3>Редагувати контакти</h3>
            <form id="contacts-editor-form">
                <div class="form-group">
                    <label>Телефон</label>
                    <input type="tel" name="contactPhone" value="${siteSettings.contactPhone}" required>
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" name="contactEmail" value="${siteSettings.contactEmail}" required>
                </div>
                <div class="form-group">
                    <label>Адреса</label>
                    <input type="text" name="contactAddress" value="${siteSettings.contactAddress}" required>
                </div>
                <div class="form-group">
                    <label>Графік роботи</label>
                    <input type="text" name="contactSchedule" value="${siteSettings.contactSchedule}" required>
                </div>
                <button type="submit" class="btn-primary btn-large">💾 Зберегти зміни</button>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    document.getElementById('overlay').classList.add('active');
    
    modal.querySelector('.modal-close').addEventListener('click', () => {
        modal.remove();
        closeModals();
    });
    
    document.getElementById('contacts-editor-form').addEventListener('submit', handleContactsSave);
}

function handleContactsSave(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    siteSettings.contactPhone = formData.get('contactPhone');
    siteSettings.contactEmail = formData.get('contactEmail');
    siteSettings.contactAddress = formData.get('contactAddress');
    siteSettings.contactSchedule = formData.get('contactSchedule');
    
    saveSiteSettings();
    renderContactsPage();
    renderContactsPreview();
    document.getElementById('contacts-editor-modal').remove();
    closeModals();
    showNotification('Контактну інформацію оновлено!');
}

function saveShopName() {
    const input = document.getElementById('shop-name-input');
    const newName = input.value.trim();
    
    if (!newName) {
        showNotification('❌ Введіть назву магазину!');
        return;
    }
    
    siteSettings.shopName = newName;
    saveSiteSettings();
    updateShopName();
    showNotification('✅ Назву магазину оновлено!');
}

function updateShopName() {
    // Update logo
    const logoText = document.querySelector('.logo-text');
    if (logoText) {
        logoText.textContent = siteSettings.shopName || 'Назар Shop';
    }
    
    // Update page title
    document.title = siteSettings.shopName || 'Назар Shop';
}

function changeTheme(themeName) {
    const theme = themes[themeName];
    if (!theme) return;
    
    siteSettings.currentTheme = themeName;
    saveSiteSettings();
    
    // Apply theme colors
    const root = document.documentElement;
    root.style.setProperty('--primary', theme.primary);
    root.style.setProperty('--secondary', theme.secondary);
    root.style.setProperty('--accent', theme.accent);
    
    // Update active theme card
    document.querySelectorAll('.theme-card').forEach(card => {
        card.classList.remove('active');
        if (card.dataset.theme === themeName) {
            card.classList.add('active');
        }
    });
    
    // Update logo icon
    const logoIcon = document.querySelector('.logo-icon');
    if (logoIcon) {
        logoIcon.textContent = theme.icon;
    }
    
    showNotification(`✅ Тему змінено на ${theme.name}!`);
}

function applyTheme() {
    const themeName = siteSettings.currentTheme || 'default';
    const theme = themes[themeName];
    
    if (theme) {
        const root = document.documentElement;
        root.style.setProperty('--primary', theme.primary);
        root.style.setProperty('--secondary', theme.secondary);
        root.style.setProperty('--accent', theme.accent);
        
        const logoIcon = document.querySelector('.logo-icon');
        if (logoIcon) {
            logoIcon.textContent = theme.icon;
        }
    }
}
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
        const titleLines = heroTitle.querySelectorAll('.title-line');
        if (titleLines.length >= 3) {
            titleLines[0].textContent = siteSettings.heroTitle1 || 'Преміум';
            titleLines[1].textContent = siteSettings.heroTitle2 || 'Колекція';
            titleLines[2].textContent = siteSettings.heroTitle3 || '2025';
        }
    }
    
    const subtitle = document.querySelector('.hero-subtitle');
    if (subtitle) {
        subtitle.textContent = siteSettings.heroSubtitle || 'Ексклюзивні товари для вибагливих покупців';
    }
}

function renderAboutPage() {
    const aboutText = document.querySelector('#about-page .about-text');
    if (aboutText) {
        aboutText.innerHTML = `
            <p class="about-intro">${siteSettings.aboutText.split('\n\n')[0]}</p>
            ${siteSettings.aboutText.split('\n\n').slice(1).map(p => `<p>${p}</p>`).join('')}
            <div class="about-values">
                ${siteSettings.aboutValues.map(v => `
                    <div class="value-item">
                        <div class="value-icon">${v.icon}</div>
                        <h3>${v.title}</h3>
                        <p>${v.description}</p>
                    </div>
                `).join('')}
            </div>
            <p class="about-cta">Дякуємо, що обрали нас! Разом ми створюємо спільноту свідомих покупців, які цінують якість та сервіс.</p>
        `;
    }
    
    // Render stats
    const statsContainer = document.querySelector('.about-stats');
    if (statsContainer && siteSettings.aboutStats) {
        statsContainer.innerHTML = siteSettings.aboutStats.map(stat => `
            <div class="stat">
                <div class="stat-number">${stat.number}</div>
                <div class="stat-label">${stat.label}</div>
            </div>
        `).join('');
    }
}

function renderContactsPage() {
    const contactCards = document.querySelector('#contacts-page .contacts-grid');
    if (contactCards) {
        contactCards.innerHTML = `
            <div class="contact-card">
                <div class="contact-icon">📱</div>
                <h3>Телефон</h3>
                <a href="tel:${siteSettings.contactPhone}" class="contact-link">${siteSettings.contactPhone}</a>
                <p class="contact-desc">Дзвоніть нам у будь-який час</p>
            </div>
            <div class="contact-card">
                <div class="contact-icon">📧</div>
                <h3>Email</h3>
                <a href="mailto:${siteSettings.contactEmail}" class="contact-link">${siteSettings.contactEmail}</a>
                <p class="contact-desc">Пишіть нам на пошту</p>
            </div>
            <div class="contact-card">
                <div class="contact-icon">📍</div>
                <h3>Адреса</h3>
                <p class="contact-link">${siteSettings.contactAddress.split(',')[0]}</p>
                <p class="contact-desc">${siteSettings.contactAddress.split(',').slice(1).join(',').trim()}</p>
            </div>
            <div class="contact-card">
                <div class="contact-icon">⏰</div>
                <h3>Графік роботи</h3>
                <p class="contact-link">${siteSettings.contactSchedule}</p>
                <p class="contact-desc">Без вихідних</p>
            </div>
        `;
    }
}

function openProductEditor(productId) {
    editingProductId = productId;
    const product = productId ? products.find(p => p.id === productId) : null;
    const productImages = product ? (Array.isArray(product.images) ? product.images : [product.image || product.images]) : ['', '', '', '', ''];
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'product-editor-modal';
    modal.innerHTML = `
        <div class="modal-content modal-large">
            <button class="btn-close modal-close">✕</button>
            <h3>${product ? 'Редагувати товар' : 'Додати товар'}</h3>
            <form id="product-editor-form" class="product-editor-form">
                <div class="form-group">
                    <label>Назва товару</label>
                    <input type="text" name="name" value="${product ? product.name : ''}" required>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Ціна (грн)</label>
                        <input type="number" name="price" value="${product ? product.price : ''}" required>
                    </div>
                    <div class="form-group">
                        <label>Стара ціна (грн, опціонально)</label>
                        <input type="number" name="oldPrice" value="${product && product.oldPrice ? product.oldPrice : ''}">
                    </div>
                </div>
                
                <h4>Зображення товару (до 5 фото)</h4>
                <div class="images-editor">
                    ${[0, 1, 2, 3, 4].map(i => `
                        <div class="form-group">
                            <label>Фото ${i + 1} ${i === 0 ? '(обов\'язкове)' : ''}</label>
                            <input type="url" name="image_${i}" value="${productImages[i] || ''}" ${i === 0 ? 'required' : ''} placeholder="https://example.com/image.jpg">
                        </div>
                    `).join('')}
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label>Категорія</label>
                        <select name="category" required>
                            <option value="electronics" ${product && product.category === 'electronics' ? 'selected' : ''}>Електроніка</option>
                            <option value="accessories" ${product && product.category === 'accessories' ? 'selected' : ''}>Аксесуари</option>
                            <option value="special" ${product && product.category === 'special' ? 'selected' : ''}>Спеціальне</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Бейдж</label>
                        <select name="badge">
                            <option value="" ${!product || !product.badge ? 'selected' : ''}>Немає</option>
                            <option value="sale" ${product && product.badge === 'sale' ? 'selected' : ''}>Знижка</option>
                            <option value="new" ${product && product.badge === 'new' ? 'selected' : ''}>Новинка</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label>Знижка (%)</label>
                    <input type="number" name="discount" value="${product ? product.discount : 0}" min="0" max="100">
                </div>
                <div class="form-group">
                    <label>Опис</label>
                    <textarea name="description" rows="4" required>${product ? product.description : ''}</textarea>
                </div>
                <button type="submit" class="btn-primary btn-large">${product ? '💾 Зберегти зміни' : '➕ Додати товар'}</button>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    document.getElementById('overlay').classList.add('active');
    
    modal.querySelector('.modal-close').addEventListener('click', () => {
        modal.remove();
        closeModals();
    });
    
    document.getElementById('product-editor-form').addEventListener('submit', handleProductSave);
}

function handleProductSave(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const images = [];
    for (let i = 0; i < 5; i++) {
        const img = formData.get(`image_${i}`);
        if (img && img.trim()) {
            images.push(img.trim());
        }
    }
    
    const productData = {
        name: formData.get('name'),
        price: parseInt(formData.get('price')),
        oldPrice: formData.get('oldPrice') ? parseInt(formData.get('oldPrice')) : null,
        images: images,
        category: formData.get('category'),
        badge: formData.get('badge') || null,
        discount: parseInt(formData.get('discount')) || 0,
        description: formData.get('description')
    };
    
    if (editingProductId) {
        const index = products.findIndex(p => p.id === editingProductId);
        products[index] = { ...products[index], ...productData };
    } else {
        const newId = Math.max(...products.map(p => p.id)) + 1;
        products.push({ id: newId, ...productData });
    }
    
    saveProducts();
    renderProducts();
    renderAdminProducts();
    document.getElementById('product-editor-modal').remove();
    closeModals();
    showNotification(editingProductId ? 'Товар оновлено!' : 'Товар додано!');
}

function deleteProduct(productId) {
    if (confirm('Ви впевнені, що хочете видалити цей товар?')) {
        products = products.filter(p => p.id !== productId);
        saveProducts();
        renderProducts();
        renderAdminProducts();
        showNotification('Товар видалено!');
    }
}

function logoutAdmin() {
    if (confirm('Вийти з адмін-панелі?')) {
        isAdmin = false;
        localStorage.removeItem('isAdmin');
        location.reload();
    }
}

// Cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    saveCart();
    updateCartUI();
    showNotification('Товар додано в кошик!');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            updateCartUI();
        }
    }
}

function updateCartUI() {
    const cartItems = document.getElementById('cart-items');
    const cartBadge = document.querySelector('.cart-badge');
    const totalPrice = document.querySelector('.total-price');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalCost = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    cartBadge.textContent = totalItems;
    totalPrice.textContent = totalCost.toLocaleString() + ' грн';
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <circle cx="9" cy="21" r="1"></circle>
                    <circle cx="20" cy="21" r="1"></circle>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                </svg>
                <p>Ваш кошик порожній</p>
            </div>
        `;
        checkoutBtn.disabled = true;
    } else {
        cartItems.innerHTML = cart.map(item => {
            const itemImage = Array.isArray(item.images) ? item.images[0] : (item.image || item.images || 'https://via.placeholder.com/80');
            return `
            <div class="cart-item">
                <img src="${itemImage}" alt="${item.name}">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p class="cart-item-price">${item.price.toLocaleString()} грн</p>
                </div>
                <div class="cart-item-actions">
                    <div class="quantity-controls">
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                    <button class="btn-remove" onclick="removeFromCart(${item.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `}).join('');
        checkoutBtn.disabled = false;
    }
}

function toggleCart() {
    document.getElementById('cart-sidebar').classList.toggle('active');
    document.getElementById('overlay').classList.toggle('active');
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCart() {
    const saved = localStorage.getItem('cart');
    if (saved) {
        cart = JSON.parse(saved);
        updateCartUI();
    }
}

// Auth
function openAuthModal() {
    document.getElementById('auth-modal').classList.add('active');
    document.getElementById('overlay').classList.add('active');
}

function switchAuthTab(tab) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    
    if (tab === 'login') {
        document.getElementById('login-form').style.display = 'block';
        document.getElementById('register-form').style.display = 'none';
        document.getElementById('auth-title').textContent = 'Вхід';
    } else {
        document.getElementById('login-form').style.display = 'none';
        document.getElementById('register-form').style.display = 'block';
        document.getElementById('auth-title').textContent = 'Реєстрація';
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const form = e.target;
    const email = form.querySelector('input[type="email"]').value;
    const password = form.querySelector('input[type="password"]').value;
    
    if (!firebaseInitialized) {
        showNotification('❌ Firebase не підключено!');
        return;
    }
    
    try {
        const usersRef = db.collection('users');
        const snapshot = await usersRef.where('email', '==', email).get();
        
        if (snapshot.empty) {
            showNotification('❌ Користувача не знайдено!');
            return;
        }
        
        const userData = snapshot.docs[0].data();
        
        // Simple password check (в реальному проекті використовуй bcrypt)
        if (userData.password !== password) {
            showNotification('❌ Невірний пароль!');
            return;
        }
        
        currentUser = {
            id: snapshot.docs[0].id,
            email: userData.email,
            name: userData.name,
            phone: userData.phone
        };
        
        sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
        updateUserButton();
        closeModals();
        showNotification('✅ Ви успішно увійшли!');
    } catch (error) {
        console.error('Помилка входу:', error);
        showNotification('❌ Помилка входу!');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const form = e.target;
    const name = form.querySelector('input[type="text"]').value;
    const email = form.querySelector('input[type="email"]').value;
    const phone = form.querySelector('input[type="tel"]').value;
    const password = form.querySelectorAll('input[type="password"]')[0].value;
    
    // Check for admin code
    if (phone === ADMIN_CODE) {
        isAdmin = true;
        localStorage.setItem('isAdmin', 'true');
        currentUser = {
            name: name,
            email: email,
            phone: 'admin',
            isAdmin: true
        };
        closeModals();
        showNotification('Адмін-доступ активовано! 🎉');
        showAdminPanel();
        return;
    }
    
    if (!firebaseInitialized) {
        showNotification('❌ Firebase не підключено!');
        return;
    }
    
    // Check if user exists
    try {
        const usersRef = db.collection('users');
        const snapshot = await usersRef.where('email', '==', email).get();
        
        if (!snapshot.empty) {
            showNotification('❌ Користувач з такою поштою вже існує!');
            return;
        }
        
        // Generate verification code
        verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Store pending user data
        pendingUserData = {
            name: name,
            email: email,
            phone: phone,
            password: password
        };
        
        // Send verification code
        await sendVerificationCode(email, verificationCode, name);
        
        // Show verification modal
        showVerificationModal();
        
    } catch (error) {
        console.error('Помилка реєстрації:', error);
        showNotification('❌ Помилка реєстрації!');
    }
}

async function sendVerificationCode(email, code, name) {
    try {
        // Check if EmailJS is configured
        if (typeof emailjs !== 'undefined') {
            await emailjs.send(
                EMAILJS_CONFIG.serviceId,
                EMAILJS_CONFIG.templateId,
                {
                    to_email: email,
                    to_name: name,
                    verification_code: code
                }
            );
            showNotification('✅ Код відправлено на пошту!');
            return true;
        } else {
            // EmailJS not loaded - show code in modal
            console.log('📧 Verification code:', code);
            showTestCodeModal(code, email);
            return false;
        }
    } catch (error) {
        console.error('Помилка відправки коду:', error);
        // Show code on screen if sending failed
        showTestCodeModal(code, email);
        return false;
    }
}

function showTestCodeModal(code, email) {
    const overlay = document.getElementById('overlay');
    overlay.classList.add('active');
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'test-code-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <h3>⚠️ Тестовий режим</h3>
            <div class="test-code-container">
                <p>EmailJS ще не налаштовано, тому показуємо код тут:</p>
                <div class="test-code-display">
                    <div class="code-label">Ваш код підтвердження:</div>
                    <div class="code-value">${code}</div>
                </div>
                <p class="test-code-email">Для: <strong>${email}</strong></p>
                <p class="test-code-hint">💡 Скопіюй цей код та вставте в наступному вікні</p>
            </div>
            <button class="btn-primary btn-large" id="continue-verification-btn">Продовжити →</button>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    document.getElementById('continue-verification-btn').addEventListener('click', () => {
        modal.remove();
    });
    
    // Close on overlay click
    overlay.addEventListener('click', function closeTestModal(e) {
        if (e.target === overlay && document.getElementById('test-code-modal')) {
            modal.remove();
            overlay.removeEventListener('click', closeTestModal);
        }
    });
}

function showVerificationModal() {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'verification-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <button class="btn-close modal-close">✕</button>
            <h3>Підтвердження email</h3>
            <p class="verification-text">Введіть 6-значний код для <strong>${pendingUserData.email}</strong></p>
            <form id="verification-form">
                <div class="form-group">
                    <label>Код підтвердження</label>
                    <input type="text" name="code" placeholder="000000" maxlength="6" required pattern="[0-9]{6}" autocomplete="off" class="code-input">
                </div>
                <button type="submit" class="btn-primary btn-large">✓ Підтвердити</button>
                <button type="button" class="btn-secondary" id="resend-code-btn">📧 Відправити код знову</button>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.querySelector('.modal-close').addEventListener('click', () => {
        modal.remove();
        closeModals();
    });
    
    document.getElementById('verification-form').addEventListener('submit', handleVerification);
    document.getElementById('resend-code-btn').addEventListener('click', resendVerificationCode);
    
    // Auto-focus on input
    setTimeout(() => {
        modal.querySelector('input[name="code"]').focus();
    }, 100);
}

async function handleVerification(e) {
    e.preventDefault();
    const form = e.target;
    const enteredCode = form.querySelector('input[name="code"]').value;
    
    if (enteredCode !== verificationCode) {
        showNotification('❌ Невірний код!');
        form.querySelector('input[name="code"]').value = '';
        return;
    }
    
    // Create user account
    try {
        const userDoc = await db.collection('users').add({
            name: pendingUserData.name,
            email: pendingUserData.email,
            phone: pendingUserData.phone,
            password: pendingUserData.password,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            orders: []
        });
        
        currentUser = {
            id: userDoc.id,
            name: pendingUserData.name,
            email: pendingUserData.email,
            phone: pendingUserData.phone
        };
        
        sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
        updateUserButton();
        
        document.getElementById('verification-modal').remove();
        closeModals();
        
        showNotification('✅ Реєстрація успішна! Вітаємо!');
        
        pendingUserData = null;
        verificationCode = '';
    } catch (error) {
        console.error('Помилка створення акаунту:', error);
        showNotification('❌ Помилка створення акаунту!');
    }
}

async function resendVerificationCode() {
    if (!pendingUserData) return;
    
    verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    await sendVerificationCode(pendingUserData.email, verificationCode, pendingUserData.name);
}

async function checkUserSession() {
    const savedUser = sessionStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateUserButton();
    }
}

function updateUserButton() {
    const userBtn = document.getElementById('user-btn');
    if (currentUser && !currentUser.isAdmin) {
        userBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4" fill="currentColor"></circle>
            </svg>
        `;
        userBtn.style.background = 'linear-gradient(135deg, var(--primary), var(--secondary))';
        
        // Change click handler to show profile
        userBtn.onclick = showUserProfile;
    }
}

function showUserProfile() {
    if (!currentUser) {
        openAuthModal();
        return;
    }
    
    openProfileModal();
}

async function openProfileModal() {
    let userOrders = [];
    
    if (firebaseInitialized && currentUser.id) {
        try {
            const userDoc = await db.collection('users').doc(currentUser.id).get();
            if (userDoc.exists) {
                userOrders = userDoc.data().orders || [];
            }
        } catch (error) {
            console.error('Помилка завантаження замовлень:', error);
        }
    }
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'profile-modal';
    modal.innerHTML = `
        <div class="modal-content modal-large">
            <button class="btn-close modal-close">✕</button>
            <h3>Мій профіль</h3>
            <div class="profile-info">
                <div class="profile-avatar">
                    <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                </div>
                <div class="profile-details">
                    <h4>${currentUser.name}</h4>
                    <p>📧 ${currentUser.email}</p>
                    <p>📱 ${currentUser.phone}</p>
                </div>
            </div>
            
            <div class="profile-section">
                <h4>Мої замовлення (${userOrders.length})</h4>
                <div class="orders-list">
                    ${userOrders.length > 0 ? userOrders.map((order, index) => `
                        <div class="order-item">
                            <div class="order-header">
                                <span class="order-number">Замовлення #${userOrders.length - index}</span>
                                <span class="order-date">${new Date(order.date).toLocaleDateString('uk-UA')}</span>
                            </div>
                            <div class="order-products">
                                ${order.items.map(item => `
                                    <div class="order-product">
                                        <span>${item.name} x ${item.quantity}</span>
                                        <span>${(item.price * item.quantity).toLocaleString()} грн</span>
                                    </div>
                                `).join('')}
                            </div>
                            <div class="order-total">
                                <strong>Сума:</strong>
                                <strong>${order.total.toLocaleString()} грн</strong>
                            </div>
                            <div class="order-status">
                                <span class="status-badge status-${order.status || 'pending'}">
                                    ${order.status === 'completed' ? '✓ Доставлено' : order.status === 'shipped' ? '📦 В дорозі' : '⏳ Обробляється'}
                                </span>
                            </div>
                        </div>
                    `).join('') : '<p class="no-orders">У вас поки немає замовлень</p>'}
                </div>
            </div>
            
            <button class="btn-danger btn-large" id="logout-btn">🚪 Вийти з акаунту</button>
        </div>
    `;
    
    document.body.appendChild(modal);
    document.getElementById('overlay').classList.add('active');
    
    modal.querySelector('.modal-close').addEventListener('click', () => {
        modal.remove();
        closeModals();
    });
    
    document.getElementById('logout-btn').addEventListener('click', logout);
}

function logout() {
    currentUser = null;
    sessionStorage.removeItem('currentUser');
    
    const userBtn = document.getElementById('user-btn');
    userBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
        </svg>
    `;
    userBtn.style.background = 'rgba(255, 255, 255, 0.05)';
    userBtn.onclick = openAuthModal;
    
    document.getElementById('profile-modal')?.remove();
    closeModals();
    showNotification('👋 Ви вийшли з акаунту');
}

// Checkout
function openCheckout() {
    if (cart.length === 0) return;
    
    // Перевірка авторизації
    if (!currentUser || currentUser.isAdmin) {
        closeModals();
        showNotification('⚠️ Для оформлення замовлення потрібно увійти в акаунт!');
        setTimeout(() => {
            openAuthModal();
        }, 500);
        return;
    }
    
    const orderSummary = document.getElementById('order-summary');
    const orderTotal = document.getElementById('order-total-price');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    orderSummary.innerHTML = cart.map(item => `
        <div class="order-item">
            <span>${item.name} x ${item.quantity}</span>
            <span>${(item.price * item.quantity).toLocaleString()} грн</span>
        </div>
    `).join('');
    
    orderTotal.textContent = total.toLocaleString() + ' грн';
    
    // Автозаповнення даних користувача
    const form = document.getElementById('checkout-form');
    const nameInput = form.querySelector('input[name="name"]');
    const surnameInput = form.querySelector('input[name="surname"]');
    const patronymicInput = form.querySelector('input[name="patronymic"]');
    const phoneInput = form.querySelector('input[name="phone"]');
    
    // Розбиваємо ім'я на частини (якщо є повне ім'я)
    const nameParts = currentUser.name.split(' ');
    if (nameParts.length >= 2) {
        surnameInput.value = nameParts[0];
        nameInput.value = nameParts[1];
        if (nameParts.length >= 3) {
            patronymicInput.value = nameParts[2];
        }
    } else {
        nameInput.value = currentUser.name;
    }
    
    phoneInput.value = currentUser.phone || '';
    
    document.getElementById('cart-sidebar').classList.remove('active');
    document.getElementById('checkout-modal').classList.add('active');
    document.getElementById('overlay').classList.add('active');
}

async function handleCheckout(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const orderData = {
        surname: formData.get('surname'),
        name: formData.get('name'),
        patronymic: formData.get('patronymic'),
        phone: formData.get('phone'),
        email: formData.get('email'),
        novaPoshta: formData.get('nova_poshta'),
        payment: formData.get('payment'),
        items: cart,
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        date: Date.now(),
        status: 'pending'
    };
    
    // Save order to user's history if logged in
    if (currentUser && currentUser.id && firebaseInitialized) {
        try {
            const userRef = db.collection('users').doc(currentUser.id);
            await userRef.update({
                orders: firebase.firestore.FieldValue.arrayUnion(orderData)
            });
            console.log('✅ Замовлення збережено в історію');
        } catch (error) {
            console.error('Помилка збереження замовлення:', error);
        }
    }
    
    await sendToTelegram(orderData);
    
    cart = [];
    saveCart();
    updateCartUI();
    
    closeModals();
    document.getElementById('success-modal').classList.add('active');
    document.getElementById('overlay').classList.add('active');
}

// Telegram Integration
async function sendToTelegram(orderData) {
    const message = `
🛍️ НОВЕ ЗАМОВЛЕННЯ!

👤 Клієнт:
ПІБ: ${orderData.surname} ${orderData.name} ${orderData.patronymic}
📱 Телефон: ${orderData.phone}
📧 Email: ${orderData.email}

📦 Доставка:
${orderData.novaPoshta}

💳 Спосіб оплати:
${orderData.payment === 'cash' ? 'При отриманні на Новій Пошті' : 'Наперед на карту'}

🛒 Товари:
${orderData.items.map(item => `${item.name} x ${item.quantity} - ${(item.price * item.quantity).toLocaleString()} грн`).join('\n')}

💰 Загальна сума: ${orderData.total.toLocaleString()} грн
    `.trim();
    
    try {
        const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                chat_id: TELEGRAM_CHAT_ID,
                text: message,
                parse_mode: 'HTML'
            })
        });
        
        if (!response.ok) {
            console.error('Помилка відправки в Telegram');
        }
    } catch (error) {
        console.error('Помилка:', error);
    }
}

// Contact Form
async function handleContactForm(e) {
    e.preventDefault();
    const form = e.target;
    const inputs = form.querySelectorAll('input, textarea');
    
    const name = inputs[0].value;
    const email = inputs[1].value;
    const phone = inputs[2].value;
    const messageText = inputs[3].value;
    
    const message = `
📧 НОВЕ ПОВІДОМЛЕННЯ З ФОРМИ КОНТАКТІВ

👤 Ім'я: ${name || 'Не вказано'}
📧 Email: ${email || 'Не вказано'}
📱 Телефон: ${phone || 'Не вказано'}

💬 Повідомлення:
${messageText || 'Не вказано'}
    `.trim();
    
    try {
        await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                chat_id: TELEGRAM_CHAT_ID,
                text: message
            })
        });
        
        e.target.reset();
        showNotification('Повідомлення відправлено!');
    } catch (error) {
        console.error('Помилка:', error);
        showNotification('Помилка відправки. Спробуйте пізніше.');
    }
}

// Modals
function closeModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
    const overlay = document.getElementById('overlay');
    if (overlay) {
        overlay.classList.remove('active');
    }
    const cartSidebar = document.getElementById('cart-sidebar');
    if (cartSidebar) {
        cartSidebar.classList.remove('active');
    }
}

// Notifications
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => notification.classList.add('show'), 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Make functions global for inline event handlers
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.openProductEditor = openProductEditor;
window.deleteProduct = deleteProduct;
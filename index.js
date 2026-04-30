import { fetchProducts, addProduct, deleteProduct } from './api.js';
import { Cart } from './cart.js';

// State
let products = [];
let filteredProducts = [];
let isFetching = false;
let productToDelete = null;

// Initialize Cart
const cart = new Cart();

// DOM Elements
const productsGrid = document.getElementById('productsGrid');
const loadingContainer = document.getElementById('loadingContainer');
const errorContainer = document.getElementById('errorContainer');
const errorMessage = document.getElementById('errorMessage');
const emptyState = document.getElementById('emptyState');
const retryBtn = document.getElementById('retryBtn');

const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const sortSelect = document.getElementById('sortSelect');

const addProductForm = document.getElementById('addProductForm');
const addTitle = document.getElementById('addTitle');
const addPrice = document.getElementById('addPrice');
const addCategory = document.getElementById('addCategory');
const addImage = document.getElementById('addImage');
const addSubmitBtn = document.getElementById('addSubmitBtn');

const cartBtn = document.getElementById('cartBtn');
const cartOverlay = document.getElementById('cartOverlay');
const closeCartBtn = document.getElementById('closeCartBtn');

const deleteModal = document.getElementById('deleteModal');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    initApp();
    setupEventListeners();
    cart.updateCartUI(); // Initial cart render
});

async function initApp() {
    await loadProducts();
}

async function loadProducts() {
    showLoading();
    try {
        products = await fetchProducts();
        filteredProducts = [...products];
        populateCategories();
        renderProducts(filteredProducts);
        showContent();
    } catch (error) {
        showError("Failed to load products. Our servers might be down or you have network issues.");
    }
}

// UI State Management
function showLoading() {
    isFetching = true;
    errorContainer.classList.add('hidden');
    productsGrid.classList.add('hidden');
    emptyState.classList.add('hidden');
    
    // Render Skeletons
    loadingContainer.innerHTML = '';
    for (let i = 0; i < 8; i++) {
        loadingContainer.innerHTML += `
            <div class="skeleton-card">
                <div class="skeleton-img"></div>
                <div class="skeleton-info">
                    <div class="skeleton-line short"></div>
                    <div class="skeleton-line long"></div>
                    <div class="skeleton-line short" style="margin-top: auto;"></div>
                    <div class="skeleton-line skeleton-button"></div>
                </div>
            </div>
        `;
    }
    loadingContainer.classList.remove('hidden');
}

function showContent() {
    isFetching = false;
    loadingContainer.classList.add('hidden');
    errorContainer.classList.add('hidden');
    
    if (filteredProducts.length === 0) {
        productsGrid.classList.add('hidden');
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        productsGrid.classList.remove('hidden');
    }
}

function showError(message) {
    isFetching = false;
    loadingContainer.classList.add('hidden');
    productsGrid.classList.add('hidden');
    emptyState.classList.add('hidden');
    
    errorMessage.textContent = message;
    errorContainer.classList.remove('hidden');
}

// Rendering
function populateCategories() {
    const categories = [...new Set(products.map(p => p.category))];
    const existingOptions = Array.from(categoryFilter.options).map(opt => opt.value);
    
    categories.forEach(category => {
        if (!existingOptions.includes(category)) {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category.charAt(0).toUpperCase() + category.slice(1);
            categoryFilter.appendChild(option);
            
            // Also add to admin form if not there
            const adminCategoryOptions = Array.from(addCategory.options).map(opt => opt.value);
            if (!adminCategoryOptions.includes(category)) {
                const adminOpt = document.createElement('option');
                adminOpt.value = category;
                adminOpt.textContent = category.charAt(0).toUpperCase() + category.slice(1);
                addCategory.appendChild(adminOpt);
            }
        }
    });
}

function renderProducts(productsToRender) {
    productsGrid.innerHTML = '';
    
    productsToRender.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-image-container">
                <img src="${product.image || 'https://via.placeholder.com/300'}" alt="${product.title}" class="product-image" loading="lazy">
            </div>
            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3 class="product-title" title="${product.title}">${product.title}</h3>
                <div class="product-price">₹${Number(product.price).toFixed(2)}</div>
                <div class="product-actions">
                    <button class="btn btn-primary add-to-cart-btn w-100" data-id="${product.id}">Add to Cart</button>
                    <button class="btn btn-delete delete-product-btn" data-id="${product.id}" title="Delete Product">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
        productsGrid.appendChild(card);
    });

    // Attach event listeners to new buttons
    attachProductListeners();
}

function attachProductListeners() {
    const addBtns = productsGrid.querySelectorAll('.add-to-cart-btn');
    addBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.currentTarget.getAttribute('data-id');
            const product = products.find(p => p.id.toString() === id);
            if (product) {
                cart.addItem(product);
                // Simple animation
                const originalText = btn.textContent;
                btn.textContent = 'Added!';
                btn.style.backgroundColor = '#10b981'; // Success color
                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.style.backgroundColor = '';
                }, 1000);
            }
        });
    });

    const deleteBtns = productsGrid.querySelectorAll('.delete-product-btn');
    deleteBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            productToDelete = e.currentTarget.getAttribute('data-id');
            deleteModal.classList.remove('hidden');
        });
    });
}

// Event Listeners Setup
function setupEventListeners() {
    // Retry button
    retryBtn.addEventListener('click', loadProducts);

    // Search (Debounced)
    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            applyFilters();
        }, 300);
    });

    // Filter & Sort
    categoryFilter.addEventListener('change', applyFilters);
    sortSelect.addEventListener('change', applyFilters);

    // Cart Modal
    cartBtn.addEventListener('click', () => {
        cartOverlay.classList.remove('hidden');
    });
    closeCartBtn.addEventListener('click', () => {
        cartOverlay.classList.add('hidden');
    });
    cartOverlay.addEventListener('click', (e) => {
        if (e.target === cartOverlay) {
            cartOverlay.classList.add('hidden');
        }
    });

    // Delete Modal
    cancelDeleteBtn.addEventListener('click', () => {
        deleteModal.classList.add('hidden');
        productToDelete = null;
    });
    deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) {
            deleteModal.classList.add('hidden');
            productToDelete = null;
        }
    });
    confirmDeleteBtn.addEventListener('click', handleDeleteProduct);

    // Admin Add Form
    addProductForm.addEventListener('submit', handleAddProduct);
}

// Data Manipulation Handlers
function applyFilters() {
    const searchTerm = searchInput.value.toLowerCase();
    const category = categoryFilter.value;
    const sort = sortSelect.value;

    filteredProducts = products.filter(product => {
        const matchesSearch = product.title.toLowerCase().includes(searchTerm);
        const matchesCategory = category === 'all' || product.category === category;
        return matchesSearch && matchesCategory;
    });

    // Sorting
    if (sort === 'price-asc') {
        filteredProducts.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
        filteredProducts.sort((a, b) => b.price - a.price);
    } else if (sort === 'name-asc') {
        filteredProducts.sort((a, b) => a.title.localeCompare(b.title));
    }

    renderProducts(filteredProducts);
    showContent();
}

async function handleAddProduct(e) {
    e.preventDefault();
    
    // Disable form during submission
    const originalBtnText = addSubmitBtn.textContent;
    addSubmitBtn.textContent = 'Adding...';
    addSubmitBtn.disabled = true;

    const newProduct = {
        title: addTitle.value,
        price: parseFloat(addPrice.value),
        category: addCategory.value,
        description: 'Added via Admin Panel', // default
        image: addImage.value || 'https://via.placeholder.com/300?text=New+Product'
    };

    try {
        const addedProduct = await addProduct(newProduct);
        // FakeStore API returns the object with an ID. We prepend it.
        products.unshift(addedProduct);
        
        // Reset form
        addProductForm.reset();
        
        // Re-apply filters to update UI immediately
        applyFilters();
        
        // Ensure new category is in filters if applicable
        populateCategories();
    } catch (error) {
        alert("Failed to add product. Please check console for details.");
    } finally {
        addSubmitBtn.textContent = originalBtnText;
        addSubmitBtn.disabled = false;
    }
}

async function handleDeleteProduct() {
    if (!productToDelete) return;
    
    const btnText = confirmDeleteBtn.textContent;
    confirmDeleteBtn.textContent = 'Deleting...';
    confirmDeleteBtn.disabled = true;

    try {
        await deleteProduct(productToDelete);
        
        // Remove from local state
        products = products.filter(p => p.id.toString() !== productToDelete.toString());
        
        // Also remove from cart if it's there
        cart.removeItem(isNaN(productToDelete) ? productToDelete : Number(productToDelete));
        
        // Hide modal
        deleteModal.classList.add('hidden');
        productToDelete = null;
        
        // Re-render UI
        applyFilters();
    } catch (error) {
        alert("Failed to delete product.");
    } finally {
        confirmDeleteBtn.textContent = btnText;
        confirmDeleteBtn.disabled = false;
    }
}

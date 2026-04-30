/**
 * Cart Management Service
 */
export class Cart {
    constructor() {
        this.items = this.loadCart();
    }

    /**
     * Load cart from LocalStorage
     * @returns {Array} Array of cart items
     */
    loadCart() {
        const stored = localStorage.getItem('cartItems');
        return stored ? JSON.parse(stored) : [];
    }

    /**
     * Save cart to LocalStorage
     */
    saveCart() {
        localStorage.setItem('cartItems', JSON.stringify(this.items));
        this.updateCartUI();
    }

    /**
     * Add product to cart
     * @param {Object} product 
     */
    addItem(product) {
        // Since fake store has no quantity, we can just add it or check if it exists
        const exists = this.items.find(item => item.id === product.id);
        if (!exists) {
            this.items.push(product);
            this.saveCart();
        }
    }

    /**
     * Remove product from cart by ID
     * @param {number|string} id 
     */
    removeItem(id) {
        this.items = this.items.filter(item => item.id !== id);
        this.saveCart();
    }

    /**
     * Get total price of items in cart
     * @returns {number}
     */
    getTotal() {
        return this.items.reduce((total, item) => total + item.price, 0);
    }

    /**
     * Render the cart UI elements
     */
    updateCartUI() {
        // Update Badge
        const badge = document.getElementById('cartBadge');
        if (badge) {
            badge.textContent = this.items.length;
        }

        // Update Cart Sidebar Items
        const cartItemsContainer = document.getElementById('cartItems');
        if (cartItemsContainer) {
            cartItemsContainer.innerHTML = '';
            
            if (this.items.length === 0) {
                cartItemsContainer.innerHTML = '<p style="color: var(--text-muted); text-align: center;">Your cart is empty.</p>';
            } else {
                this.items.forEach(item => {
                    const el = document.createElement('div');
                    el.className = 'cart-item';
                    el.innerHTML = `
                        <img src="${item.image || 'https://via.placeholder.com/60'}" alt="${item.title}" class="cart-item-img">
                        <div class="cart-item-info">
                            <h4 class="cart-item-title">${item.title}</h4>
                            <div class="cart-item-price">₹${item.price.toFixed(2)}</div>
                        </div>
                        <button class="cart-item-remove" data-id="${item.id}" aria-label="Remove item">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    `;
                    cartItemsContainer.appendChild(el);
                });

                // Attach event listeners to new remove buttons
                const removeBtns = cartItemsContainer.querySelectorAll('.cart-item-remove');
                removeBtns.forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const id = e.currentTarget.getAttribute('data-id');
                        // Handle ID type since it might be string from attribute
                        this.removeItem(isNaN(id) ? id : Number(id));
                    });
                });
            }
        }

        // Update Total
        const totalEl = document.getElementById('cartTotalPrice');
        if (totalEl) {
            totalEl.textContent = `₹${this.getTotal().toFixed(2)}`;
        }
    }
}

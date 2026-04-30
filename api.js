const API_BASE_URL = 'https://fakestoreapi.com';

/**
 * Fetch all products from the API.
 * @returns {Promise<Array>} Array of product objects.
 */
export async function fetchProducts() {
    try {
        const response = await fetch(`${API_BASE_URL}/products`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Error fetching products:", error);
        throw error;
    }
}

/**
 * Add a new product to the API.
 * @param {Object} product - The product data to add.
 * @returns {Promise<Object>} The added product with its generated ID.
 */
export async function addProduct(product) {
    try {
        const response = await fetch(`${API_BASE_URL}/products`, {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(product)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Error adding product:", error);
        throw error;
    }
}

/**
 * Delete a product by ID.
 * @param {number|string} id - The ID of the product to delete.
 * @returns {Promise<Object>} The deleted product.
 */
export async function deleteProduct(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/products/${id}`, {
            method: "DELETE"
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Error deleting product:", error);
        throw error;
    }
}

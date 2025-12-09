
const STORAGE_KEYS = {
    PRODUCTS: 'app_products',
    SALES: 'app_sales'
};

const Store = {
    getProducts: () => {
        const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
        return data ? JSON.parse(data) : [];
    },

    saveProducts: (products) => {
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    },

    addProduct: (product) => {
        const produtos = Store.getProducts();
        produtos.push({ ...product, id: Date.now().toString() });
        Store.saveProducts(produtos);
    },

    updateProduct: (updatedProduct) => {
        const products = Store.getProducts();
        const index = products.findIndex(p => p.id === updatedProduct.id);
        if (index !== -1) {
            products[index] = updatedProduct;
            Store.saveProducts(products);
        }
    },

    deleteProduct: (id) => {
        const products = Store.getProducts().filter(p => p.id !== id);
        Store.saveProducts(products);
    },

    getSales: () => {
        const data = localStorage.getItem(STORAGE_KEYS.SALES);
        return data ? JSON.parse(data) : [];
    },

    addSale: (sale) => {
        const sales = Store.getSales();
        sales.push({ ...sale, id: Date.now().toString(), date: new Date().toISOString() });
        localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
    }
};

window.Store = Store;

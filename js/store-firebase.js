
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const COLLECTION_PRODUCTS = 'products';
const COLLECTION_SALES = 'sales';

// Wait for db to be initialized in firebase-config.js
// Since we are using modules, we might need to ensure window.db is ready or export/import it.
// However, to keep app.js (which is non-module legacy in this setup) working, we attach methods to window.Store.

const Store = {
    products: [],
    sales: [],

    init: () => {
        // Subscribe to Products
        onSnapshot(collection(window.db, COLLECTION_PRODUCTS), (snapshot) => {
            // Check if snapshot is empty (first run)
            if (snapshot.empty && Store.products.length === 0) {
                // Optional: Seed initial data or just wait
            }
            Store.products = snapshot.docs.map(d => ({ ...d.data(), id: d.id }));

            // Trigger UI update if app is ready
            // We verify functions exist because app.js might load after this
            if (window.renderProducts) window.renderProducts();
            if (window.renderSalesInterface) window.renderSalesInterface();
        });

        // Subscribe to Sales
        onSnapshot(collection(window.db, COLLECTION_SALES), (snapshot) => {
            Store.sales = snapshot.docs.map(d => ({ ...d.data(), id: d.id }));
            if (window.renderReports) window.renderReports();
        });
    },

    getProducts: () => Store.products,

    saveProducts: () => { /* No-op: Firestore saves automatically */ },

    addProduct: async (product) => {
        try {
            // Remove ID if present to let Firestore gen it, or keep it if we want custom.
            // Firestore auto-id is better.
            const { id, ...data } = product;
            await addDoc(collection(window.db, COLLECTION_PRODUCTS), data);
        } catch (e) {
            console.error("Error adding product: ", e);
            alert("Error al guardar en la nube: " + e.message);
        }
    },

    updateProduct: async (product) => {
        try {
            const { id, ...data } = product;
            const ref = doc(window.db, COLLECTION_PRODUCTS, id);
            await updateDoc(ref, data);
        } catch (e) {
            console.error("Error updating: ", e);
        }
    },

    deleteProduct: async (id) => {
        // In this app, deleteProduct in app.js checks for confirmation.
        // We just execute the delete here.
        try {
            await deleteDoc(doc(window.db, COLLECTION_PRODUCTS, id));
        } catch (e) {
            console.error("Delete error", e);
        }
    },

    getSales: () => Store.sales,

    addSale: async (sale) => {
        try {
            const data = {
                ...sale,
                date: new Date().toISOString()
            };
            await addDoc(collection(window.db, COLLECTION_SALES), data);
        } catch (e) {
            console.error("Error sales: ", e);
            alert("Error al registrar venta: " + e.message);
        }
    }
};

window.Store = Store;

// Delay init slightly to ensure DB is ready if loaded in parallel
setTimeout(() => Store.init(), 1000);

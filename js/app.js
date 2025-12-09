
// State
let currentState = {
    view: 'products', // products, sales, reports
    cart: [],
    editingProduct: null
};

// DOM Elements
const views = {
    products: document.getElementById('view-products'),
    sales: document.getElementById('view-sales'),
    reports: document.getElementById('view-reports')
};

// --- NAVIGATION ---
function switchView(viewName) {
    currentState.view = viewName;
    document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));
    document.getElementById(`view-${viewName}`).classList.remove('hidden');

    // Update Active Nav
    document.querySelectorAll('.nav-btn').forEach(btn => {
        if (btn.dataset.view === viewName) btn.classList.add('bg-blue-600', 'text-white');
        else btn.classList.remove('bg-blue-600', 'text-white');
    });

    if (viewName === 'products') renderProducts();
    if (viewName === 'sales') renderSalesInterface();
    if (viewName === 'reports') renderReports();
}

// --- PRODUCTS ---
function renderProducts() {
    const list = document.getElementById('product-list');
    const products = Store.getProducts();
    const search = document.getElementById('product-search').value.toLowerCase();

    const filtered = products.filter(p =>
        p.description.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search)
    );

    list.innerHTML = filtered.map(p => `
        <div class="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow">
            <img src="${p.image || 'https://via.placeholder.com/150'}" class="w-full h-40 object-cover rounded mb-4">
            <h3 class="font-bold text-lg">${p.description}</h3>
            <p class="text-gray-500 text-sm">${p.category}</p>
            <div class="flex justify-between items-center mt-2">
                <span class="text-blue-600 font-bold">${Utils.formatCurrency(p.price)}</span>
                <span class="text-xs text-gray-400">Costo: ${Utils.formatCurrency(p.cost)}</span>
            </div>
            <div class="mt-4 flex gap-2">
                <button onclick="editProduct('${p.id}')" class="flex-1 bg-yellow-100 text-yellow-700 py-1 rounded hover:bg-yellow-200">Editar</button>
                <button onclick="deleteProduct('${p.id}')" class="flex-1 bg-red-100 text-red-700 py-1 rounded hover:bg-red-200">Eliminar</button>
            </div>
        </div>
    `).join('');
}

function handleProductSubmit(e) {
    e.preventDefault();
    const form = e.target;

    // Read file
    const fileInput = document.getElementById('prod-image');
    let image = currentState.editingProduct ? currentState.editingProduct.image : ''; // Keep old image if not changed

    const save = (imgData) => {
        const product = {
            id: currentState.editingProduct ? currentState.editingProduct.id : null,
            description: form.description.value,
            price: Number(form.price.value),
            cost: Number(form.cost.value),
            category: form.category.value,
            image: imgData
        };

        if (currentState.editingProduct) {
            Store.updateProduct(product);
        } else {
            Store.addProduct(product);
        }

        closeModal();
        renderProducts();
    };

    if (fileInput.files && fileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = (e) => save(e.target.result);
        reader.readAsDataURL(fileInput.files[0]);
    } else {
        save(image);
    }
}

function editProduct(id) {
    const p = Store.getProducts().find(x => x.id === id);
    if (!p) return;
    currentState.editingProduct = p;

    document.getElementById('modal-title').innerText = 'Editar Producto';
    document.forms['product-form'].description.value = p.description;
    document.forms['product-form'].price.value = p.price;
    document.forms['product-form'].cost.value = p.cost;
    document.forms['product-form'].category.value = p.category;

    document.getElementById('product-modal').classList.remove('hidden');
}

function deleteProduct(id) {
    if (confirm('¿Eliminar este producto?')) {
        Store.deleteProduct(id);
        renderProducts();
    }
}

// --- SALES ---
function renderSalesInterface() {
    const grid = document.getElementById('sales-product-grid');
    const products = Store.getProducts();
    const search = document.getElementById('sales-search').value.toLowerCase();

    grid.innerHTML = products
        .filter(p => p.description.toLowerCase().includes(search))
        .map(p => `
        <div onclick="addToCart('${p.id}')" class="cursor-pointer bg-white p-3 rounded border hover:border-blue-500 transition-colors">
            <div class="h-24 bg-gray-100 mb-2 rounded overflow-hidden">
                <img src="${p.image || ''}" class="w-full h-full object-cover">
            </div>
            <p class="font-medium text-sm truncate">${p.description}</p>
            <p class="text-blue-600 font-bold text-sm">${Utils.formatCurrency(p.price)}</p>
        </div>
    `).join('');

    renderCart();
}

function addToCart(id) {
    const product = Store.getProducts().find(p => p.id === id);
    const existing = currentState.cart.find(item => item.product.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        currentState.cart.push({ product, quantity: 1 });
    }
    renderCart();
}

function removeFromCart(id) {
    currentState.cart = currentState.cart.filter(item => item.product.id !== id);
    renderCart();
}

function renderCart() {
    const container = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total');

    let total = 0;

    container.innerHTML = currentState.cart.map(item => {
        const subtotal = item.product.price * item.quantity;
        total += subtotal;
        return `
        <div class="flex justify-between items-center bg-gray-50 p-2 rounded mb-2">
            <div>
                <p class="font-medium">${item.product.description}</p>
                <p class="text-xs text-gray-500">${item.quantity} x ${Utils.formatCurrency(item.product.price)}</p>
            </div>
            <div class="flex items-center gap-2">
                <span class="font-bold text-sm">${Utils.formatCurrency(subtotal)}</span>
                <button onclick="removeFromCart('${item.product.id}')" class="text-red-500 p-1 hover:bg-red-100 rounded">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
            </div>
        </div>
    `;
    }).join('');

    totalEl.innerText = Utils.formatCurrency(total);
    lucide.createIcons();
}

function completeSale() {
    if (currentState.cart.length === 0) return alert('El carrito está vacío');

    const paymentMethod = document.getElementById('payment-method').value;
    const total = currentState.cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

    const sale = {
        items: currentState.cart,
        total: total,
        paymentMethod: paymentMethod,
    };

    Store.addSale(sale);
    currentState.cart = [];
    renderCart();
    alert('Venta realizada con éxito!');
}

// --- REPORTS ---
function renderReports() {
    const sales = Store.getSales();
    const tbody = document.getElementById('report-table-body');
    // Simple filter logic could go here

    // Aggregations
    const productSales = {};
    sales.forEach(sale => {
        sale.items.forEach(item => {
            if (!productSales[item.product.description]) productSales[item.product.description] = 0;
            productSales[item.product.description] += item.quantity;
        });
    });

    document.getElementById('units-sold-summary').innerHTML = Object.entries(productSales).map(([name, qty]) => `
        <div class="flex justify-between border-b py-1">
            <span>${name}</span>
            <span class="font-bold">${qty} un.</span>
        </div>
    `).join('');

    tbody.innerHTML = sales.map(s => `
        <tr class="border-b hover:bg-gray-50">
            <td class="p-2">${Utils.formatDate(s.date)}</td>
            <td class="p-2">${s.items.map(i => `${i.quantity}x ${i.product.description}`).join(', ')}</td>
            <td class="p-2 capitalize">${s.paymentMethod}</td>
            <td class="p-2 text-right font-mono">${Utils.formatCurrency(s.total)}</td>
        </tr>
    `).join('');
}

function exportReport() {
    const sales = Store.getSales();
    const flatData = sales.flatMap(s => s.items.map(i => ({
        Fecha: Utils.formatDate(s.date),
        Producto: i.product.description,
        Categoria: i.product.category,
        Cantidad: i.quantity,
        PrecioUnitario: i.product.price,
        TotalLinea: i.quantity * i.product.price,
        MetodoPago: s.paymentMethod
    })));

    Utils.generateExcel(flatData, 'Reporte_Ventas');
}

// --- INIT ---
document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    switchView('products');

    // Global Listeners
    document.getElementById('product-search').addEventListener('input', renderProducts);
    document.getElementById('sales-search').addEventListener('input', renderSalesInterface);

    window.openModal = () => {
        currentState.editingProduct = null;
        document.getElementById('modal-title').innerText = 'Nuevo Producto';
        document.forms['product-form'].reset();
        document.getElementById('product-modal').classList.remove('hidden');
    };

    window.closeModal = () => document.getElementById('product-modal').classList.add('hidden');
});

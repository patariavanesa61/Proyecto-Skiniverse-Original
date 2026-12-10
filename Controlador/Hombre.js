const STORAGE_KEY_HOMBRE = 'skiniverse_productos';
const CLAVE_FAVORITOS_COMPARTIDA = 'skn_favs';

const IMAGEN_RESPALDO_HOMBRE =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="220" viewBox="0 0 300 220">
        <rect width="300" height="220" fill="#e0f2fe"/>
        <path d="M150 48 C150 48, 108 102, 108 132 C108 155 126.8 174 150 174 C173.2 174 192 155 192 132 C192 102, 150 48, 150 48 Z" fill="#38bdf8"/>
    </svg>`);

let filtroHombreActual = 'todos';

document.addEventListener('DOMContentLoaded', () => {
    sincronizarProductosHombre();
    poblarSelectorCategoriasHombre();
    renderizarCatalogoHombre();
    actualizarContadores();
});

function obtenerFavoritosIds() {
    try {
        const raw = JSON.parse(localStorage.getItem(CLAVE_FAVORITOS_COMPARTIDA) || '[]');
        if (!Array.isArray(raw)) return [];
        return [...new Set(
            raw
                .map(item => (typeof item === 'object' && item !== null ? Number(item.id) : Number(item)))
                .filter(id => !Number.isNaN(id) && id > 0)
        )];
    } catch {
        return [];
    }
}

function guardarFavoritosIds(ids) {
    const limpios = [...new Set(
        ids
            .map(id => Number(id))
            .filter(id => !Number.isNaN(id) && id > 0)
    )];
    localStorage.setItem(CLAVE_FAVORITOS_COMPARTIDA, JSON.stringify(limpios));
    return limpios;
}

function sincronizarProductosHombre() {
    let productos = [];
    try {
        productos = JSON.parse(localStorage.getItem(STORAGE_KEY_HOMBRE)) || [];
    } catch {
        productos = [];
    }

    const baseHombre =
        typeof catalogoHombreDatos !== 'undefined' && Array.isArray(catalogoHombreDatos)
            ? catalogoHombreDatos
            : [];

    if (!Array.isArray(productos) || productos.length === 0) {
        productos = [...baseHombre];
        localStorage.setItem(STORAGE_KEY_HOMBRE, JSON.stringify(productos));
        return;
    }

    if (baseHombre.length > 0) {
        const mapa = new Map(productos.map(p => [Number(p.id), p]));
        baseHombre.forEach(item => {
            if (!mapa.has(Number(item.id))) {
                mapa.set(Number(item.id), item);
            }
        });
        localStorage.setItem(STORAGE_KEY_HOMBRE, JSON.stringify(Array.from(mapa.values())));
    } else {
        localStorage.setItem(STORAGE_KEY_HOMBRE, JSON.stringify(productos));
    }
}
function obtenerProductosHombre() {
    let productos = [];
    try {
        productos = JSON.parse(localStorage.getItem(STORAGE_KEY_HOMBRE)) || [];
    } catch {
        productos = [];
    }

    return productos.filter(p => (p.genero || '').toLowerCase() === 'hombre');
}

function poblarSelectorCategoriasHombre() {
    const select = document.getElementById('selectCategoriaHombre');
    if (!select) return;

    const productosHombre = obtenerProductosHombre();
    const categoriasUnicas = [...new Set(
        productosHombre.map(p => (p.categoria ? p.categoria.trim() : 'General'))
    )];

    let html = `<option value="" disabled selected>Filtrar por categoría</option>`;
    categoriasUnicas.forEach(cat => {
        html += `<option value="${cat}">${cat}</option>`;
    });
    select.innerHTML = html;
}

function seleccionarTodosHombre() {
    filtroHombreActual = 'todos';
    document.getElementById('btnTodosHombre').classList.add('active');
    document.getElementById('selectCategoriaHombre').value = '';
    renderizarCatalogoHombre();
}

function seleccionarCategoriaHombre() {
    const select = document.getElementById('selectCategoriaHombre');
    if (!select || !select.value) return;
    filtroHombreActual = select.value;
    document.getElementById('btnTodosHombre').classList.remove('active');
    renderizarCatalogoHombre();
}

function renderizarCatalogoHombre() {
    const grid = document.getElementById('gridHombre');
    if (!grid) return;

    const productosHombre = obtenerProductosHombre();

    const visibles = productosHombre.filter(p => {
        if (filtroHombreActual === 'todos') return true;
        return (p.categoria || '').trim() === filtroHombreActual;
    });

    if (visibles.length === 0) {
        grid.innerHTML = `
            <p style="grid-column: 1 / -1; text-align: center; color: var(--texto-secundario); padding: 40px;">
                No hay productos de hombre registrados en esta categoría.
            </p>`;
        return;
    }

    grid.innerHTML = visibles.map(prod => {
        const idNum = Number(prod.id);
        const imgSrc = prod.imagen && prod.imagen.trim() !== '' ? prod.imagen : IMAGEN_RESPALDO_HOMBRE;

        return `
            <article class="product-card" data-id="${idNum}" data-categoria="${prod.categoria}">
                <div class="product-img-box">
                    <img src="${imgSrc}" alt="${prod.nombre}"
                         onerror="this.onerror=null; this.src='${IMAGEN_RESPALDO_HOMBRE}';">
                </div>
                <div class="product-body">
                    <span class="product-category">${prod.categoria}</span>
                    <h3 class="product-title">${prod.nombre}</h3>
                    <p class="product-skin">Para: ${prod.tipoPiel}</p>
                </div>
                <div class="product-footer">
                    <span class="product-price">$${Number(prod.precio).toFixed(2)}</span>
                    <div>
                        <a href="DetalleProducto.html?id=${idNum}" class="btn-detail">Ver</a>
                        <button type="button" class="btn-cart" onclick="agregarCarrito(${idNum})">🛒 Añadir</button>
                    </div>
                </div>
            </article>
        `;
    }).join('');
}

function toggleFavorito(id) {
    const idNum = Number(id);
    if (Number.isNaN(idNum)) return;

    let favoritosIds = obtenerFavoritosIds();
    if (favoritosIds.includes(idNum)) {
        favoritosIds = favoritosIds.filter(favId => favId !== idNum);
    } else {
        favoritosIds.push(idNum);
    }

    guardarFavoritosIds(favoritosIds);
    actualizarContadores();
    renderizarCatalogoHombre();
}

function agregarCarrito(id) {
    const productosHombre = obtenerProductosHombre();
    const producto = productosHombre.find(p => Number(p.id) === Number(id));
    if (producto) {
        const carrito = JSON.parse(localStorage.getItem('skiniverse_carrito')) || [];
        carrito.push(producto);
        localStorage.setItem('skiniverse_carrito', JSON.stringify(carrito));
        actualizarContadores();
        alert(`¡"${producto.nombre}" fue añadido al carrito con éxito!`);
    }
}

function actualizarContadores() {
    const carrito = JSON.parse(localStorage.getItem('skiniverse_carrito')) || [];
    const favoritosIds = obtenerFavoritosIds();
    const cartCount = document.getElementById('cartCount');
    const favCount = document.getElementById('favCount');

    if (cartCount) cartCount.innerText = carrito.length;
    if (favCount) favCount.innerText = favoritosIds.length;
}

function abrirFavoritos() {
    window.location.href = 'Cliente.html#favoritos';
}

function abrirCarrito() {
    const lista = document.getElementById('listaCarrito');
    lista.innerHTML = '';
    const carrito = JSON.parse(localStorage.getItem('skiniverse_carrito')) || [];
    let total = 0;

    if (carrito.length === 0) {
        lista.innerHTML = `<p style="text-align: center; color: var(--texto-secundario); padding: 15px;">Tu carrito está vacío.</p>`;
    } else {
        carrito.forEach((item, index) => {
            total += Number(item.precio);
            lista.innerHTML += `
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--borde-suave);">
                    <div>
                        <strong style="display: block; font-size: 0.95rem;">${item.nombre}</strong>
                        <span style="color: var(--texto-secundario); font-size: 0.85rem;">$${Number(item.precio).toFixed(2)}</span>
                    </div>
                    <button type="button" onclick="eliminarDelCarrito(${index})" style="background: #fee2e2; border: 1px solid #fecaca; color: #991b1b; padding: 5px 8px; border-radius: 6px; cursor: pointer; font-size: 0.8rem;">
                        🗑️ Eliminar
                    </button>
                </div>
            `;
        });
    }
    document.getElementById('cartTotal').innerText = total.toFixed(2);
    document.getElementById('modalCarrito').style.display = 'flex';
}

function eliminarDelCarrito(index) {
    const carrito = JSON.parse(localStorage.getItem('skiniverse_carrito')) || [];
    carrito.splice(index, 1);
    localStorage.setItem('skiniverse_carrito', JSON.stringify(carrito));
    actualizarContadores();
    abrirCarrito();
}

function abrirCheckout() {
    const carrito = JSON.parse(localStorage.getItem('skiniverse_carrito')) || [];
    if (carrito.length === 0) {
        alert('Tu carrito está vacío.');
        return;
    }
    cerrarModal('modalCarrito');
    document.getElementById('modalCheckout').style.display = 'flex';
}

function procesarPago(e) {
    e.preventDefault();
    alert('¡Pago procesado con éxito! Gracias por tu compra en Skiniverse.');
    localStorage.removeItem('skiniverse_carrito');
    actualizarContadores();
    cerrarModal('modalCheckout');
}

function cerrarModal(id) {
    document.getElementById(id).style.display = 'none';
}
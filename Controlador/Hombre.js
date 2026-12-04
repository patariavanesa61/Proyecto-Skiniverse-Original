const STORAGE_KEY_HOMBRE = 'skiniverse_productos';

const IMAGEN_RESPALDO_HOMBRE =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="220" viewBox="0 0 300 220">
        <rect width="300" height="220" fill="#e0f2fe"/>
        <path d="M150 48 C150 48, 108 102, 108 132 C108 155 126.8 174 150 174 C173.2 174 192 155 192 132 C192 102, 150 48, 150 48 Z" fill="#38bdf8"/>
    </svg>`);

const catalogoHombreDatos = [
    {
        id: 101,
        imagen: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSaEotLk_r_o-HjcdAspW__FNnuLxeCFoHoIe2fZ3jDXQ&s=10',
        nombre: 'Gel Limpiador Control Grasa',
        categoria: 'Limpiadores',
        genero: 'hombre',
        tipoPiel: 'Grasa / Mixta',
        activos: 'Ácido salicílico y carbón',
        precio: 34.00,
        stock: 25
    },
    {
        id: 102,
        imagen: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTyvUVCtcifWk-77I_rxIElanAonJE8RZk-qS7i12UWwQ&s',
        nombre: 'Bálsamo Calmante Post-Afeitado',
        categoria: 'Post-Afeitado',
        genero: 'hombre',
        tipoPiel: 'Todo tipo de piel',
        activos: 'Aloe vera y pantenol',
        precio: 39.00,
        stock: 18
    },
    {
        id: 103,
        imagen: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSj2K_d6EnJguC8lkFb-dVliAVkTt59rOC_mFeEaus9aw&s=10',
        nombre: 'Crema Hidratante Toque Mate',
        categoria: 'Hidratantes',
        genero: 'hombre',
        tipoPiel: 'Normal / Grasa',
        activos: 'Niacinamida y ácido hialurónico',
        precio: 42.00,
        stock: 20
    },
    {
        id: 104,
        imagen: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRlP5p6bEVPHhm3GSNkNXPaS89mosS67Suei0kt6whMXQ&s',
        nombre: 'Protector Solar Fluido Invisible SPF 50+',
        categoria: 'Protección Solar',
        genero: 'hombre',
        tipoPiel: 'Todo tipo de piel',
        activos: 'Filtros UVA/UVB y vitamina E',
        precio: 48.00,
        stock: 30
    }
];

let filtroHombreActual = 'todos';

document.addEventListener('DOMContentLoaded', () => {
    sincronizarProductosHombre();
    poblarSelectorCategoriasHombre();
    renderizarCatalogoHombre();
    actualizarContadores();
});

function sincronizarProductosHombre() {
    let productos = [];
    try {
        productos = JSON.parse(localStorage.getItem(STORAGE_KEY_HOMBRE)) || [];
    } catch {
        productos = [];
    }

    if (!Array.isArray(productos) || productos.length === 0) {
        productos = [...catalogoHombreDatos];
        localStorage.setItem(STORAGE_KEY_HOMBRE, JSON.stringify(productos));
        return;
    }

    const mapa = new Map(productos.map(p => [Number(p.id), p]));
    catalogoHombreDatos.forEach(item => {
        if (!mapa.has(Number(item.id))) {
            mapa.set(Number(item.id), item);
        }
    });

    localStorage.setItem(STORAGE_KEY_HOMBRE, JSON.stringify(Array.from(mapa.values())));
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
    const favoritos = JSON.parse(localStorage.getItem('skiniverse_favoritos')) || [];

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
        const esFavorito = favoritos.some(fav => Number(fav.id) === Number(prod.id));
        const imgSrc = prod.imagen && prod.imagen.trim() !== '' ? prod.imagen : IMAGEN_RESPALDO_HOMBRE;

        return `
            <article class="product-card" data-id="${prod.id}" data-categoria="${prod.categoria}">
                <div class="product-img-box">
                    <button type="button" class="fav-btn" onclick="toggleFavorito(${prod.id})">
                        ${esFavorito ? '❤️' : '🤍'}
                    </button>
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
                        <a href="DetalleProducto.html?id=${prod.id}" class="btn-detail">Ver</a>
                        <button type="button" class="btn-cart" onclick="agregarCarrito(${prod.id})">🛒 Añadir</button>
                    </div>
                </div>
            </article>
        `;
    }).join('');
}

function toggleFavorito(id) {
    const productosHombre = obtenerProductosHombre();
    const producto = productosHombre.find(p => Number(p.id) === Number(id));
    const favoritos = JSON.parse(localStorage.getItem('skiniverse_favoritos')) || [];

    const index = favoritos.findIndex(fav => Number(fav.id) === Number(id));
    if (index !== -1) {
        favoritos.splice(index, 1);
    } else if (producto) {
        favoritos.push(producto);
    }

    localStorage.setItem('skiniverse_favoritos', JSON.stringify(favoritos));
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
    const favoritos = JSON.parse(localStorage.getItem('skiniverse_favoritos')) || [];
    const cartCount = document.getElementById('cartCount');
    const favCount = document.getElementById('favCount');

    if (cartCount) cartCount.innerText = carrito.length;
    if (favCount) favCount.innerText = favoritos.length;
}

function abrirFavoritos() {
    const lista = document.getElementById('listaFavoritos');
    lista.innerHTML = '';
    const favoritos = JSON.parse(localStorage.getItem('skiniverse_favoritos')) || [];

    if (favoritos.length === 0) {
        lista.innerHTML = `<p style="text-align: center; color: var(--texto-secundario); padding: 15px;">No tienes productos en favoritos.</p>`;
    } else {
        favoritos.forEach((item, index) => {
            lista.innerHTML += `
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--borde-suave);">
                    <div>
                        <strong style="display: block; font-size: 0.95rem;">${item.nombre}</strong>
                        <span style="color: var(--texto-secundario); font-size: 0.85rem;">$${Number(item.precio).toFixed(2)}</span>
                    </div>
                    <button type="button" onclick="eliminarDeFavoritos(${index})" style="background: #fee2e2; border: 1px solid #fecaca; color: #991b1b; padding: 5px 8px; border-radius: 6px; cursor: pointer; font-size: 0.8rem;">
                        🗑️ Quitar
                    </button>
                </div>
            `;
        });
    }
    document.getElementById('modalFavoritos').style.display = 'flex';
}

function eliminarDeFavoritos(index) {
    const favoritos = JSON.parse(localStorage.getItem('skiniverse_favoritos')) || [];
    favoritos.splice(index, 1);
    localStorage.setItem('skiniverse_favoritos', JSON.stringify(favoritos));
    actualizarContadores();
    renderizarCatalogoHombre();
    abrirFavoritos();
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
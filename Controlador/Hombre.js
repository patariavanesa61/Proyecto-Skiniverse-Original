let filtroHombreActual = 'todos';

const catalogoHombreDatos = [
    {
        id: 101,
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
        nombre: 'Protector Solar Fluido Invisible SPF 50+',
        categoria: 'Protección Solar',
        genero: 'hombre',
        tipoPiel: 'Todo tipo de piel',
        activos: 'Filtros UVA/UVB y vitamina E',
        precio: 48.00,
        stock: 30
    }
];

document.addEventListener('DOMContentLoaded', () => {
    sincronizarProductosHombre();
    actualizarContadores();
    sincronizarCorazonesFavoritos();
    poblarSelectorCategoriasHombre();
    aplicarFiltroVisualHombre();
});

function sincronizarProductosHombre() {
    let productos = JSON.parse(localStorage.getItem('skiniverse_productos')) || [];
    const idsExistentes = new Set(productos.map(p => p.id));

    catalogoHombreDatos.forEach(item => {
        if (!idsExistentes.has(item.id)) {
            productos.push(item);
        }
    });

    localStorage.setItem('skiniverse_productos', JSON.stringify(productos));
}

function obtenerProductosHombre() {
    const productos = JSON.parse(localStorage.getItem('skiniverse_productos')) || [];
    const desdeStorage = productos.filter(
        p => (p.genero && p.genero.toLowerCase() === 'hombre') ||
             (p.categoria && p.categoria.toLowerCase().includes('afeitado'))
    );
    return desdeStorage.length > 0 ? desdeStorage : catalogoHombreDatos;
}

function poblarSelectorCategoriasHombre() {
    const select = document.getElementById('selectCategoriaHombre');
    if (!select) return;

    const productosHombre = obtenerProductosHombre();
    const categoriasUnicas = [...new Set(
        productosHombre.map(p => p.categoria ? p.categoria.trim() : 'General')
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
    aplicarFiltroVisualHombre();
}

function seleccionarCategoriaHombre() {
    const select = document.getElementById('selectCategoriaHombre');
    filtroHombreActual = select.value;
    document.getElementById('btnTodosHombre').classList.remove('active');
    aplicarFiltroVisualHombre();
}

function aplicarFiltroVisualHombre() {
    const tarjetas = document.querySelectorAll('#gridHombre .product-card');
    let visibles = 0;

    tarjetas.forEach(tarjeta => {
        const cat = tarjeta.getAttribute('data-categoria');
        const coincide = filtroHombreActual === 'todos' || (cat && cat.trim() === filtroHombreActual);
        tarjeta.style.display = coincide ? 'flex' : 'none';
        if (coincide) visibles++;
    });

    let mensajeVacio = document.getElementById('mensajeVacioHombre');
    const grid = document.getElementById('gridHombre');

    if (visibles === 0) {
        if (!mensajeVacio && grid) {
            mensajeVacio = document.createElement('p');
            mensajeVacio.id = 'mensajeVacioHombre';
            mensajeVacio.style.cssText = 'grid-column: 1 / -1; text-align: center; color: var(--texto-secundario); padding: 40px;';
            mensajeVacio.innerText = 'No hay productos de hombre en esta categoría.';
            grid.appendChild(mensajeVacio);
        }
    } else if (mensajeVacio) {
        mensajeVacio.remove();
    }
}

function sincronizarCorazonesFavoritos() {
    const favoritos = JSON.parse(localStorage.getItem('skiniverse_favoritos')) || [];
    const tarjetas = document.querySelectorAll('#gridHombre .product-card');

    tarjetas.forEach(tarjeta => {
        const id = tarjeta.getAttribute('data-id');
        const btnFav = tarjeta.querySelector('.fav-btn');
        if (btnFav && id) {
            const esFav = favoritos.some(fav => fav.id == id);
            btnFav.innerText = esFav ? '❤️' : '🤍';
        }
    });
}

function toggleFavorito(id) {
    const productosHombre = obtenerProductosHombre();
    const producto = productosHombre.find(p => p.id == id);
    const favoritos = JSON.parse(localStorage.getItem('skiniverse_favoritos')) || [];

    const index = favoritos.findIndex(fav => fav.id == id);
    if (index !== -1) {
        favoritos.splice(index, 1);
    } else if (producto) {
        favoritos.push(producto);
    }

    localStorage.setItem('skiniverse_favoritos', JSON.stringify(favoritos));
    actualizarContadores();
    sincronizarCorazonesFavoritos();
}

function agregarCarrito(id) {
    const productosHombre = obtenerProductosHombre();
    const producto = productosHombre.find(p => p.id == id);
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
    sincronizarCorazonesFavoritos();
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
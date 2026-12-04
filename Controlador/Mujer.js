class ProductoSkiniverse {
    constructor({ id, nombre, categoria, genero, tipoPiel, activos, precio, stock, imagen }) {
        this.id = Number(id);
        this.nombre = nombre;
        this.categoria = categoria;
        this.genero = (genero || 'mujer').toLowerCase();
        this.tipoPiel = tipoPiel || 'Todo tipo de piel';
        this.activos = activos || 'Fórmula dermatológica Skiniverse';
        this.precio = Number(precio) || 0;
        this.stock = Number(stock) || 0;
        this.imagen = imagen || '';
    }

    toJSON() {
        return {
            id: this.id,
            nombre: this.nombre,
            categoria: this.categoria,
            genero: this.genero,
            tipoPiel: this.tipoPiel,
            activos: this.activos,
            precio: this.precio,
            stock: this.stock,
            imagen: this.imagen
        };
    }
}

class AlmacenamientoSkiniverse {
    static CLAVES = {
        PRODUCTOS: 'skiniverse_productos',
        FAVORITOS: 'skiniverse_favoritos',
        CARRITO: 'skiniverse_carrito'
    };

    static obtenerLista(clave) {
        try {
            const datos = JSON.parse(localStorage.getItem(clave));
            return Array.isArray(datos) ? datos : [];
        } catch {
            return [];
        }
    }

    static guardarLista(clave, lista) {
        localStorage.setItem(clave, JSON.stringify(lista));
    }
}

class CatalogoMujerController {
    constructor(productosIniciales) {
        this.productosIniciales = productosIniciales.map(item => new ProductoSkiniverse(item));
        this.filtroActual = 'todos';
        this.imagenRespaldo =
            "data:image/svg+xml;utf8," +
            encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="220" viewBox="0 0 300 220">
                <rect width="300" height="220" fill="#fce7f3"/>
                <path d="M150 48 C150 48, 108 102, 108 132 C108 155 126.8 174 150 174 C173.2 174 192 155 192 132 C192 102, 150 48, 150 48 Z" fill="#f472b6"/>
            </svg>`);
    }

    inicializar() {
        this.sincronizarProductos();
        this.poblarSelectorCategorias();
        this.renderizarCatalogo();
        this.actualizarContadores();
        this.configurarCierreModalesExterno();
    }

    sincronizarProductos() {
        const almacenados = AlmacenamientoSkiniverse.obtenerLista(AlmacenamientoSkiniverse.CLAVES.PRODUCTOS);
        const mapaPorId = new Map(almacenados.map(p => [Number(p.id), p]));

        this.productosIniciales.forEach(prodInicial => {
            if (!mapaPorId.has(prodInicial.id)) {
                mapaPorId.set(prodInicial.id, prodInicial.toJSON());
            } else {
                const actual = mapaPorId.get(prodInicial.id);
                if (!actual.imagen && prodInicial.imagen) {
                    actual.imagen = prodInicial.imagen;
                }
            }
        });

        AlmacenamientoSkiniverse.guardarLista(
            AlmacenamientoSkiniverse.CLAVES.PRODUCTOS,
            Array.from(mapaPorId.values())
        );
    }

    obtenerProductosMujer() {
        const todos = AlmacenamientoSkiniverse.obtenerLista(AlmacenamientoSkiniverse.CLAVES.PRODUCTOS);
        return todos
            .filter(p => (p.genero || '').toLowerCase() === 'mujer')
            .map(item => new ProductoSkiniverse(item));
    }

    poblarSelectorCategorias() {
        const select = document.getElementById('selectCategoriaMujer');
        if (!select) return;

        const productos = this.obtenerProductosMujer();
        const categorias = [...new Set(productos.map(p => (p.categoria || 'General').trim()))];

        select.innerHTML = `<option value="" disabled selected>Filtrar por categoría</option>`;
        categorias.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            select.appendChild(option);
        });
    }

    seleccionarTodos() {
        this.filtroActual = 'todos';
        const btnTodos = document.getElementById('btnTodosMujer');
        const select = document.getElementById('selectCategoriaMujer');

        if (btnTodos) btnTodos.classList.add('active');
        if (select) select.value = '';
        this.renderizarCatalogo();
    }

    seleccionarCategoria() {
        const select = document.getElementById('selectCategoriaMujer');
        if (!select || !select.value) return;

        this.filtroActual = select.value;
        const btnTodos = document.getElementById('btnTodosMujer');
        if (btnTodos) btnTodos.classList.remove('active');
        this.renderizarCatalogo();
    }

    renderizarCatalogo() {
        const grid = document.getElementById('gridMujer');
        if (!grid) return;

        const productos = this.obtenerProductosMujer();
        const favoritos = AlmacenamientoSkiniverse.obtenerLista(AlmacenamientoSkiniverse.CLAVES.FAVORITOS);

        const visibles = productos.filter(prod => {
            if (this.filtroActual === 'todos') return true;
            return (prod.categoria || '').trim() === this.filtroActual;
        });

        if (visibles.length === 0) {
            grid.innerHTML = `
                <p class="mensaje-vacio">
                    No hay productos de mujer en esta categoría.
                </p>
            `;
            return;
        }

        grid.innerHTML = visibles.map(prod => {
            const esFavorito = favoritos.some(fav => Number(fav.id) === prod.id);
            const srcImagen = prod.imagen && prod.imagen.trim() !== '' ? prod.imagen : this.imagenRespaldo;

            return `
                <article class="product-card" data-id="${prod.id}" data-categoria="${prod.categoria}">
                    <div class="product-img-box">
                        <button type="button" class="fav-btn ${esFavorito ? 'is-fav' : ''}"
                                onclick="controladorMujer.toggleFavorito(${prod.id})"
                                title="Guardar en favoritos">
                            ${esFavorito ? '❤️' : '🤍'}
                        </button>
                        <img src="${srcImagen}" alt="${prod.nombre}" loading="lazy"
                             onerror="this.onerror=null; this.src='${this.imagenRespaldo}';">
                    </div>
                    <div class="product-body">
                        <span class="product-category">${prod.categoria}</span>
                        <h3 class="product-title">${prod.nombre}</h3>
                        <p class="product-skin">Para: ${prod.tipoPiel}</p>
                        <p class="product-actives">Activos: ${prod.activos}</p>
                    </div>
                    <div class="product-footer">
                        <span class="product-price">$${prod.precio.toFixed(2)}</span>
                        <div class="product-actions">
                            <a href="DetalleProducto.html?id=${prod.id}" class="btn-detail">Ver</a>
                            <button type="button" class="btn-cart" onclick="controladorMujer.agregarCarrito(${prod.id})">
                                🛒 Añadir
                            </button>
                        </div>
                    </div>
                </article>
            `;
        }).join('');
    }

    toggleFavorito(id) {
        const producto = this.obtenerProductosMujer().find(p => p.id === Number(id));
        if (!producto) return;

        const favoritos = AlmacenamientoSkiniverse.obtenerLista(AlmacenamientoSkiniverse.CLAVES.FAVORITOS);
        const indice = favoritos.findIndex(fav => Number(fav.id) === Number(id));

        if (indice !== -1) {
            favoritos.splice(indice, 1);
        } else {
            favoritos.push(producto.toJSON());
        }

        AlmacenamientoSkiniverse.guardarLista(AlmacenamientoSkiniverse.CLAVES.FAVORITOS, favoritos);
        this.actualizarContadores();
        this.renderizarCatalogo();
    }

    agregarCarrito(id) {
        const producto = this.obtenerProductosMujer().find(p => p.id === Number(id));
        if (!producto) return;

        const carrito = AlmacenamientoSkiniverse.obtenerLista(AlmacenamientoSkiniverse.CLAVES.CARRITO);
        carrito.push(producto.toJSON());
        AlmacenamientoSkiniverse.guardarLista(AlmacenamientoSkiniverse.CLAVES.CARRITO, carrito);

        this.actualizarContadores();
        alert(`¡"${producto.nombre}" fue añadido al carrito con éxito!`);
    }

    actualizarContadores() {
        const carrito = AlmacenamientoSkiniverse.obtenerLista(AlmacenamientoSkiniverse.CLAVES.CARRITO);
        const favoritos = AlmacenamientoSkiniverse.obtenerLista(AlmacenamientoSkiniverse.CLAVES.FAVORITOS);

        const cartCount = document.getElementById('cartCount');
        const favCount = document.getElementById('favCount');

        if (cartCount) cartCount.innerText = carrito.length;
        if (favCount) favCount.innerText = favoritos.length;
    }

    abrirFavoritos() {
        const lista = document.getElementById('listaFavoritos');
        if (!lista) return;
        lista.innerHTML = '';

        const favoritos = AlmacenamientoSkiniverse.obtenerLista(AlmacenamientoSkiniverse.CLAVES.FAVORITOS);
        if (favoritos.length === 0) {
            lista.innerHTML = `<p style="text-align: center; padding: 15px;">No tienes productos en favoritos.</p>`;
        } else {
            favoritos.forEach((item, index) => {
                lista.innerHTML += `
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #e2e8f0;">
                        <div>
                            <strong style="display: block; font-size: 0.95rem;">${item.nombre}</strong>
                            <span style="font-size: 0.85rem;">$${Number(item.precio).toFixed(2)}</span>
                        </div>
                        <button type="button" onclick="controladorMujer.eliminarDeFavoritos(${index})"
                                style="background: #fee2e2; border: 1px solid #fecaca; color: #991b1b; padding: 5px 8px; border-radius: 6px; cursor: pointer; font-size: 0.8rem;">
                            🗑️ Quitar
                        </button>
                    </div>
                `;
            });
        }
        document.getElementById('modalFavoritos').style.display = 'flex';
    }

    eliminarDeFavoritos(index) {
        const favoritos = AlmacenamientoSkiniverse.obtenerLista(AlmacenamientoSkiniverse.CLAVES.FAVORITOS);
        favoritos.splice(index, 1);
        AlmacenamientoSkiniverse.guardarLista(AlmacenamientoSkiniverse.CLAVES.FAVORITOS, favoritos);
        this.actualizarContadores();
        this.renderizarCatalogo();
        this.abrirFavoritos();
    }

    abrirCarrito() {
        const lista = document.getElementById('listaCarrito');
        if (!lista) return;
        lista.innerHTML = '';

        const carrito = AlmacenamientoSkiniverse.obtenerLista(AlmacenamientoSkiniverse.CLAVES.CARRITO);
        let total = 0;

        if (carrito.length === 0) {
            lista.innerHTML = `<p style="text-align: center; padding: 15px;">Tu carrito está vacío.</p>`;
        } else {
            carrito.forEach((item, index) => {
                total += Number(item.precio);
                lista.innerHTML += `
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #e2e8f0;">
                        <div>
                            <strong style="display: block; font-size: 0.95rem;">${item.nombre}</strong>
                            <span style="font-size: 0.85rem;">$${Number(item.precio).toFixed(2)}</span>
                        </div>
                        <button type="button" onclick="controladorMujer.eliminarDelCarrito(${index})"
                                style="background: #fee2e2; border: 1px solid #fecaca; color: #991b1b; padding: 5px 8px; border-radius: 6px; cursor: pointer; font-size: 0.8rem;">
                            🗑️ Eliminar
                        </button>
                    </div>
                `;
            });
        }

        const totalEl = document.getElementById('cartTotal');
        if (totalEl) totalEl.innerText = total.toFixed(2);
        document.getElementById('modalCarrito').style.display = 'flex';
    }

    eliminarDelCarrito(index) {
        const carrito = AlmacenamientoSkiniverse.obtenerLista(AlmacenamientoSkiniverse.CLAVES.CARRITO);
        carrito.splice(index, 1);
        AlmacenamientoSkiniverse.guardarLista(AlmacenamientoSkiniverse.CLAVES.CARRITO, carrito);
        this.actualizarContadores();
        this.abrirCarrito();
    }

    abrirCheckout() {
        const carrito = AlmacenamientoSkiniverse.obtenerLista(AlmacenamientoSkiniverse.CLAVES.CARRITO);
        if (carrito.length === 0) {
            alert('Tu carrito está vacío.');
            return;
        }
        this.cerrarModal('modalCarrito');
        document.getElementById('modalCheckout').style.display = 'flex';
    }

    procesarPago(e) {
        e.preventDefault();
        alert('¡Pago procesado con éxito! Gracias por tu compra en Skiniverse.');
        localStorage.removeItem(AlmacenamientoSkiniverse.CLAVES.CARRITO);
        this.actualizarContadores();
        this.cerrarModal('modalCheckout');
    }

    cerrarModal(id) {
        const modal = document.getElementById(id);
        if (modal) modal.style.display = 'none';
    }

    configurarCierreModalesExterno() {
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    overlay.style.display = 'none';
                }
            });
        });
    }
}

const productosMujerIniciales = [
    {
        id: 201,
        nombre: 'Espuma Limpiadora Hidratante',
        categoria: 'Limpiadores',
        genero: 'mujer',
        tipoPiel: 'Todo tipo de piel',
        activos: 'Ceramidas y glicerina',
        precio: 36.95,
        stock: 51,
        imagen: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 202,
        nombre: 'Sérum de Ácido Hialurónico',
        categoria: 'Tratamientos',
        genero: 'mujer',
        tipoPiel: 'Seca / Mixta',
        activos: 'Ácido hialurónico y B5',
        precio: 45.00,
        stock: 15,
        imagen: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80'
    }
];

const controladorMujer = new CatalogoMujerController(productosMujerIniciales);
document.addEventListener('DOMContentLoaded', () => {
    controladorMujer.inicializar();
});
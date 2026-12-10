class ProductoSkiniverse {
    constructor(item) {
        const precioLimpio = parseFloat(
            String(item.precio ?? item.PrecioRegular ?? item.price ?? 0).replace(/[^\d.]/g, '')
        ) || 0;

        this.id = Number(item.id ?? item.IdProducto ?? Date.now());
        this.nombre = item.nombre || item.NombreProducto || item.name || '';
        this.categoria = item.categoria || item.Categoria || item.category || 'General';
        this.genero = String(
            item.genero ?? item.Genero ?? (Array.isArray(item.audience) && item.audience.length === 1 ? item.audience[0] : 'mujer')
        ).trim().toLowerCase();
        this.tipoPiel = item.tipoPiel || item.TipoPielRecomendada || (Array.isArray(item.skinTypes) ? item.skinTypes.join(', ') : 'Todo tipo de piel');
        this.activos = item.activos || item['Ingredientes Activos'] || item.actives || 'Fórmula dermatológica Skiniverse';
        this.precio = precioLimpio;
        this.stock = parseInt(item.stock ?? item.StockActual ?? 0, 10) || 0;
        this.imagen = item.imagen || item.ImagenUrl || item.img || '';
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
        PRODUCTOS_ALT: 'skn_products',
        FAVORITOS: 'skn_favs',
        CARRITO: 'skn_cart'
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
    constructor(productosIniciales = []) {
        this.productosIniciales = Array.isArray(productosIniciales)
            ? productosIniciales.map(item => new ProductoSkiniverse(item))
            : [];
        this.filtroActual = 'todos';
        this.rutaModelo = '../Modelo/ProductoModelo.php';
        this.imagenRespaldo =
            "data:image/svg+xml;utf8," +
            encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="220" viewBox="0 0 300 220">
                <rect width="300" height="220" fill="#fce7f3"/>
                <path d="M150 48 C150 48, 108 102, 108 132 C108 155 126.8 174 150 174 C173.2 174 192 155 192 132 C192 102, 150 48, 150 48 Z" fill="#f472b6"/>
            </svg>`);
    }

    async inicializar() {
        await this.sincronizarProductos();
        this.poblarSelectorCategorias();
        this.renderizarCatalogo();
    }

    async sincronizarProductos() {
        let almacenados = [];
        try {
            const resp = await fetch(`${this.rutaModelo}?accion=listar&genero=todos`);
            const data = await resp.json();
            const lista = Array.isArray(data)
                ? data
                : (data && (Array.isArray(data.data) ? data.data : data.items));

            if (Array.isArray(lista) && lista.length > 0) {
                almacenados = lista.map(item => new ProductoSkiniverse(item).toJSON());
            }
        } catch {
            // Respaldo local si falla la red
        }

        if (almacenados.length === 0) {
            almacenados = AlmacenamientoSkiniverse.obtenerLista(AlmacenamientoSkiniverse.CLAVES.PRODUCTOS);
        }
        if (almacenados.length === 0) {
            almacenados = AlmacenamientoSkiniverse.obtenerLista(AlmacenamientoSkiniverse.CLAVES.PRODUCTOS_ALT);
        }

        const mapaPorId = new Map(
            almacenados.map(p => {
                const norm = new ProductoSkiniverse(p).toJSON();
                return [Number(norm.id), norm];
            })
        );

        this.productosIniciales.forEach(prodInicial => {
            if (!mapaPorId.has(prodInicial.id)) {
                mapaPorId.set(prodInicial.id, prodInicial.toJSON());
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
            .map(item => new ProductoSkiniverse(item))
            .filter(p => p.genero === 'mujer' || p.tipoPiel.toLowerCase().includes('mujer'));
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
        const favoritosIds = AlmacenamientoSkiniverse.obtenerLista(AlmacenamientoSkiniverse.CLAVES.FAVORITOS).map(Number);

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
            const esFavorito = favoritosIds.includes(prod.id);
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
                        <span class="product-price">$${prod.precio.toLocaleString('es-CO')}</span>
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
        const prodId = Number(id);
        const favoritos = AlmacenamientoSkiniverse.obtenerLista(AlmacenamientoSkiniverse.CLAVES.FAVORITOS).map(Number);
        const indice = favoritos.indexOf(prodId);

        if (indice !== -1) {
            favoritos.splice(indice, 1);
        } else {
            favoritos.push(prodId);
        }

        AlmacenamientoSkiniverse.guardarLista(AlmacenamientoSkiniverse.CLAVES.FAVORITOS, favoritos);
        this.renderizarCatalogo();
    }

    agregarCarrito(id) {
        const prodId = Number(id);
        const producto = this.obtenerProductosMujer().find(p => p.id === prodId);
        if (!producto) return;

        const carrito = AlmacenamientoSkiniverse.obtenerLista(AlmacenamientoSkiniverse.CLAVES.CARRITO);
        const existente = carrito.find(item => Number(item.id) === prodId);

        if (existente) {
            existente.qty = (Number(existente.qty) || 1) + 1;
        } else {
            carrito.push({ id: prodId, qty: 1 });
        }

        AlmacenamientoSkiniverse.guardarLista(AlmacenamientoSkiniverse.CLAVES.CARRITO, carrito);
        alert(`¡"${producto.nombre}" fue añadido al carrito! Podrás verlo y hacer tu pedido en Inicio.`);
    }
}

const controladorMujer = new CatalogoMujerController([]);
document.addEventListener('DOMContentLoaded', () => {
    controladorMujer.inicializar();
});
const STORAGE_KEY_HOMBRE = 'skiniverse_productos';
const RUTA_MODELO_HOMBRE = '../Modelo/ProductoModelo.php';
const CLAVE_FAVORITOS = 'skn_favs';
const CLAVE_CARRITO = 'skn_cart';

const IMAGEN_RESPALDO_HOMBRE =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="220" viewBox="0 0 300 220">
        <rect width="300" height="220" fill="#e0f2fe"/>
        <path d="M150 48 C150 48, 108 102, 108 132 C108 155 126.8 174 150 174 C173.2 174 192 155 192 132 C192 102, 150 48, 150 48 Z" fill="#38bdf8"/>
    </svg>`);

let filtroHombreActual = 'todos';

document.addEventListener('DOMContentLoaded', async () => {
    await asegurarProductosDesdeServidorHombre();
    poblarSelectorCategoriasHombre();
    renderizarCatalogoHombre();
});

function obtenerListaStorage(clave) {
    try {
        const datos = JSON.parse(localStorage.getItem(clave));
        return Array.isArray(datos) ? datos : [];
    } catch {
        return [];
    }
}

function guardarListaStorage(clave, lista) {
    localStorage.setItem(clave, JSON.stringify(lista));
}

function normalizarItemHombre(item) {
    const precioLimpio = parseFloat(
        String(item.precio ?? item.PrecioRegular ?? item.price ?? 0).replace(/[^\d.]/g, '')
    ) || 0;

    return {
        id: Number(item.id ?? item.IdProducto ?? Date.now()),
        nombre: item.nombre || item.NombreProducto || item.name || '',
        genero: String(item.genero ?? item.Genero ?? (Array.isArray(item.audience) && item.audience.length === 1 ? item.audience[0] : '')).trim().toLowerCase(),
        categoria: item.categoria || item.Categoria || item.category || 'General',
        tipoPiel: item.tipoPiel || item.TipoPielRecomendada || (Array.isArray(item.skinTypes) ? item.skinTypes.join(', ') : 'Todo tipo de piel'),
        precio: precioLimpio,
        imagen: item.imagen || item.ImagenUrl || item.img || ''
    };
}

async function asegurarProductosDesdeServidorHombre() {
    try {
        const resp = await fetch(`${RUTA_MODELO_HOMBRE}?accion=listar&genero=todos`);
        const data = await resp.json();
        const lista = Array.isArray(data)
            ? data
            : (data && (Array.isArray(data.data) ? data.data : data.items));

        if (Array.isArray(lista) && lista.length > 0) {
            const normalizados = lista.map(normalizarItemHombre);
            guardarListaStorage(STORAGE_KEY_HOMBRE, normalizados);
            return;
        }
    } catch {
        // Respaldo local si no responde el servidor
    }

    let actuales = obtenerListaStorage(STORAGE_KEY_HOMBRE);
    if (actuales.length === 0) {
        actuales = obtenerListaStorage('skn_products');
    }
    if (actuales.length > 0) {
        guardarListaStorage(STORAGE_KEY_HOMBRE, actuales.map(normalizarItemHombre));
    }
}

function obtenerProductosHombre() {
    const productos = obtenerListaStorage(STORAGE_KEY_HOMBRE);
    return productos
        .map(normalizarItemHombre)
        .filter(p => p.genero === 'hombre' || p.tipoPiel.toLowerCase().includes('hombre'));
}

function poblarSelectorCategoriasHombre() {
    const select = document.getElementById('selectCategoriaHombre');
    if (!select) return;

    const productosHombre = obtenerProductosHombre();
    const categoriasUnicas = [...new Set(
        productosHombre.map(p => (p.categoria ? p.categoria.trim() : 'General'))
    )];

    select.innerHTML = `<option value="" disabled selected>Filtrar por categoría</option>`;
    categoriasUnicas.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        select.appendChild(option);
    });
}

function seleccionarTodosHombre() {
    filtroHombreActual = 'todos';
    const btnTodos = document.getElementById('btnTodosHombre');
    const select = document.getElementById('selectCategoriaHombre');
    if (btnTodos) btnTodos.classList.add('active');
    if (select) select.value = '';
    renderizarCatalogoHombre();
}

function seleccionarCategoriaHombre() {
    const select = document.getElementById('selectCategoriaHombre');
    if (!select || !select.value) return;

    filtroHombreActual = select.value;
    const btnTodos = document.getElementById('btnTodosHombre');
    if (btnTodos) btnTodos.classList.remove('active');
    renderizarCatalogoHombre();
}

function renderizarCatalogoHombre() {
    const grid = document.getElementById('gridHombre');
    if (!grid) return;

    const productosHombre = obtenerProductosHombre();
    const favoritosIds = obtenerListaStorage(CLAVE_FAVORITOS).map(Number);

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
        const esFavorito = favoritosIds.includes(Number(prod.id));
        const imgSrc = prod.imagen && prod.imagen.trim() !== '' ? prod.imagen : IMAGEN_RESPALDO_HOMBRE;

        return `
            <article class="product-card" data-id="${prod.id}" data-categoria="${prod.categoria}">
                <div class="product-img-box">
                    <button type="button" class="fav-btn" onclick="toggleFavorito(${prod.id})" title="Guardar en favoritos">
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
                    <span class="product-price">$${Number(prod.precio).toLocaleString('es-CO')}</span>
                    <div class="product-actions">
                        <a href="DetalleProducto.html?id=${prod.id}" class="btn-detail">Ver</a>
                        <button type="button" class="btn-cart" onclick="agregarCarrito(${prod.id})">🛒 Añadir</button>
                    </div>
                </div>
            </article>
        `;
    }).join('');
}

function toggleFavorito(id) {
    const prodId = Number(id);
    const favoritos = obtenerListaStorage(CLAVE_FAVORITOS).map(Number);
    const index = favoritos.indexOf(prodId);

    if (index !== -1) {
        favoritos.splice(index, 1);
    } else {
        favoritos.push(prodId);
    }

    guardarListaStorage(CLAVE_FAVORITOS, favoritos);
    renderizarCatalogoHombre();
}

function agregarCarrito(id) {
    const prodId = Number(id);
    const producto = obtenerProductosHombre().find(p => Number(p.id) === prodId);
    if (!producto) return;

    const carrito = obtenerListaStorage(CLAVE_CARRITO);
    const existente = carrito.find(item => Number(item.id) === prodId);

    if (existente) {
        existente.qty = (Number(existente.qty) || 1) + 1;
    } else {
        carrito.push({ id: prodId, qty: 1 });
    }

    guardarListaStorage(CLAVE_CARRITO, carrito);
    alert(`¡"${producto.nombre}" fue añadido al carrito! Podrás verlo y hacer tu pedido en Inicio.`);
}
function renderFavorites() {
  const favGrid = document.getElementById("favorites-grid"); // Verifica que este sea el ID del contenedor en view-favoritos
  if (!favGrid) return;

  const favProducts = products.filter(p => favorites.includes(p.id));
  if (favProducts.length === 0) {
    favGrid.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:32px;">Aún no tienes productos en favoritos.</p>`;
    return;
  }

  favGrid.innerHTML = favProducts.map(p => `
    <article class="product-card">
      <div>
        <div class="product-img-wrap" onclick="openProductDetail(${p.id})">
          <img src="${p.img}" alt="${p.name}">
          <span class="product-tag">${p.tag}</span>
          <button class="fav-btn liked" onclick="event.stopPropagation(); toggleFavorite(${p.id}); renderFavorites();" title="Quitar de favoritos">
            <i data-lucide="heart" width="16"></i>
          </button>
        </div>
        <div class="product-cat">${p.category} • ${p.audience.join(" / ")}</div>
        <h3 class="product-title" onclick="openProductDetail(${p.id})">${p.name}</h3>
        <p class="product-desc">${p.desc}</p>
      </div>
      <div class="product-footer">
        <span class="product-price">${formatCOP(p.price)}</span>
        <button class="btn-add-cart" onclick="addToCart(${p.id})">
          <i data-lucide="plus" width="15"></i> Agregar
        </button>
      </div>
    </article>
  `).join("");

  if (typeof lucide !== "undefined") lucide.createIcons();
}
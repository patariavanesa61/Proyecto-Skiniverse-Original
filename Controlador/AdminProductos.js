const STORAGE_KEY = 'skiniverse_productos';
const RUTA_MODELO_PRODUCTO = '../Modelo/ProductoModelo.php';

const IMAGEN_POR_DEFECTO =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60">
        <rect width="60" height="60" rx="10" fill="#e0f2fe"/>
        <path d="M30 14 C30 14, 18 29, 18 37 C18 43.6 23.4 49 30 49 C36.6 49 42 43.6 42 37 C42 29, 30 14, 30 14 Z" fill="#38bdf8"/>
    </svg>`);

const productosPorDefecto = [
    {
        id: 101,
        imagen: IMAGEN_POR_DEFECTO,
        nombre: 'Gel Limpiador Control Grasa',
        genero: 'hombre',
        categoria: 'Limpiadores',
        tipoPiel: 'Grasa / Mixta',
        activos: 'Ácido salicílico y carbón',
        precio: 34.00,
        stock: 25
    },
    {
        id: 102,
        imagen: IMAGEN_POR_DEFECTO,
        nombre: 'Bálsamo Calmante Post-Afeitado',
        genero: 'hombre',
        categoria: 'Post-Afeitado',
        tipoPiel: 'Todo tipo de piel',
        activos: 'Aloe vera y pantenol',
        precio: 39.00,
        stock: 18
    },
    {
        id: 103,
        imagen: IMAGEN_POR_DEFECTO,
        nombre: 'Crema Hidratante Toque Mate',
        genero: 'hombre',
        categoria: 'Hidratantes',
        tipoPiel: 'Normal / Grasa',
        activos: 'Niacinamida y ácido hialurónico',
        precio: 42.00,
        stock: 20
    },
    {
        id: 104,
        imagen: IMAGEN_POR_DEFECTO,
        nombre: 'Protector Solar Fluido Invisible SPF 50+',
        genero: 'hombre',
        categoria: 'Protección Solar',
        tipoPiel: 'Todo tipo de piel',
        activos: 'Filtros UVA/UVB y vitamina E',
        precio: 48.00,
        stock: 30
    },
    {
        id: 201,
        imagen: IMAGEN_POR_DEFECTO,
        nombre: 'Espuma Limpiadora Hidratante',
        genero: 'mujer',
        categoria: 'Limpiadores',
        tipoPiel: 'Todo tipo de piel',
        activos: 'Ceramidas y glicerina',
        precio: 36.95,
        stock: 51
    },
    {
        id: 202,
        imagen: IMAGEN_POR_DEFECTO,
        nombre: 'Sérum de Ácido Hialurónico',
        genero: 'mujer',
        categoria: 'Tratamientos',
        tipoPiel: 'Seca / Mixta',
        activos: 'Ácido hialurónico y B5',
        precio: 45.00,
        stock: 15
    }
];

let productos = [];
let generoActual = 'todos';
let imagenTemporalDataUrl = '';

document.addEventListener('DOMContentLoaded', async () => {
    await cargarProductos();
    renderizarTabla();

    const formProducto = document.getElementById('formProducto');
    if (formProducto) {
        formProducto.addEventListener('submit', guardarProducto);
    }
});

function normalizarProducto(item) {
    const precioLimpio = parseFloat(
        String(item.precio ?? item.PrecioRegular ?? 0).replace(/[^\d.]/g, '')
    ) || 0;

    return {
        id: Number(item.id ?? item.IdProducto ?? Date.now()),
        imagen: item.imagen || item.ImagenUrl || IMAGEN_POR_DEFECTO,
        nombre: item.nombre || item.NombreProducto || '',
        genero: (item.genero || 'mujer').toLowerCase(),
        categoria: item.categoria || item.Categoria || 'Limpiadores',
        tipoPiel: item.tipoPiel || item.TipoPielRecomendada || 'Todo tipo de piel',
        activos: item.activos || item['Ingredientes Activos'] || 'Fórmula dermatológica Skiniverse',
        precio: precioLimpio,
        stock: parseInt(item.stock ?? item.StockActual ?? 0, 10) || 0
    };
}

async function cargarProductos() {
    const resp = await sincronizarConModelo('listar');
    const lista = Array.isArray(resp)
        ? resp
        : (resp && (Array.isArray(resp.data) ? resp.data : resp.items));

    if (Array.isArray(lista)) {
        productos = lista.map(normalizarProducto);
        guardarEnStorage();
        return;
    }

    let guardados = [];
    try {
        guardados = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
        guardados = [];
    }

    productos = Array.isArray(guardados) && guardados.length > 0
        ? guardados.map(normalizarProducto)
        : [...productosPorDefecto];
}

function guardarEnStorage() {
    const serializado = JSON.stringify(productos);
    localStorage.setItem(STORAGE_KEY, serializado);
    localStorage.setItem('skn_products', serializado);
}

async function sincronizarConModelo(accion, payload = {}) {
    try {
        const opciones = accion === 'listar'
            ? { method: 'GET' }
            : {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ accion, ...payload })
            };

        const url = accion === 'listar'
            ? `${RUTA_MODELO_PRODUCTO}?accion=listar&genero=${encodeURIComponent(generoActual)}`
            : RUTA_MODELO_PRODUCTO;

        const resp = await fetch(url, opciones);
        const data = await resp.json();
        if (!resp.ok) {
            return { ok: false, mensaje: data.mensaje || `Error HTTP ${resp.status}` };
        }
        return data;
    } catch (err) {
        return { ok: false, mensaje: err.message || 'Error de conexión con el servidor' };
    }
}

function mostrarTodos() {
    generoActual = 'todos';
    const selectGenero = document.getElementById('filtroGenero');
    if (selectGenero) selectGenero.value = 'todos';
    document.querySelectorAll('.tab').forEach(t => t.classList.add('active'));
    renderizarTabla();
}

function cambiarGenero(nuevoGenero) {
    generoActual = nuevoGenero;
    renderizarTabla();
}

function renderizarTabla() {
    const tbody = document.getElementById('tbodyProductos');
    if (!tbody) return;
    tbody.innerHTML = '';

    const productosFiltrados = productos.filter(p => {
        if (generoActual === 'todos') return true;
        return (p.genero || '').toLowerCase() === generoActual;
    });

    if (productosFiltrados.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align:center; color:#94a3b8; padding: 25px;">
                    No hay productos registrados en esta sección.
                </td>
            </tr>`;
        return;
    }

    productosFiltrados.forEach(p => {
        const esHombre = (p.genero || '').toLowerCase() === 'hombre';
        const etiquetaGenero = esHombre
            ? `<span class="badge-genero badge-hombre">👨 Hombre</span>`
            : `<span class="badge-genero badge-mujer">👩 Mujer</span>`;

        const imgSrc = p.imagen && p.imagen.trim() !== '' ? p.imagen : IMAGEN_POR_DEFECTO;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <img src="${imgSrc}" alt="${p.nombre}" class="product-img"
                     onerror="this.onerror=null; this.src='${IMAGEN_POR_DEFECTO}';">
            </td>
            <td><strong>${p.nombre}</strong></td>
            <td>${etiquetaGenero}</td>
            <td>${p.categoria}</td>
            <td>${p.tipoPiel}</td>
            <td>$${Number(p.precio).toLocaleString('es-CO')}</td>
            <td><span class="stock-badge">${p.stock} unidades</span></td>
            <td>
                <div class="acciones-grupo">
                    <button type="button" class="btn-edit" onclick="abrirModalEditar(${p.id})">✏️ Editar</button>
                    <button type="button" class="btn-view" onclick="verProducto(${p.id})">👁️ Ver</button>
                    <button type="button" class="btn-delete" onclick="eliminarProducto(${p.id})">🗑️ Borrar</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function actualizarVistaPrevia(src) {
    const img = document.getElementById('previewImagen');
    const texto = document.getElementById('previewTexto');
    if (!img || !texto) return;

    if (src && src.trim() !== '') {
        img.src = src;
        img.style.display = 'block';
        texto.style.display = 'none';
    } else {
        img.src = '';
        img.style.display = 'none';
        texto.style.display = 'inline';
    }
}

function previsualizarArchivo(input) {
    const archivo = input.files && input.files[0];
    if (!archivo) return;

    const lector = new FileReader();
    lector.onload = (e) => {
        imagenTemporalDataUrl = e.target.result;
        document.getElementById('imagenUrl').value = '';
        actualizarVistaPrevia(imagenTemporalDataUrl);
    };
    lector.readAsDataURL(archivo);
}

function previsualizarUrl(url) {
    imagenTemporalDataUrl = '';
    actualizarVistaPrevia(url.trim());
}

function abrirModalCrear() {
    const form = document.getElementById('formProducto');
    if (form) form.reset();

    imagenTemporalDataUrl = '';
    document.getElementById('productoId').value = '';
    if (generoActual === 'hombre' || generoActual === 'mujer') {
        document.getElementById('genero').value = generoActual;
    }

    actualizarVistaPrevia(IMAGEN_POR_DEFECTO);
    document.getElementById('modalTitulo').innerText = 'Agregar Nuevo Producto';
    document.getElementById('modalFormulario').style.display = 'flex';
}

function abrirModalEditar(id) {
    const p = productos.find(prod => Number(prod.id) === Number(id));
    if (!p) return;

    const form = document.getElementById('formProducto');
    if (form) form.reset();

    imagenTemporalDataUrl = '';
    document.getElementById('productoId').value = p.id;
    document.getElementById('nombre').value = p.nombre;
    document.getElementById('genero').value = (p.genero || 'mujer').toLowerCase();
    document.getElementById('categoria').value = p.categoria;
    document.getElementById('tipoPiel').value = p.tipoPiel;
    document.getElementById('precio').value = p.precio;
    document.getElementById('stock').value = p.stock;

    const esUrl = p.imagen && !p.imagen.startsWith('data:image');
    document.getElementById('imagenUrl').value = esUrl ? p.imagen : '';
    actualizarVistaPrevia(p.imagen || IMAGEN_POR_DEFECTO);

    document.getElementById('modalTitulo').innerText = 'Editar Producto';
    document.getElementById('modalFormulario').style.display = 'flex';
}

async function guardarProducto(e) {
    e.preventDefault();
    const id = document.getElementById('productoId').value;
    const existente = id ? productos.find(p => Number(p.id) === Number(id)) : null;

    const urlEscrita = document.getElementById('imagenUrl').value.trim();
    let imagenFinal = '';

    if (urlEscrita) {
        imagenFinal = urlEscrita;
    } else if (imagenTemporalDataUrl && imagenTemporalDataUrl.length <= 255) {
        imagenFinal = imagenTemporalDataUrl;
    } else if (existente && existente.imagen && existente.imagen.length <= 255) {
        imagenFinal = existente.imagen;
    }

    const productoActualizado = {
        id: id ? Number(id) : Date.now(),
        imagen: imagenFinal || IMAGEN_POR_DEFECTO,
        nombre: document.getElementById('nombre').value.trim(),
        genero: document.getElementById('genero').value.toLowerCase(),
        categoria: document.getElementById('categoria').value.trim(),
        tipoPiel: document.getElementById('tipoPiel').value.trim(),
        activos: existente && existente.activos ? existente.activos : 'Fórmula dermatológica Skiniverse',
        precio: parseFloat(document.getElementById('precio').value),
        stock: parseInt(document.getElementById('stock').value, 10)
    };

    const payloadBD = {
        ...productoActualizado,
        imagen: imagenFinal
    };

    if (id) {
        const resp = await sincronizarConModelo('actualizar', payloadBD);
        if (!resp || resp.ok === false) {
            alert(resp?.mensaje || 'No se pudo actualizar el producto en la base de datos.');
            return;
        }
        if (resp.id) productoActualizado.id = Number(resp.id);
        const index = productos.findIndex(p => Number(p.id) === Number(id));
        if (index !== -1) productos[index] = productoActualizado;
    } else {
        const resp = await sincronizarConModelo('crear', payloadBD);
        if (!resp || resp.ok === false) {
            alert(resp?.mensaje || 'No se pudo guardar el producto en la base de datos.');
            return;
        }
        if (resp.id) productoActualizado.id = Number(resp.id);
        productos.push(productoActualizado);
    }

    guardarEnStorage();
    cerrarModal('modalFormulario');
    renderizarTabla();
}

async function eliminarProducto(id) {
    if (confirm('¿Estás seguro de eliminar este producto del inventario?')) {
        const resp = await sincronizarConModelo('eliminar', { id });
        if (!resp || resp.ok === false) {
            alert(resp?.mensaje || 'No se pudo eliminar el producto en la base de datos.');
            return;
        }
        productos = productos.filter(p => Number(p.id) !== Number(id));
        guardarEnStorage();
        renderizarTabla();
    }
}

function cerrarModal(idModal) {
    const modal = document.getElementById(idModal);
    if (modal) modal.style.display = 'none';
}

function irInicio() {
    window.location.href = "AdminPedidos.html";
}

function irCatalogo() {
    window.location.href = "Cliente.html";
}

function irPrivacidad() {
    alert("Políticas de Privacidad y Términos de Uso de Skiniverse: Tu Piel, Tu Propio Universo.");
}

function verProducto(id) {
    window.location.href = `DetalleProducto.html?id=${id}`;
}

function cerrarSesion() {
    if (confirm("¿Estás seguro de que deseas cerrar la sesión de administrador?")) {
        window.location.href = "Login.html";
    }
}
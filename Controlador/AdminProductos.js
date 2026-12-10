const RUTA_API = '../Modelo/ProductoModelo.php';
const IMAGEN_RESPALDO =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 300 220">
        <rect width="300" height="220" fill="#e0f2fe"/>
        <path d="M150 48 C150 48, 108 102, 108 132 C108 155 126.8 174 150 174 C173.2 174 192 155 192 132 C192 102, 150 48, 150 48 Z" fill="#38bdf8"/>
    </svg>`);

let generoActual = 'todos';
let productosCache = [];

document.addEventListener('DOMContentLoaded', () => {
    cargarProductos();
    document.getElementById('formProducto').addEventListener('submit', guardarProducto);
});

function esc(texto) {
    return String(texto ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

/* ---------- Cargar y pintar ---------- */
async function cargarProductos() {
    const tbody = document.getElementById('tbodyProductos');
    try {
        const resp = await fetch(`${RUTA_API}?accion=listar&genero=${generoActual}`);
        const data = await resp.json();
        productosCache = Array.isArray(data) ? data : (data.data || data.items || []);
        pintarTabla();
    } catch (e) {
        tbody.innerHTML = `<tr><td colspan="8">Error al cargar productos: ${esc(e.message)}</td></tr>`;
    }
}

function pintarTabla() {
    const tbody = document.getElementById('tbodyProductos');
    if (productosCache.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:30px;">No hay productos registrados.</td></tr>`;
        return;
    }

    tbody.innerHTML = productosCache.map(p => `
        <tr>
            <td><img src="${esc(p.imagen) || IMAGEN_RESPALDO}" alt="${esc(p.nombre)}" width="60" height="60"
                     style="object-fit:cover; border-radius:8px;"
                     onerror="this.onerror=null; this.src='${IMAGEN_RESPALDO}';"></td>
            <td>${esc(p.nombre)}</td>
            <td>${p.genero === 'hombre' ? '👨 Hombre' : '👩 Mujer'}</td>
            <td>${esc(p.categoria)}</td>
            <td>${esc(p.tipoPiel)}</td>
            <td>$${Number(p.precio).toLocaleString('es-CO')}</td>
            <td>${p.stock}</td>
            <td>
                <button type="button" class="btn-action" onclick="abrirModalEditar(${p.id})">✏️ Editar</button>
                <button type="button" class="btn-action" onclick="eliminarProducto(${p.id})">🗑️ Eliminar</button>
            </td>
        </tr>
    `).join('');
}

function cambiarGenero(valor) {
    generoActual = valor;
    cargarProductos();
}

function mostrarTodos() {
    generoActual = 'todos';
    document.getElementById('filtroGenero').value = 'todos';
    cargarProductos();
}

/* ---------- Modal ---------- */
function abrirModal() {
    const m = document.getElementById('modalFormulario');
    m.classList.add('active', 'show', 'open');
    m.style.display = 'flex';
}

function cerrarModal(id) {
    const m = document.getElementById(id);
    m.classList.remove('active', 'show', 'open');
    m.style.display = 'none';
}

function limpiarPreview() {
    const img = document.getElementById('previewImagen');
    img.style.display = 'none';
    img.src = '';
    document.getElementById('previewTexto').style.display = 'inline';
}

function abrirModalCrear() {
    document.getElementById('formProducto').reset();
    document.getElementById('productoId').value = '';
    document.getElementById('modalTitulo').innerText = 'Agregar Nuevo Producto';
    limpiarPreview();
    abrirModal();
}

function abrirModalEditar(id) {
    const p = productosCache.find(x => Number(x.id) === Number(id));
    if (!p) return;

    document.getElementById('modalTitulo').innerText = 'Editar Producto';
    document.getElementById('productoId').value = p.id;
    document.getElementById('nombre').value = p.nombre;
    document.getElementById('genero').value = p.genero;
    document.getElementById('categoria').value = p.categoria;
    // Quita el "(Hombre)" / "(Mujer)" que el PHP agrega al guardar
    document.getElementById('tipoPiel').value = String(p.tipoPiel).replace(/\s*\((hombre|mujer)\)/i, '').trim();
    document.getElementById('precio').value = p.precio;
    document.getElementById('stock').value = p.stock;
    document.getElementById('imagenUrl').value = p.imagen || '';
    previsualizarUrl(p.imagen || '');
    abrirModal();
}

/* ---------- Vista previa de imagen ---------- */
function previsualizarUrl(url) {
    const img = document.getElementById('previewImagen');
    const txt = document.getElementById('previewTexto');
    if (url && url.trim() !== '') {
        img.src = url;
        img.style.display = 'block';
        txt.style.display = 'none';
    } else {
        limpiarPreview();
    }
}

function previsualizarArchivo(input) {
    const archivo = input.files[0];
    if (!archivo) return;
    const lector = new FileReader();
    lector.onload = e => {
        const img = document.getElementById('previewImagen');
        img.src = e.target.result;
        img.style.display = 'block';
        document.getElementById('previewTexto').style.display = 'none';
    };
    lector.readAsDataURL(archivo);
}

/* ---------- Guardar / Eliminar ---------- */
async function guardarProducto(e) {
    e.preventDefault();

    const id = document.getElementById('productoId').value;
    const existente = productosCache.find(x => Number(x.id) === Number(id));

    const imagen = document.getElementById('imagenUrl').value.trim();
    if (!imagen && document.getElementById('imagenArchivo').files.length > 0) {
        alert('Por ahora el servidor no recibe archivos: copia la imagen a ../assets/img/ y pega la ruta en el campo de URL.');
        return;
    }

    const datos = {
        id: id ? Number(id) : undefined,
        nombre: document.getElementById('nombre').value.trim(),
        genero: document.getElementById('genero').value,
        categoria: document.getElementById('categoria').value.trim(),
        tipoPiel: document.getElementById('tipoPiel').value.trim(),
        activos: existente ? existente.activos : undefined,
        precio: parseFloat(document.getElementById('precio').value) || 0,
        stock: parseInt(document.getElementById('stock').value, 10) || 0,
        imagen
    };

    const accion = id ? 'actualizar' : 'crear';

    try {
        const resp = await fetch(`${RUTA_API}?accion=${accion}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        const res = await resp.json();

        if (!res.ok) {
            alert('No se pudo guardar: ' + (res.mensaje || 'error desconocido'));
            return;
        }

        // Para que la tienda vuelva a leer desde MySQL
        localStorage.removeItem('skiniverse_productos');
        localStorage.removeItem('skn_products');

        cerrarModal('modalFormulario');
        cargarProductos();
    } catch (err) {
        alert('Error de conexión: ' + err.message);
    }
}

async function eliminarProducto(id) {
    if (!confirm('¿Seguro que quieres eliminar este producto?')) return;

    try {
        const resp = await fetch(`${RUTA_API}?accion=eliminar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        const res = await resp.json();

        if (!res.ok) {
            alert('No se pudo eliminar.');
            return;
        }

        localStorage.removeItem('skiniverse_productos');
        localStorage.removeItem('skn_products');
        cargarProductos();
    } catch (err) {
        alert('Error de conexión: ' + err.message);
    }
}

function irInicio() { window.location.href = 'AdminPedidos.html'; }
function irPrivacidad() { window.location.href = 'PaginaPrincipal.html#privacidad'; }
function cerrarSesion() { window.location.href = 'Login.html'; }
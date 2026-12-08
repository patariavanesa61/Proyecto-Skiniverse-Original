document.addEventListener('DOMContentLoaded', () => {
    const endpoint = '../Modelo/AdminClientes.php';

    const formCliente = document.getElementById('formNuevoCliente');
    const btnLimpiar = document.getElementById('btnLimpiarCliente');
    const mensajeAlerta = document.getElementById('alertaCliente');
    const cuerpoTabla = document.getElementById('cuerpoTablaClientes');
    const contadorClientes = document.getElementById('contadorClientes');
    const buscarTop = document.getElementById('buscarClienteTop');
    const buscarTabla = document.getElementById('buscarClienteTabla');

    let clientesCache = [];

    function mostrarAlerta(texto, tipo) {
        mensajeAlerta.textContent = texto;
        mensajeAlerta.className = `alerta visible ${tipo}`;
    }

    function ocultarAlerta() {
        mensajeAlerta.textContent = '';
        mensajeAlerta.className = 'alerta';
    }

    function escaparTexto(valor) {
        const div = document.createElement('div');
        div.textContent = valor ?? '';
        return div.innerHTML;
    }

    function formatearFecha(fechaTexto) {
        if (!fechaTexto) return 'Sin registro';
        const fecha = new Date(fechaTexto.replace(' ', 'T'));
        if (Number.isNaN(fecha.getTime())) return fechaTexto;
        return fecha.toLocaleDateString('es-CO', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    }

    function renderizarClientes(lista) {
        contadorClientes.textContent = `${lista.length} ${lista.length === 1 ? 'cliente' : 'clientes'}`;

        if (!Array.isArray(lista) || lista.length === 0) {
            cuerpoTabla.innerHTML = `
                <tr>
                    <td colspan="5" class="texto-centro">No se encontraron clientes registrados.</td>
                </tr>
            `;
            return;
        }

        cuerpoTabla.innerHTML = lista.map((cliente) => `
            <tr>
                <td>#${escaparTexto(cliente.idUsuario)}</td>
                <td>${escaparTexto(cliente.Nombre)}</td>
                <td>${escaparTexto(cliente.Correo)}</td>
                <td><span class="badge-rol">${escaparTexto(cliente.Rol || 'cliente')}</span></td>
                <td>${escaparTexto(formatearFecha(cliente.FechaDeRegistro))}</td>
            </tr>
        `).join('');
    }

    function aplicarFiltro() {
        const textoTop = (buscarTop?.value || '').trim().toLowerCase();
        const textoTabla = (buscarTabla?.value || '').trim().toLowerCase();
        const termino = textoTabla || textoTop;

        if (!termino) {
            renderizarClientes(clientesCache);
            return;
        }

        const filtrados = clientesCache.filter((cliente) => {
            const nombre = String(cliente.Nombre || '').toLowerCase();
            const correo = String(cliente.Correo || '').toLowerCase();
            const id = String(cliente.idUsuario || '').toLowerCase();
            return nombre.includes(termino) || correo.includes(termino) || id.includes(termino);
        });

        renderizarClientes(filtrados);
    }

    async function cargarClientes() {
        try {
            const respuesta = await fetch(`${endpoint}?accion=listar`);
            const data = await respuesta.json();

            if (!data.ok) {
                mostrarAlerta(data.mensaje || 'No se pudieron cargar los clientes.', 'error');
                return;
            }

            clientesCache = data.clientes || [];
            aplicarFiltro();
        } catch (error) {
            cuerpoTabla.innerHTML = `
                <tr>
                    <td colspan="5" class="texto-centro">Error al conectar con el servidor.</td>
                </tr>
            `;
        }
    }

    formCliente.addEventListener('submit', async (event) => {
        event.preventDefault();
        ocultarAlerta();

        const formData = new FormData(formCliente);
        formData.append('accion', 'crear');

        try {
            const respuesta = await fetch(endpoint, {
                method: 'POST',
                body: formData
            });
            const data = await respuesta.json();

            if (!data.ok) {
                mostrarAlerta(data.mensaje || 'No se pudo registrar el cliente.', 'error');
                return;
            }

            mostrarAlerta(data.mensaje || 'Cliente registrado con éxito.', 'exito');
            formCliente.reset();
            await cargarClientes();
        } catch (error) {
            mostrarAlerta('Error de conexión al guardar el cliente.', 'error');
        }
    });

    btnLimpiar.addEventListener('click', () => {
        formCliente.reset();
        ocultarAlerta();
    });

    buscarTop?.addEventListener('input', () => {
        if (buscarTabla) buscarTabla.value = buscarTop.value;
        aplicarFiltro();
    });

    buscarTabla?.addEventListener('input', () => {
        if (buscarTop) buscarTop.value = buscarTabla.value;
        aplicarFiltro();
    });

    cargarClientes();
});
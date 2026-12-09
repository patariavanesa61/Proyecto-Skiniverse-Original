document.addEventListener("DOMContentLoaded", () => {
    const URL_MODELO = "../Modelo/gestionarPedidos.php";


    const selectVista = document.getElementById("selectorVista"); 
    const inputIdUsuario = document.getElementById("filtroIdUsuario");
    const contenedorFiltroUsuario = document.getElementById("contenedorFiltroUsuario");
    const inputBuscar = document.getElementById("buscarPedido");
    const selectEstado = document.getElementById("filtroEstado");
    const tbody = document.getElementById("cuerpoTablaPedidos");
    const badgeRol = document.getElementById("badgeRolPanel");
    const tituloPanel = document.getElementById("tituloPanelPedidos");
    const subtituloPanel = document.getElementById("subtituloPanelPedidos");

    const statTotal = document.getElementById("totalPedidosCount");
    const statMonto = document.getElementById("montoTotalPedidos");
    const statEnProceso = document.getElementById("pedidosEnProcesoCount") || document.getElementById("pendientesCount");
    const statCompletados = document.getElementById("pedidosCompletadosCount") || document.getElementById("completadosCount");
    const statCancelados = document.getElementById("pedidosCanceladosCount");
    const nombreAdminEl = document.getElementById("nombreAdmin");
    const avatarAdminEl = document.getElementById("avatarAdmin");
    const etiquetaPerfilEl = document.getElementById("etiquetaPerfil");

    function obtenerIniciales(nombre) {
        const partes = String(nombre || "").trim().split(/\s+/).filter(Boolean);
        if (partes.length === 0) return "US";
        if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
        return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
    }

    async function cargarUsuarioActual() {
        try {
            const resp = await fetch("../Modelo/obtenerUsuarioActual.php", {
                credentials: "same-origin"
            });
            const data = await resp.json();

            if (!data.ok) return;

            const nombreMostrar = data.nombre || data.name || "Usuario";
            if (nombreAdminEl) nombreAdminEl.textContent = nombreMostrar;
            if (avatarAdminEl) avatarAdminEl.textContent = obtenerIniciales(nombreMostrar);
            if (etiquetaPerfilEl && data.rol) {
                etiquetaPerfilEl.textContent =
                    data.rol.charAt(0).toUpperCase() + data.rol.slice(1);
            }
        } catch (error) {
            console.error("Error obteniendo usuario actual:", error);
        }
    };

    function obtenerVistaActual() {
        return selectVista ? selectVista.value : "admin";
    }

    function actualizarInterfazPorVista() {
        const vista = obtenerVistaActual();

        if (vista === "usuario") {
            if (badgeRol) {
                badgeRol.textContent = "Vista Cliente · Mis Pedidos";
                badgeRol.className = "badge bg-info text-dark";
            }
            if (tituloPanel) tituloPanel.textContent = "Mis Pedidos";
            if (subtituloPanel) subtituloPanel.textContent = "Consulta el historial y estado de tus pedidos realizados.";
            if (contenedorFiltroUsuario) contenedorFiltroUsuario.classList.remove("d-none");
            if (inputIdUsuario && !inputIdUsuario.value) inputIdUsuario.value = "1";
        } else {
            if (badgeRol) {
                badgeRol.textContent = "Panel Administrador · Todos los Pedidos";
                badgeRol.className = "badge bg-dark";
            }
            if (tituloPanel) tituloPanel.textContent = "Pedidos (Administración)";
            if (subtituloPanel) subtituloPanel.textContent = "Gestiona, filtra y actualiza el estado de todos los pedidos.";
            if (contenedorFiltroUsuario) contenedorFiltroUsuario.classList.add("d-none");
        }
    }

    function formatearMoneda(valor) {
        const numero = Number(valor) || 0;
        return "$" + numero.toLocaleString("es-CO", { maximumFractionDigits: 0 });
    }

    function badgeEstado(estado) {
        switch (estado) {
            case "Completado":
                return `<span class="badge bg-success">${estado}</span>`;
            case "En proceso":
                return `<span class="badge bg-primary">${estado}</span>`;
            case "Cancelado":
                return `<span class="badge bg-danger">${estado}</span>`;
            default:
                return `<span class="badge bg-warning text-dark">${estado || "Pendiente"}</span>`;
        }
    }

    function renderizarStats(stats) {
        if (!stats) return;
        if (statTotal) statTotal.textContent = stats.totalPedidos ?? 0;
        if (statMonto) statMonto.textContent = formatearMoneda(stats.montoTotal ?? 0);
        if (statEnProceso) statEnProceso.textContent = stats.enProceso ?? stats.pendientes ?? 0;
        if (statCompletados) statCompletados.textContent = stats.completados ?? 0;
        if (statCancelados) statCancelados.textContent = stats.cancelados ?? 0;
    }

    function botonVerDetalle(pedido) {
        const nombreCliente = pedido.Cliente || (`Usuario #${pedido.IdUsuario}`);
        return `
            <button type="button" class="btn-ver-detalle btn-ver-pedido"
                data-id="${pedido.IdPedido}"
                data-usuario="${pedido.IdUsuario}"
                data-cliente="${nombreCliente}"
                data-fecha="${pedido.FechaPedido}"
                data-total="${pedido.Total}"
                data-estado="${pedido.Estado}">
                Ver detalle
            </button>
        `;
    }

    function renderizarTabla(pedidos, vista) {
        if (!tbody) return;

        if (!Array.isArray(pedidos) || pedidos.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted py-4">
                        No hay pedidos para mostrar con los filtros actuales.
                    </td>
                </tr>`;
            return;
        }

        tbody.innerHTML = pedidos.map((pedido) => {
            const nombreCliente = pedido.Cliente || (`Usuario #${pedido.IdUsuario}`);
            const accionesHtml = vista === "admin"
                ? `
                    <div class="d-flex justify-content-center gap-2 align-items-center">
                        <select class="form-select form-select-sm w-auto select-estado-pedido" data-id="${pedido.IdPedido}">
                            <option value="Pendiente" ${pedido.Estado === "Pendiente" ? "selected" : ""}>Pendiente</option>
                            <option value="En proceso" ${pedido.Estado === "En proceso" ? "selected" : ""}>En proceso</option>
                            <option value="Completado" ${pedido.Estado === "Completado" ? "selected" : ""}>Completado</option>
                            <option value="Cancelado" ${pedido.Estado === "Cancelado" ? "selected" : ""}>Cancelado</option>
                        </select>
                        ${botonVerDetalle(pedido)}
                    </div>
                  `
                : botonVerDetalle(pedido);

            return `
                <tr>
                    <td class="fw-bold">#${pedido.IdPedido}</td>
                    <td>${nombreCliente}</td>
                    <td>${pedido.FechaPedido}</td>
                    <td>${formatearMoneda(pedido.Total)}</td>
                    <td>${badgeEstado(pedido.Estado)}</td>
                    <td class="text-center">${accionesHtml}</td>
                </tr>
            `;
        }).join("");
    }

    async function cargarPedidos() {
        actualizarInterfazPorVista();

        const vista = obtenerVistaActual();
        const params = new URLSearchParams({
            accion: "listar",
            vista: vista,
            buscar: inputBuscar ? inputBuscar.value.trim() : "",
            estado: selectEstado ? selectEstado.value : "Todos"
        });

        if (vista === "usuario" && inputIdUsuario && inputIdUsuario.value.trim() !== "") {
            params.append("idUsuario", inputIdUsuario.value.trim());
        }

        try {
            const resp = await fetch(`${URL_MODELO}?${params.toString()}`);
            const data = await resp.json();

            if (!data.ok) {
                if (tbody) {
                    tbody.innerHTML = `
                        <tr>
                            <td colspan="6" class="text-center text-danger py-4">${data.mensaje}</td>
                        </tr>`;
                }
                return;
            }

            renderizarStats(data.stats);
            renderizarTabla(data.pedidos, data.vista);
        } catch (error) {
            console.error("Error cargando pedidos:", error);
            if (tbody) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="6" class="text-center text-danger py-4">
                            No se pudo conectar con el servidor. Verifica que Laragon esté activo.
                        </td>
                    </tr>`;
            }
        }
    }

    // Eventos de filtros y cambio de vista Admin vs Cliente
    if (selectVista) selectVista.addEventListener("change", cargarPedidos);
    if (inputIdUsuario) inputIdUsuario.addEventListener("input", cargarPedidos);
    if (inputBuscar) inputBuscar.addEventListener("input", cargarPedidos);
    if (selectEstado) selectEstado.addEventListener("change", cargarPedidos);

    // Delegación de eventos en la tabla ver detalle y Cambiar estado en Admin
    if (tbody) {
        tbody.addEventListener("change", async (e) => {
            if (!e.target.classList.contains("select-estado-pedido")) return;

            const idPedido = e.target.dataset.id;
            const nuevoEstado = e.target.value;

            const formData = new URLSearchParams();
            formData.append("accion", "actualizarEstado");
            formData.append("vista", "admin");
            formData.append("idPedido", idPedido);
            formData.append("estado", nuevoEstado);

            try {
                const resp = await fetch(URL_MODELO, {
                    method: "POST",
                    body: formData
                });
                const data = await resp.json();

                if (data.ok) {
                    cargarPedidos();
                } else {
                    alert(data.mensaje || "No se pudo actualizar el estado.");
                }
            } catch (error) {
                console.error("Error actualizando estado:", error);
                alert("Error de conexión al actualizar el estado.");
            }
        });

        tbody.addEventListener("click", (e) => {
            const btn = e.target.closest(".btn-ver-pedido");
            if (!btn) return;

            const { id, usuario, cliente, fecha, total, estado } = btn.dataset;
            alert(
                `Detalle del Pedido #${id}\n` +
                `Cliente: ${cliente || ("Usuario #" + usuario)}\n` +
                `Fecha: ${fecha}\n` +
                `Total: ${formatearMoneda(total)}\n` +
                `Estado: ${estado}`
            );
        });
    }
    cargarUsuarioActual();
    cargarPedidos();
});
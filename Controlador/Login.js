class SesionSkiniverse {
    #clave;

    constructor(clave = "skiniverse_sesion") {
        this.#clave = clave;
    }

    guardar(sesion) {
        localStorage.setItem(
            this.#clave,
            JSON.stringify({
                ...sesion,
                fechaIngreso: new Date().toISOString()
            })
        );
    }

    obtener() {
        try {
            const raw = localStorage.getItem(this.#clave);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }

    cerrar() {
        localStorage.removeItem(this.#clave);
    }
}

class LoginSkiniverse {
    #form;
    #inputEmail;
    #inputPassword;
    #mensaje;
    #sesion;
    #endpointLogin;
    #rutaPrincipal;
    #rutaAdmin;
    #rutaDomiciliario;

    constructor({
        formId = "FormuLogin",
        emailId = "email",
        passwordId = "Password",
        mensajeId = "mensajeEstado",
        rutaPrincipal = "./Cliente.html",
        rutaAdmin = "./AdminPedidos.html",
        rutaDomiciliario = "./DomiciliarioPedidos.html",
        endpointLogin = "../Modelo/LoginUsuario.php"
    } = {}) {
        this.#form = document.getElementById(formId);
        this.#inputEmail = document.getElementById(emailId);
        this.#inputPassword = document.getElementById(passwordId);
        this.#mensaje = document.getElementById(mensajeId);
        this.#sesion = new SesionSkiniverse();
        this.#rutaPrincipal = rutaPrincipal;
        this.#rutaAdmin = rutaAdmin;
        this.#rutaDomiciliario = rutaDomiciliario;
        this.#endpointLogin = endpointLogin;
    }

    iniciar() {
        if (!this.#form) return;

        this.#form.addEventListener("submit", (e) => this.#manejarLoginCorreo(e));
        this.#form.addEventListener("reset", () => this.#mostrarMensaje(""));
    }

    #validarFormulario(email, password) {
        const correo = email.trim();
        const formatoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);

        if (!formatoValido) {
            return { ok: false, mensaje: "Ingresa un correo electrónico válido." };
        }
        if (!password) {
            return { ok: false, mensaje: "Ingresa tu contraseña." };
        }
        return { ok: true, email: correo, password };
    }

    #completarIngreso(datosSesion) {
        const telefonoLimpio = datosSesion.telefono ?? datosSesion.Telefono ?? "";
        const tipoPielLimpio = datosSesion.tipoPiel ?? datosSesion.tipo_piel ?? datosSesion.TipoPiel ?? "Mixta";
        const direccionLimpia = datosSesion.direccion ?? datosSesion.Direccion ?? "";

        const sesionCompleta = {
            ...datosSesion,
            telefono: telefonoLimpio,
            tipoPiel: tipoPielLimpio,
            direccion: direccionLimpia
        };

        this.#sesion.guardar(sesionCompleta);

        const perfilCliente = {
            id: datosSesion.id ?? 1,
            name: datosSesion.nombre || "Usuario",
            email: datosSesion.email || "",
            phone: telefonoLimpio,
            skinType: tipoPielLimpio,
            address: direccionLimpia,
            rol: datosSesion.rol || "cliente"
        };

        localStorage.setItem("skn_user", JSON.stringify(perfilCliente));

        this.#mostrarMensaje(datosSesion.mensajeBienvenida || "¡Bienvenid@ a Skiniverse!", "exito");

        const rolNormalizado = String(datosSesion.rol || "cliente").trim().toLowerCase();

        let destino = this.#rutaPrincipal;
        if (rolNormalizado === "admin" || rolNormalizado === "administrador") {
            destino = this.#rutaAdmin;
        } else if (rolNormalizado === "domiciliario" || rolNormalizado === "domi") {
            destino = this.#rutaDomiciliario;
        }

        window.location.href = destino;
    }

    async #manejarLoginCorreo(evento) {
        evento.preventDefault();

        const validacion = this.#validarFormulario(
            this.#inputEmail?.value || "",
            this.#inputPassword?.value || ""
        );

        if (!validacion.ok) {
            this.#mostrarMensaje(validacion.mensaje, "error");
            return;
        }

        this.#mostrarMensaje("Verificando credenciales...", "info");

        try {
            const cuerpo = new URLSearchParams({
                correo: validacion.email,
                password: validacion.password
            });

            const respuesta = await fetch(this.#endpointLogin, {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
                },
                body: cuerpo.toString()
            });

            if (!respuesta.ok) {
                throw new Error(`Error HTTP ${respuesta.status}`);
            }

            const data = await respuesta.json();

            if (!data.ok) {
                this.#mostrarMensaje(
                    data.mensaje || "No estás registrada o el correo y contraseña no coinciden. Regístrate primero.",
                    "error"
                );
                return;
            }

            const usuario = data.usuario || {};
            this.#completarIngreso({
                id: usuario.id ?? null,
                nombre: usuario.nombre || validacion.email.split("@")[0],
                email: usuario.email || validacion.email,
                telefono: usuario.telefono ?? usuario.Telefono ?? "",
                tipoPiel: usuario.tipoPiel ?? usuario.TipoPiel ?? "Mixta",
                direccion: usuario.direccion ?? usuario.Direccion ?? "",
                rol: usuario.rol || "cliente",
                proveedor: usuario.proveedor || "credenciales",
                mensajeBienvenida: data.mensaje || "¡Bienvenid@ a Skiniverse!"
            });
        } catch (err) {
            this.#mostrarMensaje("No se pudo conectar con el servidor.", "error");
        }
    }

    #mostrarMensaje(texto, tipo = "info") {
        if (!this.#mensaje) return;
        this.#mensaje.textContent = texto;
        this.#mensaje.className = `mensaje-estado ${tipo}`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const login = new LoginSkiniverse();
    login.iniciar();
});
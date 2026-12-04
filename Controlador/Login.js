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
}

class AutenticadorGoogleReal {
    #clientId;
    #contenedorId;
    #onCuentaGoogleValida;
    #onError;

    constructor({ clientId, contenedorId, onCuentaGoogleValida, onError }) {
        this.#clientId = clientId;
        this.#contenedorId = contenedorId;
        this.#onCuentaGoogleValida = onCuentaGoogleValida;
        this.#onError = onError;
    }

    iniciar() {
        if (window.location.protocol === "file:") {
            this.#onError?.("Usa un servidor local (http://127.0.0.1 o localhost) para iniciar sesión con Google.");
            return;
        }

        const clientIdLimpio = String(this.#clientId || "").trim();
        if (!clientIdLimpio || !clientIdLimpio.endsWith(".apps.googleusercontent.com")) {
            this.#onError?.("Configura tu Client ID real de Google Cloud en Login.js.");
            return;
        }

        const montarBoton = () => {
            const googleId = window.google?.accounts?.id;
            const contenedor = document.getElementById(this.#contenedorId);
            if (!googleId || !contenedor) return false;

            googleId.initialize({
                client_id: clientIdLimpio,
                callback: (respuesta) => this.#procesarTokenGoogle(respuesta)
            });

            googleId.renderButton(contenedor, {
                theme: "outline",
                size: "large",
                text: "continue_with",
                shape: "pill",
                locale: "es",
                width: contenedor.offsetWidth || 360
            });

            return true;
        };

        if (montarBoton()) return;

        const reintento = setInterval(() => {
            if (montarBoton()) clearInterval(reintento);
        }, 150);

        setTimeout(() => clearInterval(reintento), 8000);
    }

    #procesarTokenGoogle(respuesta) {
        const token = respuesta?.credential;
        if (!token || typeof token !== "string" || token.split(".").length !== 3) {
            this.#onError?.("No se recibió una credencial válida de Google.");
            return;
        }

        try {
            const datos = this.#decodificarJwt(token);
            const emisoresValidos = ["accounts.google.com", "https://accounts.google.com"];
            const esEmisorReal = emisoresValidos.includes(datos.iss);
            const esAudienciaCorrecta = datos.aud === String(this.#clientId || "").trim();
            const tieneCuentaVerificada = Boolean(datos.sub && datos.email && datos.email_verified);

            if (!esEmisorReal || !esAudienciaCorrecta || !tieneCuentaVerificada) {
                this.#onError?.("Solo se permite ingresar con una cuenta de Google real y verificada.");
                return;
            }

            this.#onCuentaGoogleValida?.({
                googleId: datos.sub,
                email: datos.email,
                nombre: datos.name || datos.email.split("@")[0],
                foto: datos.picture || "",
                proveedor: "google"
            });
        } catch {
            this.#onError?.("No se pudo verificar la cuenta de Google.");
        }
    }

    #decodificarJwt(token) {
        const base64Url = token.split(".")[1];
        const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        const json = decodeURIComponent(
            atob(base64)
                .split("")
                .map((c) => `%${(`00${c.charCodeAt(0).toString(16)}`).slice(-2)}`)
                .join("")
        );
        return JSON.parse(json);
    }
}

class Login {
    #form;
    #inputEmail;
    #inputPassword;
    #mensaje;
    #sesion;
    #google;
    #endpointLogin;
    #rutaAdmin;
    #rutaSeleccionCatalogo;
    #rutaHombre;
    #rutaMujer;
    #btnHombre;
    #btnMujer;
    #sesionPendiente;

    constructor({
        clientIdGoogle,
        formId = "FormuLogin",
        emailId = "email",
        passwordId = "Password",
        btnGoogleId = "btnGoogleLogin",
        mensajeId = "mensajeEstado",
        tarjetaHombreId = "tarjetaHombre",
        tarjetaMujerId = "tarjetaMujer",
        rutaAdmin = "./AdminProductos.html",
        rutaSeleccionCatalogo = "./SeleccionCatalogo.html",
        rutaHombre = "./Hombre.html",
        rutaMujer = "./Mujer.html",
        endpointLogin = "../Modelo/LoginUsuario.php"
    } = {}) {
        this.#form = document.getElementById(formId);
        this.#inputEmail = document.getElementById(emailId);
        this.#inputPassword = document.getElementById(passwordId);
        this.#mensaje = document.getElementById(mensajeId);
        this.#btnHombre = document.getElementById(tarjetaHombreId);
        this.#btnMujer = document.getElementById(tarjetaMujerId);
        this.#sesion = new SesionSkiniverse();
        this.#rutaAdmin = rutaAdmin;
        this.#rutaSeleccionCatalogo = rutaSeleccionCatalogo;
        this.#rutaHombre = rutaHombre;
        this.#rutaMujer = rutaMujer;
        this.#endpointLogin = endpointLogin;
        this.#sesionPendiente = null;

        this.#google = new AutenticadorGoogleReal({
            clientId: clientIdGoogle,
            contenedorId: btnGoogleId,
            onCuentaGoogleValida: (cuentaGoogle) => {
                this.#completarIngreso({
                    ...cuentaGoogle,
                    mensajeBienvenida: "¡Bienvenid@ a Skiniverse!"
                });
            },
            onError: (msg) => this.#mostrarMensaje(msg, "error")
        });
    }

    iniciar() {
        if (!this.#form) return;

        this.#google.iniciar();
        this.#form.addEventListener("submit", (e) => this.#manejarLoginCorreo(e));
        this.#form.addEventListener("reset", () => this.#mostrarMensaje(""));

        this.#btnHombre?.addEventListener("click", () => {
            this.#confirmarCatalogo("hombre", this.#rutaHombre);
        });

        this.#btnMujer?.addEventListener("click", () => {
            this.#confirmarCatalogo("mujer", this.#rutaMujer);
        });
    }

    #completarIngreso(datosSesion) {
        this.#sesionPendiente = datosSesion;
        this.#sesion.guardar(datosSesion);
        this.#mostrarMensaje(datosSesion.mensajeBienvenida || "¡Bienvenid@ a Skiniverse!", "exito");

        const rolNormalizado = String(datosSesion.rol || "cliente").trim().toLowerCase();
        if (rolNormalizado === "admin") {
            window.location.href = this.#rutaAdmin;
            return;
        }

        window.location.href = this.#rutaSeleccionCatalogo;
    }

    #confirmarCatalogo(genero, rutaDestino) {
        const sesionCompleta = {
            ...(this.#sesionPendiente || {}),
            catalogoSeleccionado: genero
        };
        this.#sesion.guardar(sesionCompleta);
        window.location.href = rutaDestino;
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

    async #manejarLoginCorreo(evento) {
        evento.preventDefault();

        const validacion = this.#validarFormulario(
            this.#inputEmail.value,
            this.#inputPassword.value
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
    const login = new Login({
        clientIdGoogle: "954896025303-bj9atg3e6d5qrpjpe5ig702b9t2rou7m.apps.googleusercontent.com",
        rutaAdmin: "./AdminProductos.html",
        rutaSeleccionCatalogo: "./SeleccionCatalogo.html",
        rutaHombre: "./Hombre.html",
        rutaMujer: "./Mujer.html",
        endpointLogin: "../Modelo/LoginUsuario.php"
    });
    login.iniciar();
});
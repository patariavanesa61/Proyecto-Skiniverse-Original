class SesionSkiniverse {
    #clave;

    constructor(clave = "skiniverse_sesion") {
        this.#clave = clave;
    }

    guardar(usuario) {
        localStorage.setItem(
            this.#clave,
            JSON.stringify({
                ...usuario,
                fechaIngreso: new Date().toISOString()
            })
        );
    }

    obtener() {
        const dato = localStorage.getItem(this.#clave);
        return dato ? JSON.parse(dato) : null;
    }
}

class SelectorCuentaGoogle {
    #modal;
    #inputBuscar;
    #contenedorLista;
    #btnCerrar;
    #cuentas;
    #onSeleccionar;

    constructor({
        modalId = "modalGoogle",
        buscarId = "buscarCuentaGoogle",
        listaId = "listaCuentasGoogle",
        cerrarId = "cerrarModalGoogle",
        cuentas = [],
        onSeleccionar = null
    } = {}) {
        this.#modal = document.getElementById(modalId);
        this.#inputBuscar = document.getElementById(buscarId);
        this.#contenedorLista = document.getElementById(listaId);
        this.#btnCerrar = document.getElementById(cerrarId);
        this.#cuentas = cuentas;
        this.#onSeleccionar = onSeleccionar;
    }

    iniciar() {
        if (!this.#modal) return;

        if (this.#inputBuscar) {
            this.#inputBuscar.addEventListener("input", () => {
                this.#renderizarLista(this.#inputBuscar.value);
            });
        }

        if (this.#btnCerrar) {
            this.#btnCerrar.addEventListener("click", () => this.cerrar());
        }

        this.#modal.addEventListener("click", (evento) => {
            if (evento.target === this.#modal) {
                this.cerrar();
            }
        });
    }

    abrir() {
        if (!this.#modal) return;
        if (this.#inputBuscar) {
            this.#inputBuscar.value = "";
        }
        this.#renderizarLista("");
        this.#modal.classList.remove("oculto");
        if (this.#inputBuscar) {
            this.#inputBuscar.focus();
        }
    }

    cerrar() {
        if (!this.#modal) return;
        this.#modal.classList.add("oculto");
    }

    #renderizarLista(filtro) {
        if (!this.#contenedorLista) return;

        const termino = filtro.trim().toLowerCase();
        const filtradas = this.#cuentas.filter(
            (cuenta) =>
                cuenta.nombre.toLowerCase().includes(termino) ||
                cuenta.email.toLowerCase().includes(termino)
        );

        this.#contenedorLista.innerHTML = "";

        if (filtradas.length === 0) {
            const vacio = document.createElement("p");
            vacio.className = "modal-google-sub";
            vacio.textContent = "No se encontró ninguna cuenta con ese correo o nombre.";
            this.#contenedorLista.appendChild(vacio);
            return;
        }

        filtradas.forEach((cuenta) => {
            const boton = document.createElement("button");
            boton.type = "button";
            boton.className = "item-cuenta-google";

            const avatar = document.createElement("span");
            avatar.className = "avatar-google";
            avatar.textContent = cuenta.nombre.charAt(0).toUpperCase();

            const info = document.createElement("span");
            info.className = "info-cuenta-google";

            const nombre = document.createElement("span");
            nombre.className = "nombre-cuenta-google";
            nombre.textContent = cuenta.nombre;

            const correo = document.createElement("span");
            correo.className = "correo-cuenta-google";
            correo.textContent = cuenta.email;

            info.append(nombre, correo);
            boton.append(avatar, info);

            // Solo al seleccionar esta cuenta se confirma el login y se redirige
            boton.addEventListener("click", () => {
                this.cerrar();
                if (typeof this.#onSeleccionar === "function") {
                    this.#onSeleccionar({
                        ...cuenta,
                        proveedor: "google"
                    });
                }
            });

            this.#contenedorLista.appendChild(boton);
        });
    }
}

class Login {
    #form;
    #inputEmail;
    #inputPassword;
    #btnGoogle;
    #mensaje;
    #sesion;
    #selectorGoogle;
    #rutaPrincipal;

    constructor({
        formId = "FormuLogin",
        emailId = "email",
        passwordId = "Password",
        btnGoogleId = "btnGoogleLogin",
        mensajeId = "mensajeEstado",
        rutaPrincipal = "./PaginaPrincipal.html",
        cuentasGoogleDisponibles = []
    } = {}) {
        this.#form = document.getElementById(formId);
        this.#inputEmail = document.getElementById(emailId);
        this.#inputPassword = document.getElementById(passwordId);
        this.#btnGoogle = document.getElementById(btnGoogleId);
        this.#mensaje = document.getElementById(mensajeId);
        this.#sesion = new SesionSkiniverse();
        this.#rutaPrincipal = rutaPrincipal;

        this.#selectorGoogle = new SelectorCuentaGoogle({
            cuentas: cuentasGoogleDisponibles,
            onSeleccionar: (cuentaElegida) => {
                this.#completarIngreso(
                    cuentaElegida,
                    `Sesión iniciada con ${cuentaElegida.email}.`
                );
            }
        });
    }

    iniciar() {
        if (!this.#form) return;

        this.#selectorGoogle.iniciar();
        this.#form.addEventListener("submit", (e) => this.#manejarCredenciales(e));
        this.#form.addEventListener("reset", () => this.#mostrarMensaje(""));

        if (this.#btnGoogle) {
            this.#btnGoogle.addEventListener("click", () => this.#abrirSelectorGoogle());
        }
    }

    #validar(email, password) {
        const correo = email.trim();
        const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);

        if (!correoValido) {
            return { ok: false, mensaje: "Ingresa un correo electrónico válido." };
        }

        if (password.length < 4) {
            return { ok: false, mensaje: "La contraseña debe tener al menos 4 caracteres." };
        }

        return { ok: true, email: correo, password };
    }

    #manejarCredenciales(evento) {
        evento.preventDefault();

        const validacion = this.#validar(
            this.#inputEmail.value,
            this.#inputPassword.value
        );

        if (!validacion.ok) {
            this.#mostrarMensaje(validacion.mensaje, "error");
            return;
        }

        const usuario = {
            nombre: validacion.email.split("@")[0],
            email: validacion.email,
            proveedor: "credenciales"
        };

        this.#completarIngreso(usuario, "¡Bienvenid@ a Skiniverse!");
    }

    #abrirSelectorGoogle() {
        this.#mostrarMensaje("Selecciona tu cuenta de Google para continuar...", "info");
        this.#selectorGoogle.abrir();
    }

    #completarIngreso(usuario, mensajeExito) {
        this.#sesion.guardar(usuario);
        this.#mostrarMensaje(mensajeExito, "exito");
        window.location.href = this.#rutaPrincipal;
    }

    #mostrarMensaje(texto, tipo = "info") {
        if (!this.#mensaje) return;
        this.#mensaje.textContent = texto;
        this.#mensaje.className = `mensaje-estado ${tipo}`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const cuentasGoogle = [
        { nombre: "Valeria Quintero", email: "valeria.quintero@gmail.com" },
        { nombre: "Skiniverse Care", email: "skiniverse.care@gmail.com" },
        { nombre: "Camila Andrea", email: "camila.andrea@gmail.com" }
    ];

    const login = new Login({
        rutaPrincipal: "./PaginaPrincipal.html",
        cuentasGoogleDisponibles: cuentasGoogle
    });
    login.iniciar();
});
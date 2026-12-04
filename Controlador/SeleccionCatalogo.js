class ControladorSeleccionCatalogo {
    #claveSesion;
    #rutaHombre;
    #rutaMujer;
    #rutaLogin;

    constructor({
        claveSesion = "skiniverse_sesion",
        rutaHombre = "./Hombre.html",
        rutaMujer = "./Mujer.html",
        rutaLogin = "./Login.html"
    } = {}) {
        this.#claveSesion = claveSesion;
        this.#rutaHombre = rutaHombre;
        this.#rutaMujer = rutaMujer;
        this.#rutaLogin = rutaLogin;
    }

    iniciar() {
        const sesion = this.#obtenerSesion();
        if (!sesion) {
            window.location.href = this.#rutaLogin;
            return;
        }

        const saludo = document.getElementById("saludoUsuario");
        if (saludo && sesion.nombre) {
            saludo.textContent = `¡Bienvenid@, ${sesion.nombre}!`;
        }

        document.getElementById("tarjetaHombre")?.addEventListener("click", () => {
            this.#seleccionar("hombre", this.#rutaHombre, sesion);
        });

        document.getElementById("tarjetaMujer")?.addEventListener("click", () => {
            this.#seleccionar("mujer", this.#rutaMujer, sesion);
        });
    }

    #obtenerSesion() {
        try {
            const raw = localStorage.getItem(this.#claveSesion);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }

    #seleccionar(genero, destino, sesionActual) {
        localStorage.setItem(
            this.#claveSesion,
            JSON.stringify({
                ...sesionActual,
                catalogoSeleccionado: genero
            })
        );
        window.location.href = destino;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const selector = new ControladorSeleccionCatalogo();
    selector.iniciar();
});
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("formRegistro");
  const msg = document.getElementById("mensaje");
  const endpoint = new URL("../Modelo/RegistrarUsuario.php", window.location.href).href;

  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nombre = document.getElementById("nombre")?.value.trim() ?? "";
    const correo = document.getElementById("correo")?.value.trim() ?? "";
    const password = document.getElementById("password")?.value ?? "";
    const confirmar = document.getElementById("confirmar")?.value ?? "";
    const telefono = document.getElementById("telefono")?.value.trim() ?? "";
    const tipoPiel = document.getElementById("tipoPiel")?.value.trim() ?? "";
    const direccion = document.getElementById("direccion")?.value.trim() ?? "";

    msg.className = "mensaje";
    msg.textContent = "";

    if (!nombre || !correo || !password || !confirmar || !telefono || !tipoPiel || !direccion) {
      msg.textContent = "Por favor completa todos los campos.";
      msg.className = "mensaje error";
      return;
    }

    if (password.length < 6) {
      msg.textContent = "La contraseña debe tener al menos 6 caracteres.";
      msg.className = "mensaje error";
      return;
    }

    if (password !== confirmar) {
      msg.textContent = "Las contraseñas no coinciden.";
      msg.className = "mensaje error";
      return;
    }

    const datos = new FormData();
    datos.append("nombre", nombre);
    datos.append("correo", correo);
    datos.append("password", password);
    datos.append("confirmar", confirmar);
    datos.append("telefono", telefono);
    datos.append("tipoPiel", tipoPiel);
    datos.append("direccion", direccion);

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        body: datos,
        credentials: "same-origin"
      });

      const texto = await res.text();
      let data;

      try {
        data = JSON.parse(texto);
      } catch {
        console.error("Respuesta no JSON de RegistrarUsuario.php:", texto);
        throw new Error("Respuesta inválida del servidor");
      }

      msg.textContent = data.mensaje || (data.ok ? "¡Registro exitoso!" : "No se pudo completar el registro.");
      msg.className = "mensaje " + (data.ok ? "exito" : "error");

      if (data.ok) {
        form.reset();
        setTimeout(() => {
          window.location.href = "Login.html";
        }, 1500);
      }
    } catch (err) {
      console.error("Error al registrar usuario:", err);
      msg.textContent = "No se pudo conectar con el servidor o hubo un error interno.";
      msg.className = "mensaje error";
    }
  });
});
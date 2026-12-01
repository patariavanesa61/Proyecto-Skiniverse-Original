document.getElementById('formRegistro').addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = document.getElementById('mensaje');
  const datos = new FormData(e.target);

  try {
    const res = await fetch('../Modelo/RegistrarUsuario.php', { method: 'POST', body: datos });
    const r = await res.json();
    msg.textContent = r.mensaje;
    msg.className = 'mensaje ' + (r.ok ? 'exito' : 'error');
    if (r.ok) setTimeout(() => window.location.href = 'Login.html', 1500);
  } catch (err) {
    msg.textContent = 'No se pudo conectar con el servidor.';
    msg.className = 'mensaje error';
  }
});
const formulario = document.getElementById("formLogin");
const mensaje = document.getElementById("mensaje");

if (obtenerSesion()) {
window.location.href = "panel.html";
}

formulario.addEventListener("submit", (e) => {
e.preventDefault();
const usuario = document.getElementById("usuario").value.trim();
const clave = document.getElementById("clave").value;

const encontrado = obtenerUsuarios().find(
    (u) => u.usuario === usuario && u.clave === clave
);

if (!encontrado) {
    mostrarMensaje("Usuario o clave incorrectos", "danger");
    return;
}

if (encontrado.estado === "pendiente") {
    mostrarMensaje("Tu solicitud aun esta pendiente de aprobacion del docente", "warning");
    return;
}

if (encontrado.estado === "rechazado") {
    mostrarMensaje("Tu solicitud fue rechazada por el docente", "danger");
    return;
}

guardarSesion(encontrado);
window.location.href = "panel.html";
});

function mostrarMensaje(texto, tipo) {
mensaje.className = "alert alert-" + tipo;
mensaje.textContent = texto;
}
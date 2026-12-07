const formulario = document.getElementById("formRegistro");
const mensaje = document.getElementById("mensaje");

formulario.addEventListener("submit", (e) => {
e.preventDefault();

const nombre = document.getElementById("nombre").value.trim();
const usuario = document.getElementById("usuario").value.trim();
const clave = document.getElementById("clave").value;
const clave2 = document.getElementById("clave2").value;

if (nombre === "" || usuario === "") {
    mostrarMensaje("Completa todos los campos", "danger");
    return;
}

if (clave.length < 4) {
    mostrarMensaje("La clave debe tener al menos 4 caracteres", "danger");
    return;
}

if (clave !== clave2) {
    mostrarMensaje("Las claves no coinciden", "danger");
    return;
}

const registrado = registrarAlumno(nombre, usuario, clave);

if (!registrado) {
    mostrarMensaje("Ese usuario ya existe, elige otro", "danger");
    return;
}

formulario.reset();
mostrarMensaje("Solicitud enviada. Espera a que el docente te apruebe para poder entrar", "success");
});

function mostrarMensaje(texto, tipo) {
mensaje.className = "alert alert-" + tipo;
mensaje.textContent = texto;
}
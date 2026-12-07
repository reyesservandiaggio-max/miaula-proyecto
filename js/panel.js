const sesion = obtenerSesion();

if (!sesion) {
window.location.href = "index.html";
} else {
iniciarPanel();
}

function iniciarPanel() {
document.getElementById("nombreUsuario").textContent =
    sesion.nombre + " (" + sesion.rol + ")";

document.getElementById("btnSalir").addEventListener("click", () => {
    cerrarSesion();
    window.location.href = "index.html";
});

if (sesion.rol === "docente") {
    document.getElementById("btnCrearCurso").classList.remove("d-none");
    document.getElementById("seccionDocente").classList.remove("d-none");
    mostrarAlumnos();

    document.getElementById("tablaAlumnos").addEventListener("click", (e) => {
    const boton = e.target.closest("button[data-id]");
    if (!boton) {
        return;
    }
    const id = Number(boton.dataset.id);
    const estado = boton.dataset.estado;
    cambiarEstadoAlumno(id, estado);
    mostrarAlumnos();
    });

    document.getElementById("formCurso").addEventListener("submit", crearCursoDesdeFormulario);
} else {
    document.getElementById("btnUnirse").classList.remove("d-none");
    document.getElementById("formUnirse").addEventListener("submit", unirseDesdeFormulario);

    document.getElementById("modalUnirse").addEventListener("hidden.bs.modal", () => {
    document.getElementById("errorUnirse").classList.add("d-none");
    document.getElementById("formUnirse").reset();
    });
}

mostrarCursos();
}

function colorEstado(estado) {
if (estado === "aprobado") {
    return "success";
}
if (estado === "rechazado") {
    return "danger";
}
return "warning";
}

function escapar(texto) {
const div = document.createElement("div");
div.textContent = texto;
return div.innerHTML;
}

function mostrarAlumnos() {
const alumnos = obtenerAlumnos();
const tabla = document.getElementById("tablaAlumnos");
const aviso = document.getElementById("sinAlumnos");
const contador = document.getElementById("contadorPendientes");

const pendientes = alumnos.filter((a) => a.estado === "pendiente").length;
contador.textContent = pendientes + " pendientes";

if (alumnos.length === 0) {
    tabla.innerHTML = "";
    aviso.classList.remove("d-none");
    return;
}

aviso.classList.add("d-none");

tabla.innerHTML = alumnos
    .map((a) => {
    let botones = "";

    if (a.estado !== "aprobado") {
        botones +=
        '<button class="btn btn-success btn-sm me-1" data-id="' + a.id +
        '" data-estado="aprobado">Aceptar</button>';
    }

    if (a.estado !== "rechazado") {
        botones +=
        '<button class="btn btn-outline-danger btn-sm" data-id="' + a.id +
        '" data-estado="rechazado">Rechazar</button>';
    }

    return (
        "<tr>" +
        "<td>" + escapar(a.nombre) + "</td>" +
        "<td>" + escapar(a.usuario) + "</td>" +
        '<td><span class="badge text-bg-' + colorEstado(a.estado) + '">' +
        a.estado + "</span></td>" +
        '<td class="text-end">' + botones + "</td>" +
        "</tr>"
    );
    })
    .join("");
}

function mostrarCursos() {
const lista = document.getElementById("listaCursos");
const aviso = document.getElementById("sinCursos");
const cursos = sesion.rol === "docente"
    ? obtenerCursosDeDocente(sesion.id)
    : obtenerCursosDeAlumno(sesion.id);

if (cursos.length === 0) {
    lista.innerHTML = "";
    aviso.textContent = sesion.rol === "docente"
    ? "Aun no has creado cursos. Usa el boton Crear curso"
    : "Aun no estas en ningun curso. Usa el boton Unirse a un curso con el codigo de tu docente";
    aviso.classList.remove("d-none");
    return;
}

aviso.classList.add("d-none");

lista.innerHTML = cursos
    .map((c) => {
    let cuerpo = "";

    if (sesion.rol === "docente") {
        cuerpo =
        '<p class="mb-1 text-muted small">Codigo de la clase</p>' +
        '<p class="codigo-curso mb-2">' + c.codigo + "</p>" +
        '<span class="badge text-bg-light border">' + c.alumnosIds.length + " alumnos</span>";
    } else {
        const docente = obtenerUsuarioPorId(c.docenteId);
        const nombreDocente = docente ? docente.nombre : "";
        cuerpo =
        '<p class="mb-0 text-muted">Docente: ' + escapar(nombreDocente) + "</p>";
    }

    return (
        '<div class="col-12 col-md-6 col-lg-4">' +
        '<a href="curso.html?id=' + c.id + '" class="text-decoration-none text-reset d-block h-100">' +
        '<div class="card shadow-sm h-100 overflow-hidden tarjeta-curso">' +
        '<div class="curso-cabecera" style="background-color:' + c.color + '">' +
        "<h5>" + escapar(c.nombre) + "</h5>" +
        '<span class="small">' + escapar(c.seccion) + "</span>" +
        "</div>" +
        '<div class="card-body">' + cuerpo + "</div>" +
        "</div>" +
        "</a>" +
        "</div>"
    );
    })
    .join("");
}

function crearCursoDesdeFormulario(e) {
e.preventDefault();

const nombre = document.getElementById("cursoNombre").value.trim();
const seccion = document.getElementById("cursoSeccion").value.trim();
const color = document.getElementById("cursoColor").value;

if (nombre === "") {
    return;
}

crearCurso(nombre, seccion, color, sesion.id);
e.target.reset();
bootstrap.Modal.getOrCreateInstance(document.getElementById("modalCurso")).hide();
mostrarCursos();
}

function unirseDesdeFormulario(e) {
e.preventDefault();

const codigo = document.getElementById("codigoCurso").value.trim().toUpperCase();
const error = document.getElementById("errorUnirse");
const resultado = unirseACurso(codigo, sesion.id);

if (resultado === "no_existe") {
    error.textContent = "No existe un curso con ese codigo";
    error.classList.remove("d-none");
    return;
}

if (resultado === "ya_inscrito") {
    error.textContent = "Ya estas inscrito en ese curso";
    error.classList.remove("d-none");
    return;
}

bootstrap.Modal.getOrCreateInstance(document.getElementById("modalUnirse")).hide();
mostrarCursos();
}
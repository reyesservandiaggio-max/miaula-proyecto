const sesion = obtenerSesion();
const parametros = new URLSearchParams(window.location.search);
const cursoId = Number(parametros.get("id"));
let curso = null;

if (!sesion) {
window.location.href = "index.html";
} else {
curso = obtenerCursoPorId(cursoId);

if (!curso || !tieneAcceso(curso)) {
    window.location.href = "panel.html";
} else {
    iniciarCurso();
}
}

function tieneAcceso(c) {
if (sesion.rol === "docente") {
    return c.docenteId === sesion.id;
}
return c.alumnosIds.includes(sesion.id);
}

function escapar(texto) {
const div = document.createElement("div");
div.textContent = texto;
return div.innerHTML;
}

function iniciarCurso() {
document.getElementById("nombreUsuario").textContent =
    sesion.nombre + " (" + sesion.rol + ")";

document.getElementById("btnSalir").addEventListener("click", () => {
    cerrarSesion();
    window.location.href = "index.html";
});

document.getElementById("bannerCurso").style.backgroundColor = curso.color;
document.getElementById("cursoTitulo").textContent = curso.nombre;
document.getElementById("cursoSeccion").textContent = curso.seccion;
document.title = "MiAula - " + curso.nombre;

if (sesion.rol === "docente") {
    const codigo = document.getElementById("cursoCodigo");
    codigo.textContent = "Codigo de la clase: " + curso.codigo;
    codigo.classList.remove("d-none");

    document.getElementById("cajaAnuncio").classList.remove("d-none");
    document.getElementById("formAnuncio").addEventListener("submit", publicarAnuncio);

    document.getElementById("listaAnuncios").addEventListener("click", (e) => {
    const boton = e.target.closest("button[data-id]");
    if (!boton) {
        return;
    }
    if (confirm("Eliminar este anuncio?")) {
        eliminarAnuncio(Number(boton.dataset.id));
        mostrarAnuncios();
    }
    });
}
mostrarAnuncios();
mostrarPersonas();
iniciarTareas();
mostrarCalificaciones();
mostrarReporte();
}

function publicarAnuncio(e) {
e.preventDefault();

const campo = document.getElementById("textoAnuncio");
const texto = campo.value.trim();

if (texto === "") {
    return;
}

crearAnuncio(curso.id, sesion.id, texto);
campo.value = "";
mostrarAnuncios();
}

function mostrarAnuncios() {
const lista = document.getElementById("listaAnuncios");
const aviso = document.getElementById("sinAnuncios");
const anuncios = obtenerAnunciosDeCurso(curso.id);

if (anuncios.length === 0) {
    lista.innerHTML = "";
    aviso.classList.remove("d-none");
    return;
}

aviso.classList.add("d-none");

lista.innerHTML = anuncios
    .map((a) => {
    const autor = obtenerUsuarioPorId(a.autorId);
    const nombreAutor = autor ? autor.nombre : "";
    const inicial = nombreAutor.charAt(0).toUpperCase();
    const fecha = new Date(a.fecha).toLocaleString("es-PE");

    let botonEliminar = "";
    if (sesion.rol === "docente") {
        botonEliminar =
        '<button class="btn btn-outline-danger btn-sm" data-id="' + a.id + '">Eliminar</button>';
    }

    return (
        '<div class="card shadow-sm mb-3">' +
        '<div class="card-body">' +
        '<div class="d-flex justify-content-between align-items-start mb-2">' +
        '<div class="d-flex align-items-center gap-3">' +
        '<div class="avatar" style="background-color:' + curso.color + '">' + escapar(inicial) + "</div>" +
        "<div>" +
        '<div class="fw-semibold">' + escapar(nombreAutor) + "</div>" +
        '<div class="text-muted small">' + fecha + "</div>" +
        "</div>" +
        "</div>" +
        botonEliminar +
        "</div>" +
        '<p class="texto-anuncio mb-0">' + escapar(a.texto) + "</p>" +
        "</div>" +
        "</div>"
    );
    })
    .join("");
}

function filaPersona(nombre) {
const inicial = nombre.charAt(0).toUpperCase();
return (
    '<div class="d-flex align-items-center gap-3 py-2">' +
    '<div class="avatar" style="background-color:' + curso.color + '">' + escapar(inicial) + "</div>" +
    "<span>" + escapar(nombre) + "</span>" +
    "</div>"
);
}

function mostrarPersonas() {
const docente = obtenerUsuarioPorId(curso.docenteId);
document.getElementById("listaDocente").innerHTML = docente
    ? filaPersona(docente.nombre)
    : "";

const alumnos = obtenerAlumnosDeCurso(curso);
const lista = document.getElementById("listaAlumnos");
const aviso = document.getElementById("sinAlumnos");

document.getElementById("contadorAlumnos").textContent = alumnos.length + " alumnos";

if (alumnos.length === 0) {
    lista.innerHTML = "";
    aviso.classList.remove("d-none");
    return;
}

aviso.classList.add("d-none");
lista.innerHTML = alumnos.map((a) => filaPersona(a.nombre)).join("");
}

function iniciarTareas() {
if (sesion.rol === "docente") {
    document.getElementById("btnNuevaTarea").classList.remove("d-none");
    document.getElementById("formTarea").addEventListener("submit", crearTareaDesdeFormulario);
}

mostrarTareas();
}

function crearTareaDesdeFormulario(e) {
e.preventDefault();

const titulo = document.getElementById("tareaTitulo").value.trim();
const instrucciones = document.getElementById("tareaInstrucciones").value.trim();
const fecha = document.getElementById("tareaFecha").value;
const puntaje = Number(document.getElementById("tareaPuntaje").value);

if (titulo === "" || fecha === "") {
    return;
}

if (isNaN(puntaje) || puntaje < 1 || puntaje > 20) {
    return;
}

crearTarea(curso.id, titulo, instrucciones, fecha, puntaje);
e.target.reset();
bootstrap.Modal.getOrCreateInstance(document.getElementById("modalTarea")).hide();
mostrarTareas();
mostrarCalificaciones();
}

function mostrarTareas() {
const lista = document.getElementById("listaTareas");
const aviso = document.getElementById("sinTareas");
const tareas = obtenerTareasDeCurso(curso.id);

if (tareas.length === 0) {
    lista.innerHTML = "";
    aviso.classList.remove("d-none");
    return;
}

aviso.classList.add("d-none");

lista.innerHTML = tareas
    .map((t) => {
    let estado = "";

    if (sesion.rol === "docente") {
        const entregadas = obtenerEntregasDeTarea(t.id).length;
        const total = curso.alumnosIds.length;
        estado =
        '<span class="badge text-bg-light border">' +
        entregadas + " de " + total + " entregas</span>";
    } else {
        const e = estadoEntrega(t, obtenerEntrega(t.id, sesion.id));
        estado = '<span class="badge text-bg-' + e.color + '">' + e.texto + "</span>";
    }

    return (
        '<a href="tarea.html?id=' + t.id + '" class="text-decoration-none text-reset d-block">' +
        '<div class="card shadow-sm mb-3 tarjeta-curso">' +
        '<div class="card-body d-flex justify-content-between align-items-center">' +
        '<div class="d-flex align-items-center gap-3">' +
        '<div class="avatar" style="background-color:' + curso.color + '">T</div>' +
        "<div>" +
        '<div class="fw-semibold">' + escapar(t.titulo) + "</div>" +
        '<div class="text-muted small">Fecha limite: ' + formatearFecha(t.fechaLimite) +
        " - " + t.puntajeMax + " puntos</div>" +
        "</div>" +
        "</div>" +
        estado +
        "</div>" +
        "</div>" +
        "</a>"
    );
    })
    .join("");
}

function celdaNota(tarea, alumnoId) {
const entrega = obtenerEntrega(tarea.id, alumnoId);

if (entrega && entrega.nota !== null) {
    return '<td class="text-center fw-semibold">' + entrega.nota + "</td>";
}

if (entrega) {
    return '<td class="text-center text-muted">Entregado</td>';
}

if (tareaVencida(tarea)) {
    return '<td class="text-center text-danger">Faltante</td>';
}

return '<td class="text-center text-muted">-</td>';
}

function mostrarCalificaciones() {
const cabecera = document.getElementById("cabeceraNotas");
const cuerpo = document.getElementById("cuerpoNotas");
const aviso = document.getElementById("sinNotas");
const tareas = obtenerTareasDeCurso(curso.id).slice().reverse();
const alumnos = sesion.rol === "docente" ? obtenerAlumnosDeCurso(curso) : [sesion];

if (tareas.length === 0 || alumnos.length === 0) {
    cabecera.innerHTML = "";
    cuerpo.innerHTML = "";
    aviso.textContent = tareas.length === 0
    ? "Todavia no hay tareas en este curso"
    : "Todavia no hay alumnos en este curso";
    aviso.classList.remove("d-none");
    return;
}

aviso.classList.add("d-none");

cabecera.innerHTML =
    "<tr><th>Alumno</th>" +
    tareas
    .map(
        (t) =>
        '<th class="text-center">' + escapar(t.titulo) +
        '<div class="small fw-normal text-muted">/ ' + t.puntajeMax + "</div></th>"
    )
    .join("") +
    '<th class="text-center">Promedio</th><th class="text-center">Estado</th></tr>';

cuerpo.innerHTML = alumnos
    .map((a) => {
    const promedio = calcularPromedio(curso.id, a.id);
    const estado = estadoPromedio(promedio);
    const textoPromedio = promedio === null ? "-" : promedio.toFixed(1);

    return (
        "<tr>" +
        "<td>" + escapar(a.nombre) + "</td>" +
        tareas.map((t) => celdaNota(t, a.id)).join("") +
        '<td class="text-center fw-bold">' + textoPromedio + "</td>" +
        '<td class="text-center"><span class="badge text-bg-' + estado.color + '">' +
        estado.texto + "</span></td>" +
        "</tr>"
    );
    })
    .join("");
}

function tarjetaDato(titulo, valor, detalle, color) {
return (
    '<div class="col-6 col-lg-3">' +
    '<div class="card shadow-sm h-100">' +
    '<div class="card-body">' +
    '<div class="text-muted small">' + titulo + "</div>" +
    '<div class="fs-3 fw-bold text-' + color + '">' + valor + "</div>" +
    '<div class="small text-muted">' + detalle + "</div>" +
    "</div>" +
    "</div>" +
    "</div>"
);
}

function mostrarReporte() {
if (sesion.rol !== "docente") {
    return;
}

document.getElementById("itemReporte").classList.remove("d-none");

const contenido = document.getElementById("contenidoReporte");
const aviso = document.getElementById("sinReporte");
const datos = obtenerEstadisticasCurso(curso);

if (!datos) {
    contenido.innerHTML = "";
    aviso.classList.remove("d-none");
    return;
}

aviso.classList.add("d-none");

  const porcentaje = Math.round((datos.aprobados / datos.calificados) * 100);
const colorGeneral = datos.promedioGeneral >= 11 ? "success" : "danger";

const filas = datos.ranking
    .map((x, i) => {
    const estado = estadoPromedio(x.promedio);
    return (
        "<tr>" +
        "<td>" + (i + 1) + "</td>" +
        "<td>" + escapar(x.nombre) + "</td>" +
        '<td class="text-center fw-bold">' + x.promedio.toFixed(1) + "</td>" +
        '<td class="text-center"><span class="badge text-bg-' + estado.color + '">' +
        estado.texto + "</span></td>" +
        "</tr>"
    );
    })
    .join("");

contenido.innerHTML =
    '<div class="row g-3 mb-4">' +
    tarjetaDato(
    "Promedio general",
    datos.promedioGeneral.toFixed(1),
    datos.calificados + " de " + datos.totalAlumnos + " alumnos con notas",
    colorGeneral
    ) +
    tarjetaDato(
    "Mejor promedio",
    datos.mejor.promedio.toFixed(1),
    escapar(datos.mejor.nombre),
    "success"
    ) +
    tarjetaDato(
    "Menor promedio",
    datos.peor.promedio.toFixed(1),
    escapar(datos.peor.nombre),
    "danger"
    ) +
    tarjetaDato(
    "Aprobados",
    datos.aprobados + " / " + datos.calificados,
    datos.desaprobados + " desaprobados",
    "primary"
    ) +
    "</div>" +
    '<div class="card shadow-sm mb-4">' +
    '<div class="card-body">' +
    '<div class="d-flex justify-content-between mb-2">' +
    "<strong>Porcentaje de aprobados</strong>" +
    "<span>" + porcentaje + "%</span>" +
    "</div>" +
    '<div class="progress" style="height: 20px;">' +
    '<div class="progress-bar bg-success" style="width: ' + porcentaje + '%"></div>' +
    "</div>" +
    "</div>" +
    "</div>" +
    '<div class="card shadow-sm">' +
    '<div class="card-header bg-white"><strong>Ranking del salon</strong></div>' +
    '<div class="table-responsive">' +
    '<table class="table align-middle mb-0">' +
    "<thead><tr>" +
    "<th>#</th><th>Alumno</th>" +
    '<th class="text-center">Promedio</th>' +
    '<th class="text-center">Estado</th>' +
    "</tr></thead>" +
    "<tbody>" + filas + "</tbody>" +
    "</table>" +
    "</div>" +
    "</div>";
}
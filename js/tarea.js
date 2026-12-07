const sesion = obtenerSesion();
const parametros = new URLSearchParams(window.location.search);
const tareaId = Number(parametros.get("id"));
let tarea = null;
let curso = null;

if (!sesion) {
window.location.href = "index.html";
} else {
tarea = obtenerTareaPorId(tareaId);
curso = tarea ? obtenerCursoPorId(tarea.cursoId) : null;

if (!tarea || !curso || !tieneAcceso(curso)) {
    window.location.href = "panel.html";
} else {
    iniciarTarea();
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

function iniciarTarea() {
document.getElementById("nombreUsuario").textContent =
    sesion.nombre + " (" + sesion.rol + ")";

document.getElementById("btnSalir").addEventListener("click", () => {
    cerrarSesion();
    window.location.href = "index.html";
});

document.getElementById("btnVolver").href = "curso.html?id=" + curso.id;

document.getElementById("tareaTitulo").textContent = tarea.titulo;
document.getElementById("tareaPuntos").textContent = tarea.puntajeMax + " puntos";
document.getElementById("tareaFecha").textContent = formatearFecha(tarea.fechaLimite);
document.getElementById("tareaInstrucciones").textContent =
    tarea.instrucciones === "" ? "Sin instrucciones" : tarea.instrucciones;
document.title = "MiAula - " + tarea.titulo;

if (sesion.rol === "docente") {
    document.getElementById("colInfo").classList.replace("col-lg-8", "col-12");
    document.getElementById("seccionDocente").classList.remove("d-none");
    document.getElementById("btnEliminarTarea").classList.remove("d-none");

    document.getElementById("btnEliminarTarea").addEventListener("click", () => {
    if (confirm("Eliminar esta tarea y todas sus entregas?")) {
        eliminarTarea(tarea.id);
        window.location.href = "curso.html?id=" + curso.id;
    }
    });

    document.getElementById("tablaEntregas").addEventListener("click", guardarNotaDesdeBoton);

    mostrarEntregas();
} else {
    document.getElementById("colAlumno").classList.remove("d-none");
    document.getElementById("formEntrega").addEventListener("submit", entregarDesdeFormulario);
    document.getElementById("btnAnular").addEventListener("click", anularDesdeBoton);
    mostrarTrabajoAlumno();
}
}

function mostrarTrabajoAlumno() {
const entrega = obtenerEntrega(tarea.id, sesion.id);
const estado = estadoEntrega(tarea, entrega);
const badge = document.getElementById("estadoAlumno");
const campo = document.getElementById("textoEntrega");
const botonEntregar = document.getElementById("btnEntregar");
const botonAnular = document.getElementById("btnAnular");
const cajaNota = document.getElementById("cajaNota");

const calificada = entrega && entrega.nota !== null;

if (calificada) {
    badge.className = "badge text-bg-primary";
    badge.textContent = "Calificado";
    document.getElementById("notaAlumno").textContent =
    entrega.nota + " / " + tarea.puntajeMax;
    cajaNota.classList.remove("d-none");
} else {
    badge.className = "badge text-bg-" + estado.color;
    badge.textContent = estado.texto;
    cajaNota.classList.add("d-none");
}

if (entrega) {
    campo.value = entrega.texto;
    campo.disabled = true;
    botonEntregar.classList.add("d-none");

    if (calificada) {
    botonAnular.classList.add("d-none");
    } else {
    botonAnular.classList.remove("d-none");
    }
} else {
    campo.value = "";
    campo.disabled = false;
    botonEntregar.classList.remove("d-none");
    botonAnular.classList.add("d-none");
}
}

function entregarDesdeFormulario(e) {
e.preventDefault();

const texto = document.getElementById("textoEntrega").value.trim();

if (texto === "") {
    return;
}

entregarTarea(tarea.id, sesion.id, texto);
mostrarTrabajoAlumno();
}

function anularDesdeBoton() {
if (!confirm("Anular tu entrega?")) {
    return;
}

const anulada = anularEntrega(tarea.id, sesion.id);

if (!anulada) {
    alert("No se puede anular una entrega que ya fue calificada");
}

mostrarTrabajoAlumno();
}

function guardarNotaDesdeBoton(e) {
const boton = e.target.closest("button[data-guardar]");

if (!boton) {
    return;
}

const alumnoId = Number(boton.dataset.guardar);
const campo = document.querySelector('input[data-nota="' + alumnoId + '"]');
const texto = campo.value.trim();

if (texto === "") {
    alert("Escribe una nota antes de guardar");
    return;
}

const resultado = calificarEntrega(tarea.id, alumnoId, Number(texto));

if (resultado === "invalida") {
    alert("La nota debe estar entre 0 y " + tarea.puntajeMax);
    return;
}

mostrarEntregas();
}

function mostrarEntregas() {
const alumnos = obtenerAlumnosDeCurso(curso);
const tabla = document.getElementById("tablaEntregas");
const aviso = document.getElementById("sinAlumnos");

if (alumnos.length === 0) {
    tabla.innerHTML = "";
    aviso.classList.remove("d-none");
    document.getElementById("resumenEntregas").textContent = "";
    return;
}

aviso.classList.add("d-none");

let entregadas = 0;
let calificadas = 0;

tabla.innerHTML = alumnos
    .map((a) => {
    const entrega = obtenerEntrega(tarea.id, a.id);
    const estado = estadoEntrega(tarea, entrega);
    let fecha = "-";
    let trabajo = "-";
    let nota = "-";

    if (entrega) {
        entregadas++;
        fecha = new Date(entrega.fecha).toLocaleString("es-PE");
        trabajo = '<span class="texto-anuncio">' + escapar(entrega.texto) + "</span>";

        const valor = entrega.nota === null ? "" : entrega.nota;

        if (entrega.nota !== null) {
        calificadas++;
        }

        nota =
        '<div class="input-group input-group-sm">' +
        '<input type="number" class="form-control" min="0" max="' + tarea.puntajeMax +
        '" step="0.5" value="' + valor + '" data-nota="' + a.id + '">' +
        '<span class="input-group-text">/ ' + tarea.puntajeMax + "</span>" +
        '<button class="btn btn-primary" data-guardar="' + a.id + '">Guardar</button>' +
        "</div>";
    }

    return (
        "<tr>" +
        "<td>" + escapar(a.nombre) + "</td>" +
        '<td><span class="badge text-bg-' + estado.color + '">' + estado.texto + "</span></td>" +
        "<td>" + fecha + "</td>" +
        "<td>" + trabajo + "</td>" +
        "<td>" + nota + "</td>" +
        "</tr>"
    );
    })
    .join("");

document.getElementById("resumenEntregas").textContent =
    entregadas + " de " + alumnos.length + " entregaron - " + calificadas + " calificadas";
}
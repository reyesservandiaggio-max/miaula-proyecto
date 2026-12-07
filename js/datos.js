const CLAVE_USUARIOS = "miaula_usuarios";
const CLAVE_SESION = "miaula_sesion";

function leerLista(clave) {
const texto = localStorage.getItem(clave);
return texto ? JSON.parse(texto) : [];
}

function guardarLista(clave, lista) {
localStorage.setItem(clave, JSON.stringify(lista));
}

function iniciarDatos() {
const usuarios = leerLista(CLAVE_USUARIOS);
if (usuarios.length === 0) {
    usuarios.push({
    id: 1,
    nombre: "Profesor Demo",
    usuario: "profe",
    clave: "1234",
    rol: "docente",
    estado: "aprobado"
    });
    guardarLista(CLAVE_USUARIOS, usuarios);
}
}

function obtenerUsuarios() {
return leerLista(CLAVE_USUARIOS);
}

function guardarSesion(usuario) {
localStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
}

function obtenerSesion() {
const texto = localStorage.getItem(CLAVE_SESION);
return texto ? JSON.parse(texto) : null;
}

function cerrarSesion() {
localStorage.removeItem(CLAVE_SESION);
}

function registrarAlumno(nombre, usuario, clave) {
const usuarios = leerLista(CLAVE_USUARIOS);
const existe = usuarios.some(
    (u) => u.usuario.toLowerCase() === usuario.toLowerCase()
);

if (existe) {
    return false;
}

const nuevoId = usuarios.length > 0
    ? Math.max(...usuarios.map((u) => u.id)) + 1
    : 1;

usuarios.push({
    id: nuevoId,
    nombre: nombre,
    usuario: usuario,
    clave: clave,
    rol: "alumno",
    estado: "pendiente"
});

guardarLista(CLAVE_USUARIOS, usuarios);
return true;
}

function obtenerAlumnos() {
return leerLista(CLAVE_USUARIOS).filter((u) => u.rol === "alumno");
}

function cambiarEstadoAlumno(id, estado) {
const usuarios = leerLista(CLAVE_USUARIOS);
const alumno = usuarios.find((u) => u.id === id);

if (!alumno) {
    return false;
}

alumno.estado = estado;
guardarLista(CLAVE_USUARIOS, usuarios);
return true;
}

const CLAVE_CURSOS = "miaula_cursos";

function obtenerUsuarioPorId(id) {
return leerLista(CLAVE_USUARIOS).find((u) => u.id === id);
}

function obtenerCursos() {
return leerLista(CLAVE_CURSOS);
}

function generarCodigo() {
const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const cursos = obtenerCursos();
let codigo = "";

do {
    codigo = "";
    for (let i = 0; i < 6; i++) {
      codigo += letras.charAt(Math.floor(Math.random() * letras.length));
    }
} while (cursos.some((c) => c.codigo === codigo));

return codigo;
}

function crearCurso(nombre, seccion, color, docenteId) {
const cursos = obtenerCursos();
const nuevoId = cursos.length > 0
    ? Math.max(...cursos.map((c) => c.id)) + 1
    : 1;

const curso = {
    id: nuevoId,
    nombre: nombre,
    seccion: seccion,
    color: color,
    codigo: generarCodigo(),
    docenteId: docenteId,
    alumnosIds: []
};

cursos.push(curso);
guardarLista(CLAVE_CURSOS, cursos);
return curso;
}

function obtenerCursosDeDocente(docenteId) {
return obtenerCursos().filter((c) => c.docenteId === docenteId);
}

function obtenerCursosDeAlumno(alumnoId) {
return obtenerCursos().filter((c) => c.alumnosIds.includes(alumnoId));
}

function unirseACurso(codigo, alumnoId) {
const cursos = obtenerCursos();
const curso = cursos.find((c) => c.codigo === codigo);

if (!curso) {
    return "no_existe";
}

if (curso.alumnosIds.includes(alumnoId)) {
    return "ya_inscrito";
}

curso.alumnosIds.push(alumnoId);
guardarLista(CLAVE_CURSOS, cursos);
return "ok";
}

const CLAVE_ANUNCIOS = "miaula_anuncios";

function obtenerCursoPorId(id) {
return obtenerCursos().find((c) => c.id === id);
}

function obtenerAlumnosDeCurso(curso) {
return obtenerUsuarios().filter((u) => curso.alumnosIds.includes(u.id));
}

function obtenerAnunciosDeCurso(cursoId) {
return leerLista(CLAVE_ANUNCIOS)
    .filter((a) => a.cursoId === cursoId)
    .sort((a, b) => b.id - a.id);
}

function crearAnuncio(cursoId, autorId, texto) {
const anuncios = leerLista(CLAVE_ANUNCIOS);
const nuevoId = anuncios.length > 0
    ? Math.max(...anuncios.map((a) => a.id)) + 1
    : 1;

anuncios.push({
    id: nuevoId,
    cursoId: cursoId,
    autorId: autorId,
    texto: texto,
    fecha: new Date().toISOString()
});

guardarLista(CLAVE_ANUNCIOS, anuncios);
}

function eliminarAnuncio(id) {
const anuncios = leerLista(CLAVE_ANUNCIOS).filter((a) => a.id !== id);
guardarLista(CLAVE_ANUNCIOS, anuncios);
}

const CLAVE_TAREAS = "miaula_tareas";
const CLAVE_ENTREGAS = "miaula_entregas";

function obtenerTareasDeCurso(cursoId) {
return leerLista(CLAVE_TAREAS)
    .filter((t) => t.cursoId === cursoId)
    .sort((a, b) => b.id - a.id);
}

function obtenerTareaPorId(id) {
return leerLista(CLAVE_TAREAS).find((t) => t.id === id);
}

function crearTarea(cursoId, titulo, instrucciones, fechaLimite, puntajeMax) {
const tareas = leerLista(CLAVE_TAREAS);
const nuevoId = tareas.length > 0
    ? Math.max(...tareas.map((t) => t.id)) + 1
    : 1;

tareas.push({
    id: nuevoId,
    cursoId: cursoId,
    titulo: titulo,
    instrucciones: instrucciones,
    fechaLimite: fechaLimite,
    puntajeMax: puntajeMax
});

guardarLista(CLAVE_TAREAS, tareas);
}

function eliminarTarea(id) {
guardarLista(CLAVE_TAREAS, leerLista(CLAVE_TAREAS).filter((t) => t.id !== id));
guardarLista(CLAVE_ENTREGAS, leerLista(CLAVE_ENTREGAS).filter((e) => e.tareaId !== id));
}

function obtenerEntrega(tareaId, alumnoId) {
return leerLista(CLAVE_ENTREGAS).find(
    (e) => e.tareaId === tareaId && e.alumnoId === alumnoId
);
}

function obtenerEntregasDeTarea(tareaId) {
return leerLista(CLAVE_ENTREGAS).filter((e) => e.tareaId === tareaId);
}

function entregarTarea(tareaId, alumnoId, texto) {
const entregas = leerLista(CLAVE_ENTREGAS);
const existente = entregas.find(
    (e) => e.tareaId === tareaId && e.alumnoId === alumnoId
);

if (existente) {
    existente.texto = texto;
    existente.fecha = new Date().toISOString();
} else {
    entregas.push({
    tareaId: tareaId,
    alumnoId: alumnoId,
    texto: texto,
    fecha: new Date().toISOString(),
    nota: null
    });
}

guardarLista(CLAVE_ENTREGAS, entregas);
}

function anularEntrega(tareaId, alumnoId) {
const entregas = leerLista(CLAVE_ENTREGAS);
const entrega = entregas.find(
    (e) => e.tareaId === tareaId && e.alumnoId === alumnoId
);

if (!entrega || entrega.nota !== null) {
    return false;
}

guardarLista(
    CLAVE_ENTREGAS,
    entregas.filter((e) => !(e.tareaId === tareaId && e.alumnoId === alumnoId))
);
return true;
}

function formatearFecha(fecha) {
const partes = fecha.split("-");
return partes[2] + "/" + partes[1] + "/" + partes[0];
}

function tareaVencida(tarea) {
return new Date() > new Date(tarea.fechaLimite + "T23:59:59");
}

function estadoEntrega(tarea, entrega) {
if (entrega) {
    const tarde = new Date(entrega.fecha) > new Date(tarea.fechaLimite + "T23:59:59");
    return tarde
    ? { texto: "Entregado con retraso", color: "warning" }
    : { texto: "Entregado", color: "success" };
}

return tareaVencida(tarea)
    ? { texto: "Faltante", color: "danger" }
    : { texto: "Asignado", color: "secondary" };
}

function calificarEntrega(tareaId, alumnoId, nota) {
const tarea = obtenerTareaPorId(tareaId);
const entregas = leerLista(CLAVE_ENTREGAS);
const entrega = entregas.find(
    (e) => e.tareaId === tareaId && e.alumnoId === alumnoId
);

if (!entrega || !tarea) {
    return "sin_entrega";
}

if (isNaN(nota) || nota < 0 || nota > tarea.puntajeMax) {
    return "invalida";
}

entrega.nota = nota;
guardarLista(CLAVE_ENTREGAS, entregas);
return "ok";
}

function notaSobre20(tarea, entrega) {
  return (entrega.nota / tarea.puntajeMax) * 20;
}

function calcularPromedio(cursoId, alumnoId) {
const notas = [];

obtenerTareasDeCurso(cursoId).forEach((t) => {
    const entrega = obtenerEntrega(t.id, alumnoId);
    if (entrega && entrega.nota !== null) {
    notas.push(notaSobre20(t, entrega));
    }
});

if (notas.length === 0) {
    return null;
}

const suma = notas.reduce((total, n) => total + n, 0);
return suma / notas.length;
}

function estadoPromedio(promedio) {
if (promedio === null) {
    return { texto: "Sin notas", color: "secondary" };
}

if (promedio >= 11) {
    return { texto: "Aprobado", color: "success" };
}

return { texto: "Desaprobado", color: "danger" };
}

function obtenerEstadisticasCurso(curso) {
const alumnos = obtenerAlumnosDeCurso(curso);

const ranking = alumnos
    .map((a) => ({
    nombre: a.nombre,
    promedio: calcularPromedio(curso.id, a.id)
    }))
    .filter((x) => x.promedio !== null)
    .sort((a, b) => b.promedio - a.promedio);

if (ranking.length === 0) {
    return null;
}

const suma = ranking.reduce((total, x) => total + x.promedio, 0);
const aprobados = ranking.filter((x) => x.promedio >= 11).length;

return {
    ranking: ranking,
    totalAlumnos: alumnos.length,
    calificados: ranking.length,
    promedioGeneral: suma / ranking.length,
    mejor: ranking[0],
    peor: ranking[ranking.length - 1],
    aprobados: aprobados,
    desaprobados: ranking.length - aprobados
};
}

iniciarDatos();
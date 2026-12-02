import {
  obtenerRegistros,
  consultarPorId,
  crearRegistro,
  actualizarRegistro,
  eliminarRegistro,
} from "./api.js";

const alertaEl = document.getElementById("alerta");
const tablaAprendices = document.getElementById("tabla-aprendices");
const tablaCursos = document.getElementById("tabla-cursos");
const tablaNotas = document.getElementById("tabla-notas");
const selectAprendiz = document.getElementById("matricula-aprendiz");
const selectCurso = document.getElementById("matricula-curso");
const formAprendiz = document.getElementById("form-aprendiz");
const formMatricula = document.getElementById("form-matricula");
const btnError404 = document.getElementById("btn-error-404");

function mostrarAlerta(mensaje, tipo = "exito") {
  alertaEl.textContent = mensaje;
  alertaEl.className = `alerta ${tipo}`;
  setTimeout(() => {
    alertaEl.classList.add("oculto");
  }, 4000);
}

// 1. Cargar Aprendices (GET) y llenar select de matrículas
async function cargarAprendices() {
  const res = await obtenerRegistros("aprendices");
  if (!res.ok) {
    mostrarAlerta(`Error ${res.status} al cargar aprendices`, "error");
    return;
  }

  tablaAprendices.innerHTML = "";
  selectAprendiz.innerHTML = '<option value="">Seleccione un aprendiz...</option>';

  res.data.forEach((aprendiz) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${aprendiz.documento}</td>
      <td>${aprendiz.nombre}</td>
      <td>${aprendiz.ciudad}</td>
      <td>${aprendiz.estado}</td>
      <td>
        <button data-accion="estado" data-id="${aprendiz.id}" data-estado="${aprendiz.estado}">
          Cambiar estado
        </button>
        <button class="btn-peligro" data-accion="eliminar" data-id="${aprendiz.id}">
          Eliminar
        </button>
      </td>
    `;
    tablaAprendices.appendChild(tr);

    const option = document.createElement("option");
    option.value = aprendiz.id;
    option.textContent = `${aprendiz.nombre} (${aprendiz.documento})`;
    selectAprendiz.appendChild(option);
  });
}

// 2. Registrar Aprendiz (POST) validando documento duplicado
formAprendiz.addEventListener("submit", async (e) => {
  e.preventDefault();
  const documento = document.getElementById("documento").value.trim();
  const nombre = document.getElementById("nombre").value.trim();
  const ciudad = document.getElementById("ciudad").value.trim();
  const estado = document.getElementById("estado").value;

  const existentes = await obtenerRegistros("aprendices");
  const duplicado = existentes.data?.some((a) => a.documento === documento);
  if (duplicado) {
    mostrarAlerta("Error: Ya existe un aprendiz con ese documento.", "error");
    return;
  }

  const res = await crearRegistro("aprendices", { documento, nombre, ciudad, estado });
  if (res.status === 201) {
    mostrarAlerta("201 Created: Aprendiz registrado correctamente.");
    formAprendiz.reset();
    cargarAprendices();
  } else {
    mostrarAlerta(`Error ${res.status} al registrar aprendiz.`, "error");
  }
});

// 3. Cambiar estado (PATCH) y Eliminar (DELETE)
tablaAprendices.addEventListener("click", async (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const { accion, id, estado } = btn.dataset;

  if (accion === "estado") {
    const nuevoEstado = estado === "Activo" ? "Inactivo" : "Activo";
    const res = await actualizarRegistro("aprendices", id, { estado: nuevoEstado });
    if (res.status === 200) {
      mostrarAlerta(`200 OK: Estado actualizado a ${nuevoEstado}.`);
      cargarAprendices();
    }
  }

  if (accion === "eliminar") {
    if (!confirm("¿Estás seguro de eliminar este aprendiz?")) return;
    const res = await eliminarRegistro("aprendices", id);
    if (res.status === 200) {
      mostrarAlerta("200 OK: Aprendiz eliminado correctamente.");
      cargarAprendices();
    }
  }
});

// 4. Cargar Oferta Académica (GET) cruzando cursos con programas
async function cargarCursos() {
  const [resCursos, resProgramas] = await Promise.all([
    obtenerRegistros("cursos"),
    obtenerRegistros("programas"),
  ]);
  if (!resCursos.ok) return;

  const programasMap = new Map(
    (resProgramas.ok ? resProgramas.data : []).map((p) => [String(p.id), p])
  );

  tablaCursos.innerHTML = "";
  selectCurso.innerHTML = '<option value="">Seleccione un curso...</option>';

  resCursos.data.forEach((curso) => {
    const programa = programasMap.get(String(curso.programaId));
    const nombrePrograma = programa
      ? `${programa.nombre} (${programa.nivel})`
      : "Sin programa";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${curso.nombre}</td>
      <td>${nombrePrograma}</td>
      <td>${curso.duracion}</td>
      <td>${curso.intensidadHoraria}</td>
    `;
    tablaCursos.appendChild(tr);

    const option = document.createElement("option");
    option.value = curso.id;
    option.textContent = curso.nombre;
    selectCurso.appendChild(option);
  });
}

// 5. Registrar Matrícula (POST)
formMatricula.addEventListener("submit", async (e) => {
  e.preventDefault();
  const aprendizId = selectAprendiz.value;
  const cursoId = selectCurso.value;
  const fecha = new Date().toISOString().split("T")[0];

  const res = await crearRegistro("matriculas", { aprendizId, cursoId, fecha });
  if (res.status === 201) {
    mostrarAlerta("201 Created: Matrícula registrada con éxito.");
    formMatricula.reset();
  } else {
    mostrarAlerta(`Error ${res.status} al matricular.`, "error");
  }
});

// 6. Cargar Historial de Notas (GET) resaltando notas < 3.0
async function cargarNotas() {
  const res = await obtenerRegistros("calificaciones");
  if (!res.ok) return;

  tablaNotas.innerHTML = "";
  res.data.forEach((item) => {
    const tr = document.createElement("tr");
    if (Number(item.nota) < 3.0) {
      tr.classList.add("nota-baja");
    }
    tr.innerHTML = `
      <td>${item.aprendizNombre}</td>
      <td>${item.cursoNombre}</td>
      <td>${item.nota}</td>
      <td>${item.observacion}</td>
    `;
    tablaNotas.appendChild(tr);
  });
}

// 7. Prueba controlada de error 404 Not Found
btnError404.addEventListener("click", async () => {
  const res = await consultarPorId("aprendices", "99999");
  if (res.status === 404) {
    mostrarAlerta("404 Not Found: El recurso solicitado no existe en el servidor.", "error");
  }
});

// Inicializar la aplicación
document.addEventListener("DOMContentLoaded", () => {
  cargarAprendices();
  cargarCursos();
  cargarNotas();
  mostrarAlerta("200 OK: Datos cargados desde json-server.");
});

// Navegación por pestañas
const navbarTabs = document.getElementById("navbar-tabs");
const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

navbarTabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".tab-btn");
  if (!btn) return;

  const targetId = btn.dataset.tab;

  tabButtons.forEach((b) => b.classList.remove("activa"));
  btn.classList.add("activa");

  tabPanels.forEach((panel) => {
    panel.classList.toggle("oculto", panel.id !== targetId);
  });
});
// ---------- Sesión: solo administradores ----------
const usuario = requerirSesion();
const rolUsuario = usuario ? String(usuario.rol).toLowerCase() : "";
if (usuario && !["administrador", "admin"].includes(rolUsuario)) {
  location.href = RUTA_HOME;
}

// ---------- Utilidades ----------
const $ = (id) => document.getElementById(id);

let datos = { estudiantes: [], tutores: [], cursos: [] };

// Para buscar sin importar tildes ni mayúsculas
function limpiar(t) {
  return String(t ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function celda(texto) {
  const td = document.createElement("td");
  td.textContent = texto ?? "—";
  return td;
}

// Llena un <tbody> y muestra u oculta el mensaje de "sin resultados"
function pintarTabla(idTbody, idVacio, filas, columnas) {
  const tbody = $(idTbody);
  tbody.innerHTML = "";

  filas.forEach(f => {
    const tr = document.createElement("tr");
    columnas.forEach(col => tr.appendChild(celda(col(f))));
    tbody.appendChild(tr);
  });

  $(idVacio).hidden = filas.length > 0;
}

// ---------- Filtro de materias ----------
function llenarMaterias() {
  const select = $("materia");
  const materias = [...new Set(datos.cursos.map(c => c.materia).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, "es"));

  materias.forEach(m => {
    const opt = document.createElement("option");
    opt.value = m;
    opt.textContent = m;
    select.appendChild(opt);
  });
}

// ---------- Pintar las tres tablas ----------
function pintar() {
  const materia = $("materia").value;
  const texto = limpiar($("q").value.trim());

  // El buscador filtra estudiantes por nombre
  const estudiantes = datos.estudiantes.filter(e => limpiar(e.nombre).includes(texto));

  // La materia filtra tutores y cursos
  const tutores = datos.tutores.filter(t => !materia || t.materias.includes(materia));
  const cursos = datos.cursos.filter(c => !materia || c.materia === materia);

  pintarTabla("tbodyEstudiantes", "vacioEstudiantes", estudiantes,
    [e => e.nombre, e => e.correo, e => e.cedula]);

  pintarTabla("tbodyTutores", "vacioTutores", tutores,
    [t => t.nombre, t => t.correo, t => t.materias.join(", ")]);

  pintarTabla("tbodyCursos", "vacioCursos", cursos,
    [c => c.titulo, c => c.tutor, c => c.materia]);
}

// ---------- Carga ----------
async function cargar() {
  try {
    const res = await fetch(`${API}/admin/resumen`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    datos = await res.json();

    llenarMaterias();
    pintar();
  } catch (err) {
    console.error("Error en el panel:", err);
    ["Estudiantes", "Tutores", "Cursos"].forEach(nombre => {
      $(`tbody${nombre}`).innerHTML = "";
      const vacio = $(`vacio${nombre}`);
      vacio.querySelector("h3").textContent = "No se pudo cargar la información";
      vacio.querySelector("p").textContent = "Verifica que el servidor esté en funcionamiento.";
      vacio.hidden = false;
    });
  }
}

$("materia").addEventListener("change", pintar);
$("q").addEventListener("input", pintar);

if (usuario) cargar();

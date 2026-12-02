// ---------- Sesión: solo tutores ----------
const usuario = requerirSesion();
const idUsuario = usuario ? usuario.id : null;
if (usuario && !["profesor", "tutor"].includes(String(usuario.rol).toLowerCase())) {
  location.href = RUTA_HOME;
}

// ---------- Utilidades ----------
function fecha(f) {
  if (!f) return "—";
  const [y, m, d] = f.substring(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

function celda(texto) {
  const td = document.createElement("td");
  td.textContent = texto;
  return td;
}

// ---------- Carga del perfil ----------
async function cargarPerfil() {
  const tbodyCursos = document.getElementById("tbodyCursos");
  const tbodySesiones = document.getElementById("tbodySesiones");

  try {
   const res = await fetch(`${API}/perfil/profesor/${idUsuario}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const p = await res.json();

    document.getElementById("nombreTutor").textContent = `Panel de ${p.nombre}`;
    document.getElementById("metaTutor").textContent =
      [p.correo, p.especialidad].filter(Boolean).join(" · ");

    tbodyCursos.innerHTML = "";
    tbodySesiones.innerHTML = "";

    if (p.cursos.length === 0) {
      tbodyCursos.innerHTML = `<tr><td colspan="2">Aún no tienes cursos.</td></tr>`;
      tbodySesiones.innerHTML = `<tr><td colspan="2">Aún no tienes sesiones.</td></tr>`;
      return;
    }

    const nombreCurso = c => c.subtitulo ? `${c.subtitulo} (${c.materia})` : c.materia;

    // Mis cursos
    p.cursos.forEach(c => {
      const tr = document.createElement("tr");
      tr.append(celda(nombreCurso(c)), celda(c.estudiantes));
      tbodyCursos.appendChild(tr);
    });

    // Mis sesiones, ordenadas por fecha de inicio
    [...p.cursos]
      .sort((a, b) => a.diaInicio.localeCompare(b.diaInicio))
      .forEach(c => {
        const tr = document.createElement("tr");
        tr.append(
          celda(`${fecha(c.diaInicio)} – ${fecha(c.diaFinalizacion)}`),
          celda(nombreCurso(c))
        );
        tbodySesiones.appendChild(tr);
      });
  } catch (err) {
    console.error("Error en el perfil:", err);
    const msg = `<tr><td colspan="2">No se pudo cargar el perfil.</td></tr>`;
    if (tbodyCursos) tbodyCursos.innerHTML = msg;
    if (tbodySesiones) tbodySesiones.innerHTML = msg;
  }
}

if (usuario) cargarPerfil();    
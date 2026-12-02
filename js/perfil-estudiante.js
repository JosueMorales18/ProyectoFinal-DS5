// ---------- Sesión: solo estudiantes ----------
const usuario = requerirSesion();
if (usuario && String(usuario.rol).toLowerCase() !== "estudiante") {
  location.href = RUTA_HOME;
}
const idUsuario = usuario ? usuario.id : null;

// ---------- Utilidades ----------
function fecha(f) {
  if (!f) return "—";
  const [y, m, d] = f.substring(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

function urlImagen(valor) {
  if (!valor) return null;
  const m = valor.match(/\/d\/([\w-]+)/) || valor.match(/[?&]id=([\w-]+)/);
  if (m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w800`;
  return valor;
}

function nombreModulo(c) {
  return c.subtitulo ? `${c.subtitulo} (${c.materia})` : c.materia;
}

function estadoCurso(c) {
  const hoy = new Date().toISOString().slice(0, 10);
  if (hoy < c.diaInicio.substring(0, 10)) return "Próximo";
  if (hoy > c.diaFinalizacion.substring(0, 10)) return "Finalizado";
  return "En curso";
}

function porcentajeResultado(c) {
  if (!c.puntajeMaximo || c.ultimoPuntaje == null) return null;
  return Math.round((c.ultimoPuntaje / c.puntajeMaximo) * 100);
}

function el(tag, clase, texto) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

// ---------- Avance por materia ----------
// total  = cuántos módulos (filas de curso) tiene la materia
// hechos = en cuántos de ellos el estudiante tiene evaluación
function agruparPorMateria(p) {
  const materias = [...new Set(p.cursos.map(c => c.materia))];
  const idsHechos = new Set(p.cursos.map(c => c.idCurso));
const aprobados = new Set(p.cursos.filter(c => c.aprobado).map(c => c.idCurso));   // nueva

  return materias.map(materia => {
    const modulos = p.modulos
      .filter(m => m.materia === materia)
      .sort((a, b) => a.diaInicio.localeCompare(b.diaInicio));

    const hechos = modulos.filter(m => idsHechos.has(m.idCurso)).length;
    const enCurso = modulos.find(m => idsHechos.has(m.idCurso) && !aprobados.has(m.idCurso));
    const proximo = enCurso || modulos.find(m => !idsHechos.has(m.idCurso)) || null;
    const tutores = [...new Set(p.cursos.filter(c => c.materia === materia).map(c => c.tutor))];

    return {
      materia,
      total: modulos.length,
      hechos,
      proximo,
      tutores,
      imagen: modulos.length ? modulos[0].imagen : null
    };
  });
}

// ---------- Tarjeta de "Mis cursos" (una por materia) ----------
function crearTarjetaMateria(g) {
  const fila = el("div", "my-course");

  const card = el("article", "course");
  const ph = el("div", "ph");
  const src = urlImagen(g.imagen);
  const inicial = g.materia.charAt(0).toUpperCase();
  if (src) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = g.materia;
    img.loading = "lazy";
    img.referrerPolicy = "no-referrer";
    img.onerror = () => { ph.textContent = inicial; };
    ph.appendChild(img);
  } else {
    ph.textContent = inicial;
  }
  card.append(
    ph,
    el("h3", "", g.materia),
    el("p", "", `Tutor: ${g.tutores.join(", ")}`),
    el("p", "meta", `${g.total} ${g.total === 1 ? "módulo" : "módulos"}`)
  );

  const pct = g.total ? Math.round((g.hechos / g.total) * 100) : 0;
  const lado = el("div", "my-course-progress");
  lado.appendChild(el("small", "", `${g.hechos} de ${g.total} módulos · ${pct} %`));

  const barra = el("div", "progress");
  barra.style.setProperty("--value", `${pct}%`);
  barra.setAttribute("role", "progressbar");
  barra.setAttribute("aria-valuenow", pct);
  barra.setAttribute("aria-valuemin", 0);
  barra.setAttribute("aria-valuemax", 100);
  lado.appendChild(barra);

  if (g.proximo) {
    lado.appendChild(el("h3", "", `Próximo módulo: ${g.proximo.subtitulo ?? g.materia}`));
    const btn = el("a", "btn", "Continuar aprendiendo");
    btn.href = `/Perfil-Estudiante/leccion.html?id=${g.proximo.idCurso}`;
    lado.appendChild(btn);
  } else {
    lado.appendChild(el("h3", "", "Completaste todos los módulos"));
  }

  fila.append(card, lado);
  return fila;
}

// ---------- Carga ----------
async function cargarPerfil() {
  const listaCursos = document.getElementById("listaCursos");
  const listaHorario = document.getElementById("listaHorario");
  const listaTerminados = document.getElementById("listaTerminados");
  const listaResultados = document.getElementById("listaResultados");

  //document.getElementById("saludo").textContent = `Hola, ${usuario.nombre ?? ""}`;
  

  try {
    const res = await fetch(`${API}/perfil/estudiante/${idUsuario}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const p = await res.json();

    document.getElementById("saludo").textContent = `Hola, ${p.nombre}`;
    const foto = document.getElementById("fotoEstudiante");
        const srcFoto = urlImagen(p.imagen);
        if (srcFoto) {
        foto.src = srcFoto;
        foto.referrerPolicy = "no-referrer";
        foto.onerror = () => { foto.hidden = true; };
        foto.hidden = false;
        }
    document.getElementById("metaEstudiante").textContent =
      [p.correo, "Tu aprendizaje en un solo lugar."].filter(Boolean).join(" · ");

    listaCursos.innerHTML = "";
    listaHorario.innerHTML = "";
    listaTerminados.innerHTML = "";
    listaResultados.innerHTML = "";

    if (p.cursos.length === 0) {
      listaCursos.appendChild(el("p", "meta", "Aún no tienes cursos. Tu primera evaluación te inscribe en el curso."));
      listaHorario.appendChild(el("p", "meta", "Sin clases por ahora."));
      listaTerminados.appendChild(el("li", "", "Aún no has terminado cursos."));
      listaResultados.appendChild(el("li", "", "Sin resultados todavía."));
      return;
    }

    // Mis cursos: una tarjeta por materia, con su avance
    agruparPorMateria(p).forEach(g => listaCursos.appendChild(crearTarjetaMateria(g)));

    // Horario: un ítem por módulo, ordenado por fecha de inicio
    [...p.cursos]
      .sort((a, b) => a.diaInicio.localeCompare(b.diaInicio))
      .forEach(c => {
        const caja = el("div", "box class-item");
        caja.append(
          el("h3", "", `${c.tutor} · ${nombreModulo(c)}`),
          el("p", "", `${fecha(c.diaInicio)} – ${fecha(c.diaFinalizacion)} · ${estadoCurso(c)}`)
        );
        listaHorario.appendChild(caja);
      });

    // Cursos terminados: módulos con alguna evaluación aprobada
    const terminados = p.cursos.filter(c => c.aprobado);
    if (terminados.length === 0) {
      listaTerminados.appendChild(el("li", "", "Aún no has terminado cursos."));
    } else {
      terminados.forEach(c => listaTerminados.appendChild(el("li", "", `✓ ${nombreModulo(c)}`)));
    }

    // Último resultado de cada módulo
    p.cursos.forEach(c => {
      const pct = porcentajeResultado(c);
      listaResultados.appendChild(el("li", "",
        pct === null ? `${nombreModulo(c)}: sin resultado`
                     : `${nombreModulo(c)}: ${c.ultimoPuntaje}/${c.puntajeMaximo} · ${pct} %`));
    });
  } catch (err) {
    console.error("Error en el perfil:", err);
    listaCursos.innerHTML = "";
    listaCursos.appendChild(el("p", "meta", "No se pudo cargar el perfil."));
  }
}

if (usuario) cargarPerfil();
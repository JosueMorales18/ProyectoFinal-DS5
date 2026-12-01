const idCurso = new URLSearchParams(location.search).get("id");

const el = (id) => document.getElementById(id);

// Convierte un enlace de Drive en una URL que sirve en <img src>
function urlImagen(valor) {
  if (!valor) return null;
  const m = valor.match(/\/d\/([\w-]+)/) || valor.match(/[?&]id=([\w-]+)/);
  if (m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w800`;
  return valor;
}

function mostrarError(mensaje) {
  el("titulo").textContent = "";
  el("meta").textContent = "";
  el("error").hidden = false;
  el("error").querySelector("h3").textContent = mensaje;
}

// Convierte el texto de contenidoDidactico en módulos y lecciones
function leerModulos(texto) {
  if (!texto) return [];
  const modulos = [];
  let actual = null;

  texto.split(/\r?\n/).forEach(linea => {
    const l = linea.trim();
    if (!l) return;

    if (l.startsWith("## ")) {
      actual = { titulo: l.slice(3).trim(), lecciones: [] };
      modulos.push(actual);
      return;
    }

    const m = l.match(/^(\d+)\.\s*(.+)$/);
    if (m) {
      if (!actual) {
        actual = { titulo: "Contenido", lecciones: [] };
        modulos.push(actual);
      }
      actual.lecciones.push({ numero: Number(m[1]), texto: m[2] });
    }
  });

  return modulos;
}

// PENDIENTE: definir de dónde salen las lecciones completadas
async function obtenerCompletadas(usuario, idCurso) {
  return new Set();
}

function pintarQuizzes(quizzes) {
  const cont = el("quizzes");
  cont.innerHTML = "";
  if (!quizzes.length) return;

  const h2 = document.createElement("h2");
  h2.className = "content-title";
  h2.textContent = "Quizzes del curso";

  const sec = document.createElement("section");
  sec.className = "module";
  const ul = document.createElement("ul");
  quizzes.forEach(q => {
    const li = document.createElement("li");
    li.textContent = q.descripcion ? `${q.nombre} — ${q.descripcion}` : q.nombre;
    ul.appendChild(li);
  });
  sec.appendChild(ul);

  cont.append(h2, sec);
}

async function pintarCurso(c, quizzes) {
  document.title = `${c.titulo} | EduCitas`;
  el("titulo").textContent = c.titulo;
  el("crumbCat").textContent = c.categoria ?? "Curso";
  el("about").textContent = c.descripcion ?? "";
  el("tutorNombre").textContent = `Tu tutor/a: ${c.tutor}`;
  el("tutorDesc").textContent = c.categoria ?? "";

  const ph = el("ph");
  const inicial = c.titulo.charAt(0).toUpperCase();
  const src = urlImagen(c.imagen);
  if (src) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = c.titulo;
    img.referrerPolicy = "no-referrer";
    img.onerror = () => { ph.textContent = inicial; };
    ph.appendChild(img);
  } else {
    ph.textContent = inicial;
  }

  // ✓ solo si hay sesión
  const usuario = usuarioActual();
  const completadas = usuario ? await obtenerCompletadas(usuario, c.id) : new Set();

  const modulos = leerModulos(c.contenido);
  const total = modulos.reduce((s, m) => s + m.lecciones.length, 0);

  el("meta").textContent = [
    c.categoria,
    `${total} ${total === 1 ? "lección" : "lecciones"}`,
    quizzes.length ? `${quizzes.length} ${quizzes.length === 1 ? "quiz" : "quizzes"}` : null
  ].filter(Boolean).join(" · ");

  const cont = el("modulos");
  cont.innerHTML = "";

  if (modulos.length === 0) {
    const p = document.createElement("p");
    p.textContent = "El contenido de este curso estará disponible pronto.";
    cont.appendChild(p);
  }

  modulos.forEach(m => {
    const sec = document.createElement("section");
    sec.className = "module";

    const h3 = document.createElement("h3");
    h3.textContent = m.titulo;

    const ul = document.createElement("ul");
    m.lecciones.forEach(l => {
      const li = document.createElement("li");
      const hecha = usuario && completadas.has(l.numero);
      li.textContent = `${hecha ? "✓ " : ""}${l.numero}. ${l.texto}`;
      ul.appendChild(li);
    });

    const small = document.createElement("small");
    small.textContent = `${m.lecciones.length} ${m.lecciones.length === 1 ? "lección" : "lecciones"}`;

    sec.append(h3, ul, small);
    cont.appendChild(sec);
  });

  pintarQuizzes(quizzes);
}

async function cargarCurso() {
  if (!idCurso) return mostrarError("No se indicó qué curso mostrar");

  try {
    const res = await fetch(`${API}/cursos/${encodeURIComponent(idCurso)}`);
    if (res.status === 404) return mostrarError("Este curso no existe");
    if (!res.ok) throw new Error();
    const data = await res.json();
    await pintarCurso(data.curso ?? data, data.quizzes ?? []);
  } catch (err) {
    console.error(err);
    mostrarError("No se pudo cargar el curso");
  }
}

cargarCurso();
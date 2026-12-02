// Solo el número del id: si la URL viene sucia, igual toma el curso correcto
const idCurso = (new URLSearchParams(location.search).get("id") ?? "").match(/^\d+/)?.[0];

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

    const m = l.match(/^(\d+)\s*[.)\-]\s*(.+)$/);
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

// Número de la última lección completada por el usuario en este curso (0 si ninguna)
async function obtenerUltimaLeccion(usuario, idCurso) {
  try {
    const res = await fetch(`${API}/progreso/${usuario.id}/${idCurso}`);
    if (!res.ok) return 0;
    return (await res.json()).leccion ?? 0;
  } catch {
    return 0;
  }
}



// Botón lateral: para estudiantes con sesión lleva a las lecciones
function pintarBoton(c, usuario, ultimaHecha) {
  const btn = el("btnInscribir");
  if (!btn || !usuario) return;
  if (String(usuario.rol).toLowerCase() !== "estudiante") return;

  btn.href = `/Perfil-Estudiante/leccion.html?id=${c.id}`;
  btn.textContent = ultimaHecha > 0 ? "Seguir con el curso" : "Inscribirme";
}

async function pintarCurso(c)  {
  document.title = `${c.titulo} | EduCitas`;
  el("titulo").textContent = c.titulo;
  el("crumbCat").textContent = c.categoria ?? "Curso";
  el("about").textContent = c.descripcion ?? "";
  el("tutorNombre").textContent = `Tu tutor/a: ${c.tutor}`;
  el("tutorDesc").textContent = c.categoria ?? "";

  // Imagen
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

  // Progreso (el ✓ solo aparece con sesión)
  const usuario = usuarioActual();
  const ultimaHecha = usuario ? await obtenerUltimaLeccion(usuario, c.id) : 0;
  const completadas = new Set(Array.from({ length: ultimaHecha }, (_, i) => i + 1));

  pintarBoton(c, usuario, ultimaHecha);

  // Módulos y lecciones
  const modulos = leerModulos(c.contenido);
  const total = modulos.reduce((s, m) => s + m.lecciones.length, 0);

 el("meta").textContent = [
  c.categoria,
  `${modulos.length} ${modulos.length === 1 ? "módulo" : "módulos"}`,
  `${total} ${total === 1 ? "lección" : "lecciones"}`
].filter(Boolean).join(" · ");

  const cont = el("modulos");
  cont.innerHTML = "";

  if (modulos.length === 0) {
    const p = document.createElement("p");
    p.style.whiteSpace = "pre-line";
    p.textContent = c.contenido?.trim()
      ? c.contenido
      : "El contenido de este curso estará disponible pronto.";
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

}

async function cargarCurso() {
  if (!idCurso) return mostrarError("No se indicó qué curso mostrar");

  try {
    const res = await fetch(`${API}/cursos/${idCurso}`);
    if (res.status === 404) return mostrarError("Este curso no existe");
    if (!res.ok) throw new Error();
    const data = await res.json();
    await pintarCurso(data.curso ?? data);
  } catch (err) {
    console.error(err);
    mostrarError("No se pudo cargar el curso");
  }
}

cargarCurso();
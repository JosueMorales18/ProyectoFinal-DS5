const grid = document.getElementById("grid");
const empty = document.getElementById("empty");
const count = document.getElementById("count");
const selMateria = document.getElementById("materia");
const inputQ = document.getElementById("q");

let cursos = [];

async function cargarCursos() {
  try {
    const res = await fetch(`${API}/cursos`);
    if (!res.ok) throw new Error();
    cursos = await res.json();
    llenarMaterias();
    pintar();
  } catch {
    grid.innerHTML = "";
    count.textContent = "";
    empty.hidden = false;
    empty.querySelector("h3").textContent = "No se pudieron cargar los cursos";
    empty.querySelector("p").textContent = "Verifica que el servidor esté en funcionamiento.";
  }
}

function llenarMaterias() {
  const materias = [...new Set(cursos.map(c => c.categoria).filter(Boolean))].sort();
  materias.forEach(m => {
    const opt = document.createElement("option");
    opt.value = m;
    opt.textContent = m;
    selMateria.appendChild(opt);
  });
}

// Convierte un enlace de Drive en una URL que sí funciona en <img src>
function urlImagen(valor) {
  if (!valor) return null;
  const m = valor.match(/\/d\/([\w-]+)/) || valor.match(/[?&]id=([\w-]+)/);
  if (m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w800`;
  return valor; // si no es de Drive, se usa tal cual (ruta normal)
}

function crearTarjeta(c) {
  const a = document.createElement("a");
  a.className = "course";
  a.href = `/Inicio/curso.html?id=${c.id}`;

  const inicial = c.titulo.charAt(0).toUpperCase();
  const ph = document.createElement("div");
  ph.className = "ph";

  const src = urlImagen(c.imagen);
  if (src) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = c.titulo;
    img.loading = "lazy";
    img.referrerPolicy = "no-referrer";
    img.onerror = () => { ph.textContent = inicial; }; // si falla, muestra la letra
    ph.appendChild(img);
  } else {
    ph.textContent = inicial;
  }

  const h3 = document.createElement("h3");
  h3.textContent = c.titulo;

  const tutor = document.createElement("p");
  tutor.textContent = `Tutor: ${c.tutor}`;

  const meta = document.createElement("p");
  meta.className = "meta";
  meta.textContent = [c.categoria, c.subtitulo].filter(Boolean).join(" · ");

  a.append(ph, h3, tutor, meta);
  return a;
}

function pintar() {
  const materia = selMateria.value;
  const texto = inputQ.value.trim().toLowerCase();

  const filtrados = cursos.filter(c =>
    (!materia || c.categoria === materia) &&
    c.titulo.toLowerCase().includes(texto)
  );

  grid.innerHTML = "";
  filtrados.forEach(c => grid.appendChild(crearTarjeta(c)));

  count.textContent = `${filtrados.length} ${filtrados.length === 1 ? "curso" : "cursos"}`;
  empty.hidden = filtrados.length > 0;
}

selMateria.addEventListener("change", pintar);
inputQ.addEventListener("input", pintar);

cargarCursos();
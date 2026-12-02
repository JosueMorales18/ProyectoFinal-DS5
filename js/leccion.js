// ---------- Parámetros y sesión ----------
const params = new URLSearchParams(location.search);
const idCurso = (params.get("id") ?? "").match(/^\d+/)?.[0];
const leccionPedida = Number((params.get("leccion") ?? "").match(/^\d+/)?.[0]) || null;

const $ = (id) => document.getElementById(id);

const usuario = requerirSesion();
const esEstudiante = usuario && String(usuario.rol).toLowerCase() === "estudiante";
if (usuario && !esEstudiante) location.href = RUTA_HOME;

// ---------- Estado ----------
let curso = null;
let modulos = [];
let lecciones = [];     // lista plana de todas las lecciones, en orden
let ultimaHecha = 0;    // número de la última lección completada
let actual = null;      // lección que se está viendo

// ---------- Utilidades ----------
const urlLeccion = (n) => `${location.pathname}?id=${idCurso}&leccion=${n}`;

// Convierte el texto de contenidoDidactico en módulos y lecciones
function leerModulos(texto) {
  if (!texto) return [];
  const lista = [];
  let mod = null;

  texto.split(/\r?\n/).forEach(linea => {
    const l = linea.trim();
    if (!l) return;

    if (l.startsWith("## ")) {
      mod = { titulo: l.slice(3).trim(), lecciones: [] };
      lista.push(mod);
      return;
    }

    const m = l.match(/^(\d+)\s*[.)\-]\s*(.+)$/);
    if (m) {
      if (!mod) {
        mod = { titulo: "Contenido", lecciones: [] };
        lista.push(mod);
      }
      mod.lecciones.push({ numero: Number(m[1]), texto: m[2] });
    }
  });

  return lista;
}

function fallo(mensaje) {
  $("titulo").textContent = "No se pudo mostrar la lección";
  $("meta").textContent = "";
  $("pista").textContent = mensaje;
  document.querySelector(".lesson-actions").hidden = true;
}

// ---------- Pintado ----------
function pintarEncabezado() {
  document.title = `Lección ${actual.numero} | EduCitas`;

  const crumb = $("crumbCurso");
  crumb.textContent = curso.subtitulo ? `${curso.titulo} · ${curso.subtitulo}` : curso.titulo;
  crumb.href = `/Inicio/curso.html?id=${idCurso}`;

  $("titulo").textContent = `Lección ${actual.numero} · ${actual.texto}`;
  $("meta").textContent = [actual.moduloTitulo, curso.subtitulo].filter(Boolean).join(" · ");
}

function pintarProgreso() {
  const total = lecciones.length;
  const hechas = Math.min(ultimaHecha, total);
  const pct = total ? Math.round((hechas / total) * 100) : 0;

  $("progresoTexto").textContent = `${hechas} de ${total} lecciones · ${pct} %`;
  $("barra").style.setProperty("--value", `${pct}%`);
  $("barra").setAttribute("aria-valuenow", pct);
}

function pintarMenu() {
  const cont = $("menuModulos");
  cont.innerHTML = "";

  modulos.forEach(m => {
    const sec = document.createElement("section");
    sec.className = "lesson-module";

    const h3 = document.createElement("h3");
    h3.textContent = m.titulo;

    const ul = document.createElement("ul");
    m.lecciones.forEach(l => {
      const li = document.createElement("li");
      const texto = `${l.numero <= ultimaHecha ? "✓" : "○"} ${l.texto}`;

      if (l.numero <= ultimaHecha + 1) {
        // Completada, o la siguiente por hacer: se puede abrir
        const a = document.createElement("a");
        a.href = urlLeccion(l.numero);
        a.textContent = texto;
        li.appendChild(a);
      } else {
        // Todavía bloqueada
        li.textContent = texto;
        li.title = "Completa la lección anterior para desbloquearla";
      }

      if (l.numero === actual.numero) {
        li.classList.add("active");
        li.setAttribute("aria-current", "step");
      }
      ul.appendChild(li);
    });

    sec.append(h3, ul);
    cont.appendChild(sec);
  });
}

function pintarVisor() {
  const visor = $("visor");
  visor.innerHTML = "";

  if (curso.tienePdf) {
    const frame = document.createElement("iframe");
    frame.src = `${API}/cursos/${idCurso}/modulo`;
    frame.title = `Material de ${curso.titulo}`;
    frame.style.cssText = "width:100%;height:100%;border:0;min-height:480px;";
    visor.appendChild(frame);

    $("btnDescargar").href = `${API}/cursos/${idCurso}/modulo?descargar=true`;
    $("barraDescarga").hidden = false;
  } else {
    const p = document.createElement("p");
    p.textContent = "El material de esta lección estará disponible pronto.";
    visor.appendChild(p);
    $("barraDescarga").hidden = true;
  }
}

function pintarBotones() {
  const i = lecciones.findIndex(l => l.numero === actual.numero);
  const anterior = lecciones[i - 1];
  const siguiente = lecciones[i + 1];
  const completada = actual.numero <= ultimaHecha;

  // Anterior
  const bAnt = $("btnAnterior");
  bAnt.hidden = !anterior;
  if (anterior) bAnt.href = urlLeccion(anterior.numero);

  // Siguiente: solo se activa si esta lección ya está completada
  const bSig = $("btnSiguiente");
  bSig.hidden = !siguiente;
  if (siguiente) {
    if (completada) {
      bSig.href = urlLeccion(siguiente.numero);
      bSig.removeAttribute("aria-disabled");
    } else {
      bSig.removeAttribute("href");
      bSig.setAttribute("aria-disabled", "true");
    }
  }

  // Marcar como completada
  const bC = $("btnCompletar");
  bC.disabled = completada;
  bC.textContent = completada ? "Lección completada ✓" : "Marcar como completada";

  // Evaluación
  $("btnEvaluacion").href = `/Perfil-Estudiante/evaluacion.html?id=${idCurso}`;

  // Mensaje de ayuda
  $("pista").textContent = !completada
    ? "Marca la lección como completada para continuar con la siguiente."
    : siguiente
      ? `Continúa con la lección ${siguiente.numero} o comprueba lo aprendido en el quiz.`
      : "Terminaste todas las lecciones. Comprueba lo aprendido con la evaluación.";
//const todasHechas = ultimaHecha >= lecciones[lecciones.length - 1].numero;
//const bEv = $("btnEvaluacion");
//if (todasHechas) bEv.removeAttribute("aria-disabled");
//else bEv.setAttribute("aria-disabled", "true");
}

function pintarTodo() {
  pintarProgreso();
  pintarMenu();
  pintarBotones();
}

// ---------- Guardar avance ----------
async function marcarCompletada() {
  const btn = $("btnCompletar");
  btn.disabled = true;

  try {
    const res = await fetch(`${API}/progreso`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idUsuario: usuario.id,
        idCurso: Number(idCurso),
        leccion: actual.numero
      })
    });
    if (!res.ok) throw new Error();

    const data = await res.json();
    ultimaHecha = data.leccion;
    pintarTodo();
  } catch {
    btn.disabled = false;
    $("pista").textContent = "No se pudo guardar tu avance. Intenta de nuevo.";
  }
}

// ---------- Carga ----------
async function iniciar() {
  if (!idCurso) return fallo("No se indicó qué curso mostrar.");

  try {
    const [rc, rp] = await Promise.all([
      fetch(`${API}/cursos/${idCurso}`),
      fetch(`${API}/progreso/${usuario.id}/${idCurso}`)
    ]);

    if (rc.status === 404) return fallo("Este curso no existe.");
    if (!rc.ok || !rp.ok) throw new Error();

    const data = await rc.json();
    curso = data.curso ?? data;
    ultimaHecha = (await rp.json()).leccion ?? 0;

    modulos = leerModulos(curso.contenido);
    lecciones = modulos.flatMap(m =>
      m.lecciones.map(l => ({ ...l, moduloTitulo: m.titulo })));

    if (lecciones.length === 0) return fallo("Este curso aún no tiene lecciones.");

    // Qué lección mostrar: la pedida en la URL si ya está desbloqueada;
    // si no, la que toca (la siguiente a la última completada)
    const permitidas = lecciones.filter(l => l.numero <= ultimaHecha + 1);
    const porDefecto = permitidas[permitidas.length - 1] ?? lecciones[0];
    actual = permitidas.find(l => l.numero === leccionPedida) ?? porDefecto;

    pintarEncabezado();
    pintarVisor();
    pintarTodo();
    $("btnCompletar").addEventListener("click", marcarCompletada);
  } catch (err) {
    console.error(err);
    fallo("No se pudo cargar la lección. Verifica que el servidor esté en funcionamiento.");
  }
}

if (esEstudiante) iniciar();
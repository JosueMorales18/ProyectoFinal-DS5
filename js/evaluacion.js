const params = new URLSearchParams(location.search);
const idCurso = (params.get("id") ?? "").match(/^\d+/)?.[0];

const $ = (id) => document.getElementById(id);

// Solo estudiantes con sesión
const usuario = requerirSesion();
const esEstudiante = usuario && String(usuario.rol).toLowerCase() === "estudiante";
if (usuario && !esEstudiante) location.href = RUTA_HOME;

let preguntas = [];
let respuestas = {};     // idPregunta -> índice de la opción elegida
let actual = 0;
let nombreCurso = "";

function fallo(texto) {
  $("formQuiz").hidden = true;
  $("meta").textContent = "";
  $("mensaje").textContent = texto;
  $("mensaje").hidden = false;
}

function mostrarPregunta() {
  const p = preguntas[actual];
  const total = preguntas.length;

  $("contador").textContent = `Pregunta ${actual + 1} de ${total}`;

  const barra = $("barra");
  barra.style.setProperty("--value", `${Math.round(((actual + 1) / total) * 100)}%`);
  barra.setAttribute("aria-valuenow", actual + 1);
  barra.setAttribute("aria-valuemax", total);

  $("enunciado").textContent = p.enunciado;

  const cont = $("opciones");
  cont.querySelectorAll("label").forEach(l => l.remove());

  p.opciones.forEach((texto, i) => {
    const label = document.createElement("label");
    label.className = "quiz-option";

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "respuesta";
    input.value = i;
    input.checked = respuestas[p.id] === i;
    input.addEventListener("change", () => {
      respuestas[p.id] = i;
      $("siguiente").disabled = false;
    });

    label.append(input, document.createTextNode(` ${texto}`));
    cont.appendChild(label);
  });

  const btn = $("siguiente");
  btn.textContent = actual === total - 1 ? "Finalizar" : "Siguiente";
  btn.disabled = respuestas[p.id] === undefined;
}

async function enviar() {
  const btn = $("siguiente");
  btn.disabled = true;
  btn.textContent = "Enviando…";

  try {
    const res = await fetch(`${API}/evaluacion/${idCurso}/enviar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idUsuario: usuario.id,
        respuestas: preguntas.map(p => ({
          idPregunta: p.id,
          indice: respuestas[p.id] ?? -1
        }))
      })
    });
    if (!res.ok) throw new Error();

    const resultado = await res.json();
    sessionStorage.setItem("resultado", JSON.stringify({
      ...resultado,
      idCurso: Number(idCurso),
      curso: nombreCurso
    }));
    location.href = `/Perfil-Estudiante/resultado.html?id=${idCurso}`;
  } catch {
    btn.disabled = false;
    btn.textContent = "Finalizar";
    $("mensaje").textContent = "No se pudo enviar la evaluación. Intenta de nuevo.";
    $("mensaje").hidden = false;
  }
}

async function iniciar() {
  if (!idCurso) return fallo("No se indicó qué curso evaluar.");
if (intentosUsados(usuario.id, idCurso) >= MAX_INTENTOS) {
  const resultado = await res.json();
const intento = registrarIntento(usuario.id, idCurso);
sessionStorage.setItem("resultado", JSON.stringify({
  ...resultado,
  idCurso: Number(idCurso),
  curso: nombreCurso,
  intento
}));
location.href = `/Perfil-Estudiante/resultado.html?id=${idCurso}`;
  return;
}
  try {
    const res = await fetch(`${API}/evaluacion/${idCurso}`);
    if (res.status === 404) return fallo("Este curso no existe.");
    if (!res.ok) throw new Error();

    const data = await res.json();
    preguntas = data.preguntas;
    if (preguntas.length === 0) return fallo("Este curso aún no tiene preguntas.");

    nombreCurso = data.subtitulo ? `${data.curso} · ${data.subtitulo}` : data.curso;
    document.title = `Evaluación · ${data.curso} | EduCitas`;
    $("crumbCurso").textContent = data.curso;
    $("crumbCurso").href = `/Inicio/curso.html?id=${idCurso}`;
    $("meta").textContent = `${nombreCurso} · Selecciona una respuesta por pregunta.`;

    $("formQuiz").addEventListener("submit", (e) => {
      e.preventDefault();
      if (actual < preguntas.length - 1) {
        actual++;
        mostrarPregunta();
      } else {
        enviar();
      }
    });

    mostrarPregunta();
  } catch (err) {
    console.error(err);
    fallo("No se pudo cargar la evaluación. Verifica que el servidor esté en funcionamiento.");
  }
}

if (esEstudiante) iniciar();
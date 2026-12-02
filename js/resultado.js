// ---------- Sesión: solo estudiantes ----------
const usuario = requerirSesion();
if (usuario && String(usuario.rol).toLowerCase() !== "estudiante") {
  location.href = RUTA_HOME;
}
const idUsuario = usuario ? usuario.id : null;

// ---------- Configuración ----------
const MINIMO_APROBAR = 60; // % mínimo, solo se usa si la API no dice si aprobó
const RUTA_LECCION = "/Perfil-Estudiante/leccion.html";
const RUTA_EVALUACION = "/Perfil-Estudiante/evaluacion.html";

// ---------- Utilidades ----------
function porId(id) {
  return document.getElementById(id);
}

function el(tag, clase, texto) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function leerJSON(almacen, clave) {
  try {
    return JSON.parse(almacen.getItem(clave) || "null");
  } catch {
    return null;
  }
}

// ---------- Adaptador ----------
// Lee lo que dejó evaluacion.js en sessionStorage["resultado"] (la respuesta de la API).
// Acepta varios nombres de campo por si la API usa otros.
function leerResultado(bruto) {
  const obtenido = num(bruto.puntajeObtenido ?? bruto.obtenido ?? bruto.puntaje ?? bruto.aciertos);
  const total = num(bruto.puntajeTotal ?? bruto.puntajeMaximo ?? bruto.total ?? bruto.totalPreguntas);

  const porcentaje = bruto.porcentaje !== undefined
    ? Math.round(num(bruto.porcentaje))
    : total > 0 ? Math.round((obtenido / total) * 100) : 0;

  const aprobadoApi = bruto.aprobado ?? bruto.estadoAprobado;
  const aprobado = typeof aprobadoApi === "boolean" ? aprobadoApi : porcentaje >= MINIMO_APROBAR;

  const lista = bruto.detalle ?? bruto.preguntas ?? bruto.retroalimentacion ?? bruto.resultados ?? [];
  const detalle = lista.map((d, i) => ({
    numero: i + 1,
    enunciado: d.enunciado ?? d.pregunta ?? "",
    correcta: Boolean(d.correcta ?? d.esCorrecta ?? d.acerto),
    elegida: d.elegida ?? d.respuestaElegida ?? d.respuestaUsuario ?? null,
    respuesta: d.respuestaCorrecta ?? d.respuesta ?? null
  }));

  return {
  idCurso: Number(bruto.idCurso),
  curso: bruto.curso ?? "",
  obtenido,
  total,
  porcentaje,
  aprobado,
  intentosUsados: num(bruto.intentosUsados),
  maxIntentos: num(bruto.maxIntentos) || 1,
  detalle
};
}

function mensajeFinal(aprobado, restantes) {
  if (aprobado) {
    return {
      titulo: "¡Felicidades, aprobaste!",
      texto: "Demostraste que dominas este módulo. ¡Sigue así!"
    };
  }
  if (restantes > 0) {
    return {
      titulo: "No te desanimes",
      texto: `Aún tienes ${restantes} ${restantes === 1 ? "intento" : "intentos"} más. ` +
             "Revisa las preguntas incorrectas y vuelve a intentarlo: tú puedes lograrlo."
    };
  } 
  return {
    titulo: "Agotaste tus intentos",
    texto: "No tienes otro intento, pero cada paso cuenta. Repasa la lección con calma " +
           "y sigue adelante: lo importante es no rendirse."
  };
}

// ---------- Pintar el resultado ----------
function mostrar(r) {
const usados = r.intentosUsados;
const restantes = Math.max(0, r.maxIntentos - usados);

  porId("crumb").textContent = `Quiz / ${r.curso} / Resultado`;
  porId("metaCurso").textContent = r.curso;
   
  porId("puntaje").textContent = r.total > 0 ? `${r.obtenido} de ${r.total}` : `${r.porcentaje} %`;
  porId("estado").textContent = `${r.porcentaje} % · ${r.aprobado ? "Aprobado" : "No aprobado"}`;

  const msg = mensajeFinal(r.aprobado, restantes);
  porId("mensajeTitulo").textContent = msg.titulo;
  porId("mensajeTexto").textContent = msg.texto;
porId("intentosInfo").textContent = `Intento ${Math.min(usados, r.maxIntentos)} de ${r.maxIntentos}`;

   // Retroalimentación por pregunta
  const lista = porId("listaFeedback");
  lista.innerHTML = "";
  r.detalle.forEach(d => {
    const li = el("li", d.correcta ? "feedback-item" : "feedback-item is-wrong");
    li.appendChild(el("h3", "", `${d.numero}. ${d.enunciado}`));

    let texto;
    if (d.correcta) {
      texto = `Correcta · ${d.respuesta ?? d.elegida ?? ""}`;
    } else if (d.elegida === null || d.elegida === "") {
      texto = `Sin responder · Respuesta correcta: ${d.respuesta ?? "—"}.`;
    } else {
      texto = `Incorrecta · Elegiste “${d.elegida}”. Respuesta correcta: ${d.respuesta ?? "—"}.`;
    }
    li.appendChild(el("p", "", texto));
    lista.appendChild(li);
  });

  // Reintentar: solo si no aprobó y le quedan intentos
  const btnReintentar = porId("btnReintentar");
  btnReintentar.hidden = !(!r.aprobado && restantes > 0);
  btnReintentar.href = `${RUTA_EVALUACION}?id=${r.idCurso}`;

  // Si aprobó va a los cursos; si no, vuelve a la lección
  const btnLeccion = porId("btnLeccion");
  if (r.aprobado) {
    btnLeccion.textContent = "Volver a cursos";
    btnLeccion.href = RUTA_HOME;                      // /Inicio/cursos.html
  } else {
    btnLeccion.textContent = "Volver a la lección";
    btnLeccion.href = `${RUTA_LECCION}?id=${r.idCurso}`;
  }
}

function mostrarError(texto, idCurso) {
  porId("metaCurso").textContent = "";
  porId("puntaje").textContent = "—";
  porId("estado").textContent = "";
  porId("mensajeTitulo").textContent = "No se pudo mostrar el resultado";
  porId("mensajeTexto").textContent = texto;
  porId("intentosInfo").textContent = "";
  porId("listaFeedback").innerHTML = "";
  porId("btnReintentar").hidden = true;
  if (idCurso) porId("btnLeccion").href = `${RUTA_LECCION}?id=${idCurso}`;
}

// ---------- Flujo principal ----------
function iniciar() {
  const params = new URLSearchParams(location.search);
  const idCursoUrl = Number((params.get("id") ?? "").match(/^\d+/)?.[0]) || 0;

  const bruto = leerJSON(sessionStorage, "resultado");
  if (!bruto || (idCursoUrl && Number(bruto.idCurso) !== idCursoUrl)) {
    mostrarError("No hay un resultado para mostrar. Realiza primero la evaluación.", idCursoUrl);
    return;
  }

  mostrar(leerResultado(bruto));
}

if (usuario) iniciar();

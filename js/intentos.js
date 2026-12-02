const MAX_INTENTOS = 2;

function claveIntentos(idUsuario, idCurso) {
  return `intentos:${idUsuario}:${idCurso}`;
}

function intentosUsados(idUsuario, idCurso) {
  try {
    return Number(localStorage.getItem(claveIntentos(idUsuario, idCurso))) || 0;
  } catch {
    return 0;
  }
}

function registrarIntento(idUsuario, idCurso) {
  const n = intentosUsados(idUsuario, idCurso) + 1;
  try {
    localStorage.setItem(claveIntentos(idUsuario, idCurso), String(n));
  } catch { /* sin almacenamiento disponible */ }
  return n;
}
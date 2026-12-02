const API = "http://localhost:5000/api";

// Ajusta estas rutas a cómo Node sirve tus páginas
// (pruébalas pegándolas en el navegador, con http://localhost:3000 delante)
const RUTA_LOGIN = "/Inicio/login.html";
const RUTA_HOME  = "/Inicio/cursos.html";
const RUTA_ADMIN = "/Perfil-Administrador/administracion.html"; // pon aquí tu página real del administrador


// ---------- Sesión ----------
function usuarioActual() {
  return JSON.parse(sessionStorage.getItem("usuario") || "null");
}

function rolDe(u) {
  return String(u?.rol ?? u?.Rol ?? "").toLowerCase();
}

function cerrarSesion() {
  sessionStorage.removeItem("usuario");
  location.href = RUTA_LOGIN;
}

// Llamar a esta función en las páginas que requieren sesión (ej. home.html)
function requerirSesion() {
  const u = usuarioActual();
  if (!u) {
    location.href = RUTA_LOGIN;
    return null;
  }
  return u;
}

// Para páginas restringidas a ciertos roles. Ejemplo: requerirRol("administrador");
function requerirRol(...roles) {
  const u = usuarioActual();
  if (!u || !roles.includes(rolDe(u))) {
    location.href = RUTA_LOGIN;
    return null;
  }
  return u;
}


// ---------- Login ----------
async function login(correo, password) {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ correo, password })
  });

  if (res.status === 401) throw new Error("Correo o contraseña incorrectos");
  if (!res.ok) throw new Error("Error del servidor. Intenta de nuevo.");

  const usuario = await res.json();
  sessionStorage.setItem("usuario", JSON.stringify(usuario));
  return usuario;
}


// ---------- Formulario de login (solo si existe en la página) ----------
const form = document.getElementById("formLogin");
const mensajeError = document.getElementById("mensajeError");

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    mensajeError.style.display = "none";

    const correo = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
      const u = await login(correo, password);
      // El administrador va a su panel; los demás a la lista de cursos
      location.href = rolDe(u) === "administrador" ? RUTA_ADMIN : RUTA_HOME;
    } catch (err) {
      mensajeError.textContent =
        err instanceof TypeError ? "No se pudo conectar con el servidor." : err.message;
      mensajeError.style.display = "block";
    }
  });
}


// ---------- Botón "Log in / Cerrar sesión" ----------
// Rol -> página de perfil (las rutas respetan mayúsculas de tus carpetas)
const PERFILES = {
  estudiante: "/Perfil-Estudiante/perfil-estudiante.html",
  profesor:   "/Perfil-Tutor/perfil-tutor.html",
  administrador: "/Perfil-Administrador/administracion.html"
};

// ---------- Botones "Perfil" y "Log in / Cerrar sesión" ----------
function actualizarBotonAuth() {
  const btn = document.getElementById("btnAuth");
  const btnPerfil = document.getElementById("btnPerfil");
  if (!btn) return;

  const u = usuarioActual();

  if (u) {
    // Perfil según el rol
    if (btnPerfil) {
      const destino = PERFILES[rolDe(u)];
      btnPerfil.hidden = !destino;
      if (destino) btnPerfil.href = destino;
    }

    btn.textContent = "Cerrar sesión";
    btn.href = "#";
    btn.onclick = (e) => {
      e.preventDefault();
      cerrarSesion();
    };
  } else {
    if (btnPerfil) btnPerfil.hidden = true;

    btn.textContent = "Log in / Sign up";
    btn.href = RUTA_LOGIN;
    btn.onclick = null;
  }
}

document.addEventListener("DOMContentLoaded", actualizarBotonAuth);

const API = "http://localhost:5000/api";

// Ajusta estas dos rutas a cómo Node sirve tus páginas
// (pruébalas pegándolas en el navegador, con http://localhost:3000 delante)
const RUTA_LOGIN = "/Inicio/login.html";
const RUTA_HOME  = "/Inicio/cursos.html";

// ---------- Sesión ----------
function usuarioActual() {
  return JSON.parse(sessionStorage.getItem("usuario") || "null");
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
      await login(correo, password);
      location.href = RUTA_HOME;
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
  profesor:   "/Perfil-Tutor/perfil-tutor.html"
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
      const rol = String(u.rol ?? u.Rol ?? "").toLowerCase();
      const destino = PERFILES[rol];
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

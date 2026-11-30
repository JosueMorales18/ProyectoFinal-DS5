# Guía de instalación: Proyecto Final DSV

Plataforma de cursos en línea con backend Node.js (Express) y base de datos SQL Server, todo en contenedores Docker.

Con esta guía cualquier integrante del equipo puede levantar el proyecto completo en su PC con un solo comando. No hace falta instalar Node.js ni SQL Server.

---

## 1. Requisitos

| Herramienta | Para qué sirve |
|---|---|
| Git | Clonar el repositorio |
| Docker Desktop | Ejecutar los contenedores |
| WSL 2 (solo Windows) | Motor que usa Docker Desktop |
| Ubuntu (opcional) | Distribución de WSL. Si ya la tienes instalada desde Microsoft Store, está bien; no es obligatoria |

Recomendado: al menos 8 GB de RAM (SQL Server necesita mínimo 2 GB para el contenedor).

---

## 2. Instalar las herramientas (solo la primera vez)

### Windows

1. **Instalar WSL 2.** Abre PowerShell como administrador y ejecuta:
   ```powershell
   wsl --install
   ```
   Reinicia el PC cuando lo pida.

2. **Instalar Docker Desktop** desde la página oficial de Docker. Deja marcada la opción **Use WSL 2 instead of Hyper-V**.

3. **Abrir Docker Desktop** y esperar a que aparezca *Engine running*.

4. **Verificar** en una terminal:
   ```bash
   docker --version
   docker compose version
   git --version
   ```

5. Si Docker pide virtualización, actívala en la BIOS (Intel VT-x o AMD SVM).

### Mac

Instalar Docker Desktop y Git.

### Linux

Instalar Docker Engine, el plugin de Docker Compose y Git.

---

## 3. Clonar el proyecto

```bash
git clone <URL-DEL-REPOSITORIO>
cd ProyectoFinal-DSV
```

---

## 4. Crear el archivo `.env`

El archivo `.env` guarda la contraseña de la base de datos y **no se sube a Git**. Cada persona crea el suyo a partir del ejemplo:

```bash
# Windows (CMD o PowerShell)
copy .env.example .env

# Mac / Linux / Ubuntu
cp .env.example .env
```

Abre `.env` y cambia la contraseña. Contenido esperado:

```env
DB_HOST=db
DB_PORT=1433
DB_USER=sa
DB_PASSWORD=Cursos2026!Segura
DB_NAME=plataforma_cursos
```

Reglas importantes:

- `DB_HOST` debe ser `db` (el nombre del servicio en `docker-compose.yml`), **no** `localhost`.
- `DB_NAME` debe ser `plataforma_cursos`.
- La contraseña necesita mínimo 8 caracteres con mayúscula, minúscula, número y símbolo.
- Sin comillas, sin espacios alrededor del `=`, y evita el símbolo `$`.

---

## 5. Levantar el proyecto

```bash
docker compose up -d --build
```

La primera vez tarda unos minutos porque descarga las imágenes. Esto es lo que ocurre:

1. Se inicia **`servidor_sqlserver`** (la base de datos) y espera a estar `healthy`.
2. **`db-init`** crea la base `plataforma_cursos`, sus 9 tablas y los datos de prueba. Después termina (queda en `Exited (0)`, es normal).
3. Se inicia **`servidor_node`** (el backend), que sirve las páginas y la API.

---

## 6. Verificar que funciona

```bash
docker compose ps -a
```

Debes ver:

| Contenedor | Estado esperado |
|---|---|
| `servidor_sqlserver` | `Up ... (healthy)` |
| `proyectofinal-dsv-db-init-1` | `Exited (0)` |
| `servidor_node` | `Up` |

Abre en el navegador:

- **Página principal:** http://localhost:3000
- **Prueba de conexión a la base** (si la ruta está activa): http://localhost:3000/api/prueba

Para confirmar que los datos se cargaron:

```bash
docker exec servidor_sqlserver /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "TU_PASSWORD" -C -d plataforma_cursos -Q "SELECT 'usuarios' t, COUNT(*) n FROM usuarios UNION ALL SELECT 'curso', COUNT(*) FROM curso UNION ALL SELECT 'evaluaciones', COUNT(*) FROM evaluaciones"
```

Deben salir 15 usuarios, 10 cursos y 15 evaluaciones.

---

## 7. Comandos del día a día

Siempre desde la carpeta del proyecto (donde está `docker-compose.yml`).

| Acción | Comando |
|---|---|
| Encender todo | `docker compose up -d` |
| Encender reconstruyendo | `docker compose up -d --build` |
| Apagar sin borrar contenedores | `docker compose stop` |
| Encender tras `stop` | `docker compose start` |
| Apagar y eliminar contenedores | `docker compose down` |
| Reiniciar solo el backend | `docker restart servidor_node` |
| Ver estado | `docker compose ps -a` |
| Ver logs del backend | `docker logs --since 2m servidor_node` |
| Ver logs de la inicialización de la BD | `docker compose logs db-init` |

> **Cuidado:** `docker compose down -v` borra el volumen y **todos los datos de la base**. Al volver a levantar, `db-init` la recrea desde los scripts.

---

## 8. Después de hacer `git pull`

| Qué cambió | Qué hacer |
|---|---|
| Solo código (`.js`, `.html`, `.css`) | `docker restart servidor_node` |
| `package.json` (nueva dependencia) | `docker compose up -d --build --renew-anon-volumes` |
| `base_de_datos.sql` o `datos.sql` | `docker compose down -v` y luego `docker compose up -d` |
| `docker-compose.yml` o `Dockerfile` | `docker compose up -d --build` |

---

## 9. Estructura del proyecto

```
ProyectoFinal-DSV/
├── BD/
│   └── scripts/
│       ├── base_de_datos.sql   # estructura (9 tablas)
│       └── datos.sql           # datos de prueba
├── pages/                      # páginas HTML (inicio.html y demás)
├── css/
├── js/
├── data/
├── src/
│   ├── server.js               # servidor Express
│   └── db.js                   # conexión a SQL Server
├── .env                        # NO se sube a Git
├── .env.example                # plantilla del .env
├── Dockerfile
├── docker-compose.yml
└── package.json
```

---

## 10. Solución de problemas

| Problema | Causa y solución |
|---|---|
| `Login failed for user 'sa'` / contenedor `unhealthy` | La contraseña del `.env` no coincide con la guardada en el volumen. Ejecuta `docker compose down -v` y `docker compose up -d` |
| `db-init ... exit 1` | Revisa `docker compose logs db-init`. Busca la línea `Msg ...` con su número de línea |
| `Invalid filename` en `db-init` | El nombre o la ruta del `.sql` no coincide. En Windows, activa *Mostrar extensiones de nombre de archivo* y confirma que el archivo se llama `base_de_datos.sql` |
| `Cannot find package '...'` | Falta instalar dependencias en el contenedor: `docker compose up -d --build --renew-anon-volumes` |
| `ERR_EMPTY_RESPONSE` en el navegador | El backend está caído o reiniciándose. Mira `docker logs --since 2m servidor_node` |
| Cambié el código y no se refleja | En Windows, `--watch` a veces no detecta cambios: `docker restart servidor_node` |
| Puerto 3000 o 1433 ocupado | Cierra el programa que lo usa, o cambia el mapeo de puertos en `docker-compose.yml` |
| `dependency failed to start: ... no healthcheck configured` | Es un contenedor viejo: `docker compose down` y `docker compose up -d` |
| Docker no inicia (virtualización) | Activa VT-x / SVM en la BIOS |
| Tildes o ñ se ven mal en la base | Guarda los `.sql` en UTF-8 |

---

## 11. Conectarse a la base con una herramienta gráfica

Con Azure Data Studio, SSMS o DBeaver:

| Campo | Valor |
|---|---|
| Servidor | `localhost,1433` |
| Usuario | `sa` |
| Contraseña | la de tu `.env` |
| Base de datos | `plataforma_cursos` |
| Trust server certificate | Activado |

---

## 12. Buenas prácticas para el equipo

- Nunca subir `.env` a Git. Debe estar en `.gitignore` junto con `node_modules/`.
- Subir siempre `package.json` y `package-lock.json`.
- Avisar al equipo cuando se agregue una dependencia o se cambie un script `.sql`.
- Guardar siempre los archivos (`Ctrl + S`) antes de reiniciar el contenedor.
- Las contraseñas de los datos de prueba están en texto simple. Cuando se implemente el login, deben guardarse con `bcrypt`.

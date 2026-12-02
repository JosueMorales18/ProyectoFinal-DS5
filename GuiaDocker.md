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

## 2. busca en store microsoft ubuntu y descargalo con ya ternerlo lo tienes 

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
# ejemplo
```env
DB_HOST=db
DB_PORT=1433
DB_USER=sa
DB_PASSWORD=Cursos2026!Segura
DB_NAME=plataforma_cursos
```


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
- **Prueba de conexión a la base** (si la ruta está activa): #no implementado solo ejemplo http://localhost:3000/api/prueba  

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


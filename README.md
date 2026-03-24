# Gestión de tareas (CRUD)

Aplicación web para administrar tareas con **Node.js**, **Express** y **SQLite3**. Incluye interfaz en el navegador con estilos propios y una API REST para crear, leer, actualizar y eliminar tareas.

## Requisitos

- [Node.js](https://nodejs.org/) 18 o superior (recomendado LTS)
- npm (incluido con Node.js)

En Windows, `sqlite3` puede necesitar herramientas de compilación nativas. Si `npm install` falla al compilar, instala [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) con la carga de trabajo “Desarrollo de escritorio con C++” y vuelve a ejecutar `npm install`. Alternativa: usar Node desde la misma arquitectura (64 bits) que las dependencias precompiladas del paquete.

## Instalación

1. Clona o descarga el proyecto y entra en la carpeta del repositorio (por ejemplo `crud2`):

   ```bash
   cd crud2
   ```

2. Instala dependencias:

   ```bash
   npm install
   ```

## Uso

Arranca el servidor:

```bash
npm start
```

Opcionalmente, con recarga automática al cambiar archivos (Node 18+):

```bash
npm run dev
```

Abre el navegador en **http://localhost:3000**.

Para usar otro puerto:

```bash
set PORT=4000
npm start
```

En PowerShell:

```powershell
$env:PORT=4000; npm start
```

La base de datos se crea automáticamente en el archivo `tareas.db` en la raíz del proyecto.

## API REST

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/tareas` | Lista todas las tareas |
| `GET` | `/api/tareas/:id` | Una tarea por ID |
| `POST` | `/api/tareas` | Crea una tarea (JSON: `titulo`, opcional `descripcion`, `completada`) |
| `PUT` | `/api/tareas/:id` | Actualiza una tarea (mismo cuerpo que POST) |
| `DELETE` | `/api/tareas/:id` | Elimina una tarea |

Ejemplo con `curl` (crear tarea):

```bash
curl -X POST http://localhost:3000/api/tareas -H "Content-Type: application/json" -d "{\"titulo\":\"Comprar pan\",\"descripcion\":\"Integral\"}"
```

## Estructura del proyecto

- `app.js` — Servidor Express y rutas de la API
- `database.js` — Conexión SQLite y utilidades
- `public/` — `index.html`, `styles.css`, `app.js` (interfaz)
- `tareas.db` — Base de datos (generada al iniciar; puedes añadirla a `.gitignore` si versionas el código)

## Licencia

MIT

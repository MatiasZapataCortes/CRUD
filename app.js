const path = require("path");
const express = require("express");
const {
  openDatabase,
  run,
  all,
  get,
  initSchema,
} = require("./database");

const PORT = process.env.PORT || 3000;
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

let db;

async function ensureDb() {
  if (!db) {
    db = await openDatabase();
    await initSchema(db);
  }
  return db;
}

function rowToTask(row) {
  if (!row) return null;
  return {
    id: row.id,
    titulo: row.titulo,
    descripcion: row.descripcion ?? "",
    completada: Boolean(row.completada),
    creada_en: row.creada_en,
  };
}

app.get("/api/tareas", async (req, res) => {
  try {
    const database = await ensureDb();
    const rows = await all(
      database,
      "SELECT id, titulo, descripcion, completada, creada_en FROM tareas ORDER BY completada ASC, id DESC"
    );
    res.json(rows.map(rowToTask));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "No se pudieron listar las tareas." });
  }
});

app.get("/api/tareas/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: "ID inválido." });
    }
    const database = await ensureDb();
    const row = await get(
      database,
      "SELECT id, titulo, descripcion, completada, creada_en FROM tareas WHERE id = ?",
      [id]
    );
    if (!row) {
      return res.status(404).json({ error: "Tarea no encontrada." });
    }
    res.json(rowToTask(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "No se pudo obtener la tarea." });
  }
});

app.post("/api/tareas", async (req, res) => {
  try {
    const titulo = String(req.body?.titulo ?? "").trim();
    if (!titulo) {
      return res.status(400).json({ error: "El título es obligatorio." });
    }
    const descripcion = String(req.body?.descripcion ?? "").trim();
    const completada = req.body?.completada ? 1 : 0;

    const database = await ensureDb();
    const result = await run(
      database,
      "INSERT INTO tareas (titulo, descripcion, completada) VALUES (?, ?, ?)",
      [titulo, descripcion, completada]
    );
    const row = await get(
      database,
      "SELECT id, titulo, descripcion, completada, creada_en FROM tareas WHERE id = ?",
      [result.lastID]
    );
    res.status(201).json(rowToTask(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "No se pudo crear la tarea." });
  }
});

app.put("/api/tareas/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: "ID inválido." });
    }
    const titulo = String(req.body?.titulo ?? "").trim();
    if (!titulo) {
      return res.status(400).json({ error: "El título es obligatorio." });
    }
    const descripcion = String(req.body?.descripcion ?? "").trim();
    const completada = req.body?.completada ? 1 : 0;

    const database = await ensureDb();
    const existing = await get(database, "SELECT id FROM tareas WHERE id = ?", [
      id,
    ]);
    if (!existing) {
      return res.status(404).json({ error: "Tarea no encontrada." });
    }

    await run(
      database,
      "UPDATE tareas SET titulo = ?, descripcion = ?, completada = ? WHERE id = ?",
      [titulo, descripcion, completada, id]
    );
    const row = await get(
      database,
      "SELECT id, titulo, descripcion, completada, creada_en FROM tareas WHERE id = ?",
      [id]
    );
    res.json(rowToTask(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "No se pudo actualizar la tarea." });
  }
});

app.delete("/api/tareas/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: "ID inválido." });
    }
    const database = await ensureDb();
    const result = await run(database, "DELETE FROM tareas WHERE id = ?", [id]);
    if (!result.changes) {
      return res.status(404).json({ error: "Tarea no encontrada." });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "No se pudo eliminar la tarea." });
  }
});

ensureDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor en http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("No se pudo iniciar la base de datos:", err);
    process.exit(1);
  });

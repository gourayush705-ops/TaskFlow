const express = require("express");
const path = require("path");
const fs = require("fs");
const Database = require("better-sqlite3");

const app = express();
const PORT = process.env.PORT || 3000;
const dataDir = process.env.DATA_DIR || __dirname;

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, "tasks.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    priority TEXT NOT NULL DEFAULT 'Medium',
    completed INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const allowedPriorities = ["Low", "Medium", "High"];

app.get("/api/tasks", (req, res) => {
  const tasks = db.prepare("SELECT * FROM tasks ORDER BY id DESC").all();
  res.json(tasks);
});

app.post("/api/tasks", (req, res) => {
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  const description = typeof req.body.description === "string" ? req.body.description.trim() : "";
  const priority = req.body.priority;

  if (!title) return res.status(400).json({ error: "Task title is required." });
  if (title.length > 100) return res.status(400).json({ error: "Title must be 100 characters or fewer." });
  if (!allowedPriorities.includes(priority)) return res.status(400).json({ error: "Choose Low, Medium or High priority." });

  const result = db.prepare(
    "INSERT INTO tasks (title, description, priority) VALUES (?, ?, ?)"
  ).run(title, description, priority);

  const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json(task);
});

app.patch("/api/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const completed = req.body.completed;
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid task ID." });
  if (typeof completed !== "boolean") return res.status(400).json({ error: "Completed must be true or false." });

  const result = db.prepare("UPDATE tasks SET completed = ? WHERE id = ?").run(completed ? 1 : 0, id);
  if (!result.changes) return res.status(404).json({ error: "Task not found." });

  res.json(db.prepare("SELECT * FROM tasks WHERE id = ?").get(id));
});

app.delete("/api/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid task ID." });

  const result = db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
  if (!result.changes) return res.status(404).json({ error: "Task not found." });
  res.json({ success: true });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`TaskFlow running on port ${PORT}`);
});

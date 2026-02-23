const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const db = {
  host: "mysql",
  user: "usuario",
  password: "password",
  database: "fullstack_db",
};

async function start() {
  let ok = false;
  while (!ok) {
    try {
      const c = await mysql.createConnection(db);
      await c.execute(
        "CREATE TABLE IF NOT EXISTS items (id INT AUTO_INCREMENT PRIMARY KEY, nombre VARCHAR(255))",
      );
      await c.end();
      ok = true;
    } catch {
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  app.listen(5000, () => console.log("Backend listo en :5000"));
}

app.get("/api/items", async (req, res) => {
  const c = await mysql.createConnection(db);
  const [rows] = await c.execute("SELECT * FROM items");
  await c.end();
  res.json(rows);
});

app.post("/api/items", async (req, res) => {
  const c = await mysql.createConnection(db);
  await c.execute("INSERT INTO items (nombre) VALUES (?)", [req.body.nombre]);
  await c.end();
  res.sendStatus(201);
});

start();
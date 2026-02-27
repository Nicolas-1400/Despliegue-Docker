const express = require("express");
const app = express();

app.get("/", (req, res) => {
  res.send(`
    <h1>¡Hola desde la ruta principal!</h1>
    <ul>
      <li><a href="/saludo">Ir a /saludo</a></li>
      <li><a href="/info">Ir a /info</a></li>
      <li><a href="/adios">Ir a /adios</a></li>
    </ul>
  `);
});

app.get("/saludo", (req, res) => {
  res.send("¡Buenos días! Bienvenido a /saludo");
});

app.get("/info", (req, res) => {
  res.send("¡Hola! Estás en /info — servidor Node.js con Express");
});

app.get("/adios", (req, res) => {
  res.send("¡Hasta luego! Gracias por visitar /adios");
});

app.listen(3000, () => {
  console.log("Servidor corriendo en http://localhost:3000");
});

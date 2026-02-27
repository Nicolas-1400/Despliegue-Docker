const express = require("express");
const app = express();

app.get("/", (req, res) => {
  res.send(`
    <h1>Hola desde Linux + Docker!</h1>
    <ul>
      <li><a href="/saludo">Ir a /saludo</a></li>
      <li><a href="/info">Ir a /info</a></li>
      <li><a href="/adios">Ir a /adios</a></li>
    </ul>
  `);
});
app.get("/saludo", (req, res) => res.send("Buenos dias desde /saludo"));
app.get("/info", (req, res) => res.send("Estas en /info"));
app.get("/adios", (req, res) => res.send("Hasta luego desde /adios"));

app.listen(3000, () => console.log("Servidor en puerto 3000"));

import { useState, useEffect } from "react";
import "./style.css"

const API = "http://localhost:5000/api/items";

function App() {
  const [items, setItems] = useState([]);
  const [text, setText] = useState("");

  const load = () =>
    fetch(API)
      .then((r) => r.json())
      .then(setItems);
  useEffect(() => {
    load();
  }, []);

  const add = () => {
    if (!text.trim()) return;
    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: text }),
    }).then(() => {
      setText("");
      load();
    });
  };

  return (
    <div className="contenedor-principal">
      <h1>🐳 Fullstack con Docker</h1>
      <input
        className="input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && add()}
        placeholder="Escribe algo..."
      />
      <button className="boton"
        onClick={add}
      >
        Añadir
      </button>
      <ul className="lista-items">
        {items.map((it, i) => (
          <li 
            className="items"
            key={i}
          >
            {it.nombre}
          </li>
        ))}
      </ul>
    </div>
  );
}
export default App;
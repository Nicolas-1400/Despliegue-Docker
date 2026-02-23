import { useState, useEffect } from "react";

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
    <div
      style={{
        maxWidth: "500px",
        margin: "60px auto",
        fontFamily: "sans-serif",
      }}
    >
      <h1>🐳 Fullstack con Docker</h1>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && add()}
        placeholder="Escribe algo..."
        style={{ padding: "8px", fontSize: "1rem", width: "65%" }}
      />
      <button
        onClick={add}
        style={{
          padding: "8px 16px",
          background: "#4299e1",
          color: "white",
          border: "none",
          cursor: "pointer",
          marginLeft: "8px",
        }}
      >
        Añadir
      </button>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {items.map((it, i) => (
          <li
            key={i}
            style={{
              margin: "8px 0",
              padding: "10px",
              background: "#eee",
              borderRadius: "6px",
            }}
          >
            {it.nombre}
          </li>
        ))}
      </ul>
    </div>
  );
}
export default App;
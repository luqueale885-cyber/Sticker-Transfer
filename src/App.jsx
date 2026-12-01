import { useState } from "react";

export default function App() {
  const [pantalla, setPantalla] = useState("inicio");

  return (
    <main style={{
      minHeight: "100vh",
      background: "#EAF5FF",
      color: "#42617F",
      fontFamily: "Arial, sans-serif",
      padding: "28px",
      textAlign: "center"
    }}>
      <h1>Sticker Transfer 🩵</h1>
      <p>Tus stickers favoritos, ahora en WhatsApp.</p>

      <section style={{
        background: "white",
        borderRadius: "28px",
        padding: "25px",
        marginTop: "35px",
        boxShadow: "0 8px 25px #B9D9F0"
      }}>
        <h2>¡Hola!</h2>
        <p>Preparate para organizar tus stickers.</p>
        <button
          onClick={() => setPantalla("stickers")}
          style={{
            background: "#83C7EB",
            color: "white",
            border: "none",
            borderRadius: "25px",
            padding: "15px 30px",
            fontSize: "16px"
          }}
        >
          Comenzar
        </button>
        {pantalla === "stickers" && (
          <p>¡Pronto podrás organizar tus stickers! 🐈‍⬛</p>
        )}
      </section>
    </main>
  );
}

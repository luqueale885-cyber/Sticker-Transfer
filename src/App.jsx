import { useState } from "react";
import "./styles.css";
import { prepararSticker } from "./core/stickers";
import { Galeria, Inicio, Transferencia } from "./screens";

export default function App() {
  const [pantalla, setPantalla] = useState("inicio");
  const [stickers, setStickers] = useState([]);
  const [sel, setSel] = useState([]);
  const [avisos, setAvisos] = useState([]);

  async function importar(archivos) {
    const nuevos = [], fallos = [];
    for (const f of archivos) {
      try { nuevos.push(await prepararSticker(f)); }
      catch (e) { fallos.push(`${f.name}: ${e.message}`); }
    }
    setStickers((s) => [...s, ...nuevos]);
    setAvisos(fallos);
  }

  const alternar = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  function quitar() {
    stickers.filter((s) => sel.includes(s.id)).forEach((s) => URL.revokeObjectURL(s.url));
    setStickers((s) => s.filter((x) => !sel.includes(x.id)));
    setSel([]);
  }

  if (pantalla === "inicio") return <Inicio onStart={() => setPantalla("galeria")} />;
  if (pantalla === "galeria")
    return (
      <Galeria stickers={stickers} sel={sel} avisos={avisos} onImport={importar} onToggle={alternar}
        onRemove={quitar} onNext={() => setPantalla("transferencia")} onBack={() => setPantalla("inicio")} />
    );
  return <Transferencia stickers={stickers} sel={sel} onBack={() => setPantalla("galeria")} />;
}

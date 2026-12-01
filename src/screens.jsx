import { useState } from "react";
import { ArrowLeft, Check, Download, Plus, Sticker, Trash2, CircleAlert } from "lucide-react";
import { crearIcono, guardarArchivo, validarPack } from "./core/stickers";
import { crearZip } from "./core/zip";

// Reemplazá el contenido de este componente por tu logo cuando lo tengas.
function Logo() {
  return (
    <div className="logo" aria-hidden="true">
      <Sticker size={44} strokeWidth={1.4} />
    </div>
  );
}

function Barra({ titulo, paso, onBack }) {
  return (
    <header className="barra">
      <button className="icono" onClick={onBack} aria-label="Volver" type="button">
        <ArrowLeft size={22} strokeWidth={1.6} />
      </button>
      <h2>{titulo}</h2>
      <span className="paso">{paso}</span>
    </header>
  );
}

export function Inicio({ onStart }) {
  return (
    <main className="pantalla centro">
      <Logo />
      <h1>Sticker Transfer</h1>
      <p className="suave">Organizá tus stickers y preparalos para WhatsApp.</p>
      <button className="boton" onClick={onStart} type="button">Comenzar</button>
    </main>
  );
}

const FILTROS = [["todos", "Todos"], ["estatico", "Estáticos"], ["animado", "Animados"]];

export function Galeria({ stickers, sel, avisos, onImport, onToggle, onRemove, onNext, onBack }) {
  const [filtro, setFiltro] = useState("todos");
  const visibles = stickers.filter((s) => filtro === "todos" || s.tipo === filtro);
  return (
    <main className="pantalla">
      <Barra titulo="Galería" paso="Paso 1 de 2" onBack={onBack} />
      <div className="filtros" role="tablist">
        {FILTROS.map(([k, t]) => (
          <button key={k} role="tab" aria-selected={filtro === k} className={filtro === k ? "chip on" : "chip"} onClick={() => setFiltro(k)} type="button">{t}</button>
        ))}
      </div>
      {avisos.length > 0 && (
        <ul className="avisos">{avisos.map((a) => <li key={a}>{a}</li>)}</ul>
      )}
      {stickers.length === 0 ? (
        <section className="tarjeta vacio">
          <p>Todavía no hay stickers.</p>
          <p className="suave">Importá imágenes PNG, JPG o WebP desde tu celular.</p>
          <label className="boton">
            Importar stickers
            <input hidden type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => { onImport([...e.target.files]); e.target.value = ""; }} />
          </label>
        </section>
      ) : (
        <ul className="grilla">
          {visibles.map((s) => (
            <li key={s.id}>
              <button className={sel.includes(s.id) ? "sticker on" : "sticker"} onClick={() => onToggle(s.id)} aria-pressed={sel.includes(s.id)} aria-label={s.nombre} type="button">
                <img src={s.url} alt="" />
                {s.tipo === "animado" && <span className="insignia">Animado</span>}
                {s.problema && <span className="insignia alerta" title={s.problema}>Revisar</span>}
                <span className="marca">{sel.includes(s.id) && <Check size={14} strokeWidth={2.4} />}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <label className="flotante" aria-label="Importar stickers">
        <Plus size={24} strokeWidth={1.8} />
        <input hidden type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => { onImport([...e.target.files]); e.target.value = ""; }} />
      </label>
      {sel.length > 0 && (
        <div className="accion">
          <span>{sel.length} seleccionados</span>
          <button className="icono" onClick={onRemove} aria-label="Quitar seleccionados" type="button"><Trash2 size={20} strokeWidth={1.6} /></button>
          <button className="boton" onClick={onNext} type="button">Continuar</button>
        </div>
      )}
    </main>
  );
}

export function Transferencia({ stickers, sel, onBack }) {
  const [nombre, setNombre] = useState("Mi pack");
  const [estado, setEstado] = useState("listo");
  const elegidos = sel.map((id) => stickers.find((s) => s.id === id)).filter(Boolean);
  const reglas = validarPack(elegidos);
  const valido = reglas.every((r) => r.ok) && nombre.trim() !== "";

  async function descargar() {
    setEstado("trabajando");
    try {
      const archivos = elegidos.map((s, i) => ({ nombre: `sticker_${String(i + 1).padStart(2, "0")}.webp`, blob: s.blob }));
      archivos.push({ nombre: "tray.png", blob: await crearIcono(elegidos[0].blob) });
      const info = { nombre: nombre.trim(), tipo: elegidos[0].tipo, stickers: archivos.length - 1 };
      archivos.push({ nombre: "pack.json", blob: new Blob([JSON.stringify(info, null, 2)], { type: "application/json" }) });
      guardarArchivo(await crearZip(archivos), `${nombre.trim().replace(/[^\w-]+/g, "_")}.zip`);
      setEstado("hecho");
    } catch (e) {
      setEstado("error");
    }
  }

  return (
    <main className="pantalla">
      <Barra titulo="Preparar pack" paso="Paso 2 de 2" onBack={onBack} />
      <section className="tarjeta">
        <label className="campo">
          Nombre del pack
          <input value={nombre} maxLength={40} onChange={(e) => setNombre(e.target.value)} />
        </label>
        <ul className="miniaturas">
          {elegidos.slice(0, 8).map((s) => <li key={s.id}><img src={s.url} alt="" /></li>)}
          {elegidos.length > 8 && <li className="mas">+{elegidos.length - 8}</li>}
        </ul>
      </section>
      <section className="tarjeta">
        <ul className="reglas">
          {reglas.map((r) => (
            <li key={r.texto} className={r.ok ? "ok" : "falla"}>
              {r.ok ? <Check size={18} strokeWidth={2} /> : <CircleAlert size={18} strokeWidth={1.8} />}
              {r.texto}
            </li>
          ))}
        </ul>
      </section>
      <button className="boton ancho" disabled={!valido || estado === "trabajando"} onClick={descargar} type="button">
        <Download size={18} strokeWidth={1.8} />
        {estado === "trabajando" ? "Preparando…" : "Descargar pack"}
      </button>
      {estado === "hecho" && <p className="suave centrado" role="status">Pack descargado.</p>}
      {estado === "error" && <p className="suave centrado" role="alert">No se pudo preparar el pack. Probá de nuevo.</p>}
    </main>
  );
}

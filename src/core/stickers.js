// Lógica independiente de la interfaz. Al pasar a Android (Capacitor),
// esta carpeta se reutiliza tal cual; solo cambia la función de guardado.

export const LIMITES = { min: 3, max: 30, estatico: 100 * 1024, animado: 500 * 1024, icono: 50 * 1024 };

const aBlob = (canvas, tipo, calidad) => new Promise((r) => canvas.toBlob(r, tipo, calidad));

async function datosWebp(file) {
  const b = new DataView(await file.slice(0, 32).arrayBuffer());
  const esWebp = b.getUint32(0) === 0x52494646 && b.getUint32(8) === 0x57454250;
  if (!esWebp || b.getUint32(12) !== 0x56503858) return { animado: false, medidas: null };
  const ancho = 1 + (b.getUint8(24) | (b.getUint8(25) << 8) | (b.getUint8(26) << 16));
  const alto = 1 + (b.getUint8(27) | (b.getUint8(28) << 8) | (b.getUint8(29) << 16));
  return { animado: (b.getUint8(20) & 2) !== 2 ? false : true, medidas: [ancho, alto] };
}

async function aWebpEstatico(file) {
  const img = await createImageBitmap(file);
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = 512;
  const k = Math.min(512 / img.width, 512 / img.height);
  const w = img.width * k, h = img.height * k;
  lienzo.getContext("2d").drawImage(img, (512 - w) / 2, (512 - h) / 2, w, h);
  for (let q = 0.9; q >= 0.3; q -= 0.1) {
    const blob = await aBlob(lienzo, "image/webp", q);
    if (blob && blob.size <= LIMITES.estatico) return blob;
  }
  throw new Error("pesa más de 100 KB aun comprimida");
}

export async function prepararSticker(file) {
  if (file.type === "image/gif") throw new Error("los GIF todavía no son compatibles; usá WebP animado");
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) throw new Error("formato no compatible");
  const id = crypto.randomUUID();
  const nombre = file.name.replace(/\.[^.]+$/, "");
  const { animado, medidas } = await datosWebp(file);
  if (!animado) {
    const blob = await aWebpEstatico(file);
    return { id, nombre, tipo: "estatico", blob, url: URL.createObjectURL(blob), problema: null };
  }
  let problema = null;
  if (!medidas || medidas[0] !== 512 || medidas[1] !== 512) problema = "debe medir 512 × 512 px";
  else if (file.size > LIMITES.animado) problema = "pesa más de 500 KB";
  return { id, nombre, tipo: "animado", blob: file, url: URL.createObjectURL(file), problema };
}

export async function crearIcono(blob) {
  const img = await createImageBitmap(blob);
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = 96;
  lienzo.getContext("2d").drawImage(img, 0, 0, 96, 96);
  const png = await aBlob(lienzo, "image/png");
  if (png.size > LIMITES.icono) throw new Error("el icono pesa más de 50 KB");
  return png;
}

export function validarPack(elegidos) {
  const tipos = new Set(elegidos.map((s) => s.tipo));
  return [
    { ok: elegidos.length >= LIMITES.min && elegidos.length <= LIMITES.max, texto: `Entre ${LIMITES.min} y ${LIMITES.max} stickers (elegiste ${elegidos.length})` },
    { ok: tipos.size <= 1, texto: "Todos estáticos o todos animados" },
    { ok: elegidos.every((s) => !s.problema), texto: "Cada sticker cumple tamaño y peso" },
  ];
}

// Única función que depende del navegador para guardar. En Android se reemplaza.
export function guardarArchivo(blob, nombre) {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: nombre });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

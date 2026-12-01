const tabla = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (bytes) => {
  let c = ~0;
  for (const x of bytes) c = tabla[(c ^ x) & 255] ^ (c >>> 8);
  return ~c >>> 0;
};

// archivos: [{ nombre: "a.webp", blob }]
export async function crearZip(archivos) {
  const enc = new TextEncoder();
  const datos = [], central = [];
  let pos = 0;
  for (const { nombre, blob } of archivos) {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const n = enc.encode(nombre), crc = crc32(bytes);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true);
    h.setUint32(14, crc, true); h.setUint32(18, bytes.length, true);
    h.setUint32(22, bytes.length, true); h.setUint16(26, n.length, true);
    datos.push(h.buffer, n, bytes);
    const e = new DataView(new ArrayBuffer(46));
    e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true);
    e.setUint32(16, crc, true); e.setUint32(20, bytes.length, true);
    e.setUint32(24, bytes.length, true); e.setUint16(28, n.length, true);
    e.setUint32(42, pos, true);
    central.push(e.buffer, n);
    pos += 30 + n.length + bytes.length;
  }
  const tam = central.reduce((a, p) => a + (p.byteLength ?? p.length), 0);
  const fin = new DataView(new ArrayBuffer(22));
  fin.setUint32(0, 0x06054b50, true);
  fin.setUint16(8, archivos.length, true); fin.setUint16(10, archivos.length, true);
  fin.setUint32(12, tam, true); fin.setUint32(16, pos, true);
  return new Blob([...datos, ...central, fin.buffer], { type: "application/zip" });
}

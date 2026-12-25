// runtime.js — helper yang dipakai JavaScript hasil transpilasi Naskah.
// Dipersingkat dari worker.js demo Naskah (pveyes/naskah).
// File ini diletakkan PALING ATAS bundles, sebelum kode Naskah.
function __lihat(v) {
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return "[" + v.map(__lihat).join(", ") + "]";
  if (v !== null && typeof v === "object") {
    try { return JSON.stringify(v); } catch (e) { return String(v); }
  }
  return String(v);
}
const __teks = (v) => __lihat(v);
const __tambah = (a, b) =>
  typeof a === "string" || typeof b === "string" ? __lihat(a) + __lihat(b) : a + b;
const __pesan = (e) => (e && e.message !== undefined ? e.message : __lihat(e));
const __bilangan = (v) =>
  typeof v === "number" ? v : Number(String(v).replace(/\./g, "").replace(",", "."));
const __tipe = { Angka: "angka", Teks: "teks" };
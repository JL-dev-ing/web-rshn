/* Valida los archivos JSON de /data antes de publicar.
   Uso: node scripts/validar-datos.js
   Se ejecuta en local y en GitHub Actions (.github/workflows/validar.yml). */

const fs = require("fs");
const path = require("path");

const CATEGORIAS = ["campanas", "convocatorias", "institucional", "prevencion"];
const errores = [];

function fechaValida(texto) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const [a, m, d] = texto.split("-").map(Number);
  const f = new Date(a, m - 1, d);
  return f.getFullYear() === a && f.getMonth() === m - 1 && f.getDate() === d;
}

function leer(archivo) {
  const ruta = path.join(__dirname, "..", "data", archivo);
  try {
    return JSON.parse(fs.readFileSync(ruta, "utf8"));
  } catch (e) {
    errores.push(`${archivo}: no es un JSON válido (${e.message})`);
    return [];
  }
}

function revisar(archivo, campos, extra) {
  const lista = leer(archivo);
  const ids = new Set();
  lista.forEach((item, i) => {
    const ref = `${archivo} [${item.id || "registro " + (i + 1)}]`;
    campos.forEach((c) => {
      if (typeof item[c] !== "string" || item[c].trim() === "") errores.push(`${ref}: falta el campo "${c}"`);
    });
    if (item.id && ids.has(item.id)) errores.push(`${ref}: id repetido`);
    ids.add(item.id);
    if (item.fecha && !fechaValida(item.fecha)) errores.push(`${ref}: fecha inválida "${item.fecha}" (use AAAA-MM-DD)`);
    if (extra) extra(item, ref);
  });
  console.log(`✔ ${archivo}: ${lista.length} registros revisados`);
}

revisar("noticias.json", ["id", "titulo", "resumen", "categoria", "fecha", "fuente"], (n, ref) => {
  if (!CATEGORIAS.includes(n.categoria)) errores.push(`${ref}: categoría desconocida "${n.categoria}"`);
});
revisar("actividades.json", ["id", "titulo", "fecha", "horario", "establecimiento", "lugar"]);

if (errores.length) {
  console.error(`\n✖ Se encontraron ${errores.length} error(es):`);
  errores.forEach((e) => console.error("  - " + e));
  process.exit(1);
}
console.log("\nDatos correctos: se puede publicar.");

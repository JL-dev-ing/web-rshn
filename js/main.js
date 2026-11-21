/* ==========================================================
   Página web informativa – Red de Salud Huaylas Norte
   Lógica del sitio: menú, noticias, cronograma y contacto.
   Los datos se leen desde la carpeta /data (archivos JSON).
   ========================================================== */

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "set", "oct", "nov", "dic"];
const MESES_LARGOS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
  "agosto", "setiembre", "octubre", "noviembre", "diciembre"];

const ICONOS = { campanas: "💉", convocatorias: "📋", institucional: "🏥", prevencion: "🛡️" };
const NOMBRES_CATEGORIA = {
  campanas: "Campañas",
  convocatorias: "Convocatorias",
  institucional: "Institucional",
  prevencion: "Prevención"
};

/* ---------- Utilidades ---------- */

// Convierte "AAAA-MM-DD" en un objeto Date.
function crearFecha(texto) {
  return new Date(texto);
}

function formatearFecha(texto) {
  const fecha = crearFecha(texto);
  return `${fecha.getDate()} de ${MESES_LARGOS[fecha.getMonth()]} de ${fecha.getFullYear()}`;
}

async function cargarDatos(archivo) {
  const respuesta = await fetch(`data/${archivo}`);
  if (!respuesta.ok) {
    throw new Error(`No se pudo leer ${archivo} (${respuesta.status})`);
  }
  return respuesta.json();
}

function mostrarErrorDeCarga(contenedor) {
  contenedor.innerHTML = `<p class="mensaje-vacio">No se pudo cargar la información.
    Si abrió el archivo con doble clic, ejecútelo desde un servidor web
    (por ejemplo, la extensión Live Server o el hosting).</p>`;
}

function escapar(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

/* ---------- Menú en celulares ---------- */

function iniciarMenu() {
  const boton = document.querySelector(".boton-menu");
  const menu = document.querySelector(".menu");
  if (!boton || !menu) return;
  boton.addEventListener("click", () => {
    const abierto = menu.classList.toggle("abierto");
    boton.setAttribute("aria-expanded", abierto);
  });
}

/* ---------- Inicio ---------- */

document.addEventListener("DOMContentLoaded", () => {
  iniciarMenu();
});

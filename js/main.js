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

// Convierte "AAAA-MM-DD" en una fecha local (sin desfase por zona horaria).
function crearFecha(texto) {
  const [anio, mes, dia] = texto.split("-").map(Number);
  return new Date(anio, mes - 1, dia);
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

/* ---------- Noticias ---------- */

function tarjetaNoticia(noticia) {
  return `
    <article class="tarjeta">
      <div class="franja" aria-hidden="true">${ICONOS[noticia.categoria] || "📰"}</div>
      <div class="cuerpo">
        <span class="etiqueta ${noticia.categoria}">${NOMBRES_CATEGORIA[noticia.categoria]}</span>
        <h3>${escapar(noticia.titulo)}</h3>
        <p>${escapar(noticia.resumen)}</p>
        <div class="meta">
          <time datetime="${noticia.fecha}">${formatearFecha(noticia.fecha)}</time>
          <span>${escapar(noticia.fuente)}</span>
        </div>
      </div>
    </article>`;
}

function ordenarPorFechaDesc(lista) {
  return [...lista].sort((a, b) => crearFecha(b.fecha) - crearFecha(a.fecha));
}

async function iniciarNoticias() {
  const contenedor = document.querySelector("#lista-noticias");
  if (!contenedor) return;
  try {
    const noticias = ordenarPorFechaDesc(await cargarDatos("noticias.json"));
    const limite = Number(contenedor.dataset.limite) || noticias.length;
    const pintar = (categoria) => {
      const filtradas = categoria === "todas"
        ? noticias
        : noticias.filter((n) => n.categoria === categoria);
      contenedor.innerHTML = filtradas.length
        ? filtradas.slice(0, limite).map(tarjetaNoticia).join("")
        : `<p class="mensaje-vacio">No hay noticias en esta categoría.</p>`;
    };
    document.querySelectorAll(".filtro[data-categoria]").forEach((boton) => {
      boton.addEventListener("click", () => {
        document.querySelectorAll(".filtro[data-categoria]")
          .forEach((b) => b.setAttribute("aria-pressed", "false"));
        boton.setAttribute("aria-pressed", "true");
        pintar(boton.dataset.categoria);
      });
    });
    pintar("todas");
  } catch (error) {
    console.error(error);
    mostrarErrorDeCarga(contenedor);
  }
}

/* ---------- Cronograma de actividades ---------- */

function filaActividad(actividad) {
  const fecha = crearFecha(actividad.fecha);
  return `
    <article class="actividad">
      <div class="fecha-bloque">
        <strong>${fecha.getDate()}</strong>
        <span>${MESES[fecha.getMonth()]} ${fecha.getFullYear()}</span>
      </div>
      <div>
        <h3>${escapar(actividad.titulo)}</h3>
        <p>${escapar(actividad.establecimiento)} · ${escapar(actividad.horario)} · ${escapar(actividad.lugar)}</p>
      </div>
    </article>`;
}

async function iniciarCronograma() {
  const contenedor = document.querySelector("#lista-actividades");
  if (!contenedor) return;
  try {
    // En Inicio (data-proximas="true") solo se muestran las actividades desde hoy.
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const soloProximas = contenedor.dataset.proximas === "true";
    const actividades = (await cargarDatos("actividades.json"))
      .filter((a) => !soloProximas || crearFecha(a.fecha) >= hoy)
      .sort((a, b) => crearFecha(a.fecha) - crearFecha(b.fecha));
    const selectorMes = document.querySelector("#filtro-mes");
    const selectorEst = document.querySelector("#filtro-establecimiento");

    if (selectorEst) {
      const establecimientos = [...new Set(actividades.map((a) => a.establecimiento))].sort();
      selectorEst.innerHTML += establecimientos
        .map((e) => `<option value="${escapar(e)}">${escapar(e)}</option>`).join("");
    }

    const limite = Number(contenedor.dataset.limite) || actividades.length;
    const pintar = () => {
      const mes = selectorMes ? selectorMes.value : "todos";
      const est = selectorEst ? selectorEst.value : "todos";
      const filtradas = actividades.filter((a) =>
        (mes === "todos" || crearFecha(a.fecha).getMonth() === Number(mes)) &&
        (est === "todos" || a.establecimiento === est));
      contenedor.innerHTML = filtradas.length
        ? filtradas.slice(0, limite).map(filaActividad).join("")
        : `<p class="mensaje-vacio">${soloProximas
          ? "No hay actividades próximas programadas."
          : "No hay actividades programadas para el mes y el establecimiento elegidos."}</p>`;
    };

    [selectorMes, selectorEst].forEach((s) => s && s.addEventListener("change", pintar));
    pintar();
  } catch (error) {
    console.error(error);
    mostrarErrorDeCarga(contenedor);
  }
}

/* ---------- Formulario de contacto ---------- */

const REGLAS = {
  nombre: (v) => v.length >= 3 || "Ingrese su nombre (mínimo 3 letras).",
  correo: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || "Ingrese un correo válido.",
  asunto: (v) => v !== "" || "Seleccione un asunto.",
  mensaje: (v) => v.length >= 10 || "Escriba un mensaje de al menos 10 caracteres."
};

function iniciarFormulario() {
  const formulario = document.querySelector("#formulario-contacto");
  if (!formulario) return;
  const aviso = document.querySelector("#aviso-formulario");

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    let valido = true;
    Object.entries(REGLAS).forEach(([campo, regla]) => {
      const control = formulario.elements[campo];
      const resultado = regla(control.value.trim());
      const error = formulario.querySelector(`[data-error="${campo}"]`);
      if (resultado === true) {
        control.removeAttribute("aria-invalid");
        error.textContent = "";
      } else {
        valido = false;
        control.setAttribute("aria-invalid", "true");
        error.textContent = resultado;
      }
    });

    if (!valido) {
      aviso.className = "aviso error";
      aviso.textContent = "Revise los campos marcados en rojo.";
      return;
    }
    // El sitio es estático: no guarda datos en un servidor.
    // Se prepara un correo para que el ciudadano lo envíe desde su aplicación.
    const datos = Object.fromEntries(new FormData(formulario));
    const cuerpo = encodeURIComponent(`${datos.mensaje.trim()}\n\n${datos.nombre.trim()} – ${datos.correo.trim()}`);
    aviso.className = "aviso exito";
    aviso.innerHTML = `Gracias, ${escapar(datos.nombre.trim())}. Su mensaje está listo:
      <a href="mailto:${formulario.dataset.destino}?subject=${encodeURIComponent(datos.asunto)}&body=${cuerpo}">enviar por correo</a>.`;
    formulario.reset();
  });
}

/* ---------- Inicio ---------- */

document.addEventListener("DOMContentLoaded", () => {
  iniciarMenu();
  iniciarNoticias();
  iniciarCronograma();
  iniciarFormulario();
});

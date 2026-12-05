// Portal Red de Salud Huaylas Norte

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "set", "oct", "nov", "dic"];
const MESES_LARGOS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
  "agosto", "setiembre", "octubre", "noviembre", "diciembre"];
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

const CATEGORIAS = {
  campanas: "Campañas",
  convocatorias: "Convocatorias",
  institucional: "Institucional",
  prevencion: "Prevención"
};

// las fechas vienen como AAAA-MM-DD, se arman en hora local para que no salgan con un dia menos
function crearFecha(texto) {
  const [anio, mes, dia] = texto.split("-").map(Number);
  return new Date(anio, mes - 1, dia);
}

function formatearFecha(texto) {
  const f = crearFecha(texto);
  return `${f.getDate()} de ${MESES_LARGOS[f.getMonth()]} de ${f.getFullYear()}`;
}

async function cargarDatos(archivo) {
  const resp = await fetch(`data/${archivo}`);
  if (!resp.ok) {
    throw new Error(`No se pudo leer ${archivo} (${resp.status})`);
  }
  return resp.json();
}

function mostrarErrorDeCarga(contenedor) {
  const mensaje = "No se pudo cargar la información. Si abrió el archivo con doble clic, " +
    "ábralo desde un servidor web (por ejemplo, Live Server).";
  contenedor.innerHTML = contenedor.tagName === "TBODY"
    ? `<tr><td colspan="5" class="mensaje-vacio">${mensaje}</td></tr>`
    : `<p class="mensaje-vacio">${mensaje}</p>`;
}

function escapar(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

function mostrarFechaActual() {
  const span = document.getElementById("fecha-hoy");
  if (!span) return;
  const hoy = new Date();
  span.textContent = `Caraz, ${DIAS[hoy.getDay()]} ${hoy.getDate()} de ${MESES_LARGOS[hoy.getMonth()]} de ${hoy.getFullYear()}`;
}

function iniciarMenu() {
  const boton = document.querySelector(".boton-menu");
  const menu = document.querySelector(".menu");
  if (!boton || !menu) return;
  boton.addEventListener("click", () => {
    const abierto = menu.classList.toggle("abierto");
    boton.setAttribute("aria-expanded", abierto);
  });
}

// Noticias

function htmlNoticia(n) {
  return `
    <article class="tarjeta noticia">
      <p class="noticia-meta">
        <span class="etiqueta ${n.categoria}">${CATEGORIAS[n.categoria]}</span>
        <time datetime="${n.fecha}">${formatearFecha(n.fecha)}</time>
      </p>
      <h3>${escapar(n.titulo)}</h3>
      <p>${escapar(n.resumen)}</p>
      <p class="fuente">Fuente: ${escapar(n.fuente)}</p>
    </article>`;
}

async function iniciarNoticias() {
  const contenedor = document.querySelector("#lista-noticias");
  if (!contenedor) return;
  try {
    const noticias = (await cargarDatos("noticias.json"))
      .sort((a, b) => crearFecha(b.fecha) - crearFecha(a.fecha));
    const limite = Number(contenedor.dataset.limite) || noticias.length;

    const pintar = (categoria) => {
      const lista = categoria === "todas" ? noticias : noticias.filter((n) => n.categoria === categoria);
      contenedor.innerHTML = lista.length
        ? lista.slice(0, limite).map(htmlNoticia).join("")
        : `<p class="mensaje-vacio">No hay noticias en esta categoría.</p>`;
    };

    const botones = document.querySelectorAll(".filtro[data-categoria]");
    botones.forEach((boton) => {
      boton.addEventListener("click", () => {
        botones.forEach((b) => b.setAttribute("aria-pressed", "false"));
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

// Cronograma (tabla en cronograma.html y lista corta en el inicio)

function filaTabla(a) {
  const f = crearFecha(a.fecha);
  return `
    <tr class="actividad">
      <td><time datetime="${a.fecha}">${String(f.getDate()).padStart(2, "0")}/${String(f.getMonth() + 1).padStart(2, "0")}/${f.getFullYear()}</time></td>
      <td>${escapar(a.titulo)}</td>
      <td>${escapar(a.establecimiento)}</td>
      <td>${escapar(a.horario)}</td>
      <td>${escapar(a.lugar)}</td>
    </tr>`;
}

function itemLista(a) {
  const f = crearFecha(a.fecha);
  return `
    <div class="actividad">
      <time class="act-fecha" datetime="${a.fecha}"><b>${f.getDate()}</b>${MESES[f.getMonth()]}</time>
      <div><strong>${escapar(a.titulo)}</strong><br>${escapar(a.establecimiento)} · ${escapar(a.horario)}</div>
    </div>`;
}

async function iniciarCronograma() {
  const contenedor = document.querySelector("#lista-actividades");
  if (!contenedor) return;
  const esTabla = contenedor.tagName === "TBODY";
  try {
    // en el inicio solo se muestran las actividades de hoy en adelante
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const soloProximas = contenedor.dataset.proximas === "true";
    const actividades = (await cargarDatos("actividades.json"))
      .filter((a) => !soloProximas || crearFecha(a.fecha) >= hoy)
      .sort((a, b) => crearFecha(a.fecha) - crearFecha(b.fecha));

    const selMes = document.querySelector("#filtro-mes");
    const selEst = document.querySelector("#filtro-establecimiento");
    if (selEst) {
      const lugares = [...new Set(actividades.map((a) => a.establecimiento))].sort();
      selEst.innerHTML += lugares.map((e) => `<option value="${escapar(e)}">${escapar(e)}</option>`).join("");
    }

    const limite = Number(contenedor.dataset.limite) || actividades.length;
    const pintar = () => {
      const mes = selMes ? selMes.value : "todos";
      const est = selEst ? selEst.value : "todos";
      const lista = actividades.filter((a) =>
        (mes === "todos" || crearFecha(a.fecha).getMonth() === Number(mes)) &&
        (est === "todos" || a.establecimiento === est));

      if (lista.length) {
        contenedor.innerHTML = lista.slice(0, limite).map(esTabla ? filaTabla : itemLista).join("");
      } else {
        const texto = soloProximas
          ? "No hay actividades próximas programadas."
          : "No hay actividades programadas para el mes y el establecimiento elegidos.";
        contenedor.innerHTML = esTabla
          ? `<tr><td colspan="5" class="mensaje-vacio">${texto}</td></tr>`
          : `<p class="mensaje-vacio">${texto}</p>`;
      }
    };

    [selMes, selEst].forEach((s) => s && s.addEventListener("change", pintar));
    pintar();
  } catch (error) {
    console.error(error);
    mostrarErrorDeCarga(contenedor);
  }
}

// Formulario de contacto

const REGLAS = {
  nombre: (v) => v.length >= 3 || "Ingrese su nombre (mínimo 3 letras).",
  correo: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || "Ingrese un correo válido.",
  asunto: (v) => v !== "" || "Seleccione un asunto.",
  mensaje: (v) => v.length >= 10 || "Escriba un mensaje de al menos 10 caracteres."
};

function iniciarFormulario() {
  const form = document.querySelector("#formulario-contacto");
  if (!form) return;
  const aviso = document.querySelector("#aviso-formulario");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valido = true;

    Object.entries(REGLAS).forEach(([campo, regla]) => {
      const control = form.elements[campo];
      const resultado = regla(control.value.trim());
      const error = form.querySelector(`[data-error="${campo}"]`);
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

    // no hay servidor: se arma un correo para que la persona lo envie
    const datos = Object.fromEntries(new FormData(form));
    const cuerpo = encodeURIComponent(`${datos.mensaje.trim()}\n\n${datos.nombre.trim()} - ${datos.correo.trim()}`);
    aviso.className = "aviso exito";
    aviso.innerHTML = `Gracias, ${escapar(datos.nombre.trim())}. Su mensaje está listo:
      <a href="mailto:${form.dataset.destino}?subject=${encodeURIComponent(datos.asunto)}&body=${cuerpo}">enviar por correo</a>.`;
    form.reset();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  mostrarFechaActual();
  iniciarMenu();
  iniciarNoticias();
  iniciarCronograma();
  iniciarFormulario();
});

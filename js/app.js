/* =====================================================
   UMSA EXPLORA | UNITOURUMSA
   JavaScript principal: catálogo, filtros, favoritos,
   mapa, retos, audio, SweetAlert2 y validación.
===================================================== */

"use strict";

// 1. CATÁLOGO DE DEMOSTRACIÓN.
// Verifica direcciones, horarios, precios y datos antes de publicar.


const $ = (selector) => document.querySelector(selector);
const contenedorLugares = $("#contenedorLugares");
const contenedorFavoritos = $("#contenedorFavoritos");
let categoriaActual = "todos";
let favoritos = cargarJSON("unitour_favoritos", []);
let retosCompletados = cargarJSON("unitour_retos", []);

// 2. UTILIDADES DE ALMACENAMIENTO LOCAL
function cargarJSON(clave, respaldo) {
  try {
    const valor = JSON.parse(localStorage.getItem(clave));
    return Array.isArray(valor) ? valor : respaldo;
  } catch {
    return respaldo;
  }
}
function guardarJSON(clave, valor) {
  localStorage.setItem(clave, JSON.stringify(valor));
}
function escaparHTML(valor) {
  return String(valor).replace(/[&<>"']/g, caracter => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  })[caracter]);
}

// 3. CREAR TARJETAS DEL CATÁLOGO
   
/* =====================================================
   3. CATÁLOGO HTML: LEER TARJETAS EXISTENTES
   JavaScript ya NO crea ni reemplaza las tarjetas.
===================================================== */

// Obtener todas las tarjetas directamente del HTML
function obtenerTarjetas() {
  return [...contenedorLugares.querySelectorAll(".catalog-item")];
}

// Buscar una tarjeta por su identificador
function obtenerTarjeta(id) {
  return obtenerTarjetas().find(
    tarjeta => Number(tarjeta.dataset.id) === Number(id)
  );
}

// Mostrar u ocultar tarjetas según filtros y búsqueda
function renderLugares() {
  const buscador = $("#buscadorLugares");
  const termino = (buscador?.value || "").trim().toLocaleLowerCase("es");

  let cantidad = 0;

  obtenerTarjetas().forEach(tarjeta => {
    const categoria = tarjeta.dataset.category || "";
    const texto = tarjeta.textContent.toLocaleLowerCase("es");

    const coincideCategoria =
      categoriaActual === "todos" || categoria === categoriaActual;

    const coincideBusqueda = texto.includes(termino);

    const mostrar = coincideCategoria && coincideBusqueda;

    tarjeta.hidden = !mostrar;

    if (mostrar) cantidad++;
  });

  $("#contadorLugares").textContent =
    `${cantidad} destino(s) en pantalla`;

  let mensaje = contenedorLugares.querySelector(".catalog-empty-message");

  if (!mensaje) {
    mensaje = document.createElement("div");
    mensaje.className = "col-12 catalog-empty-message";
    mensaje.innerHTML = `
      <div class="empty-state">
        <i class="bi bi-search fs-2"></i>
        <p class="mb-0 mt-2">
          No encontramos lugares con esa búsqueda.
        </p>
      </div>
    `;
    contenedorLugares.appendChild(mensaje);
  }

  mensaje.hidden = cantidad !== 0;
}

/* =====================================================
   4. FILTROS Y BÚSQUEDA
===================================================== */

document.querySelectorAll(".filter-btn").forEach(boton => {
  boton.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => {
      b.classList.remove("active");
    });

    boton.classList.add("active");
    categoriaActual = boton.dataset.filter;

    renderLugares();
  });
});

$("#buscadorLugares").addEventListener("input", renderLugares);

document.querySelectorAll("[data-filter-link]").forEach(enlace => {
  enlace.addEventListener("click", () => {
    categoriaActual = enlace.dataset.filterLink;

    document.querySelectorAll(".filter-btn").forEach(boton => {
      boton.classList.toggle(
        "active",
        boton.dataset.filter === categoriaActual
      );
    });

    renderLugares();
  });
});

/* =====================================================
   5. FAVORITOS: FUNCIONAN CON LAS TARJETAS DEL HTML
===================================================== */

function actualizarCorazon(tarjeta) {
  const boton = tarjeta.querySelector("[data-fav]");
  if (!boton) return;

  const id = Number(boton.dataset.fav);
  const esFavorito = favoritos.includes(id);

  boton.classList.toggle("is-favorite", esFavorito);
  boton.setAttribute("aria-pressed", String(esFavorito));

  const icono = boton.querySelector("i");

  if (icono) {
    icono.className = esFavorito
      ? "bi bi-heart-fill"
      : "bi bi-heart";
  }
}

function renderFavoritos() {
  const tarjetas = obtenerTarjetas();
  const lista = tarjetas.filter(tarjeta => {
    return favoritos.includes(Number(tarjeta.dataset.id));
  });

  $("#contadorFavoritos").textContent =
    `${lista.length} guardado(s)`;

  contenedorFavoritos.innerHTML = "";

  if (lista.length === 0) {
    contenedorFavoritos.innerHTML = `
      <div class="col-12">
        <div class="empty-state">
          <i class="bi bi-heart fs-2"></i>
          <p class="mt-2 mb-0">
            Todavía no guardaste destinos.
            Pulsa el corazón de una tarjeta.
          </p>
        </div>
      </div>
    `;
    return;
  }

  lista.forEach(tarjeta => {
    const copia = tarjeta.cloneNode(true);

    copia.hidden = false;
    copia.classList.remove("catalog-item");

    actualizarCorazon(copia);

    contenedorFavoritos.appendChild(copia);
  });
}

function alternarFavorito(id) {
  favoritos = favoritos.includes(id)
    ? favoritos.filter(item => item !== id)
    : [...favoritos, id];

  guardarJSON("unitour_favoritos", favoritos);

  obtenerTarjetas().forEach(actualizarCorazon);

  renderFavoritos();

  if (window.Swal) {
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "success",
      title: favoritos.includes(id)
        ? "Lugar guardado en favoritos"
        : "Lugar quitado de favoritos",
      showConfirmButton: false,
      timer: 1700
    });
  }
}





/* =====================================================
   6. BOTONES DE LAS TARJETAS
   Mapa, favoritos y fichas detalladas
===================================================== */

document.addEventListener("click", event => {

  const favorito = event.target.closest("[data-fav]");
  const mapa = event.target.closest("[data-map]");
  const abrirFicha = event.target.closest("[data-abrir-ficha]");

  // FAVORITOS
  if (favorito) {
    alternarFavorito(Number(favorito.dataset.fav));
  }

  // MAPA
  if (mapa) {
    mostrarEnMapa(mapa.dataset.map);
  }

  // FICHA DETALLADA
  if (abrirFicha) {
    const idFicha = abrirFicha.dataset.abrirFicha;
    const ficha = document.getElementById(idFicha);

    if (ficha) {
      const modalFicha = bootstrap.Modal.getOrCreateInstance(ficha);
      modalFicha.show();
    } else {
      console.error("No se encontró la ficha:", idFicha);
    }
  }

});






/* =====================================================
   7. MAPA Y ENLACE A GOOGLE MAPS
===================================================== */
function mostrarEnMapa(consulta) {
  if (!consulta) return;

  const mapaGoogle = $("#mapaGoogle");
  const abrirGoogleMaps = $("#abrirGoogleMaps");
  const seccionMapa = $("#mapa");

  if (!mapaGoogle || !abrirGoogleMaps || !seccionMapa) {
    console.error("No se encontraron los elementos del mapa en el HTML.");
    Swal.fire({
      icon: "error",
      title: "No se encontró el mapa",
      text: "Revisa que existan mapaGoogle, abrirGoogleMaps y mapa en el HTML."
    });
    return;
  }

  const busqueda = encodeURIComponent(consulta);

  Swal.fire({
    title: "Buscando ubicación",
    text: `Buscando ${consulta} en el mapa. Espera…`,
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    didOpen: () => Swal.showLoading()
  });

  setTimeout(() => {
    // Actualizar el mapa y el enlace externo
    mapaGoogle.src =
      `https://maps.google.com/maps?q=${busqueda}&z=16&output=embed`;

    abrirGoogleMaps.href =
      `https://www.google.com/maps/search/?api=1&query=${busqueda}`;

    // Cerrar la alerta antes de desplazarse
    Swal.close();

    // Dar un instante al navegador para cerrar la alerta y luego bajar al mapa
    setTimeout(() => {
      seccionMapa.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 150);
  }, 900);
}


// 8. RETOS CON PROGRESO
function actualizarProgreso() {
  const total = 3;
  const cantidad = retosCompletados.length;
  $("#progresoTexto").textContent = `${cantidad} de ${total} retos`;
  $("#barraProgreso").style.width = `${Math.min(100, cantidad / total * 100)}%`;
  $("#barraProgreso").parentElement.setAttribute("aria-valuenow", String(Math.round(cantidad / total * 100)));


// Mostrar la tarjeta de tour solamente al completar los 3 retos
  const recompensa = $("#tourRecompensa");
  if (recompensa) {
    recompensa.hidden = cantidad < total;
  }

  


  // Botón para comenzar el tour sugerido
const btnComenzarTour = $("#btnComenzarTour");

if (btnComenzarTour) {
  btnComenzarTour.addEventListener("click", () => {
    mostrarEnMapa("Monoblock Central UMSA, La Paz, Bolivia");
  });
}



  document.querySelectorAll(".btn-reto").forEach((boton, indice) => {
    const hecho = retosCompletados.includes(indice);
    boton.classList.toggle("done", hecho);
    boton.disabled = hecho;
    boton.innerHTML = hecho ? '<i class="bi bi-check-circle-fill me-1"></i>Completado' : "Aceptar reto";
  });
}




document.querySelectorAll(".btn-reto").forEach((boton, indice) => {
  boton.addEventListener("click", () => {
    if (!retosCompletados.includes(indice)) retosCompletados.push(indice);
    guardarJSON("unitour_retos", retosCompletados);
    actualizarProgreso();
    Swal.fire({icon:"success",title:"¡Reto aceptado!",text:"Tu aventura comienza ahora.",confirmButtonText:"¡Vamos!"});
  });
});

// 9. MÚSICA: requiere interacción del usuario
const audio = $("#musicaFondo");
$("#btnMusica").addEventListener("click", async () => {
  const boton = $("#btnMusica");
  try {
    if (audio.paused) {
      await audio.play();
      boton.classList.add("playing");
      boton.setAttribute("aria-pressed", "true");
      boton.innerHTML = '<i class="bi bi-pause-fill"></i><span class="d-lg-none ms-2">Pausar</span>';
    } else {
      audio.pause();
      boton.classList.remove("playing");
      boton.setAttribute("aria-pressed", "false");
      boton.innerHTML = '<i class="bi bi-music-note-beamed"></i><span class="d-lg-none ms-2">Música</span>';
    }
  } catch {
    Swal.fire({icon:"info",title:"No se pudo reproducir",text:"Comprueba que el archivo assets/audio/mozart.mp3 exista y vuelve a intentarlo."});
  }
});

// 10. BOTÓN REGISTRARSE: ALERTA ESTILIZADA Y DESPLAZAMIENTO AL FORMULARIO
$("#btnRegistroNav").addEventListener("click", async () => {
  const resultado = await Swal.fire({
    icon:"info",
    title:"¡Únete a UMSA Explora!",
    text:"Completa el formulario para formar parte de nuestra comunidad exploradora.",
    confirmButtonText:"Ir al registro",
    showCancelButton:true,
    cancelButtonText:"Ahora no",
    reverseButtons:true
  });
  if (resultado.isConfirmed) $("#suscripcion").scrollIntoView({behavior:"smooth"});
});

// 11. VALIDACIÓN ESTRICTA DEL FORMULARIO
const edadInput = $("#edad");
const telefonoInput = $("#telefono");
[edadInput, telefonoInput].forEach(input => {
  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "");
    if (input === telefonoInput) input.value = input.value.slice(0, 8);
    if (input === edadInput) input.value = input.value.slice(0, 2);
  });
});

function validarRegistro() {
  const nombre = $("#nombre").value.trim();
  const edad = $("#edad").value.trim();
  const correo = $("#correo").value.trim();
  const telefono = $("#telefono").value.trim();
  const carrera = $("#carrera").value.trim();
  const interes = $("#interes").value;
  const acepta = $("#aceptarDatos").checked;
  const errores = [];

  if (nombre.length < 3) errores.push("Escribe tu nombre completo (mínimo 3 caracteres).");
  if (!/^(?:[1-9]|[1-9][0-9])$/.test(edad) || Number(edad) > 99) errores.push("La edad debe ser un número entre 1 y 99.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) errores.push("El correo no tiene un formato válido.");
  if (!/^\d{8}$/.test(telefono)) errores.push("El teléfono debe tener exactamente 8 números.");
  if (carrera.length < 2) errores.push("Escribe tu carrera.");
  if (!interes) errores.push("Selecciona qué te interesa explorar.");
  if (!acepta) errores.push("Debes aceptar el aviso de uso de datos de esta demostración.");
  return errores;
}

$("#formularioRegistro").addEventListener("submit", async event => {
  event.preventDefault();
  const formulario = event.currentTarget;
  formulario.classList.add("was-validated");
  const errores = validarRegistro();

  if (errores.length) {
    await Swal.fire({
      icon:"error",
      title:"Revisa tus datos",
      html:`<div class="text-start">${errores.map(error => `<p class="mb-2"><i class="bi bi-exclamation-circle text-danger me-2"></i>${error}</p>`).join("")}</div>`,
      confirmButtonText:"Corregir"
    });
    return;
  }

  const registro = {
    nombre:$("#nombre").value.trim(),
    edad:Number($("#edad").value),
    correo:$("#correo").value.trim(),
    telefono:"+591 " + $("#telefono").value,
    carrera:$("#carrera").value.trim(),
    interes:$("#interes").value,
    fecha:new Date().toISOString()
  };

  // Solo demostración local: no se envía a servidor ni se crea una cuenta segura.
  const registros = cargarJSON("unitour_registros_demo", []);
  registros.push(registro);
  guardarJSON("unitour_registros_demo", registros);

  formulario.reset();
  formulario.classList.remove("was-validated");
  await Swal.fire({
    icon:"success",
    title:"¡Registro completado!",
    text:`Gracias, ${registro.nombre}. Tu registro de demostración quedó guardado en este navegador.`,
    confirmButtonText:"¡A explorar!"
  });
});

// 12. INICIALIZACIÓN


renderLugares();



// sincronizar corazones con los guardados
obtenerTarjetas().forEach(actualizarCorazon);

renderFavoritos();
actualizarProgreso();

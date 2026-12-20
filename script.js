/* =========================================================================
   SCRIPT.JS — Portfolio Martina Escribano
   Todo el JavaScript de la web, por partes:
   1. Proyectos del carrusel  2. Funciones comunes  3. Carrusel (Home)
   4. Trituradora (Sobre mí)  5. Formulario de contacto
   Cada parte solo se activa en la página donde está su sección.
   ========================================================================= */

/* #########################################################################
   1. CARRUSEL DE LA HOME: QUÉ PROYECTOS SALEN
   Cada proyecto del carrusel tiene:
   nombre    → el título grande que aparece debajo
   meta      → la línea pequeña de encima del título
   enlace    → su página (déjalo "" si todavía no la tiene: no se podrá pulsar)
   imagen    → la foto del rombo (en blanco y negro; se colorea al pasar el ratón)
   Para quitar o añadir uno, borra o copia su bloque { ... }.
   (Explora y las páginas de cada proyecto se cambian en su propio .html)
   ######################################################################### */

const PROYECTOS = [
  {
    nombre: "Bucle",
    meta: "[Branding, Motion Graphics] — [2025]",
    enlace: "bucle.html",
    imagen: "bucle-portada.jpg",
  },
  {
    nombre: "Ilustraciones Armando",
    meta: "[Ilustración, Branding] — [2025 - 2026]",
    enlace: "ilustraciones-armando.html",
    imagen: "armando-portada.jpg",
  },
  {
    nombre: "Que no te consuma",
    meta: "[Campaña social] — [2025]",
    enlace: "que-no-te-consuma.html",
    imagen: "que-no-te-consuma-portada.jpg",
  },
  {
    nombre: "OHNO Diary",
    meta: "[Editorial] — [2025]",
    enlace: "ohno-diary.html",
    imagen: "ohno-diary-portada.jpg",
  },
  {
    nombre: "Enigma",
    meta: "[Próximamente]",
    enlace: "",
    imagen: "enigma-portada.jpg",
  },
];


/* #########################################################################
   2. FUNCIONES COMUNES
   - Marco de rombo, imágenes y huecos provisionales
   - Aparición de textos al hacer scroll (de arriba abajo)
   - Rombos arrastrables
   ######################################################################### */

const MARCO_SVG =
  '<svg viewBox="0 0 334 424" aria-hidden="true">' +
  '<path d="M155.141 18.6792L15.566 193.538V211.698L0 193.538L155.141 0L166.038 27.5L155.141 18.6792Z"/>' +
  '<path d="M178.366 404.449L317.941 229.59V211.43L333.507 229.59L178.366 423.128L167.469 395.628L178.366 404.449Z"/>' +
  '<path d="M155.141 404.449L15.566 229.59L15.566 211.43L0 229.59L155.141 423.128L166.038 395.628L155.141 404.449Z"/>' +
  '<path d="M178.366 18.6792L317.941 193.538L317.941 211.698L333.507 193.538L178.366 0L167.469 27.5L178.366 18.6792Z"/>' +
  "</svg>";

const GRISES = ["#d9d9d9", "#c4c4c4", "#b0b0b0", "#cfcfcf", "#bababa", "#e0e0e0", "#a6a6a6", "#c9c9c9"];

/* Devuelve una <img> si hay archivo, o un hueco gris con etiqueta si no */
function mediaHTML(ruta, etiqueta, n = 0) {
  if (ruta) return `<img src="${ruta}" alt="${etiqueta}" loading="lazy" draggable="false">`;
  return `<div class="ph" style="--ph:${GRISES[n % GRISES.length]}"><span>${etiqueta}</span></div>`;
}

const dosCifras = (n) => String(n).padStart(2, "0");

/* ---------- Sin viudas ----------
   Une las dos últimas palabras de cada párrafo con un espacio que no se
   rompe, para que la última palabra nunca quede sola en una línea. */
(function evitarViudas() {
  document.querySelectorAll("p.texto, .parrafos p, .puesto .texto").forEach((p) => {
    const recorrer = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    let ultimo = null;
    while (recorrer.nextNode()) if (recorrer.currentNode.nodeValue.trim()) ultimo = recorrer.currentNode;
    if (!ultimo) return;
    // solo en párrafos de verdad: en textos cortos (como los nombres bajo las
    // fotos) no hace falta y no dejaría partir la línea
    if (p.textContent.trim().split(/\s+/).length < 6) return;
    const t = ultimo.nodeValue.replace(/\s+$/, "");
    const i = t.lastIndexOf(" ");
    if (i > 0 && t.length - i < 25) ultimo.nodeValue = t.slice(0, i) + "\u00A0" + t.slice(i + 1);
  });
})();

/* ---------- Aparición de textos ----------
   Cada texto con data-revela aparece de arriba abajo cuando entra en
   pantalla. Al terminar se le quita el recorte del todo (clase
   is-revelado), porque Safari a veces dejaba restos de puntos o rayas. */
function iniciarRevelado() {
  // 1. Envuelve cada palabra en una máscara: <span class="w"><span>palabra</span></span>
  function partir(el) {
    const recorrer = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement.closest("svg, .w") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    const nodos = [];
    while (recorrer.nextNode()) if (recorrer.currentNode.nodeValue.trim()) nodos.push(recorrer.currentNode);
    nodos.forEach((n) => {
      // si el texto está suelto dentro de una rejilla o fila (p. ej. las listas de
      // habilidades), primero se mete en su propio span para que las palabras no
      // se conviertan en celdas separadas y se monten unas sobre otras
      const disp = getComputedStyle(n.parentElement).display;
      if (/grid|flex/.test(disp)) {
        const caja = document.createElement("span");
        n.parentNode.replaceChild(caja, n);
        caja.appendChild(n);
      }
      const trozo = document.createDocumentFragment();
      n.nodeValue.split(/([ \t\n\r]+)/).forEach((t) => {
        if (!t) return;
        if (/^[ \t\n\r]+$/.test(t)) { trozo.appendChild(document.createTextNode(t)); return; }
        const w = document.createElement("span");
        w.className = "w";
        const dentro = document.createElement("span");
        dentro.textContent = t;
        w.appendChild(dentro);
        trozo.appendChild(w);
      });
      n.parentNode.replaceChild(trozo, n);
    });
  }
  // 2. Numera las líneas para que salgan una detrás de otra
  function numerarLineas(el) {
    const palabras = [...el.querySelectorAll(".w")];
    let l = -1, ultimo = -Infinity;
    palabras.forEach((w) => {
      const top = w.getBoundingClientRect().top;
      if (top > ultimo + 8) { l++; ultimo = top; } // nueva línea
      w.firstChild.style.setProperty("--l", Math.min(l, 14));
    });
  }

  let pendientes = [...document.querySelectorAll("[data-revela]:not(.is-visible)")];
  pendientes.forEach(partir);
  let programado = false;

  function terminar(el) {
    if (el.classList.contains("is-revelado")) return;
    el.classList.add("is-revelado");
  }
  function revisar() {
    programado = false;
    const limite = window.innerHeight * 0.94; // cuando ya asoma en pantalla
    pendientes = pendientes.filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < limite && r.bottom > 0) {
        numerarLineas(el);
        requestAnimationFrame(() => el.classList.add("is-visible"));
        const lineas = Math.max(0, ...[...el.querySelectorAll(".w > span")].map((s) => +s.style.getPropertyValue("--l") || 0));
        setTimeout(() => terminar(el), 1350 + lineas * 85);
        return false;
      }
      return true;
    });
    if (!pendientes.length) {
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
    }
  }
  function pedir() {
    if (!programado) { programado = true; requestAnimationFrame(revisar); }
  }
  window.addEventListener("scroll", pedir, { passive: true });
  window.addEventListener("resize", pedir);
  // Espera a que lleguen las tipografías (IvyPresto viene de Adobe Fonts y
  // Grantha es nuestra). Si se anima antes, el texto puede estar invisible
  // mientras sube y luego aparecer de golpe, o cambiar de forma a mitad.
  // Se piden explícitamente para que el navegador no espere a "necesitarlas".
  let listo = Promise.resolve();
  if (document.fonts && document.fonts.load) {
    listo = Promise.all([
      document.fonts.load('400 1em "ivypresto-display"'),
      document.fonts.load('400 1em "Grantha Sangam MN"'),
      document.fonts.load('700 1em "Grantha Sangam MN"'),
    ]).then(() => document.fonts.ready).catch(() => {});
  }
  Promise.race([listo, new Promise((r) => setTimeout(r, 2500))]).then(() => {
    revisar();
    // avisa a los vídeos de que el texto inicial ya está en marcha
    setTimeout(() => document.dispatchEvent(new Event("textos-listos")), 1100);
  });
}

/* ---------- Elementos arrastrables ----------
   Todo lo que tiene data-arrastrable se mueve con ratón o dedo y se queda
   donde lo sueltas. Se mueve con translate3d (capa propia, sin repintar),
   y siempre pasa por debajo del menú fijo. */
let zArrastre = 10;
function hacerArrastrable(el) {
  let inicioX, inicioY, baseX = 0, baseY = 0, id = null;

  // Con el dedo, el rombo no se mueve hasta saber hacia dónde va el gesto:
  // si es hacia arriba/abajo se deja hacer scroll a la página; si es hacia
  // los lados, se arrastra. Con ratón se arrastra en cuanto lo pulsas.
  let decidido = false;
  const empezar = () => {
    decidido = true;
    try { el.setPointerCapture(id); } catch (_) {}
    zArrastre = Math.min(zArrastre + 1, 40);
    el.style.zIndex = zArrastre;
    el.classList.add("is-arrastrando");
  };
  el.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    id = e.pointerId;
    inicioX = e.clientX;
    inicioY = e.clientY;
    baseX = parseFloat(el.dataset.x || 0);
    baseY = parseFloat(el.dataset.y || 0);
    decidido = false;
    if (e.pointerType !== "touch") { e.preventDefault(); empezar(); }
  });
  el.addEventListener("pointermove", (e) => {
    if (e.pointerId !== id) return;
    if (!decidido) {
      const dx = Math.abs(e.clientX - inicioX), dy = Math.abs(e.clientY - inicioY);
      if (dy > 6 && dy >= dx) { id = null; return; } // scroll: el rombo se queda quieto
      if (dx > 6) empezar(); else return;
    }
    const x = baseX + e.clientX - inicioX;
    const y = baseY + e.clientY - inicioY;
    el.dataset.x = x;
    el.dataset.y = y;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  });
  const soltar = (e) => {
    if (e.pointerId !== id) return;
    id = null;
    decidido = false;
    el.classList.remove("is-arrastrando");
  };
  el.addEventListener("pointerup", soltar);
  el.addEventListener("pointercancel", soltar);
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-arrastrable]").forEach(hacerArrastrable);
  iniciarRevelado();
});


/* #########################################################################
   3. CARRUSEL
   ######################################################################### */

/* =========================================================================
   CARRUSEL DE PROYECTOS (Home) — 3D, inspirado en avea.studio
   Cada rombo recorre un camino en profundidad:
   · centro: delante, de frente y grande
   · vecinos: se van hacia el fondo (pequeños, medio escondidos detrás)
   · extremos: vuelven hacia delante muy girados (el borde de fuera se aleja)
   Se arrastra con ratón o dedo, gira sin fin y siempre se para con un
   proyecto centrado. El marco blanco aparece al pasar por el rombo central.
   ========================================================================= */
(function () {
  const cont = document.querySelector(".carrusel");
  if (!cont || typeof PROYECTOS === "undefined") return;

  const metaEl = document.querySelector(".carrusel-meta");
  const nombreEl = document.querySelector(".carrusel-nombre");
  const descEl = document.querySelector(".carrusel-desc");
  const textos = [metaEl, nombreEl]; // el texto de la derecha es fijo (está en index.html)
  // Proyectos destacados. Si son pocos se repiten en el anillo para que
  // nunca se vea saltar una tarjeta de un extremo a otro.
  // Cada proyecto sale una sola vez
  const ANILLO = PROYECTOS;
  const N = ANILLO.length;

  /* Ajustes ------------------------------------------------------------- */
  const SUAVIDAD = 0.085;        // 0–1: más alto = se recoloca más rápido
  const PERSPECTIVA = 4;         // profundidad de la cámara, en anchos de rombo

  /* Camino en 3D según la distancia al centro (0, 1, 2, 3, 4).
     x y z en anchos de rombo (z negativo = hacia el fondo), r = giro en grados */
  /* Anillo en 3D: las tarjetas están repartidas en un círculo que gira.
     La del centro queda delante; las de al lado se van hacia los extremos,
     giradas hacia dentro, y las de atrás asoman detrás de la central.
     RADIO en anchos de foto; GIRO = cuánto se giran las de los lados (grados). */
  const RADIO = 2.25;
  const GIRO = 50;

  /* Crear tarjetas ------------------------------------------------------ */
  const tarjetas = ANILLO.map((p, i) => {
    const t = document.createElement("a");
    t.className = "carrusel-tarjeta";
    if (p.enlace) t.href = p.enlace;
    else t.classList.add("sin-enlace");
    t.draggable = false;
    t.setAttribute("aria-label", p.nombre);
    const fuentes = [p.imagen || ""];
    t.innerHTML =
      '<div class="carrusel-img">' +
      fuentes
        .map((src, k) => `<div class="capa${k === 0 ? " is-activa" : ""}">${mediaHTML(src, `${p.nombre} · ${k + 1}`, i * 3 + k)}</div>`)
        .join("") +
      "</div>" +
      `<div class="marco">${MARCO_SVG}</div>`;
    t._capa = 0;
    cont.appendChild(t);
    return t;
  });

  /* Tamaño del rombo según la pantalla --------------------------------- */
  let W = 300;
  function medir() {
    const vw = window.innerWidth, vh = window.innerHeight;
    W = vw <= 760 ? Math.min(vw * 0.36, 170) : Math.min(260, vw * 0.17, vh * 0.25);
    cont.style.setProperty("--c-ancho", W + "px");
    cont.style.height = Math.round(W * 1.43 * 1.15 + 20) + "px";
    cont.style.perspective = W * PERSPECTIVA + "px";
  }

  /* Estado -------------------------------------------------------------- */
  let pos = 0;      // proyecto centrado (con decimales mientras se mueve)
  let destino = 0;  // proyecto en el que se parará
  let activo = -1;
  let arrastrando = false;
  let seMovio = false;

  const mod = (n, m) => ((n % m) + m) % m;

  function colocar() {
    tarjetas.forEach((t, i) => {
      let d = mod(i - pos, N);
      if (d > N / 2) d -= N;
      const ang = (d / N) * Math.PI * 2;            // ángulo en el anillo
      const x = Math.sin(ang) * RADIO * W;
      const z = (Math.cos(ang) - 1) * RADIO * W;    // 0 delante, negativo al fondo
      const giro = -Math.sin(ang) * GIRO;           // las de los lados miran hacia dentro
      t.style.transform = `translate(-50%, -50%) translate3d(${x}px, 0, ${z}px) rotateY(${giro}deg)`;
      t.style.zIndex = Math.round(1000 + z);
      t.classList.toggle("is-centro", Math.abs(d) < 0.5);
    });

    const nuevo = mod(Math.round(pos), N);
    if (nuevo !== activo) {
      activo = nuevo;
      actualizarTextos();
    }
  }

  function actualizarTextos() {
    const p = ANILLO[activo];
    textos.forEach((el) => (el.style.opacity = 0));
    clearTimeout(actualizarTextos._t);
    actualizarTextos._t = setTimeout(() => {
      metaEl.textContent = p.meta;
      nombreEl.textContent = p.nombre;
      textos.forEach((el) => (el.style.opacity = 1));
    }, 160);
  }

  function bucle() {
    if (!arrastrando) {
      pos += (destino - pos) * SUAVIDAD;
      if (Math.abs(destino - pos) < 0.0005) pos = destino;
    }
    colocar();
    requestAnimationFrame(bucle);
  }

  /* Arrastre ------------------------------------------------------------ */
  let x0, pos0, ultX, ultT, vel, idPuntero = null;
  const unidad = () => W * 0.9; // px que hay que arrastrar para pasar 1 proyecto

  cont.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    idPuntero = e.pointerId;
    arrastrando = true;
    seMovio = false;
    x0 = ultX = e.clientX;
    ultT = performance.now();
    pos0 = pos;
    vel = 0;
  });

  window.addEventListener("pointermove", (e) => {
    if (e.pointerId !== idPuntero) return;
    const dx = e.clientX - x0;
    if (!seMovio && Math.abs(dx) > 6) {
      seMovio = true;
      cont.classList.add("is-arrastrando");
    }
    if (!seMovio) return;
    const ahora = performance.now();
    const dt = Math.max(ahora - ultT, 1);
    vel = 0.8 * vel + 0.2 * ((ultX - e.clientX) / unidad() / dt);
    ultX = e.clientX;
    ultT = ahora;
    // como mucho una tarjeta por gesto, igual que en avea
    pos = pos0 - Math.max(-1, Math.min(1, dx / unidad()));
    destino = pos;
  });

  const soltar = (e) => {
    if (e.pointerId !== idPuntero) return;
    idPuntero = null;
    arrastrando = false;
    cont.classList.remove("is-arrastrando");
    if (seMovio) {
      // basta con un arrastre corto o rápido para pasar a la siguiente
      const movido = pos - pos0;
      const paso = Math.abs(movido) > 0.15 || Math.abs(vel) > 0.0015 ? Math.sign(movido || vel) : 0;
      destino = Math.round(pos0) + paso;
    }
  };
  window.addEventListener("pointerup", soltar);
  window.addEventListener("pointercancel", (e) => {
    soltar(e);
    destino = Math.round(pos);
  });

  /* Clic: el rombo central abre el proyecto; uno lateral se centra */
  tarjetas.forEach((t, i) => {
    t.addEventListener("click", (e) => {
      if (seMovio) {
        e.preventDefault();
        return;
      }
      if (i !== activo) {
        e.preventDefault();
        let d = mod(i - Math.round(pos), N);
        if (d > N / 2) d -= N;
        destino = Math.round(pos) + d;
      }
    });
  });

  /* Teclado */
  cont.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { destino = Math.round(destino) + 1; e.preventDefault(); }
    if (e.key === "ArrowLeft") { destino = Math.round(destino) - 1; e.preventDefault(); }
    if (e.key === "Enter") tarjetas[activo].click();
  });

  medir();
  window.addEventListener("resize", medir);
  colocar();
  requestAnimationFrame(bucle);
})();




/* #########################################################################
   4. TRITURADORA
   ######################################################################### */

/* =========================================================================
   TRITURADORA (About)
   1. Arrastra el retrato a la máquina → entra por la ranura.
   2. Sale por abajo roto en rombos, que caen.
   3. Arrastra cada rombo a la máquina → desaparece dentro.
   4. Cuando entran todos, el retrato vuelve a salir entero.
   Construcción → destrucción → reconstrucción, sin fin.
   ========================================================================= */
(function () {
  const escena = document.querySelector(".trituradora");
  if (!escena) return;

  const retrato = escena.querySelector(".retrato");
  const maquina = escena.querySelector(".maquina");
  const capa = escena.querySelector(".fragmentos");
  const pista = escena.querySelector(".trituradora-pista");

  /* Ajustes ------------------------------------------------------------- */
  const PIEZAS = 8;              // número de trozos en los que se rompe el retrato
  const COLUMNAS = 1.6;          // tamaño de los rombos: cuántos caben a lo ancho del retrato
  const PROPORCION = 171 / 217;  // proporción del rombo (ancho / alto)
  const DURACION_ENTRADA = 1500; // ms que tarda el retrato en entrar
  const DURACION_SALIDA = 1300;  // ms que tarda en volver a salir entero
  const GRAVEDAD = 0.45;
  const TEXTO_INICIO = "Arrastra el retrato a la máquina";
  const TEXTO_ROTO = "Devuelve los trozos a la máquina";

  /* Estado -------------------------------------------------------------- */
  let estado = "cargando"; // reposo | triturando | roto | recomponiendo
  let rx = 0, ry = 0;      // posición del retrato dentro de la escena
  let movido = false;      // si el retrato se ha movido de su sitio
  let fragmentos = [];
  let fisicaActiva = false;

  /* Utilidades ---------------------------------------------------------- */
  const suave = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const salida = (t) => 1 - Math.pow(1 - t, 3);
  const azar = (a, b) => a + Math.random() * (b - a);

  function animar(ms, paso, curva = (t) => t) {
    return new Promise((fin) => {
      const t0 = performance.now();
      const f = (ahora) => {
        const t = Math.min(1, (ahora - t0) / ms);
        paso(curva(t));
        t < 1 ? requestAnimationFrame(f) : fin();
      };
      requestAnimationFrame(f);
    });
  }

  // Medidas actuales de la máquina y del retrato
  function medidas() {
    const mw = maquina.offsetWidth, mh = maquina.offsetHeight;
    const m = { x: maquina.offsetLeft - mw / 2, y: maquina.offsetTop, w: mw, h: mh };
    m.ranura = m.y + mh * 0.42;
    m.cx = m.x + mw / 2;
    const pw = retrato.offsetWidth, ph = retrato.offsetHeight;
    return {
      m, pw, ph,
      W: escena.clientWidth,
      H: escena.clientHeight,
      casaX: m.cx - pw / 2,
      casaY: m.y - ph * 0.96, // el retrato apoyado sobre la máquina
    };
  }

  function ponerRetrato(x, y, recorteAbajo = 0) {
    rx = x; ry = y;
    retrato.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    retrato.style.clipPath = recorteAbajo > 0 ? `inset(0 0 ${recorteAbajo}px 0)` : "";
  }

  function mostrarPista(texto) {
    pista.style.opacity = 0;
    setTimeout(() => {
      pista.textContent = texto;
      pista.style.opacity = 1;
    }, 300);
  }

  function vibrar(ms) {
    maquina.classList.add("is-funcionando");
    clearTimeout(vibrar._t);
    vibrar._t = setTimeout(() => maquina.classList.remove("is-funcionando"), ms);
  }

  /* Imagen que se corta en rombos ---------------------------------------
     Normalmente es la propia <img>. Si la web se abre sin servidor
     (doble clic), el navegador no deja leer sus píxeles; entonces se usa
     una copia incrustada (RETRATO_DATOS, al final de este archivo) para que salgan solo los
     trozos con dibujo y el retrato se pueda recomponer. */
  let fuente = retrato;
  function prepararFuente() {
    try {
      const c = document.createElement("canvas");
      c.width = c.height = 2;
      const x = c.getContext("2d");
      x.drawImage(retrato, 0, 0, 2, 2);
      x.getImageData(0, 0, 1, 1);
    } catch (err) {
      // se espera un instante: la copia está al final de este archivo
      setTimeout(() => {
        const img = new Image();
        img.onload = () => (fuente = img);
        img.src = RETRATO_DATOS;
      }, 0);
    }
  }

  /* Colocar al cargar --------------------------------------------------- */
  function colocarPista() {
    const { m } = medidas();
    pista.style.top = m.y + m.h + 18 + "px";
  }

  function iniciar() {
    colocarPista();
    const g = medidas();
    ponerRetrato(g.casaX, g.casaY);
    retrato.classList.add("is-listo");
    estado = "reposo";
    prepararFuente();
  }
  if (retrato.complete && retrato.naturalWidth) iniciar();
  else retrato.addEventListener("load", iniciar);

  /* Arrastrar el retrato ------------------------------------------------ */
  let id = null, sx, sy, bx, by;
  retrato.addEventListener("pointerdown", (e) => {
    if (estado !== "reposo" || e.button !== 0) return;
    e.preventDefault();
    id = e.pointerId;
    retrato.setPointerCapture(id);
    sx = e.clientX; sy = e.clientY; bx = rx; by = ry;
    retrato.classList.add("is-arrastrando");
  });
  retrato.addEventListener("pointermove", (e) => {
    if (e.pointerId !== id) return;
    movido = true;
    ponerRetrato(bx + e.clientX - sx, by + e.clientY - sy);
  });
  const soltarRetrato = (e) => {
    if (e.pointerId !== id) return;
    id = null;
    retrato.classList.remove("is-arrastrando");
    const g = medidas();
    const centroX = rx + g.pw / 2;
    const tocaMaquina =
      ry + g.ph > g.m.y + 8 &&          // el borde de abajo llega a la máquina
      ry < g.m.y + g.m.h &&             // y no está entero por debajo
      centroX > g.m.x && centroX < g.m.x + g.m.w;
    if (tocaMaquina) triturar();
  };
  retrato.addEventListener("pointerup", soltarRetrato);
  retrato.addEventListener("pointercancel", soltarRetrato);

  /* 1-2. Triturar ------------------------------------------------------- */
  async function triturar() {
    estado = "triturando";
    pista.style.opacity = 0;
    const g = medidas();
    const { m, pw, ph } = g;

    // Se coloca encima de la ranura
    const x0 = rx, y0 = ry, yArriba = m.ranura - ph;
    await animar(280, (t) => ponerRetrato(x0 + (g.casaX - x0) * t, y0 + (yArriba - y0) * t), suave);

    // Prepara los trozos (todavía dentro de la máquina)
    fragmentos = crearFragmentos(pw, ph, g);
    capa.style.clipPath = `inset(${m.y + m.h}px 0 0 0)`; // no se ven hasta que salen por abajo
    maquina.classList.add("is-funcionando");

    // El retrato entra por la ranura y los trozos van saliendo por abajo
    const inicio = performance.now();
    fragmentos.forEach((f) => {
      // Lo primero que entra es la parte de abajo del dibujo, así que sale antes
      const retraso = 250 + ((ph - (f.fy + f.h)) / ph) * DURACION_ENTRADA;
      setTimeout(() => {
        f.el.style.visibility = "visible";
        f.vy = azar(2, 4);
        f.vx = (f.x + f.w / 2 - m.cx) * 0.03 + azar(-3, 3);
        f.vr = azar(-5, 5);
        f.fisica = true;
        arrancarFisica();
      }, Math.max(250, retraso));
    });

    await animar(DURACION_ENTRADA, (t) => {
      const y = yArriba + ph * t;
      ponerRetrato(g.casaX, y, Math.max(0, y + ph - m.ranura));
    });
    retrato.style.visibility = "hidden";

    setTimeout(() => {
      capa.style.clipPath = "";
      maquina.classList.remove("is-funcionando");
      estado = "roto";
      mostrarPista(TEXTO_ROTO);
    }, Math.max(0, 250 + DURACION_ENTRADA + 500 - (performance.now() - inicio)));
  }

  /* Cortar el dibujo en rombos ------------------------------------------
     Se cortan rombos con dos redes encajadas (cubren todo el dibujo sin
     huecos) y se quedan los PIEZAS trozos con más dibujo. Con COLUMNAS = 1.6
     salen 9 trozos con tinta; el noveno es una esquina casi vacía. */
  function crearFragmentos(pw, ph, g) {
    capa.innerHTML = "";
    const w = pw / COLUMNAS;
    const h = w / PROPORCION;
    const filas = Math.ceil(ph / h);
    const cols = Math.ceil(COLUMNAS);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const candidatos = [];
    for (let f = 0; f <= filas; f++) {
      for (let c = 0; c <= cols; c++) {
        for (const [cx, cy] of [[c * w, f * h], [c * w + w / 2, f * h + h / 2]]) {
          const fx = cx - w / 2, fy = cy - h / 2;
          if (fx + w <= 0 || fy + h <= 0 || fx >= pw || fy >= ph) continue;
          const lienzo = document.createElement("canvas");
          lienzo.width = Math.round(w * dpr);
          lienzo.height = Math.round(h * dpr);
          const ctx = lienzo.getContext("2d");
          ctx.scale(dpr, dpr);
          ctx.beginPath();
          ctx.moveTo(w / 2, 0);
          ctx.lineTo(w, h / 2);
          ctx.lineTo(w / 2, h);
          ctx.lineTo(0, h / 2);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(fuente, -fx, -fy, pw, ph);
          let tinta = 0;
          try {
            const datos = ctx.getImageData(0, 0, lienzo.width, lienzo.height).data;
            for (let i = 3; i < datos.length; i += 4) tinta += datos[i];
          } catch (err) {
            tinta = (Math.min(fx + w, pw) - Math.max(fx, 0)) * (Math.min(fy + h, ph) - Math.max(fy, 0));
          }
          if (tinta > 0) candidatos.push({ lienzo, fx, fy, tinta });
        }
      }
    }
    candidatos.sort((a, b) => b.tinta - a.tinta);
    return candidatos.slice(0, PIEZAS).map(({ lienzo, fx, fy }) => {
      const el = document.createElement("div");
      el.className = "fragmento";
      el.style.width = w + "px";
      el.style.height = h + "px";
      el.style.visibility = "hidden";
      el.appendChild(lienzo);
      capa.appendChild(el);
      const frag = {
        el, w, h, fx, fy,
        x: g.casaX + fx,
        y: g.m.y + g.m.h - h - 4,
        r: 0, vx: 0, vy: 0, vr: 0,
        fisica: false,
      };
      pintarFragmento(frag);
      hacerFragmentoArrastrable(frag);
      return frag;
    });
  }

  function pintarFragmento(f, recorteAbajo = 0) {
    f.el.style.transform = `translate3d(${f.x}px, ${f.y}px, 0) rotate(${f.r}deg)`;
    f.el.style.clipPath = recorteAbajo > 0 ? `inset(0 0 ${recorteAbajo}px 0)` : "";
  }

  /* Física: los trozos caen y rebotan en el suelo ----------------------- */
  function arrancarFisica() {
    if (fisicaActiva) return;
    fisicaActiva = true;
    requestAnimationFrame(pasoFisica);
  }
  function pasoFisica() {
    const W = escena.clientWidth, H = escena.clientHeight;
    const fondo = H - 14; // "suelo" donde se apoyan los trozos (abajo de la sección)
    let quedan = false;
    fragmentos.forEach((f) => {
      if (!f.fisica) return;
      quedan = true;
      f.vy += GRAVEDAD;
      f.x += f.vx;
      f.y += f.vy;
      f.r += f.vr;
      const suelo = fondo - f.h;
      if (f.y > suelo) {
        f.y = suelo;
        f.vy *= -0.3;
        f.vx *= 0.7;
        f.vr *= 0.5;
        if (Math.abs(f.vy) < 1.2) { f.vy = 0; f.vx *= 0.8; }
        if (Math.abs(f.vy) < 0.1 && Math.abs(f.vx) < 0.1) f.fisica = false;
      }
      // los trozos nunca se salen de la escena
      if (f.x < 0) { f.x = 0; f.vx = Math.abs(f.vx) * 0.5; }
      if (f.x > W - f.w) { f.x = W - f.w; f.vx = -Math.abs(f.vx) * 0.5; }
      pintarFragmento(f);
    });
    if (quedan) requestAnimationFrame(pasoFisica);
    else fisicaActiva = false;
  }

  /* 3. Arrastrar trozos de vuelta --------------------------------------- */
  function hacerFragmentoArrastrable(f) {
    let pid = null, sx, sy, bx, by;
    f.el.addEventListener("pointerdown", (e) => {
      if (f.tragando || e.button !== 0) return;
      e.preventDefault();
      pid = e.pointerId;
      f.el.setPointerCapture(pid);
      f.fisica = false;
      sx = e.clientX; sy = e.clientY; bx = f.x; by = f.y;
      f.el.classList.add("is-arrastrando");
    });
    f.el.addEventListener("pointermove", (e) => {
      if (e.pointerId !== pid) return;
      f.x = bx + e.clientX - sx;
      f.y = by + e.clientY - sy;
      pintarFragmento(f);
    });
    const soltar = (e) => {
      if (e.pointerId !== pid) return;
      pid = null;
      f.el.classList.remove("is-arrastrando");
      const { m } = medidas();
      const cx = f.x + f.w / 2, cy = f.y + f.h / 2;
      const margen = 14;
      const dentro =
        cx > m.x - margen && cx < m.x + m.w + margen &&
        cy > m.y - f.h * 0.5 && cy < m.y + m.h + margen;
      if (dentro) tragar(f);
      // Si no, el trozo se queda donde lo sueltas
    };
    f.el.addEventListener("pointerup", soltar);
    f.el.addEventListener("pointercancel", soltar);
  }

  async function tragar(f) {
    f.tragando = true;
    f.el.style.pointerEvents = "none";
    f.el.style.zIndex = 7; // por delante de la máquina mientras entra
    const { m } = medidas();
    const x0 = f.x, y0 = f.y, r0 = f.r;
    const xd = m.cx - f.w / 2, yd = m.ranura - f.h;
    await animar(260, (t) => {
      f.x = x0 + (xd - x0) * t;
      f.y = y0 + (yd - y0) * t;
      f.r = r0 * (1 - t);
      pintarFragmento(f);
    }, suave);
    vibrar(500);
    await animar(380, (t) => {
      f.y = yd + f.h * t;
      pintarFragmento(f, Math.max(0, f.y + f.h - m.ranura));
    });
    f.el.remove();
    fragmentos = fragmentos.filter((q) => q !== f);
    if (fragmentos.length === 0 && estado === "roto") recomponer();
  }

  /* 4. El retrato vuelve a salir entero --------------------------------- */
  async function recomponer() {
    estado = "recomponiendo";
    pista.style.opacity = 0;
    const g = medidas();
    retrato.style.visibility = "visible";
    maquina.classList.add("is-funcionando");
    await animar(DURACION_SALIDA, (t) => {
      const y = g.m.ranura + (g.casaY - g.m.ranura) * t;
      ponerRetrato(g.casaX, y, Math.max(0, y + g.ph - g.m.ranura));
    }, salida);
    ponerRetrato(g.casaX, g.casaY);
    maquina.classList.remove("is-funcionando");
    movido = false;
    estado = "reposo";
    mostrarPista(TEXTO_INICIO);
  }

  /* Al cambiar el tamaño de la ventana ---------------------------------- */
  let tr;
  window.addEventListener("resize", () => {
    clearTimeout(tr);
    tr = setTimeout(() => {
      colocarPista();
      if (estado === "reposo") {
        const g = medidas();
        if (!movido) ponerRetrato(g.casaX, g.casaY);
        else ponerRetrato(Math.min(rx, g.W - g.pw * 0.5), Math.min(ry, g.H - g.ph * 0.5));
      }
      if (estado === "roto") {
        const W = escena.clientWidth;
        fragmentos.forEach((f) => {
          f.x = Math.min(Math.max(f.x, 0), W - f.w);
          f.fisica = true; // vuelven a caer al nuevo suelo
        });
        arrancarFisica();
      }
    }, 150);
  });
})();




/* #########################################################################
   5. FORMULARIO DE CONTACTO
   Envía el mensaje a tu correo con FormSubmit sin salir de la página.
   La primera vez, FormSubmit te manda un correo para activar el formulario:
   hasta que pulses el botón de ese correo no llegan los mensajes.
   ######################################################################### */
(function () {
  if (document.body.dataset.pagina !== "contacto") return;
  const form = document.querySelector(".formulario");
  const aviso = document.querySelector(".formulario-aviso");
  const boton = form.querySelector("button[type=submit]");
  const etiqueta = boton.querySelector(".btn-label");

  // Si vuelve de FormSubmit sin JavaScript (contacto.html?enviado=1)
  if (new URLSearchParams(location.search).has("enviado")) {
    aviso.textContent = "¡Gracias! Tu mensaje se ha enviado. Te responderé lo antes posible.";
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (form.querySelector("[name=_honey]").value) return; // robot
    const datos = Object.fromEntries(new FormData(form));
    delete datos._next;
    boton.disabled = true;
    etiqueta.textContent = "Enviando…";
    aviso.textContent = "";
    try {
      const r = await fetch(form.action.replace("formsubmit.co/", "formsubmit.co/ajax/"), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(datos),
      });
      const res = await r.json().catch(() => ({}));
      if (r.ok && String(res.success) === "true") {
        form.reset();
        aviso.textContent = "¡Gracias! Tu mensaje se ha enviado. Te responderé lo antes posible.";
      } else {
        throw new Error(res.message || "error");
      }
    } catch (err) {
      aviso.textContent = "No se ha podido enviar. Escríbeme directamente a mescribano.creations@gmail.com";
    } finally {
      boton.disabled = false;
      etiqueta.textContent = "Enviar mensaje";
    }
  });
})();


/* #########################################################################
   6. VÍDEOS: PAUSA Y SONIDO
   [Pausa] / [Reproducir] para o sigue el vídeo (también al hacer clic en él).
   Los navegadores no dejan que un vídeo suene solo al cargar la página,
   así que empiezan en silencio y [Activar sonido] lo enciende.
   Si se activa el sonido de un vídeo, los demás se silencian.
   ######################################################################### */
(function () {
  const videos = [...document.querySelectorAll(".media > video")];
  const caja = (v) => v.parentElement;
  const pintar = (v) => {
    const p = caja(v).querySelector(".pausa");
    const s = caja(v).querySelector(".sonido");
    // un vídeo automático que aún no ha empezado (o que se paró solo al salir
    // de pantalla) sigue mostrando [Pausa]; solo cambia si lo paras tú
    const parado = v.paused && (!v.hasAttribute("data-auto") || v._parado);
    if (p) p.textContent = parado ? "[Reproducir]" : "[Pausa]";
    if (s) {
      s.textContent = v.muted ? "[Activar sonido]" : "[Silenciar]";
      s.setAttribute("aria-pressed", String(!v.muted));
    }
  };
  const alternarPausa = (v) => { if (v.paused) v.play(); else v.pause(); };

  videos.forEach((v) => {
    v.addEventListener("play", () => pintar(v));
    v.addEventListener("pause", () => pintar(v));
    v.addEventListener("click", () => alternarPausa(v));
    const p = caja(v).querySelector(".pausa");
    if (p) p.addEventListener("click", () => alternarPausa(v));
    const s = caja(v).querySelector(".sonido");
    if (s) s.addEventListener("click", () => {
      const activar = v.muted;
      videos.forEach((o) => { o.muted = true; pintar(o); });
      v.muted = !activar;
      if (activar) { v.currentTime = 0; v.play(); }
      pintar(v);
    });
    pintar(v);
  });

  // Los vídeos no empiezan a descargarse ni a reproducirse hasta que el texto
  // de arriba ya ha salido: así no le quitan fluidez a la animación ni
  // retrasan las tipografías. Luego solo se reproducen cuando se ven en
  // pantalla (y si los has parado tú, se quedan parados).
  const auto = videos.filter((v) => v.hasAttribute("data-auto"));
  if (!auto.length) return;
  auto.forEach((v) => {
    v.addEventListener("pause", () => { if (!v._porScroll) v._parado = true; v._porScroll = false; pintar(v); });
    v.addEventListener("play", () => { v._parado = false; pintar(v); });
  });
  let empezar = false;
  const visibles = new Set();
  const intentar = (v) => {
    if (!empezar || v._parado || !visibles.has(v)) return;
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  };
  const obs = "IntersectionObserver" in window ? new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) { visibles.add(e.target); intentar(e.target); }
      else {
        visibles.delete(e.target);
        if (!e.target.paused) { e.target._porScroll = true; e.target.pause(); }
      }
    });
  }, { threshold: 0.2 }) : null;
  auto.forEach((v) => { if (obs) obs.observe(v); else visibles.add(v); });
  const arrancar = () => {
    if (empezar) return;
    empezar = true;
    auto.forEach(intentar);
  };
  document.addEventListener("textos-listos", arrancar);
  setTimeout(arrancar, 4500); // por si acaso
})();


/* #########################################################################
   COPIA DEL RETRATO
   Solo se usa si abres la web con doble clic (sin servidor), para que la
   trituradora pueda cortarlo. En GitHub Pages se usa retrato-martina.png.
   ######################################################################### */
const RETRATO_DATOS = "data:image/png;base64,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";


/* #########################################################################
   MENÚ DE MÓVIL
   El botón «Menú» abre un panel negro arriba a la derecha (como en avea):
   el panel se despliega desde la esquina y los enlaces aparecen uno a uno.
   Se cierra con la ×, con Esc, tocando fuera o al elegir un enlace.
   ######################################################################### */
(function () {
  const boton = document.querySelector(".menu-boton");
  const panel = document.getElementById("menu-movil");
  if (!boton || !panel) return;
  const cerrarBtn = panel.querySelector(".menu-cerrar");
  const abrir = () => {
    panel.classList.add("is-abierto");
    panel.setAttribute("aria-hidden", "false");
    boton.setAttribute("aria-expanded", "true");
    setTimeout(() => cerrarBtn && cerrarBtn.focus({ preventScroll: true }), 50);
  };
  const cerrar = (devolverFoco) => {
    if (!panel.classList.contains("is-abierto")) return;
    panel.classList.remove("is-abierto");
    panel.setAttribute("aria-hidden", "true");
    boton.setAttribute("aria-expanded", "false");
    if (devolverFoco) boton.focus({ preventScroll: true });
  };
  boton.addEventListener("click", (e) => {
    e.stopPropagation();
    panel.classList.contains("is-abierto") ? cerrar(true) : abrir();
  });
  if (cerrarBtn) cerrarBtn.addEventListener("click", () => cerrar(true));
  panel.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => cerrar(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrar(true); });
  document.addEventListener("pointerdown", (e) => {
    if (panel.classList.contains("is-abierto") && !panel.contains(e.target) && e.target !== boton) cerrar(false);
  });
  // si la ventana se hace grande (girar la tablet), se cierra
  window.addEventListener("resize", () => { if (window.innerWidth > 760) cerrar(false); });
})();

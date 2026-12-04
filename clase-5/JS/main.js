/* =========================================================
   NEÓN FEST — JavaScript
   ========================================================= */

/* =========================================================
   CLASE 4 · DOM, EVENTOS, FECHAS Y TEMPORIZADORES
   ========================================================= */

// ---------- 1. Seleccionar elementos ----------
const header = document.getElementById('header');
const navMenu = document.getElementById('nav-menu');
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.querySelectorAll('.nav__link');

// ---------- 2. Menú hamburguesa ----------
function cerrarMenu() {
  navMenu.classList.remove('show');
  navToggle.textContent = '☰';
  navToggle.setAttribute('aria-expanded', 'false');
}

navToggle.addEventListener('click', () => {
  const abierto = navMenu.classList.toggle('show');
  navToggle.textContent = abierto ? '✕' : '☰';
  navToggle.setAttribute('aria-expanded', abierto);
});

navLinks.forEach(link => link.addEventListener('click', cerrarMenu));

// ---------- 3. Header y enlace activo al hacer scroll ----------
const secciones = document.querySelectorAll('section[id]');

function actualizarNavegacion() {
  header.classList.toggle('scrolled', window.scrollY > 50);

  let seccionActual = '';
  secciones.forEach(seccion => {
    if (window.scrollY >= seccion.offsetTop - 150) {
      seccionActual = seccion.id;
    }
  });

  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + seccionActual);
  });
}

window.addEventListener('scroll', actualizarNavegacion);
actualizarNavegacion();

// ---------- 4. Cuenta regresiva ----------
// Cambia esta fecha para hacer pruebas (formato AAAA-MM-DDTHH:MM:SS)
const FECHA_FESTIVAL = new Date('2027-03-20T16:00:00');

const reloj = {
  dias: document.getElementById('dias'),
  horas: document.getElementById('horas'),
  minutos: document.getElementById('minutos'),
  segundos: document.getElementById('segundos')
};

// Convierte 7 en "07"
function dosDigitos(numero) {
  return String(numero).padStart(2, '0');
}

// Solo cambia el número (y lo anima) si su valor es diferente
function pintar(elemento, valor) {
  const texto = dosDigitos(valor);
  if (elemento.textContent === texto) return;
  elemento.textContent = texto;
  elemento.classList.remove('tick');
  void elemento.offsetWidth; // reinicia la animación
  elemento.classList.add('tick');
}

function actualizarCuentaRegresiva() {
  const ahora = new Date();
  const diferencia = FECHA_FESTIVAL - ahora; // milisegundos que faltan

  if (diferencia <= 0) {
    document.getElementById('countdown').innerHTML =
      '<p class="neon-text section__title">¡El festival ya comenzó! 🎉</p>';
    clearInterval(intervalo);
    return;
  }

  const segundosTotales = Math.floor(diferencia / 1000);
  pintar(reloj.dias, Math.floor(segundosTotales / 86400));
  pintar(reloj.horas, Math.floor((segundosTotales % 86400) / 3600));
  pintar(reloj.minutos, Math.floor((segundosTotales % 3600) / 60));
  pintar(reloj.segundos, segundosTotales % 60);
}

const intervalo = setInterval(actualizarCuentaRegresiva, 1000);
actualizarCuentaRegresiva();

// ---------- 5. Pestañas de horarios ----------
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

tabButtons.forEach(boton => {
  boton.addEventListener('click', () => {
    tabButtons.forEach(b => b.classList.remove('active'));
    tabPanels.forEach(panel => panel.classList.remove('active'));

    boton.classList.add('active');
    document.getElementById(boton.dataset.tab).classList.add('active');
  });
});


/* =========================================================
   CLASE 5 · CARRITO, LIGHTBOX, VALIDACIÓN Y EFECTOS
   ========================================================= */

// ---------- 6. Aparecer al hacer scroll ----------
const observador = new IntersectionObserver(entradas => {
  entradas.forEach(entrada => {
    if (entrada.isIntersecting) {
      entrada.target.classList.add('visible');
      observador.unobserve(entrada.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach(el => observador.observe(el));

// ---------- 7. Notificaciones (toast) ----------
function mostrarToast(mensaje, tipo = 'ok') {
  const toast = document.createElement('div');
  toast.className = 'toast';
  if (tipo === 'error') toast.classList.add('toast--error');
  toast.textContent = mensaje;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 50);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 500);
  }, 3500);
}

// ---------- 8. Carrito de boletos ----------
const tickets = document.querySelectorAll('.ticket');
const resumenLista = document.getElementById('summary-list');
const totalTexto = document.getElementById('total');
const MAXIMO_POR_TIPO = 10;

// Formatea números como dinero: 3400 → "$3,400.00"
const formatoMoneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

function actualizarResumen() {
  let total = 0;
  let cantidadTotal = 0;
  resumenLista.innerHTML = '';

  tickets.forEach(ticket => {
    const cantidad = Number(ticket.querySelector('.qty__value').textContent);
    if (cantidad === 0) return;

    const subtotal = cantidad * Number(ticket.dataset.price);
    total += subtotal;
    cantidadTotal += cantidad;

    const fila = document.createElement('li');
    fila.innerHTML = `<span>${cantidad} × ${ticket.dataset.name}</span><strong>${formatoMoneda.format(subtotal)}</strong>`;
    resumenLista.appendChild(fila);
  });

  if (cantidadTotal === 0) {
    resumenLista.innerHTML = '<li class="summary__empty">Aún no agregas boletos</li>';
  }

  totalTexto.textContent = formatoMoneda.format(total);
  return cantidadTotal;
}

tickets.forEach(ticket => {
  const valor = ticket.querySelector('.qty__value');

  ticket.querySelectorAll('.qty__btn').forEach(boton => {
    boton.addEventListener('click', () => {
      let cantidad = Number(valor.textContent);

      if (boton.dataset.action === 'sumar') {
        if (cantidad >= MAXIMO_POR_TIPO) {
          mostrarToast(`Máximo ${MAXIMO_POR_TIPO} boletos ${ticket.dataset.name} por compra`, 'error');
          return;
        }
        cantidad++;
      } else if (cantidad > 0) {
        cantidad--;
      }

      valor.textContent = cantidad;
      valor.classList.remove('bump');
      void valor.offsetWidth;
      valor.classList.add('bump');

      ticket.classList.toggle('selected', cantidad > 0);
      actualizarResumen();
    });
  });
});

document.getElementById('buy-btn').addEventListener('click', () => {
  const cantidad = actualizarResumen();

  if (cantidad === 0) {
    mostrarToast('Agrega al menos un boleto 🎟️', 'error');
    return;
  }

  mostrarToast(`¡Listo! Compraste ${cantidad} boleto${cantidad > 1 ? 's' : ''}. Nos vemos en NEÓN FEST 🎉`);
  lanzarConfeti();

  // Reiniciamos el carrito
  tickets.forEach(ticket => {
    ticket.querySelector('.qty__value').textContent = '0';
    ticket.classList.remove('selected');
  });
  actualizarResumen();
});

// ---------- 9. Confeti ----------
function lanzarConfeti() {
  const colores = ['#ff2fd6', '#00f0ff', '#fff04d', '#8a2be2', '#00f5a0'];

  for (let i = 0; i < 80; i++) {
    const pieza = document.createElement('span');
    pieza.className = 'confetti';
    pieza.style.left = Math.random() * 100 + 'vw';
    pieza.style.background = colores[Math.floor(Math.random() * colores.length)];
    pieza.style.animationDuration = 2 + Math.random() * 2 + 's';
    pieza.style.animationDelay = Math.random() * 0.5 + 's';
    document.body.appendChild(pieza);

    pieza.addEventListener('animationend', () => pieza.remove());
  }
}

// ---------- 10. Galería con lightbox ----------
const fotos = [...document.querySelectorAll('.gallery__item')];
let fotoActual = 0;

// Creamos el lightbox desde JavaScript
const lightbox = document.createElement('div');
lightbox.className = 'lightbox';
lightbox.innerHTML = `
  <button class="lightbox__close" aria-label="Cerrar">✕</button>
  <button class="lightbox__nav lightbox__nav--prev" aria-label="Anterior">‹</button>
  <figure class="lightbox__content">
    <div class="lightbox__emoji"></div>
    <figcaption class="lightbox__caption"></figcaption>
  </figure>
  <button class="lightbox__nav lightbox__nav--next" aria-label="Siguiente">›</button>
`;
document.body.appendChild(lightbox);

const lightboxContenido = lightbox.querySelector('.lightbox__content');

function mostrarFoto(indice) {
  // El % hace que después de la última vuelva a la primera (y al revés)
  fotoActual = (indice + fotos.length) % fotos.length;
  const foto = fotos[fotoActual];

  lightboxContenido.style.setProperty('--tile', foto.style.getPropertyValue('--tile'));
  lightbox.querySelector('.lightbox__emoji').textContent = foto.dataset.emoji;
  lightbox.querySelector('.lightbox__caption').textContent = foto.dataset.caption;
}

function abrirLightbox(indice) {
  mostrarFoto(indice);
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden'; // evita que la página se mueva detrás
}

function cerrarLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

fotos.forEach((foto, indice) => {
  foto.addEventListener('click', () => abrirLightbox(indice));
});

lightbox.querySelector('.lightbox__close').addEventListener('click', cerrarLightbox);
lightbox.querySelector('.lightbox__nav--prev').addEventListener('click', () => mostrarFoto(fotoActual - 1));
lightbox.querySelector('.lightbox__nav--next').addEventListener('click', () => mostrarFoto(fotoActual + 1));

// Clic en el fondo oscuro = cerrar
lightbox.addEventListener('click', evento => {
  if (evento.target === lightbox) cerrarLightbox();
});

// Control con el teclado
document.addEventListener('keydown', evento => {
  if (!lightbox.classList.contains('open')) return;
  if (evento.key === 'Escape') cerrarLightbox();
  if (evento.key === 'ArrowLeft') mostrarFoto(fotoActual - 1);
  if (evento.key === 'ArrowRight') mostrarFoto(fotoActual + 1);
});

// ---------- 11. Validación del newsletter ----------
const newsletterForm = document.getElementById('newsletter-form');
const emailInput = document.getElementById('email');
const emailError = document.getElementById('email-error');
newsletterForm.noValidate = true;

function correoValido(correo) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
}

newsletterForm.addEventListener('submit', evento => {
  evento.preventDefault();
  const correo = emailInput.value.trim();

  emailInput.classList.remove('error');
  void emailInput.offsetWidth;

  if (!correoValido(correo)) {
    emailInput.classList.add('error');
    emailError.textContent = correo === '' ? 'Escribe tu correo 👀' : 'Ese correo no parece válido';
    return;
  }

  emailError.textContent = '';
  mostrarToast(`¡Bienvenid@ a la tribu! Te escribiremos a ${correo} 💌`);
  newsletterForm.reset();
});

// ---------- 12. Luz que sigue al mouse (solo en computadora) ----------
if (window.matchMedia('(pointer: fine)').matches) {
  const luz = document.createElement('div');
  luz.className = 'cursor-glow';
  document.body.appendChild(luz);

  window.addEventListener('mousemove', evento => {
    luz.style.transform = `translate(${evento.clientX}px, ${evento.clientY}px)`;
  });
}

// ---------- 13. Año automático ----------
document.getElementById('year').textContent = new Date().getFullYear();
/* =========================================================
   NEÓN FEST — JavaScript
   ========================================================= */

/* =========================================================
   CLASE 4 · DOM, EVENTOS, FECHAS Y TEMPORIZADORES
   ========================================================= */

// ---------- 1. Seleccionar elementos ----------
const header = document.getElementById('header');
const navMenu = document.getElementById('nav-menu');
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.querySelectorAll('.nav__link');

// ---------- 2. Menú hamburguesa ----------
function cerrarMenu() {
  navMenu.classList.remove('show');
  navToggle.textContent = '☰';
  navToggle.setAttribute('aria-expanded', 'false');
}

navToggle.addEventListener('click', () => {
  const abierto = navMenu.classList.toggle('show');
  navToggle.textContent = abierto ? '✕' : '☰';
  navToggle.setAttribute('aria-expanded', abierto);
});

navLinks.forEach(link => link.addEventListener('click', cerrarMenu));

// ---------- 3. Header y enlace activo al hacer scroll ----------
const secciones = document.querySelectorAll('section[id]');

function actualizarNavegacion() {
  header.classList.toggle('scrolled', window.scrollY > 50);

  let seccionActual = '';
  secciones.forEach(seccion => {
    if (window.scrollY >= seccion.offsetTop - 150) {
      seccionActual = seccion.id;
    }
  });

  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + seccionActual);
  });
}

window.addEventListener('scroll', actualizarNavegacion);
actualizarNavegacion();

// ---------- 4. Cuenta regresiva ----------
// Cambia esta fecha para hacer pruebas (formato AAAA-MM-DDTHH:MM:SS)
const FECHA_FESTIVAL = new Date('2027-03-20T16:00:00');

const reloj = {
  dias: document.getElementById('dias'),
  horas: document.getElementById('horas'),
  minutos: document.getElementById('minutos'),
  segundos: document.getElementById('segundos')
};

// Convierte 7 en "07"
function dosDigitos(numero) {
  return String(numero).padStart(2, '0');
}

// Solo cambia el número (y lo anima) si su valor es diferente
function pintar(elemento, valor) {
  const texto = dosDigitos(valor);
  if (elemento.textContent === texto) return;
  elemento.textContent = texto;
  elemento.classList.remove('tick');
  void elemento.offsetWidth; // reinicia la animación
  elemento.classList.add('tick');
}

function actualizarCuentaRegresiva() {
  const ahora = new Date();
  const diferencia = FECHA_FESTIVAL - ahora; // milisegundos que faltan

  if (diferencia <= 0) {
    document.getElementById('countdown').innerHTML =
      '<p class="neon-text section__title">¡El festival ya comenzó! 🎉</p>';
    clearInterval(intervalo);
    return;
  }

  const segundosTotales = Math.floor(diferencia / 1000);
  pintar(reloj.dias, Math.floor(segundosTotales / 86400));
  pintar(reloj.horas, Math.floor((segundosTotales % 86400) / 3600));
  pintar(reloj.minutos, Math.floor((segundosTotales % 3600) / 60));
  pintar(reloj.segundos, segundosTotales % 60);
}

const intervalo = setInterval(actualizarCuentaRegresiva, 1000);
actualizarCuentaRegresiva();

// ---------- 5. Pestañas de horarios ----------
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

tabButtons.forEach(boton => {
  boton.addEventListener('click', () => {
    tabButtons.forEach(b => b.classList.remove('active'));
    tabPanels.forEach(panel => panel.classList.remove('active'));

    boton.classList.add('active');
    document.getElementById(boton.dataset.tab).classList.add('active');
  });
});


/* =========================================================
   CLASE 5 · CARRITO, LIGHTBOX, VALIDACIÓN Y EFECTOS
   ========================================================= */

// ---------- 6. Aparecer al hacer scroll ----------
const observador = new IntersectionObserver(entradas => {
  entradas.forEach(entrada => {
    if (entrada.isIntersecting) {
      entrada.target.classList.add('visible');
      observador.unobserve(entrada.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach(el => observador.observe(el));

// ---------- 7. Notificaciones (toast) ----------
function mostrarToast(mensaje, tipo = 'ok') {
  const toast = document.createElement('div');
  toast.className = 'toast';
  if (tipo === 'error') toast.classList.add('toast--error');
  toast.textContent = mensaje;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 50);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 500);
  }, 3500);
}

// ---------- 8. Carrito de boletos ----------
const tickets = document.querySelectorAll('.ticket');
const resumenLista = document.getElementById('summary-list');
const totalTexto = document.getElementById('total');
const MAXIMO_POR_TIPO = 10;

// Formatea números como dinero: 3400 → "$3,400.00"
const formatoMoneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

function actualizarResumen() {
  let total = 0;
  let cantidadTotal = 0;
  resumenLista.innerHTML = '';

  tickets.forEach(ticket => {
    const cantidad = Number(ticket.querySelector('.qty__value').textContent);
    if (cantidad === 0) return;

    const subtotal = cantidad * Number(ticket.dataset.price);
    total += subtotal;
    cantidadTotal += cantidad;

    const fila = document.createElement('li');
    fila.innerHTML = `<span>${cantidad} × ${ticket.dataset.name}</span><strong>${formatoMoneda.format(subtotal)}</strong>`;
    resumenLista.appendChild(fila);
  });

  if (cantidadTotal === 0) {
    resumenLista.innerHTML = '<li class="summary__empty">Aún no agregas boletos</li>';
  }

  totalTexto.textContent = formatoMoneda.format(total);
  return cantidadTotal;
}

tickets.forEach(ticket => {
  const valor = ticket.querySelector('.qty__value');

  ticket.querySelectorAll('.qty__btn').forEach(boton => {
    boton.addEventListener('click', () => {
      let cantidad = Number(valor.textContent);

      if (boton.dataset.action === 'sumar') {
        if (cantidad >= MAXIMO_POR_TIPO) {
          mostrarToast(`Máximo ${MAXIMO_POR_TIPO} boletos ${ticket.dataset.name} por compra`, 'error');
          return;
        }
        cantidad++;
      } else if (cantidad > 0) {
        cantidad--;
      }

      valor.textContent = cantidad;
      valor.classList.remove('bump');
      void valor.offsetWidth;
      valor.classList.add('bump');

      ticket.classList.toggle('selected', cantidad > 0);
      actualizarResumen();
    });
  });
});

document.getElementById('buy-btn').addEventListener('click', () => {
  const cantidad = actualizarResumen();

  if (cantidad === 0) {
    mostrarToast('Agrega al menos un boleto 🎟️', 'error');
    return;
  }

  mostrarToast(`¡Listo! Compraste ${cantidad} boleto${cantidad > 1 ? 's' : ''}. Nos vemos en NEÓN FEST 🎉`);
  lanzarConfeti();

  // Reiniciamos el carrito
  tickets.forEach(ticket => {
    ticket.querySelector('.qty__value').textContent = '0';
    ticket.classList.remove('selected');
  });
  actualizarResumen();
});

// ---------- 9. Confeti ----------
function lanzarConfeti() {
  const colores = ['#ff2fd6', '#00f0ff', '#fff04d', '#8a2be2', '#00f5a0'];

  for (let i = 0; i < 80; i++) {
    const pieza = document.createElement('span');
    pieza.className = 'confetti';
    pieza.style.left = Math.random() * 100 + 'vw';
    pieza.style.background = colores[Math.floor(Math.random() * colores.length)];
    pieza.style.animationDuration = 2 + Math.random() * 2 + 's';
    pieza.style.animationDelay = Math.random() * 0.5 + 's';
    document.body.appendChild(pieza);

    pieza.addEventListener('animationend', () => pieza.remove());
  }
}

// ---------- 10. Galería con lightbox ----------
const fotos = [...document.querySelectorAll('.gallery__item')];
let fotoActual = 0;

// Creamos el lightbox desde JavaScript
const lightbox = document.createElement('div');
lightbox.className = 'lightbox';
lightbox.innerHTML = `
  <button class="lightbox__close" aria-label="Cerrar">✕</button>
  <button class="lightbox__nav lightbox__nav--prev" aria-label="Anterior">‹</button>
  <figure class="lightbox__content">
    <div class="lightbox__emoji"></div>
    <figcaption class="lightbox__caption"></figcaption>
  </figure>
  <button class="lightbox__nav lightbox__nav--next" aria-label="Siguiente">›</button>
`;
document.body.appendChild(lightbox);

const lightboxContenido = lightbox.querySelector('.lightbox__content');

function mostrarFoto(indice) {
  // El % hace que después de la última vuelva a la primera (y al revés)
  fotoActual = (indice + fotos.length) % fotos.length;
  const foto = fotos[fotoActual];

  lightboxContenido.style.setProperty('--tile', foto.style.getPropertyValue('--tile'));
  lightbox.querySelector('.lightbox__emoji').textContent = foto.dataset.emoji;
  lightbox.querySelector('.lightbox__caption').textContent = foto.dataset.caption;
}

function abrirLightbox(indice) {
  mostrarFoto(indice);
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden'; // evita que la página se mueva detrás
}

function cerrarLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

fotos.forEach((foto, indice) => {
  foto.addEventListener('click', () => abrirLightbox(indice));
});

lightbox.querySelector('.lightbox__close').addEventListener('click', cerrarLightbox);
lightbox.querySelector('.lightbox__nav--prev').addEventListener('click', () => mostrarFoto(fotoActual - 1));
lightbox.querySelector('.lightbox__nav--next').addEventListener('click', () => mostrarFoto(fotoActual + 1));

// Clic en el fondo oscuro = cerrar
lightbox.addEventListener('click', evento => {
  if (evento.target === lightbox) cerrarLightbox();
});

// Control con el teclado
document.addEventListener('keydown', evento => {
  if (!lightbox.classList.contains('open')) return;
  if (evento.key === 'Escape') cerrarLightbox();
  if (evento.key === 'ArrowLeft') mostrarFoto(fotoActual - 1);
  if (evento.key === 'ArrowRight') mostrarFoto(fotoActual + 1);
});

// ---------- 11. Validación del newsletter ----------
const newsletterForm = document.getElementById('newsletter-form');
const emailInput = document.getElementById('email');
const emailError = document.getElementById('email-error');
newsletterForm.noValidate = true;

function correoValido(correo) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
}

newsletterForm.addEventListener('submit', evento => {
  evento.preventDefault();
  const correo = emailInput.value.trim();

  emailInput.classList.remove('error');
  void emailInput.offsetWidth;

  if (!correoValido(correo)) {
    emailInput.classList.add('error');
    emailError.textContent = correo === '' ? 'Escribe tu correo 👀' : 'Ese correo no parece válido';
    return;
  }

  emailError.textContent = '';
  mostrarToast(`¡Bienvenid@ a la tribu! Te escribiremos a ${correo} 💌`);
  newsletterForm.reset();
});

// ---------- 12. Luz que sigue al mouse (solo en computadora) ----------
if (window.matchMedia('(pointer: fine)').matches) {
  const luz = document.createElement('div');
  luz.className = 'cursor-glow';
  document.body.appendChild(luz);

  window.addEventListener('mousemove', evento => {
    luz.style.transform = `translate(${evento.clientX}px, ${evento.clientY}px)`;
  });
}

// ---------- 13. Año automático ----------
document.getElementById('year').textContent = new Date().getFullYear();

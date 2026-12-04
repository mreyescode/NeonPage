/* =========================================================
   CLASE 4 · DOM, EVENTOS, FECHAS Y TEMPORIZADORES
   ========================================================= */

// ---------- 1. Seleccionar elementos ----------
const header = document.getElementById('header');/* =========================================================
   NEÓN FEST — JavaScript
   ========================================================= */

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

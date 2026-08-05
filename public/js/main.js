// Hace que el sello grande del héroe reaccione al movimiento del mouse,
// como si fuera el holograma real de una visa/pasaporte.
document.addEventListener('DOMContentLoaded', () => {
  const sello = document.querySelector('.sello-grande');
  const holograma = document.querySelector('.sello-grande__holograma');

  if (sello && holograma) {
    sello.addEventListener('pointermove', (e) => {
      const rect = sello.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width; // 0 a 1
      const y = (e.clientY - rect.top) / rect.height;

      // Sigue el cursor: pausa la animación automática y mueve la banda de luz a mano
      holograma.style.animationPlayState = 'paused';
      holograma.style.backgroundPosition = `${(x * 100).toFixed(0)}% ${(y * 100).toFixed(0)}%`;

      // También sirve para el relleno tipo "sin logo" (variante --relleno)
      const hue = Math.round(x * 360);
      holograma.style.setProperty('--hue', hue);
    });

    sello.addEventListener('pointerleave', () => {
      holograma.style.animationPlayState = 'running';
      holograma.style.backgroundPosition = '';
    });
  }

  // Reduce animaciones si el usuario lo pide en su sistema
  const prefiereMenosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefiereMenosMovimiento) {
    document.querySelectorAll('.tarjeta__holograma, .sello-grande__anillo, .sello-grande__holograma')
      .forEach((el) => { el.style.animation = 'none'; });
  }

  // Menú móvil simple
  const botonMenu = document.querySelector('.encabezado__hamburguesa');
  const nav = document.querySelector('.nav-principal');
  if (botonMenu && nav) {
    botonMenu.addEventListener('click', () => {
      const abierto = nav.classList.toggle('nav-principal--abierta');
      botonMenu.classList.toggle('encabezado__hamburguesa--activa', abierto);
      botonMenu.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    });

    // Cierra el menú al tocar un enlace
    nav.querySelectorAll('a').forEach((enlace) => {
      enlace.addEventListener('click', () => {
        nav.classList.remove('nav-principal--abierta');
        botonMenu.classList.remove('encabezado__hamburguesa--activa');
        botonMenu.setAttribute('aria-expanded', 'false');
      });
    });
  }
});

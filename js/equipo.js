/* ================================================================
   ARGES · equipo.js  (extiende main.js)
   1) Scroll automático a la persona si la URL trae #slug.
   2) Rotación de las dos fotos de cada persona, ESCALONADA: no cambian
      todas a la vez, sino una tras otra, con un desfase fijo entre
      tarjetas. Así la página se siente viva sin parpadear entera.
   ================================================================ */

/** Si la URL trae un hash (ej. equipo.html#ian-rivera), baja hasta esa tarjeta. */
function scrollToMemberFromHash() {
  const hash = window.location.hash;
  if (!hash) return;
  const target = document.querySelector(hash);
  if (target) {
    setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'center' }), 200);
  }
}

/**
 * Rotador de fotos por persona.
 * INTERVALO   = cuánto dura cada foto en pantalla.
 * DESFASE     = separación entre una tarjeta y la siguiente, para que
 *               cambien en cascada (persona 1, luego persona 2, ...).
 * Ambos se pueden ajustar aquí sin tocar nada más.
 */
/** Rotación escalonada: en cada paso cambia una sola tarjeta. */
function initMemberSliders() {
  const PASO = 2000; // ms entre un cambio y el siguiente
  const celular = window.matchMedia('(max-width: 560px)');

  const tarjetas = Array.from(document.querySelectorAll('[data-member-slider]'))
    .map((galeria) => {
      const fotos = Array.from(galeria.querySelectorAll('img.member-slide'));
      const puntos = galeria.querySelectorAll('.member-dots span');
      let actual = 0;   // computador: rotan todas
      let derecha = 1;  // celular: rotan de la segunda en adelante

      // En celular, a la derecha empieza visible solo la segunda
      fotos.forEach((f, k) => f.classList.toggle('is-hidden', k > 1));

      return {
        puedeRotar: () => fotos.length > (celular.matches ? 2 : 1),
        avanzar() {
          if (celular.matches) {
            derecha = derecha === fotos.length - 1 ? 1 : derecha + 1;
            fotos.forEach((f, k) => f.classList.toggle('is-hidden', k > 0 && k !== derecha));
          } else {
            actual = (actual + 1) % fotos.length;
            fotos.forEach((f, k) => f.classList.toggle('is-active', k === actual));
            puntos.forEach((p, k) => p.classList.toggle('is-active', k === actual));
          }
        }
      };
    });

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let turno = 0;
  setInterval(() => {
    if (document.hidden) return;
    const activas = tarjetas.filter((t) => t.puedeRotar());
    if (!activas.length) return;
    activas[turno % activas.length].avanzar();
    turno++;
  }, PASO);
}

window.addEventListener('load', scrollToMemberFromHash);
document.addEventListener('DOMContentLoaded', initMemberSliders);

/* ================================================================
   ARGES · main.js
   Comportamiento GLOBAL, cargado en las 9 páginas del sitio.
   Cada bloque es una función independiente que se puede leer,
   probar o migrar por separado (útil de cara a un futuro framework).
   ================================================================ */

/**
 * Menú hamburguesa: abre/cierra .nav-links al hacer clic en
 * .nav-toggle, y cierra el menú si se hace clic fuera de él.
 */
function initNavToggle() {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('click', (event) => {
    if (!toggle.contains(event.target) && !links.contains(event.target)) {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

/**
 * Resalta en el menú el enlace correspondiente a la página actual,
 * comparando el nombre de archivo de cada href con la URL actual.
 */
function highlightActiveNavLink() {
  // Se compara la RUTA COMPLETA ya resuelta, no solo el nombre del
  // archivo: varias secciones tienen su propio "index.html" y antes
  // se resaltaban entre sí (Recursos se marcaba estando en la portada).
  const actual = normalizar(window.location.pathname);

  document.querySelectorAll('.nav-links a').forEach((link) => {
    const destino = normalizar(new URL(link.href, window.location.href).pathname);
    if (destino === actual) link.classList.add('active');
  });

  function normalizar(ruta) {
    return decodeURIComponent(ruta).replace(/\/index\.html$/, '/').replace(/\/$/, '/') || '/';
  }
}

/**
 * Anima la aparición (fade + slide) de cualquier elemento marcado
 * con [data-reveal] cuando entra en el viewport, usando
 * IntersectionObserver (una sola vez por elemento).
 */
function initScrollReveal() {
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (!revealEls.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  revealEls.forEach((el) => observer.observe(el));
}

/**
 * Anima un número desde 0 hasta el valor de data-count con una
 * curva de desaceleración (ease-out cúbico).
 */
function animateCount(el) {
  const target = parseFloat(el.dataset.count);
  if (Number.isNaN(target)) return;

  // Si la persona pidió movimiento reducido, se muestra el número
  // final de una vez en lugar de animarlo.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = target;
    return;
  }

  const isInt = Number.isInteger(target);
  const duration = 1100;
  const start = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = isInt ? Math.round(target * eased) : (target * eased).toFixed(1);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/**
 * Dispara animateCount() sobre todos los [data-count] de la
 * .stats-bar cuando esta entra en pantalla (solo una vez).
 */
function initStatsCounter() {
  const statsBar = document.querySelector('.stats-bar');
  if (!statsBar) return;

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        statsBar.querySelectorAll('[data-count]').forEach(animateCount);
        observer.unobserve(statsBar);
      }
    },
    { threshold: 0.5 }
  );
  observer.observe(statsBar);
}

/**
 * Hace scroll suave para cualquier enlace interno tipo <a href="#id">.
 */
function initAnchorSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}


/**
 * Botón "volver arriba": aparece cuando el usuario ha bajado más de
 * una pantalla y devuelve al inicio de la página con scroll suave.
 * El botón vive en el HTML de todas las páginas (id="to-top").
 */
function initBackToTop() {
  const btn = document.getElementById('to-top');
  if (!btn) return;

  const UMBRAL = 400; // píxeles de scroll antes de mostrarlo

  function actualizar() {
    btn.classList.toggle('is-visible', window.scrollY > UMBRAL);
  }

  window.addEventListener('scroll', actualizar, { passive: true });
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  actualizar();
}


/**
 * Menú desplegable del nav ("Recursos"): la palabra es un enlace
 * normal a la página índice y la flecha de al lado abre la lista.
 * En móvil la lista ya viene desplegada, así que esto no interviene.
 */
function initNavDropdown() {
  const items = document.querySelectorAll('[data-nav-dropdown]');
  if (!items.length) return;

  items.forEach((item) => {
    const caret = item.querySelector('.nav-caret');
    if (!caret) return;

    caret.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const abierto = item.classList.toggle('is-open');
      caret.setAttribute('aria-expanded', String(abierto));
    });
  });

  // Cerrar al hacer clic fuera o con Escape.
  document.addEventListener('click', (e) => {
    items.forEach((item) => {
      if (!item.contains(e.target)) {
        item.classList.remove('is-open');
        const c = item.querySelector('.nav-caret');
        if (c) c.setAttribute('aria-expanded', 'false');
      }
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    items.forEach((item) => {
      item.classList.remove('is-open');
      const c = item.querySelector('.nav-caret');
      if (c) c.setAttribute('aria-expanded', 'false');
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNavDropdown();
  initBackToTop();
  initNavToggle();
  highlightActiveNavLink();
  initScrollReveal();
  initStatsCounter();
  initAnchorSmoothScroll();
});


/**
 * Fondos WAAM: cordones que se depositan en vivo en encabezados y en
 * recuadros sin imagen. Si algo falla, queda el fondo del CSS.
 */
function initFondoWaam() {
  const AJUSTES = {
    grosor: 3,        // ancho del cordón (px)
    velocidad: 80,   // px por segundo
    celda: 200,       // tamaño del espacio de cada figura: menor = más figuras
    margen: 1,        // aire alrededor de cada figura (px)
    dispersion: 0.6,  // cuánto se corre cada figura de su sitio (0 = nada)
    vida: 12,          // segundos que tarda en borrarse una figura YA TERMINADA
    estela: 20,       // largo del degradado de la cola al borrarse (1 = 2 px)
    primerEvento: 6, // segundos hasta la primera grilla o palabra
    eventoCada: 40,   // segundos de figuras normales entre eventos
  };
  const ARCOS = [[255, 140, 40], [80, 170, 255], [70, 225, 235], [170, 125, 255]]; // colores del destello
  const PALABRAS = ['ARGES', 'WAAM', 'UNAL', 'END', 'GMAW', 'GTAW', 'ARCO', 'ROBOT', 'CAD', 'SOLDADURA', 'ER70S', '316L', '2026'];
  // Letras en una malla de 4 × 6; "|" separa trazos
  const LETRAS = {
    A: '0,6 2,0 4,6|1,4 3,4', R: '0,6 0,0 3,0 4,1 4,2 3,3 0,3|2,3 4,6',
    G: '4,1 3,0 1,0 0,1 0,5 1,6 3,6 4,5 4,3 2,3', E: '4,0 0,0 0,6 4,6|0,3 3,3',
    S: '4,1 3,0 1,0 0,1 0,2 1,3 3,3 4,4 4,5 3,6 1,6 0,5', W: '0,0 1,6 2,2 3,6 4,0',
    M: '0,6 0,0 2,3 4,0 4,6', U: '0,0 0,5 1,6 3,6 4,5 4,0', N: '0,6 0,0 4,6 4,0',
    L: '0,0 0,6 4,6', D: '0,0 0,6 2,6 4,4 4,2 2,0 0,0',
    B: '0,0 0,6 3,6 4,5 4,4 3,3 0,3|0,0 3,0 4,1 4,2 3,3', C: '4,1 3,0 1,0 0,1 0,5 1,6 3,6 4,5',
    F: '4,0 0,0 0,6|0,3 3,3', H: '0,0 0,6|4,0 4,6|0,3 4,3', I: '1,0 3,0|2,0 2,6|1,6 3,6',
    J: '4,0 4,5 3,6 1,6 0,5', K: '0,0 0,6|4,0 0,3 4,6', O: '1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,1 1,0',
    'Ñ': '0,6 0,0 4,6 4,0|1,-1.5 3,-1.5', P: '0,6 0,0 3,0 4,1 4,2 3,3 0,3',
    Q: '1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,1 1,0|2,4 4,6', T: '0,0 4,0|2,0 2,6', V: '0,0 2,6 4,0',
    X: '0,0 4,6|4,0 0,6', Y: '0,0 2,3 4,0|2,3 2,6', Z: '0,0 4,0 0,6 4,6',
    0: '1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,1 1,0|0,5 4,1', 1: '1,1 2,0 2,6|1,6 3,6',
    2: '0,1 1,0 3,0 4,1 4,2 0,6 4,6', 3: '0,0 4,0 2,2.5 3,2.5 4,3.5 4,5 3,6 1,6 0,5',
    4: '3,6 3,0 0,4 4,4', 5: '4,0 0,0 0,3 3,3 4,4 4,5 3,6 0,6',
    6: '3,0 1,0 0,2 0,5 1,6 3,6 4,5 4,4 3,3 0,3', 7: '0,0 4,0 1,6',
    8: '1,0 3,0 4,1 4,2 3,3 1,3 0,2 0,1 1,0|1,3 0,4 0,5 1,6 3,6 4,5 4,4 3,3',
    9: '4,3 1,3 0,2 0,1 1,0 3,0 4,1 4,4 3,6 1,6',
  };
  const CAJAS = '.bg-grid, .proyecto-img-wrap, .member-photo, .director-photo, ' +
                '.galeria-item.is-empty, .proyecto-figura.is-empty';

  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const V = AJUSTES.vida, VEL = AJUSTES.velocidad / 2; // puntos por segundo (uno cada 2 px)
  const azar = (a, b) => a + Math.random() * (b - a);
  const elegir = (l) => l[Math.floor(Math.random() * l.length)];
  const lista = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
  const TAU = Math.PI * 2;
  const poligono = (n, r, rot = 0) => lista(n + 1, (i) => polar(r, rot + (i * TAU) / n));
  const curva = (f, n = 120) => lista(n + 1, (i) => f((i / n) * TAU));
  const concentricas = (f) => [1, 0.72, 0.44].map(f);
  const texto = (palabra) => [...palabra].flatMap((ch, i) => LETRAS[ch].split('|').map((t) =>
    t.split(' ').map((p) => { const [x, y] = p.split(',').map(Number); return [x + i * 5.6, y]; })));

  /* ── FIGURAS: cada una devuelve una lista de trazos. Agrega las tuyas. ── */
  const FIGURAS = [
    () => [lista(14, (i) => [(i % 4 === 1 || i % 4 === 2) ? 8 : 0, Math.floor(i / 2)])], // zigzag
    () => concentricas((r) => poligono(4, r, TAU / 8)),            // cuadros
    () => concentricas((r) => poligono(6, r)),                     // hexágonos
    () => concentricas((r) => poligono(3, r, -TAU / 4)),           // triángulos
    () => concentricas((r) => lista(11, (i) => polar(i % 2 ? r * 0.5 : r, (i * TAU) / 10))), // estrellas
    () => [curva((a) => polar(a / TAU, a * 4), 200)],              // espiral
    () => [lista(22, (i) => polar(22 - i, (i * TAU) / 4))],        // espiral cuadrada
    () => concentricas((r) => curva((a) => polar(r * (1 + 0.18 * Math.sin(6 * a)), a))), // flor
    () => [curva((a) => polar(1 + 0.16 * Math.sign(Math.sin(10 * a)), a), 200)],         // engranaje
    () => concentricas((r) => curva((a) => [r * Math.cos(a), (r * Math.sin(2 * a)) / 2])), // infinito
    () => [curva((a) => [Math.sin(3 * a), Math.sin(2 * a)], 200)], // Lissajous
    () => concentricas((r) => poligono(5, r, -TAU / 4)),          // pentágonos
    () => concentricas((r) => poligono(8, r, TAU / 16)),           // octágonos
    () => concentricas((r) => poligono(48, r)),                    // anillos
    () => lista(10, (i) => [polar(0.3, (i * TAU) / 10), polar(1, (i * TAU) / 10)]),      // sol
    () => [curva((a) => polar(Math.cos(2 * a), a), 200)],          // rosa de 4 pétalos
    () => [curva((a) => polar(Math.sin(5 * a), a), 260)],          // rosa de 5 pétalos
    () => concentricas((r) => curva((a) => [r * 16 * Math.sin(a) ** 3,
      -r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))])), // corazón
    () => concentricas((r) => curva((a) => [r * Math.cos(a) ** 3, r * Math.sin(a) ** 3])), // astroide
    () => [curva((a) => [Math.cos(a) + 0.5 * Math.cos(5 * a), Math.sin(a) + 0.5 * Math.sin(5 * a)], 260)], // bucles
    () => [[[3, 0], [0, 5], [2, 5], [1, 10], [5, 4], [3, 4], [4, 0], [3, 0]]],          // rayo
    () => [lista(160, (i) => [i / 10, Math.sin(i * 0.55) * 1.6])], // tejido de soldador
    () => [0, Math.PI].map((f) => lista(80, (i) => [i / 8, Math.sin(i / 8 + f) * 1.5])), // hélice
    () => [0, 1, 2, 3, 4, 5, 6].map((i) => poligono(6, 1, TAU / 12).map(([x, y]) => {
      const [cx, cy] = i ? polar(Math.sqrt(3), (i * TAU) / 6) : [0, 0];
      return [x + cx, y + cy];
    })),                                                           // panal pequeño
    () => [lista(25, (i) => {                                      // meandro
      const k = Math.floor(i / 4);
      return [[k * 2, 0], [k * 2, 3], [k * 2 + 1, 3], [k * 2 + 1, 0]][i % 4];
    })],
    () => lista(4, (k) => lista(60, (i) => [i / 6, k * 1.3 + Math.sin(i / 6)])),         // ondas paralelas
    () => texto(elegir(Object.keys(LETRAS))),                      // letra o número
  ];

  /** Puntos cada 2 px. */
  function muestrear(pts) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 2));
      for (let k = 1; k <= n; k++) out.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
    }
    return out;
  }

  const girar = (trazos, a) => trazos.map((t) =>
    t.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]));

  /** Escala y centra los trazos DENTRO del rectángulo: así nunca se enciman. */
  function ajustar(trazos, r, escala = 1) {
    const todos = trazos.flat();
    const xs = todos.map((p) => p[0]), ys = todos.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const k = Math.min(r.w / (x1 - x0 || 1), r.h / (y1 - y0 || 1)) * escala;
    return trazos.map((t) => t.map(([x, y]) =>
      [r.x + r.w / 2 + (x - (x0 + x1) / 2) * k, r.y + r.h / 2 + (y - (y0 + y1) / 2) * k]));
  }

  /** Une trazos en una pieza. Sin escalón, se sueldan uno tras otro. */
  function pieza(trazos, t0, escalon) {
    let acumulado = 0, total = 0;
    const tiras = trazos.map((t, i) => {
      const pts = muestrear(t);
      const ini = escalon === undefined ? acumulado : i * escalon;
      acumulado += pts.length + 4;
      total = Math.max(total, ini + pts.length);
      return { pts, ini };
    });
    return { tiras, t0, dur: total / VEL, espera: 0.5, muere: Infinity, tono: elegir(ARCOS) };
  }

  /** Figura al azar para una celda (las letras no se giran). */
  function figura(rect, t0) {
    const i = Math.floor(azar(0, FIGURAS.length));
    const giro = i === FIGURAS.length - 1 ? 0 : azar(0, TAU);
    // las ondas siempre en paralelo; otras figuras, a veces (las letras no)
    const juntos = i === FIGURAS.length - 2 || (i < FIGURAS.length - 1 && Math.random() < 0.35);
    return pieza(ajustar(girar(FIGURAS[i](), giro), rect, azar(0.8, 1)), t0, juntos ? 0 : undefined);
  }

  /* ── EVENTOS: cubren toda la caja ── */
  function evento(tipo, c, t0) {
    const { w, h } = c, D = Math.hypot(w, h) / 2 + 30, giro = azar(0, TAU);
    const rectas = (sep, a) => girar(lista(Math.ceil((2 * D) / sep), (i) => {
      const y = -D + i * sep;
      return i % 2 ? [[D, y], [-D, y]] : [[-D, y], [D, y]];
    }), a);
    let trazos;
    if (tipo === 'palabra') {
      const z = c.zonas.reduce((a, b) => (b.w > a.w ? b : a));
      trazos = ajustar(texto(elegir(PALABRAS)), { x: z.x + 10, y: h * 0.2, w: z.w - 20, h: h * 0.6 });
      return pieza(trazos, t0);
    }
    if (tipo === 'rejilla') trazos = [...rectas(34, giro), ...rectas(34, giro + TAU / 4)];
    if (tipo === 'triangular') trazos = [0, 1, 2].flatMap((k) => rectas(44, giro + (k * TAU) / 6));
    if (tipo === 'ondas') trazos = girar(lista(Math.ceil(D / 14), (i) =>
      lista(81, (k) => [-D + (k * D) / 40, -D + i * 28 + Math.sin(k / 4) * 10])), giro);
    if (tipo === 'anillos') trazos = lista(Math.ceil((2 * D) / 34), (i) => poligono(60, 20 + i * 34));
    if (tipo === 'panal') {
      const R = 22, dx = R * Math.sqrt(3), n = Math.ceil(D / dx);
      trazos = girar(lista((2 * n + 1) ** 2, (i) => {
        const col = (i % (2 * n + 1)) - n, fila = Math.floor(i / (2 * n + 1)) - n;
        const cx = col * dx + (fila & 1 ? dx / 2 : 0), cy = fila * R * 1.5;
        return poligono(6, R, TAU / 12).map(([x, y]) => [x + cx, y + cy]);
      }), giro);
    }
    // llevar al centro de la caja y recortar lo que queda fuera
    const cx = tipo === 'anillos' ? azar(w * 0.6, w) : w / 2;
    const dentro = [];
    trazos.forEach((tr) => {
      let tramo = [];
      muestrear(tr.map(([x, y]) => [x + cx, y + h / 2])).forEach((p) => {
        if (p[0] > -5 && p[0] < w + 5 && p[1] > -5 && p[1] < h + 5) tramo.push(p);
        else { if (tramo.length > 4) dentro.push(tramo); tramo = []; }
      });
      if (tramo.length > 4) dentro.push(tramo);
    });
    return pieza(dentro, t0, (5 * VEL) / (dentro.length || 1)); // se arma en unos 5 s
  }

  /* ── ZONAS: dónde pueden ir las figuras ── */
  function zonas(el, w, h) {
    if (el.classList.contains('bg-grid')) {
      const izq = el.getBoundingClientRect().left, rango = document.createRange();
      let fin = 0;
      el.parentElement.querySelectorAll('h1, p, .page-header-eyebrow').forEach((n) => {
        rango.selectNodeContents(n);
        fin = Math.max(fin, rango.getBoundingClientRect().right - izq + 25);
      });
      const x = w - fin > 120 ? Math.max(fin, w * 0.45) : w * 0.62; // a la derecha
      return [{ x, y: 0, w: w - x, h }];
    }
    if (el.matches('.member-photo, .director-photo')) // solo a los lados
      return [{ x: 0, y: 0, w: w * 0.25, h }, { x: w * 0.75, y: 0, w: w * 0.25, h }];
    return [{ x: 0, y: 0, w, h }];
  }

  const ahora = () => performance.now() / 1000;
  const cajas = new Map();

  function preparar(c) {
    const w = c.el.clientWidth, h = c.el.clientHeight;
    if (!w || !h || (w === c.w && h === c.h)) return;
    c.w = w; c.h = h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.cv.width = w * dpr;
    c.cv.height = h * dpr;
    c.g.scale(dpr, dpr);
    c.zonas = zonas(c.el, w, h);
    const titulo = c.el.classList.contains('bg-grid');
    if (titulo) { // las grillas quedan tenues detrás del texto
      const x = c.zonas[0].x;
      c.el.style.maskImage = c.el.style.webkitMaskImage =
        `linear-gradient(90deg, rgba(0,0,0,.2) ${x - 60}px, #000 ${x + 20}px)`;
    }

    const t = ahora(), m = AJUSTES.margen;
    c.libre = 0;
    c.ranuras = c.zonas.flatMap((zona) => {
      const cols = Math.max(1, Math.round(zona.w / AJUSTES.celda));
      const filas = Math.max(1, Math.round(zona.h / AJUSTES.celda));
      return lista(cols * filas, (i) => ({
        zona,
        celda: {
          x: zona.x + (i % cols) * (zona.w / cols) + m,
          y: zona.y + Math.floor(i / cols) * (zona.h / filas) + m,
          w: zona.w / cols - 2 * m,
          h: zona.h / filas - 2 * m,
        },
      }));
    });
    c.ranuras.forEach((s, i) => {
      poner(c, s, t + azar(0, 1));
      // la mitad ya viene depositada para que no arranque vacío
      if (s.p && (i % 2 || quieto)) s.p.t0 = t - s.p.dur - (quieto ? 0 : azar(0, AJUSTES.vida * 0.5));
    });
    const tipos = ['palabra', 'panal', 'rejilla', 'anillos', 'triangular', 'ondas'];
    c.tipos = c.zonas.length > 1 || w < 240 ? tipos.slice(1) : tipos;
    c.turno = titulo ? 0 : Math.floor(azar(0, c.tipos.length));
    c.especial = null;
    c.evento = t + AJUSTES.primerEvento;
    if (quieto) dibujar(c, t);
  }

  /** Lugar al azar cerca de su celda, sin chocar con las demás figuras. */
  function poner(c, s, t0) {
    const { celda: b, zona: z } = s, D = AJUSTES.dispersion;
    const limitar = (v, min, max) => Math.max(min, Math.min(v, max));
    s.r = s.p = null;
    for (let i = 0; i < 15; i++) {
      const w = Math.min(z.w, b.w * azar(0.65, 1.15)), h = Math.min(z.h, b.h * azar(0.65, 1.15));
      const n = {
        w, h,
        x: limitar(b.x + (b.w - w) / 2 + azar(-D, D) * b.w, z.x, z.x + z.w - w),
        y: limitar(b.y + (b.h - h) / 2 + azar(-D, D) * b.h, z.y, z.y + z.h - h),
      };
      const choca = c.ranuras.some(({ r }) => r &&
        n.x < r.x + r.w + 4 && r.x < n.x + n.w + 4 && n.y < r.y + r.h + 4 && r.y < n.y + n.h + 4);
      if (!choca) {
        s.r = n;
        s.p = figura(n, t0);
        return;
      }
    }
  }

  /* ── COLOR SEGÚN LA EDAD: [segundos, rojo, verde, azul, intensidad] ── */
  const FONDO = [14, 19, 32]; // el azul-negro de la página
  function tinte([r, g, b], edad) {
    const T = [[0, 255, 245, 220, 1], [0.6, r, g, b, 0.9], [2.5, 169, 212, 255, 0.6],
               [7, 47, 107, 255, 0.55], [15, 27, 79, 216, 0.5]];
    let i = 1;
    while (i < T.length - 1 && T[i][0] < edad) i++;
    const a = T[i - 1], z = T[i], k = Math.max(0, Math.min(1, (edad - a[0]) / (z[0] - a[0])));
    return [1, 2, 3, 4].map((n) => a[n] + (z[n] - a[n]) * k);
  }

  const terminada = (p, t) => t - p.t0 > p.dur + p.espera + AJUSTES.vida || t > p.muere + 1.2;

  /** Punto intermedio de la ruta: permite que el movimiento sea continuo. */
  function punto(pts, x) {
    const i = Math.max(0, Math.min(pts.length - 2, Math.floor(x))), f = x - i;
    return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
  }

  function pintar(g, p, t, puntas) {
    if (terminada(p, t)) return;
    const avance = (t - p.t0) * VEL, total = p.dur * VEL, E = AJUSTES.estela;
    // la cola empieza a recogerse al terminar la figura (o rápido, si entra un evento)
    const u = Math.max(0, (t - p.t0 - p.dur - p.espera) / AJUSTES.vida, (t - p.muere) / 1.2);
    const cola = -E + (total + E) * Math.min(1, u);

    p.tiras.forEach(({ pts, ini }) => {
      const cabeza = Math.min(pts.length - 1, avance - ini);
      let x = Math.max(0, cola - ini);
      if (cabeza <= x) return;
      let desde = punto(pts, x), clave = '';
      while (x < cabeza) {
        const sig = Math.min(cabeza, Math.floor(x) + 1);
        const hasta = punto(pts, sig);
        const fuerzaCola = Math.ceil(Math.max(0, Math.min(1, (ini + sig - cola) / E)) * 40) / 40;
        let edad = (avance - ini - sig) / VEL;
        edad = edad < 3 ? Math.round(edad * 20) / 20 : Math.round(edad * 2) / 2;
        const nueva = `${fuerzaCola}|${edad}`;
        if (nueva !== clave) { // tramos de igual color se trazan juntos
          if (clave) g.stroke();
          clave = nueva;
          const [r, v, az, fuerza] = tinte(p.tono, edad);
          const mezcla = [r, v, az].map((c, i) => Math.round(FONDO[i] + (c - FONDO[i]) * fuerza * fuerzaCola));
          g.strokeStyle = `rgb(${mezcla})`;
          g.lineWidth = Math.max(0.1, AJUSTES.grosor * Math.sqrt(fuerzaCola));
          g.beginPath();
          g.moveTo(...desde);
        }
        g.lineTo(...hasta);
        desde = hasta;
        x = sig;
      }
      g.stroke();
      if (t < p.muere && cabeza < pts.length - 1) puntas.push([desde, p.tono]);
    });
  }

  function dibujar(c, t) {
    const g = c.g, puntas = [];
    g.clearRect(0, 0, c.w, c.h);
    g.lineCap = g.lineJoin = 'round';
    c.ranuras.forEach((s) => {
      if ((!s.p || terminada(s.p, t)) && !quieto && t > c.libre) poner(c, s, t + azar(0, 1.5));
      if (s.p) pintar(g, s.p, t, puntas);
    });
    if (c.especial) pintar(g, c.especial, t, puntas);

    puntas.forEach(([[x, y], [r, v, b]]) => {
      const R = azar(12, 16);
      const luz = g.createRadialGradient(x, y, 0, x, y, R);
      luz.addColorStop(0, 'rgba(255,255,255,1)');
      luz.addColorStop(0.3, `rgba(${r},${v},${b},0.8)`);
      luz.addColorStop(1, `rgba(${r},${v},${b},0)`);
      g.fillStyle = luz;
      g.fillRect(x - R, y - R, R * 2, R * 2);
    });
  }

  /** Apaga rápido lo que hay, imprime el evento y vuelve a las figuras. */
  function lanzarEvento(c, t) {
    c.ranuras.forEach((s) => { if (s.p) s.p.muere = Math.min(s.p.muere, t); });
    const p = evento(c.tipos[c.turno++ % c.tipos.length], c, t + 1.2);
    p.espera = 3; // la grilla o palabra completa se queda un momento
    c.especial = p;
    c.libre = p.t0 + p.dur + p.espera + AJUSTES.vida + 0.3;
    c.evento = c.libre + AJUSTES.eventoCada;
  }

  const alCambiar = new ResizeObserver((es) => es.forEach((e) => preparar(cajas.get(e.target))));
  const alVerse = new IntersectionObserver((es) =>
    es.forEach((e) => { cajas.get(e.target).visible = e.isIntersecting; }));

  function agregar(el) {
    if (!el || cajas.has(el)) return;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.isolation = 'isolate';
    if (el.classList.contains('bg-grid')) el.style.backgroundImage = 'none';
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
    el.appendChild(cv);
    cajas.set(el, { el, cv, g: cv.getContext('2d'), w: 0, h: 0, ranuras: [], visible: false });
    alCambiar.observe(el);
    alVerse.observe(el);
  }

  document.querySelectorAll(CAJAS).forEach((el) => {
    const fotos = el.querySelectorAll('img');
    if (!fotos.length || (fotos.length === 1 && el.matches('.member-photo, .director-photo'))) agregar(el);
    fotos.forEach((img) => {
      const falla = () => { img.style.display = 'none'; agregar(el); };
      if (img.complete && !img.naturalWidth) falla();
      else img.addEventListener('error', falla, { once: true });
    });
  });

  if (quieto) return;
  requestAnimationFrame(function cuadro(ms) {
    requestAnimationFrame(cuadro);
    const t = ms / 1000;
    cajas.forEach((c) => {
      if (!c.visible || !c.w) return;
      if (t > c.evento) lanzarEvento(c, t);
      dibujar(c, t);
    });
  });
}

document.addEventListener('DOMContentLoaded', initFondoWaam);


// Sergio López — Portafolio · interacciones
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lang = "es";
  const say = (es, en) => lang === "en" ? en : es;

  // 1. Partir el nombre en caracteres (el h1 conserva el texto para lectores de pantalla)
  document.querySelectorAll("[data-split]").forEach(el => {
    const text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    let i = 0;
    el.innerHTML = text.split(/\s+/).map(w =>
      `<span class="word" aria-hidden="true">${[...w].map(c =>
        `<span class="ch" style="--i:${i++}">${c}</span>`).join("")}</span>`).join("");
  });

  // 2. Logo extruido: capas apiladas en Z (la cara frontal va al final)
  const body = document.querySelector(".emblem__body");
  const DEPTH = 16;
  body.innerHTML = `<i class="emblem__layer emblem__glow"></i>` + Array.from({ length: DEPTH }, (_, k) =>
    `<i class="emblem__layer" style="--z:${DEPTH - k}"></i>`).join("") +
    `<i class="emblem__layer emblem__rim"></i><i class="emblem__layer emblem__face"></i>`;

  // 2b. Revelar elementos al entrar en pantalla (escalonado dentro de cada sección)
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const siblings = [...e.target.parentElement.querySelectorAll(":scope > [data-reveal]")];
      e.target.style.transitionDelay = `${Math.max(0, siblings.indexOf(e.target)) * 90}ms`;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    });
  // Se activa en cuanto el bloque asoma por abajo (no por porcentaje): así los bloques muy altos,
  // como la lista de proyectos en el celular, también aparecen.
  }, { threshold: 0, rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll("[data-reveal]").forEach(el => io.observe(el));

  // 2b'. Proyectos: arma cada fila del collage. Las piezas se repiten dentro del grupo
  // para que llenen pantallas anchas, y el grupo se duplica para que el bucle no tenga corte.
  document.querySelectorAll(".reel").forEach(reel => {
    const files = reel.dataset.images.trim().split(/\s+/).map(s => s.split(":"));
    reel.innerHTML = `<div class="reel__track"><div class="reel__group">${files.map(([brand, f]) =>
      `<figure class="reel__card"><button class="reel__btn" type="button" data-brand="${brand}" aria-label="Abrir galería de ${brand}">` +
      `<img src="Imagenes/_carrusel/${f}" alt="" decoding="async"></button></figure>`
    ).join("")}</div></div>`;

  });

  // 2b''. Galería de cada marca (imágenes en Imagenes/_galeria/)
  const GALERIAS = {
    Noxpirin: ["noxpirin-3", "noxpirin-4", "noxpirin-5", "noxpirin-2", "noxpirin-1"],
    Gamaderm: ["gamaderm-5", "gamaderm-8", "gamaderm-2", "gamaderm-3", "gamaderm-6", "gamaderm-7", "gamaderm-1"],
    Adorem:   ["adorem-2", "adorem-3", "adorem-5", "adorem-4", "adorem-1"],
  };
  const lb = document.querySelector(".lb");
  if (lb) {
    const img = lb.querySelector(".lb__img"), title = lb.querySelector(".lb__title");
    const count = lb.querySelector(".lb__count"), thumbs = lb.querySelector(".lb__thumbs");
    let list = [], idx = 0, brand = "", opener = null;
    const src = n => `Imagenes/_galeria/${n}.jpg`;
    const show = i => {
      idx = (i + list.length) % list.length;
      img.classList.add("is-loading");
      img.onload = () => img.classList.remove("is-loading");
      img.src = src(list[idx]);
      img.alt = say(`${brand}, pieza ${idx + 1} de ${list.length}`, `${brand}, piece ${idx + 1} of ${list.length}`);
      count.textContent = `${idx + 1} / ${list.length}`;
      thumbs.querySelectorAll(".lb__thumb").forEach((t, k) => {
        t.setAttribute("aria-current", k === idx ? "true" : "false");
        if (k === idx) t.scrollIntoView({ block: "nearest", inline: "center" });
      });
    };
    const open = (b, from) => {
      brand = b; list = GALERIAS[b] || []; opener = from;
      title.textContent = b;
      thumbs.innerHTML = list.map((n, k) =>
        `<button class="lb__thumb" type="button" role="listitem" data-i="${k}" aria-label="${say(`Ver pieza ${k + 1}`, `View piece ${k + 1}`)}"><img src="${src(n)}" alt="" loading="lazy"></button>`).join("");
      lb.showModal();
      document.documentElement.style.overflow = "hidden";
      show(0);
    };
    document.querySelectorAll(".reel__btn").forEach(b => b.addEventListener("click", () => open(b.dataset.brand, b)));
    lb.querySelector(".lb__prev").addEventListener("click", () => show(idx - 1));
    lb.querySelector(".lb__next").addEventListener("click", () => show(idx + 1));
    lb.querySelector(".lb__close").addEventListener("click", () => lb.close());
    thumbs.addEventListener("click", e => { const t = e.target.closest(".lb__thumb"); if (t) show(+t.dataset.i); });
    lb.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") show(idx + 1);
      if (e.key === "ArrowLeft") show(idx - 1);
    });
    // clic en el fondo (fuera de la imagen y de los controles) cierra
    lb.querySelector(".lb__stage").addEventListener("click", e => { if (e.target === e.currentTarget) lb.close(); });
    lb.addEventListener("close", () => {
      document.documentElement.style.overflow = "";
      opener?.focus();
    });
  }

  // Con "reducir movimiento" activo, los videos de las tarjetas quedan en su imagen fija
  if (matchMedia("(prefers-reduced-motion: reduce)").matches)
    document.querySelectorAll(".feat__media video").forEach(v => { v.autoplay = false; v.pause(); });

  // 2b'''. Copiar el correo al portapapeles
  document.querySelectorAll("[data-copy]").forEach(btn => {
    const label = btn.textContent;
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = "Correo copiado";
      } catch {
        btn.textContent = "Cópialo manualmente";   // sin permiso de portapapeles (p. ej. abierto como archivo)
      }
      btn.setAttribute("data-done", "");
      setTimeout(() => { btn.textContent = label; btn.removeAttribute("data-done"); }, 2200);
    });
  });

  // Idioma: el HTML está en español y aquí está su traducción. Para traducir un texto nuevo,
  // agrega una línea "texto en español": "texto en inglés"; si falta, se queda en español.
  const TRADUCCION = {
    // Menú y portada
    "Principal": "Main",
    "Idioma": "Language",
    "Inicio": "Home",
    "Sobre mí": "About me",
    "Proyectos": "Projects",
    "Contacto": "Contact",
    "Especialidades": "Specialties",
    "Diseñador Gráfico": "Graphic Designer",
    "IA Aplicada al Diseño": "AI Applied to Design",
    "Años de experiencia": "Years of experience",
    "Marcas": "Brands",
    // Sobre mí
    "Diseñador Gráfico con más de 6 años de experiencia liderando el desarrollo de soluciones de comunicación visual para organizaciones de los sectores farmacéutico, educativo y corporativo.":
      "Graphic Designer with over 6 years of experience leading the development of visual communication solutions for organizations in the pharmaceutical, education and corporate sectors.",
    "Especializado en branding, identidad visual, campañas de comunicación, contenido digital, e-learning y producción multimedia, integrando animación, UX/UI, postproducción audiovisual e inteligencia artificial para optimizar procesos creativos, fortalecer la experiencia del usuario y generar soluciones visuales estratégicas con impacto en la comunicación y el posicionamiento de marca.":
      "Specialized in branding, visual identity, communication campaigns, digital content, e-learning and multimedia production, integrating animation, UX/UI, audiovisual post-production and artificial intelligence to streamline creative processes, strengthen the user experience and deliver strategic visual solutions that make an impact on brand communication and positioning.",
    "Hablemos": "Let's talk",
    // Servicios
    "Servicios": "Services",
    "Diseño gráfico": "Graphic design",
    "Estrategias gráficas y piezas de diseño que comunican con claridad, desde la idea hasta el resultado final.":
      "Graphic strategies and design pieces that communicate clearly, from the initial idea to the final result.",
    "Diseño UX/UI": "UX/UI design",
    "Interfaces claras y fáciles de usar, pensadas para la experiencia de las personas, como cursos e-learning y herramientas digitales.":
      "Clear, easy-to-use interfaces built around people's experience, such as e-learning courses and digital tools.",
    "Arte 3D": "3D art",
    "Modelado y arte 3D que dan volumen y personalidad a marcas, personajes y productos.":
      "3D modeling and art that give volume and personality to brands, characters and products.",
    "Diseño digital": "Digital design",
    "Contenido y materiales digitales consistentes para campañas, plataformas y equipos de trabajo.":
      "Consistent digital content and materials for campaigns, platforms and work teams.",
    "Dirección de proyectos": "Project management",
    "Liderazgo y trabajo en equipo multidisciplinario, con visión de futuro y atención al contexto sociocultural.":
      "Leadership and multidisciplinary teamwork, with a forward-looking vision and attention to sociocultural context.",
    // Cinta de herramientas
    "Herramientas": "Tools",
    "UX/UI e interactivos": "UX/UI & interactive",
    "Modelado 3D": "3D modeling",
    "IA generativa": "Generative AI",
    // Proyectos
    "Abrir galería de Noxpirin": "Open Noxpirin gallery",
    "Abrir galería de Gamaderm": "Open Gamaderm gallery",
    "Abrir galería de Adorem": "Open Adorem gallery",
    "Más proyectos en Behance": "More projects on Behance",
    "Proyecto destacado · Branding · 3D · Motion": "Featured project · Branding · 3D · Motion",
    "Identidad, empaque 3D, campaña y spot para un perfume masculino inspirado en la pantera negra.":
      "Identity, 3D packaging, campaign and spot for a men's fragrance inspired by the black panther.",
    "Ver caso completo": "View full case study",
    "Ver proyecto": "View project",
    "Proyecto destacado · Branding · Empaque · Ilustración": "Featured project · Branding · Packaging · Illustration",
    "Identidad, latas y leyendas muiscas para una cerveza artesanal inspirada en el sol de los Andes.":
      "Identity, cans and Muisca legends for a craft beer inspired by the Andean sun.",
    "Proyecto destacado · Branding · Packaging · UX/UI": "Featured project · Branding · Packaging · UX/UI",
    "Sello discográfico de la música del río Magdalena y el lanzamiento de su primer vinilo: packaging, campaña, evento y app.":
      "Record label for the music of the Magdalena River and the launch of its first vinyl: packaging, campaign, event and app.",
    "Árbol de competencias": "Competency Tree",
    "¿Dónde está Patricio?": "Where's Patricio?",
    "Saizen · Farmacéutico": "Saizen · Pharmaceutical",
    "Déficit de hormona de crecimiento": "Growth Hormone Deficiency",
    "Manual de marca": "Brand guidelines",
    "Ver perfil completo en Behance": "View full profile on Behance",
    // Contacto, empresas y pie de página
    "¿Tienes un proyecto o una vacante para tu equipo? Escríbeme y conversamos.":
      "Have a project or an opening on your team? Write to me and let's talk.",
    "Correo": "Email",
    "Escríbeme por WhatsApp": "Message me on WhatsApp",
    "Ubicación": "Location",
    "Empresas con las que he trabajado": "Companies I've worked with",
    "© 2026 Sergio López · Diseñador gráfico": "© 2026 Sergio López · Graphic Designer",
    // Galería móvil y campañas
    "Galería de proyectos": "Project gallery",
    "Un recorrido por mis proyectos: proyectos personales, farmacéutico y Behance.": "A walk through my work: personal projects, pharmaceutical and Behance.",
    "Proyectos personales": "Personal projects", "Proyecto personal": "Personal project",
    "Farmacéutico": "Pharmaceutical",
    "Farmacéutico · Campaña · Render 3D": "Pharmaceutical · Campaign · 3D render",
    "Farmacéutico · Campaña · Personaje": "Pharmaceutical · Campaign · Character",
    "Campaña \"Descansa mejor, despierta renovado\": key visual, banners, piezas de exterior y renders 3D del empaque.": "\"Rest better, wake up renewed\" campaign: key visual, banners, outdoor pieces and 3D packaging renders.",
    "Campaña \"Despídete de los piojos\": personaje ilustrado, key visual, piezas de exterior y renders 3D del producto.": "\"Say goodbye to lice\" campaign: illustrated character, key visual, outdoor pieces and 3D product renders.",
    "Campaña \"Alivio suave, confianza real\" para la línea infantil: key visual, banners, exterior y renders 3D.": "\"Gentle relief, real confidence\" campaign for the kids' line: key visual, banners, outdoor and 3D renders.",
    "Campaña": "Campaign", "Exterior": "Outdoor", "Render 3D": "3D render", "Producto 3D": "3D product",
    "Afiche": "Poster", "Redes": "Social media", "Leyenda": "Legend", "Vinilo": "Vinyl", "Empaque": "Packaging",
    "Sello discográfico": "Record label", "Branding · 3D": "Branding · 3D",
    "Abrir galería de Noxpirin": "Open Noxpirin gallery", "Abrir galería de Gamaderm": "Open Gamaderm gallery", "Abrir galería de Adorem": "Open Adorem gallery",
    // IA generativa y automatización
    "IA y automatización": "AI & automation",
    "Dirección de arte y diseño de motion con flujos de IA: yo pongo la idea y el criterio, la herramienta ejecuta lo repetitivo.":
      "Art direction and motion design with AI workflows: I bring the idea and the judgment, the tool handles the repetitive work.",
    "IA generativa y automatización": "Generative AI & automation",
    "Dirección de arte · Diseño de motion · IA": "Art direction · Motion design · AI",
    "Mi lectura visual de una canción sobre la distancia: concepto, dirección de arte y diseño de motion.":
      "My visual reading of a song about distance: concept, art direction and motion design.",
    "Recreación animada del proceso de edición de ESTRANGED": "Animated recreation of the ESTRANGED editing process",
    // Cuadrícula de proyectos y filtros
    "Institucional": "Institutional", "Institucional · Editorial · Impresos": "Institutional · Editorial · Print",
    "Formación en Calidad": "Quality Training",
    "Flyer y pendón para MinComercio, iNNpulsa y ONUDI.": "Flyer and roll-up banner for MinComercio, iNNpulsa and UNIDO.",
    "Filtrar proyectos": "Filter projects", "Motion · IA · Proceso": "Motion · AI · Process", "Ver detrás de cámaras": "See behind the scenes", "Cerrar": "Close", "Proyecto destacado": "Featured project",
    "Todos": "All", "Personales": "Personal", "IA y motion": "AI & motion",
    "Branding · 3D · Motion": "Branding · 3D · Motion",
    "Perfume masculino inspirado en la pantera negra.": "Men's fragrance inspired by the black panther.",
    "Branding · Empaque · Ilustración": "Branding · Packaging · Illustration",
    "Cerveza artesanal inspirada en el sol de los Andes.": "Craft beer inspired by the Andean sun.",
    "Dirección de arte · Motion · IA": "Art direction · Motion · AI",
    "Mi lectura visual de una canción sobre la distancia.": "My visual reading of a song about distance.",
    "Motion · IA": "Motion · AI",
    "MOTION CON IA": "MOTION WITH AI", "HERRAMIENTA": "THE TOOL",
    "Integro inteligencia artificial en mi flujo creativo para explorar nuevas posibilidades, optimizar tareas y potenciar el resultado audiovisual, sin perder el control creativo.":
      "I integrate artificial intelligence into my creative workflow to explore new possibilities, streamline tasks and enhance the audiovisual result, without losing creative control.",
    "Proceso · Premiere · After Effects": "Process · Premiere · After Effects",
    "DETRÁS DE CÁMARAS": "BEHIND THE SCENES",
    "Cada detalle tiene un proceso: edición, composición y animación en Premiere Pro y After Effects, con herramientas de IA que complementan mi flujo de trabajo.":
      "Every detail has a process: editing, compositing and animation in Premiere Pro and After Effects, with AI tools that complement my workflow.",
    "Fragmento de mi video sobre la IA como herramienta": "Clip from my video about AI as a tool",
    "Proceso de edición en Premiere y animación en After Effects": "Editing process in Premiere and animation in After Effects",
    "Farmacéutico · Campaña · 3D": "Pharmaceutical · Campaign · 3D",
    "Campaña \"Descansa mejor, despierta renovado\".": "\"Rest better, wake up renewed\" campaign.",
    "Campaña \"Despídete de los piojos\".": "\"Say goodbye to lice\" campaign.",
    "Campaña \"Alivio suave, confianza real\".": "\"Gentle relief, real confidence\" campaign.",
    "Behance · UX/UI": "Behance · UX/UI", "Behance · Arte 3D": "Behance · 3D art", "Behance · Saizen": "Behance · Saizen", "Behance · Manual de marca": "Behance · Brand guidelines",
    // Galería
    "Cerrar galería": "Close gallery",
    "Pieza anterior": "Previous piece",
    "Pieza siguiente": "Next piece",
  };
  const clean = s => s.replace(/\s+/g, " ").trim();
  const tr = s => (lang === "en" && TRADUCCION[s]) || s;

  // guarda el español original la primera vez que ve cada texto o etiqueta
  const baseText = new Map(), baseLabel = new Map();
  const textNodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: n => n.parentElement.closest("script, style, [data-type]") || !n.nodeValue.trim()
      ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  while (walker.nextNode()) {
    textNodes.push(walker.currentNode);
    baseText.set(walker.currentNode, clean(walker.currentNode.nodeValue));
  }
  const labelled = [...document.querySelectorAll("[aria-label]")].filter(el => !el.classList.contains("lang__btn"));
  labelled.forEach(el => baseLabel.set(el, el.getAttribute("aria-label")));
  const description = document.querySelector('meta[name="description"]');
  const baseDescription = description.content;
  const langListeners = [];

  const applyLang = next => {
    lang = next;
    document.documentElement.lang = lang;
    document.title = say("Sergio López — Portafolio", "Sergio López — Portfolio");
    description.content = say(baseDescription, "Sergio López, graphic designer based in Bogotá: branding, UX/UI, motion graphics, 3D art and AI applied to design.");
    textNodes.forEach(n => { n.nodeValue = tr(baseText.get(n)); });
    labelled.forEach(el => el.setAttribute("aria-label", tr(baseLabel.get(el))));
    document.querySelectorAll(".nav__links a").forEach(a => { a.dataset.text = a.textContent; });
    document.querySelectorAll(".lang__btn").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    langListeners.forEach(fn => fn());
  };
  // primera visita: inglés si el navegador está en inglés; después, lo último que eligió la persona
  let savedLang = null;
  try { savedLang = localStorage.getItem("lang"); } catch {}
  applyLang(savedLang === "es" || savedLang === "en" ? savedLang : /^en\b/i.test(navigator.language) ? "en" : "es");
  document.querySelectorAll(".lang__btn").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.lang === lang) return;
    applyLang(b.dataset.lang);
    try { localStorage.setItem("lang", lang); } catch {}
  }));

  // Menú activo: marca la sección en pantalla y da fondo al menú al bajar
  const nav = document.querySelector(".nav");
  const navLinks = [...document.querySelectorAll(".nav__links a")];
  const targets = navLinks.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  let navTick = false;
  const updateNav = () => {
    navTick = false;
    nav.classList.toggle("is-scrolled", scrollY > 20);
    // la sección activa es la última cuyo borde superior ya pasó el 40 % de la pantalla
    const line = innerHeight * 0.4;
    let current = targets[0];
    targets.forEach(s => { if (s.getBoundingClientRect().top <= line) current = s; });
    // al llegar al final de la página, la última sección (Contacto) queda activa
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = targets.at(-1);
    navLinks.forEach(a => a.setAttribute("aria-current", a.getAttribute("href") === `#${current.id}` ? "true" : "false"));
  };
  addEventListener("scroll", () => { if (!navTick) { navTick = true; requestAnimationFrame(updateNav); } }, { passive: true });
  addEventListener("resize", updateNav);
  updateNav();

  // 2c. Descripción que se escribe sola al llegar a "Sobre mí"
  const typed = [...document.querySelectorAll("[data-type]")];
  const typedBase = typed.map(p => clean(p.textContent));
  let chars = [];
  const renderTyped = () => {
    chars = typed.map((p, k) => {
      const text = tr(typedBase[k]);
      p.innerHTML = `<span class="sr-only">${text}</span><span aria-hidden="true">${
        [...text].map(c => `<span class="t">${c}</span>`).join("")}</span>`;
      return [...p.querySelectorAll(".t")];
    });
  };
  renderTyped();
  const showAll = () => chars.flat().forEach(s => s.classList.add("on"));
  let started = false, typeRun = 0;
  // al cambiar de idioma: si ya empezó a escribirse, el texto nuevo aparece completo
  langListeners.push(() => { typeRun++; renderTyped(); if (started || reduce) showAll(); });
  if (reduce) showAll();
  else if (typed.length) {
    const speeds = [24, 9];               // ms por letra: la entrada más pausada, el resto más ágil
    const type = async () => {
      const run = typeRun;
      for (let k = 0; k < chars.length; k++) {
        const list = chars[k], ms = speeds[k] ?? 10;
        for (let i = 0; i < list.length; i++) {
          if (run !== typeRun) return;
          if (i) list[i - 1].classList.remove("caret");
          list[i].classList.add("on", "caret");
          const c = list[i].textContent;
          await new Promise(r => setTimeout(r, c === "." ? ms * 14 : c === "," ? ms * 6 : ms));
        }
        if (k < chars.length - 1) list.at(-1).classList.remove("caret");
      }
    };
    new IntersectionObserver((entries, obs) => {
      if (started || !entries.some(e => e.isIntersecting)) return;
      started = true; obs.disconnect();
      setTimeout(type, 500);              // tras la entrada del título
    }, { threshold: 0.35 }).observe(typed[0]);
  }

  // 3b. Pantalla de carga: se retira cuando la página cargó (como mucho a los 2,5 s)
  const loader = document.querySelector(".loader");
  if (loader && !reduce) {
    const t0 = performance.now();
    let gone = false;
    const hide = () => {
      if (gone) return; gone = true;
      setTimeout(() => {
        loader.classList.add("is-open");
        loader.addEventListener("animationend", e => { if (e.animationName === "loaderHole") loader.remove(); });
      }, Math.max(0, 1600 - (performance.now() - t0)));
    };
    if (document.readyState === "complete") hide(); else addEventListener("load", hide);
    setTimeout(hide, 2500);
  } else loader?.remove();

  // 3c. Fondo topográfico: curvas de nivel de un campo de ruido que se mueve despacio,
  // se desplaza con el scroll y se levanta como una colina alrededor del ratón
  const topo = document.querySelector(".topo");
  if (topo) {
    const ctx = topo.getContext("2d");
    // ruido de Perlin 3D
    const perm = new Uint8Array(512);
    { const p = [...Array(256).keys()]; let s = 7;
      for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; }
      for (let i = 0; i < 512; i++) perm[i] = p[i & 255]; }
    const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
    const lerp = (a, b, t) => a + t * (b - a);
    const grad = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : (h === 12 || h === 14 ? x : z);
      return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
    const noise = (x, y, z) => {
      const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
      x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
      const u = fade(x), v = fade(y), w = fade(z);
      const A = perm[X] + Y, AA = perm[A] + Z, AB = perm[A + 1] + Z, B = perm[X + 1] + Y, BA = perm[B] + Z, BB = perm[B + 1] + Z;
      return lerp(lerp(lerp(grad(perm[AA], x, y, z), grad(perm[BA], x - 1, y, z), u),
                       lerp(grad(perm[AB], x, y - 1, z), grad(perm[BB], x - 1, y - 1, z), u), v),
                  lerp(lerp(grad(perm[AA + 1], x, y, z - 1), grad(perm[BA + 1], x - 1, y, z - 1), u),
                       lerp(grad(perm[AB + 1], x, y - 1, z - 1), grad(perm[BB + 1], x - 1, y - 1, z - 1), u), v), w);
    };

    const CELL = 20, SCALE = 1 / 420, LEVELS = [];
    for (let l = -0.55; l <= 0.551; l += 0.085) LEVELS.push(l);
    let W = 0, H = 0, cols = 0, rows = 0, field = new Float32Array(0), dpr = 1;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      topo.width = W * dpr; topo.height = H * dpr;
      cols = Math.ceil(W / CELL) + 1; rows = Math.ceil(H / CELL) + 1;
      field = new Float32Array(cols * rows);
    };
    let mx = -1e4, my = -1e4, tx = -1e4, ty = -1e4;
    addEventListener("pointermove", e => { tx = e.clientX; ty = e.clientY; if (mx < -1e3) { mx = tx; my = ty; } }, { passive: true });

    const draw = time => {
      mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
      const z = time * 0.00004, off = scrollY * 0.35, R2 = 2 * 170 * 170;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const x = i * CELL, y = j * CELL, dx = x - mx, dy = y - my;
        field[j * cols + i] = noise(x * SCALE, (y + off) * SCALE, z) + 0.32 * Math.exp(-(dx * dx + dy * dy) / R2);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.beginPath();
      for (const lv of LEVELS) {
        for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
          const a = field[j * cols + i], b = field[j * cols + i + 1], c = field[(j + 1) * cols + i + 1], d = field[(j + 1) * cols + i];
          const k = (a > lv) | ((b > lv) << 1) | ((c > lv) << 2) | ((d > lv) << 3);
          if (k === 0 || k === 15) continue;
          const x = i * CELL, y = j * CELL;
          // puntos de corte en cada borde de la celda (interpolados)
          const T = () => [x + CELL * (lv - a) / (b - a), y];
          const Rr = () => [x + CELL, y + CELL * (lv - b) / (c - b)];
          const Bm = () => [x + CELL * (lv - d) / (c - d), y + CELL];
          const L = () => [x, y + CELL * (lv - a) / (d - a)];
          const seg = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
          switch (k) {
            case 1: case 14: seg(L(), T()); break;
            case 2: case 13: seg(T(), Rr()); break;
            case 3: case 12: seg(L(), Rr()); break;
            case 4: case 11: seg(Rr(), Bm()); break;
            case 6: case 9:  seg(T(), Bm()); break;
            case 7: case 8:  seg(L(), Bm()); break;
            case 5:  seg(L(), T()); seg(Rr(), Bm()); break;
            case 10: seg(T(), Rr()); seg(L(), Bm()); break;
          }
        }
      }
      ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue("--topo");
      ctx.lineWidth = 1;
      ctx.stroke();
    };
    resize();
    addEventListener("resize", () => { resize(); if (reduce) draw(0); });
    if (reduce) draw(0);
    else {
      let last = 0;
      const loop = time => {
        if (time - last > 33) { last = time; draw(time); }   // ~30 fps es suficiente para un fondo
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
  }
})();

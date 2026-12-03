// Galería móvil de proyectos: cinta sólo visual que corre sola, en bucle y sin parar.
// Se carga después de script.js.
(() => {
  const track = document.querySelector(".hgal__track");
  if (!track) return;
  const group = track.querySelector(".hgal__group");
  // segunda copia, sólo visual, para que el bucle no tenga corte
  const copy = group.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  track.append(copy);
  // velocidad pareja en cualquier pantalla: unos 45 px por segundo
  const speed = () => track.style.setProperty("--dur", `${Math.max(30, group.offsetWidth / 45)}s`);
  addEventListener("resize", speed);
  addEventListener("load", speed);
  speed();
})();

// Proyectos: pestañas que filtran la cuadrícula por categoría (data-cat)
(() => {
  const box = document.querySelector(".pj");
  if (!box) return;
  const tabs = [...box.querySelectorAll(".pj__tab")];
  const items = [...box.querySelectorAll(".pj__grid li")];
  const more = box.querySelector(".pj__more");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const show = f => {
    tabs.forEach(t => { const on = t.dataset.f === f; t.classList.toggle("is-on", on); t.setAttribute("aria-pressed", String(on)); });
    items.forEach(li => {
      const v = li.querySelector("video");
      const on = f === "todos" || li.dataset.cat === f;
      li.hidden = !on;
      if (v) { if (on && !calm) v.play().catch(() => {}); else v.pause(); }
    });
    if (more) more.hidden = !(f === "todos" || f === "behance");
  };
  tabs.forEach(t => t.addEventListener("click", () => show(t.dataset.f)));
  show("todos");
})();

// Motion con IA: la tarjeta abre una ventana con mi video y el detrás de cámaras
(() => {
  const dlg = document.getElementById("mia");
  const btn = document.querySelector('[data-open="mia"]');
  if (!dlg || !btn || typeof dlg.showModal !== "function") return;
  const vids = [...dlg.querySelectorAll("video")];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  btn.addEventListener("click", () => { dlg.showModal(); if (!calm) vids.forEach(v => v.play().catch(() => {})); });
  dlg.querySelector(".mia__close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => vids.forEach(v => v.pause()));
})();

// Miniaturas: se animan al pasar el mouse; en celular, la que queda en el centro de la pantalla
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cards = [...document.querySelectorAll(".pj__card")].filter(c => c.querySelector(".pj__hover, .pj__media img"));
  const on = c => {
    c.classList.add("is-live");
    const v = c.querySelector(".pj__hover");
    if (v) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }
  };
  const off = c => {
    c.classList.remove("is-live");
    const v = c.querySelector(".pj__hover");
    if (v) v.pause();
  };
  if (matchMedia("(hover: hover)").matches) {
    cards.forEach(c => { c.addEventListener("mouseenter", () => on(c)); c.addEventListener("mouseleave", () => off(c)); });
  } else {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? on(e.target) : off(e.target)),
      { rootMargin: "-35% 0px -35% 0px" });
    cards.forEach(c => io.observe(c));
  }
})();

// Volver desde un proyecto: recuerda en qué parte de la lista estaba y qué filtro tenía
(() => {
  const KEY = "pf-vuelta";
  document.querySelectorAll("a.pj__card[href$='.html'], a.feat[href$='.html']").forEach(a =>
    a.addEventListener("click", () => {
      try {
        const f = document.querySelector(".pj__tab.is-on")?.dataset.f || "todos";
        const top = a.getBoundingClientRect().top;
        sessionStorage.setItem(KEY, JSON.stringify({ href: a.getAttribute("href"), top, f }));
      } catch {}
    }));
  const back = performance.getEntriesByType?.("navigation")[0]?.type === "back_forward";
  if (location.hash !== "#lista" && !back) return;
  let d = null;
  try { d = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch {}
  if (!d && location.hash !== "#lista") return;
  document.querySelector(".loader")?.remove();   // al volver no repite la pantalla de carga
  if (d?.f) document.querySelector(`.pj__tab[data-f="${d.f}"]`)?.click();
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const go = () => {
    const card = d && document.querySelector(`a[href="${CSS.escape(d.href)}"]`);
    if (card) scrollTo(0, card.getBoundingClientRect().top + scrollY - d.top);
    else document.getElementById("lista")?.scrollIntoView();
  };
  go();
  addEventListener("load", () => { go(); setTimeout(go, 350); });
})();

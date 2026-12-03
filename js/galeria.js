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

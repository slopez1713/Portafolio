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

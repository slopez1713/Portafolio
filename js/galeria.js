// Galería móvil de proyectos: cinta que corre sola, en bucle, y se detiene al pasar el mouse.
// Se carga después de script.js.
(() => {
  const track = document.querySelector(".hgal__track");
  if (!track) return;
  const group = track.querySelector(".hgal__group");
  // segunda copia, sólo visual, para que el bucle no tenga corte
  const copy = group.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  copy.querySelectorAll("a, button").forEach(el => el.setAttribute("tabindex", "-1"));
  track.append(copy);
  // los botones copiados (Noxpirin, Gamaderm, Adorem) abren la galería del original
  const originals = [...group.children];
  [...copy.children].forEach((el, i) => {
    if (el.matches("button")) el.addEventListener("click", () => originals[i].click());
  });
  // velocidad pareja en cualquier pantalla: unos 45 px por segundo
  const speed = () => track.style.setProperty("--dur", `${Math.max(30, group.offsetWidth / 45)}s`);
  addEventListener("resize", speed);
  addEventListener("load", speed);
  speed();
})();

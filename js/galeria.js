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

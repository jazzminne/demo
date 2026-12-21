(() => {
  const L = window.LUNARIA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ETIQUETA = { boda: "Boda", xv: "XV años", baby: "Baby shower" };

  // WhatsApp
  const num = (L.whatsapp || "").replace(/\D/g, "");
  const whats = `https://wa.me/${num}?text=${encodeURIComponent(L.mensaje)}`;
  $$(".js-whats").forEach((a) => (a.href = whats));

  // Redes
  const redes = $("#redes");
  [["Instagram", L.instagram], ["Facebook", L.facebook]].forEach(([n, u]) => {
    if (!u) return;
    const a = document.createElement("a");
    a.href = u; a.target = "_blank"; a.rel = "noopener"; a.textContent = n;
    redes.append(a);
  });

  // Galería
  const gal = $("#galeria");
  L.demos.forEach((d, i) => {
    const art = document.createElement("article");
    art.className = "demo aparece";
    art.dataset.tipo = d.tipo;
    art.style.setProperty("--i", i);
    art.innerHTML = `
      <a class="telefono" href="${d.link}" target="_blank" rel="noopener" aria-label="Abrir la invitación ${d.nombre}">
        <span class="pantalla">
          <img src="muestras/${d.foto}-apertura.webp" alt="" loading="lazy" width="540" height="1080">
          <img class="segunda" src="muestras/${d.foto}-portada.webp" alt="Vista de la invitación ${d.nombre}" loading="lazy" width="540" height="1080">
        </span>
      </a>
      <div class="info">
        <span class="etiqueta">${ETIQUETA[d.tipo] || ""} · ${d.estilo}</span>
        <h3>${d.nombre}</h3>
        <p>${d.nota}</p>
        <a class="ver" href="${d.link}" target="_blank" rel="noopener">Ver invitación <span aria-hidden="true">→</span></a>
      </div>`;
    gal.append(art);
  });

  // Tarjeta final: tu idea (siempre visible)
  const idea = document.createElement("article");
  idea.className = "demo idea aparece";
  idea.dataset.tipo = "todos";
  idea.innerHTML = `
    <a class="telefono" href="https://wa.me/${num}?text=${encodeURIComponent(L.mensajeIdea || L.mensaje)}" target="_blank" rel="noopener" aria-label="Contar mi idea por WhatsApp">
      <span class="pantalla">
        <svg class="luna"><use href="#luna"/></svg>
        <span class="idea-titulo">Tu idea<br>aquí</span>
        <span class="idea-temas">Vintage · Playa · Infantil · Rústico · Minimalista · Fiesta mexicana · Lo que imagines</span>
      </span>
    </a>
    <div class="info">
      <span class="etiqueta">Diseño a la medida</span>
      <h3>Tu concepto, desde cero</h3>
      <p>¿No ves tu estilo aquí? Lo diseñamos para ti: cualquier tema, colores y animación de apertura.</p>
      <a class="ver js-whats-idea" href="https://wa.me/${num}?text=${encodeURIComponent(L.mensajeIdea || L.mensaje)}" target="_blank" rel="noopener">Cuéntame tu idea <span aria-hidden="true">→</span></a>
    </div>`;
  gal.append(idea);

  // Filtros
  $$(".filtro").forEach((b) =>
    b.addEventListener("click", () => {
      $$(".filtro").forEach((x) => { x.classList.toggle("activo", x === b); x.setAttribute("aria-selected", x === b); });
      const t = b.dataset.tipo;
      $$(".demo").forEach((d) => (d.hidden = t !== "todos" && d.dataset.tipo !== t && !d.classList.contains("idea")));
    })
  );

  // Aparición al bajar
  const anim = document.documentElement.classList.contains("anim");
  if (anim && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    $$(".aparece").forEach((el) => io.observe(el));
  } else {
    $$(".aparece").forEach((el) => el.classList.add("visto"));
  }
})();

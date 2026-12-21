// Lluvia de estrellas: estrellas fugaces doradas y blancas que cruzan el cielo,
// más un fondo de estrellitas que titilan. Va detrás de todo el contenido.
(() => {
  const lienzo = document.getElementById("lluvia");
  if (!lienzo) return;
  const ctx = lienzo.getContext("2d");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let rafaga = 6, W = 0, H = 0, dpr = 1, fijas = [], fugaces = [], ultimo = 0, espera = 0, vivo = true;

  function medir() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    lienzo.width = W * dpr; lienzo.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round((W * H) / 5200);
    fijas = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() < 0.12 ? 1.1 + Math.random() * 0.7 : 0.4 + Math.random() * 0.6,
      fase: Math.random() * Math.PI * 2, vel: 0.6 + Math.random() * 1.6,
      oro: Math.random() < 0.3,
    }));
  }

  // Todas caen en la misma dirección, como una lluvia de meteoros
  const ANG = (Math.PI / 180) * 152; // hacia abajo y a la izquierda
  const DX = Math.cos(ANG), DY = Math.sin(ANG);

  function nueva() {
    const largo = 120 + Math.random() * 200;
    const rap = 520 + Math.random() * 520;
    // nacen por la parte de arriba y la orilla derecha
    const x = Math.random() < 0.7 ? Math.random() * W * 1.2 : W + 20;
    const y = x > W ? Math.random() * H * 0.5 : -20 - Math.random() * 60;
    fugaces.push({ x, y, largo, rap, vida: 0, dura: 0.9 + Math.random() * 1.1, grosor: 1 + Math.random() * 1.3, oro: Math.random() < 0.65 });
  }

  function cuadro(ahora) {
    if (!vivo) return;
    const dt = Math.min(0.1, (ahora - (ultimo || ahora)) / 1000); ultimo = ahora;
    ctx.clearRect(0, 0, W, H);
    const t = ahora / 1000;

    for (const s of fijas) {
      const a = quieto ? 0.7 : 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.vel + s.fase));
      ctx.globalAlpha = a;
      ctx.fillStyle = s.oro ? "#f4dfa8" : "#ffffff";
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }

    if (!quieto) {
      espera -= dt;
      if (espera <= 0) {
        nueva();
        if (Math.random() < 0.25) setTimeout(nueva, 120 + Math.random() * 200); // a veces caen de dos en dos
        espera = (W < 700 ? 0.22 : 0.15) + Math.random() * 0.5;
        rafaga -= 1;
        if (rafaga <= 0) { for (let i = 0; i < 5; i++) setTimeout(nueva, i * 90 + Math.random() * 80); rafaga = 14 + Math.random() * 10; }
      }
      ctx.globalCompositeOperation = "lighter";
      for (let i = fugaces.length - 1; i >= 0; i--) {
        const f = fugaces[i];
        f.vida += dt; f.x += DX * f.rap * dt; f.y += DY * f.rap * dt;
        const k = f.vida / f.dura;
        if (k >= 1 || f.y > H + 200 || f.x < -300) { fugaces.splice(i, 1); continue; }
        const brillo = Math.sin(Math.PI * Math.min(1, k * 1.15)); // entra, brilla y se apaga
        const cola = f.largo * (0.4 + 0.6 * Math.min(1, k * 3));
        const x2 = f.x - DX * cola, y2 = f.y - DY * cola;
        const g = ctx.createLinearGradient(f.x, f.y, x2, y2);
        const c = f.oro ? "244,223,168" : "235,240,255";
        g.addColorStop(0, `rgba(${c},${0.95 * brillo})`);
        g.addColorStop(0.25, `rgba(${c},${0.35 * brillo})`);
        g.addColorStop(1, `rgba(${c},0)`);
        ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = f.grosor; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(x2, y2); ctx.stroke();
        // cabeza brillante
        const h = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 6 * f.grosor);
        h.addColorStop(0, `rgba(255,250,235,${0.9 * brillo})`); h.addColorStop(1, "rgba(255,250,235,0)");
        ctx.fillStyle = h; ctx.beginPath(); ctx.arc(f.x, f.y, 6 * f.grosor, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.globalAlpha = 1;
    if (!quieto) requestAnimationFrame(cuadro);
  }

  addEventListener("resize", medir);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) vivo = false;
    else if (!vivo) { vivo = true; ultimo = 0; requestAnimationFrame(cuadro); }
  });
  medir();
  requestAnimationFrame(cuadro);
})();

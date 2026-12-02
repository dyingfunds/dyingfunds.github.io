// Dots behind the intro that swell in slow waves. They fade out around the text so
// it stays easy to read, and hold still for people who turn motion off.
(() => {
  const intro = document.querySelector(".intro");
  const canvas = intro.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const SPACING = 24;
  const CLEAR = 10;   // px around text with no bright dots
  const FADE = 70;    // px over which they come back, less on narrow screens
  const LEVELS = 10;  // dots are drawn in batches of equal brightness
  // The mouse pushes dots aside and lights them up; a click sends a ring outwards.
  const REACH = 130;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, strength: 0, target: 0 };
  const rings = [];
  let dots = [], width = 0, height = 0, color = "", visible = true, frame = 0, last = 0;

  function textBoxes() {
    const origin = intro.getBoundingClientRect();
    const boxes = [];
    for (const node of intro.querySelectorAll(".greeting img, h1, .tag, h2, #index a > *, .facts li, .discord")) {
      // A range measures the words themselves, not the full-width box they sit in.
      const range = document.createRange();
      range.selectNodeContents(node);
      const r = (node.matches("img") ? node : range).getBoundingClientRect();
      boxes.push([r.left - origin.left, r.top - origin.top, r.right - origin.left, r.bottom - origin.top]);
    }
    return boxes;
  }

  function layout() {
    width = intro.clientWidth;
    height = intro.clientHeight;
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    color = getComputedStyle(intro).getPropertyValue("--dot").trim();

    const boxes = textBoxes();
    const fade = Math.min(FADE, width * 0.12);
    dots = [];
    const x0 = (width % SPACING) / 2;
    for (let y = SPACING / 2; y < height + SPACING; y += SPACING) {
      for (let x = x0; x < width + SPACING; x += SPACING) {
        let gap = Infinity;
        for (const [l, t, r, b] of boxes) {
          gap = Math.min(gap, Math.hypot(Math.max(l - x, 0, x - r), Math.max(t - y, 0, y - b)));
        }
        const room = Math.min(1, Math.max(0, (gap - CLEAR) / fade));
        dots.push([x, y, 0.05 + 0.95 * room]);
      }
    }
    paint(last / 1000);
  }

  function paint(t) {
    // Ease toward the real mouse position so the dots follow smoothly.
    pointer.x += (pointer.tx - pointer.x) * 0.25;
    pointer.y += (pointer.ty - pointer.y) * 0.25;
    pointer.strength += (pointer.target - pointer.strength) * 0.12;
    for (let i = rings.length - 1; i >= 0; i--) if (t - rings[i].start > 1.6) rings.splice(i, 1);

    const batches = Array.from({ length: LEVELS }, () => []);
    for (const [x, y, room] of dots) {
      // Two long waves crossing at different speeds, so it never visibly repeats.
      const a = Math.sin(x * 0.0075 + y * 0.004 - t * 0.9);
      const b = Math.sin(x * -0.004 + y * 0.011 - t * 0.6);
      const lift = (a + b) / 4 + 0.5; // 0 in the trough, 1 on the crest
      let px = x, py = y - (lift - 0.5) * 16 * room, boost = 0;

      const dx = x - pointer.x, dy = y - pointer.y, d = Math.hypot(dx, dy);
      if (pointer.strength > 0.01 && d < REACH) {
        const near = (1 - d / REACH) ** 2 * pointer.strength;
        px += (dx / (d || 1)) * near * 22;
        py += (dy / (d || 1)) * near * 22;
        boost += near;
      }
      for (const ring of rings) {
        const age = t - ring.start;
        const off = Math.abs(Math.hypot(x - ring.x, y - ring.y) - age * 420);
        if (off < 40) boost += (1 - off / 40) * (1 - age / 1.6);
      }

      // Near the text the effect stays faint, so the words keep the attention.
      boost = Math.min(1, boost) * Math.max(room, 0.25);
      const glow = Math.min(1, room * (0.2 + 0.8 * lift * lift) + boost);
      const level = Math.min(LEVELS - 1, Math.floor(glow * LEVELS));
      batches[level].push(px, py, 0.9 + 2 * lift * room + 1.6 * boost);
    }
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = color;
    batches.forEach((batch, level) => {
      ctx.globalAlpha = 0.7 * (level + 0.5) / LEVELS;
      ctx.beginPath();
      for (let i = 0; i < batch.length; i += 3) {
        ctx.moveTo(batch[i] + batch[i + 2], batch[i + 1]);
        ctx.arc(batch[i], batch[i + 1], batch[i + 2], 0, 7);
      }
      ctx.fill();
    });
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    // About 30 frames a second is plenty for the slow wave; the mouse gets every frame.
    const busy = pointer.strength > 0.01 || pointer.target || rings.length;
    if (!busy && now - last < 30) return;
    last = now;
    paint(now / 1000);
  }
  // Only runs while the intro is on screen. Hidden tabs already pause frames.
  function update() {
    cancelAnimationFrame(frame);
    if (visible && !still.matches) frame = requestAnimationFrame(tick);
  }

  function aim(event) {
    const box = intro.getBoundingClientRect();
    pointer.tx = event.clientX - box.left;
    pointer.ty = event.clientY - box.top;
  }
  intro.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return; // fingers scroll the page instead
    if (!pointer.target) { aim(event); pointer.x = pointer.tx; pointer.y = pointer.ty; }
    aim(event);
    pointer.target = 1;
  });
  intro.addEventListener("pointerleave", () => { pointer.target = 0; });
  intro.addEventListener("pointerdown", (event) => {
    if (event.target.closest("a") || still.matches) return;
    aim(event);
    rings.push({ x: pointer.tx, y: pointer.ty, start: performance.now() / 1000 });
  });

  new ResizeObserver(layout).observe(intro);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(intro);
  still.addEventListener("change", update);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", layout);
  document.fonts?.ready.then(layout);
  layout();
  update();
})();

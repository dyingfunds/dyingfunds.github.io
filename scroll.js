// Scroll animations. Skipped entirely for people who turn motion off.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.documentElement.classList.add("animated");

  // Project taglines type themselves. Letters keep their space so nothing jumps,
  // and screen readers get the plain sentence.
  for (const line of document.querySelectorAll(".project .tagline")) {
    const typed = el("span", { className: "typed" });
    typed.setAttribute("aria-hidden", "true");
    [...line.textContent].forEach((letter, i) => {
      const span = el("span", { textContent: letter });
      span.style.setProperty("--i", i);
      typed.append(span);
    });
    line.replaceChildren(el("span", { className: "sr-only", textContent: line.textContent }), typed);
  }

  // Once: text fades and rises in as it arrives.
  const seen = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.add("seen");
      seen.unobserve(target);
    }
  }, { rootMargin: "0px 0px -15% 0px" });
  document.querySelectorAll(".text > :not(h2)").forEach((node) => seen.observe(node));

  // Tied to scroll position: names fade in and widen, pictures fade in and tilt flat, the intro lags behind.
  const linked = [...document.querySelectorAll(".project h2, .project picture")];
  const intro = document.querySelector(".intro");
  let queued = false;

  function draw() {
    queued = false;
    const vh = innerHeight;
    const pageHeight = document.documentElement.scrollHeight;
    // Read every position before writing, so each frame lays out only once.
    const progress = linked.map((node) => {
      const top = node.getBoundingClientRect().top;
      // Near the page's end there may be less room left to scroll than usual.
      const range = Math.min(vh * 0.5, pageHeight - (top + scrollY));
      return Math.min(1, Math.max(0, (vh - top) / range));
    });
    // Text near the very end may never rise high enough to trigger, so show it here.
    if (scrollY + vh >= pageHeight - 2) {
      document.querySelectorAll(".project:last-child .text > *").forEach((node) => node.classList.add("seen"));
    }
    linked.forEach((node, i) => node.style.setProperty("--p", progress[i].toFixed(3)));
    // When the intro is taller than the screen, hold still until its end has been read.
    const past = scrollY - Math.max(0, intro.offsetHeight - vh);
    intro.style.transform = `translateY(${Math.max(0, past) * 0.35}px)`;
  }
  function queue() {
    if (!queued) { queued = true; requestAnimationFrame(draw); }
  }

  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  addEventListener("load", queue);
  draw();
})();

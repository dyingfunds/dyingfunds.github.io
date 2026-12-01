function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

for (const p of projects) {
  const id = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  document.querySelector("#index").append(
    el("li", {}, el("a", { href: "#" + id },
      el("img", { src: p.logo, alt: "", width: 40, height: 40 }),
      el("strong", { textContent: p.name }),
      el("span", { textContent: p.tagline })))
  );

  const picture = el("picture");
  if (p.still) {
    picture.append(el("source", { srcset: p.still, media: "(prefers-reduced-motion: reduce)" }));
  }
  picture.append(el("img", { src: p.image, alt: p.alt, width: p.width, height: p.height, loading: "lazy", decoding: "async" }));

  const links = el("div", { className: "links" });
  if (p.download) {
    links.append(el("a", { className: "button", href: p.download, textContent: p.downloadLabel || "Download" }));
  }
  links.append(el("a", { href: p.repo, textContent: "View code on GitHub" }));

  const section = el("section", { className: "project", id },
    el("div", { className: "wrap" },
      el("div", { className: "text" },
        el("h2", { textContent: p.name }),
        el("p", { className: "tagline", textContent: p.tagline }),
        el("p", { textContent: p.description }),
        el("dl", {},
          el("dt", { textContent: "Runs on" }), el("dd", { textContent: p.platforms }),
          el("dt", { textContent: "Built with" }), el("dd", { textContent: p.builtWith })),
        links),
      picture));
  section.setAttribute("aria-label", p.name);
  section.style.setProperty("--color", p.color);
  section.style.setProperty("--ink", p.ink);
  document.querySelector("#projects").append(section);
}

// Sections are built above, so a link straight to one has to be followed here,
// and again once fonts have loaded and settled the layout.
function followLink() {
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target) target.scrollIntoView({ behavior: "instant" });
}
followLink();
addEventListener("load", followLink);

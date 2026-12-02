// Light and dark toggle. Starts from the device's setting; a click overrides it and is remembered.
(() => {
  const root = document.documentElement;
  const button = document.querySelector(".theme-toggle");
  const device = matchMedia("(prefers-color-scheme: dark)");
  const colors = { light: "#dfe6ea", dark: "#242d32" };

  const current = () => root.dataset.theme || (device.matches ? "dark" : "light");

  function show() {
    const theme = current();
    button.dataset.current = theme;
    button.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    button.title = button.getAttribute("aria-label");
    // The browser bar on phones follows the page.
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) meta.content = colors[theme];
    dispatchEvent(new Event("themechange"));
  }

  button.addEventListener("click", () => {
    const next = current() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
    show();
  });
  device.addEventListener("change", show);

  button.hidden = false;
  show();
})();

// Everything on the page comes from this list. Copy a block to add a project.
// color is the project's background, ink is the text on top of it.
// still (optional) replaces an animated image for people who turn motion off.
const projects = [
  {
    name: "MrTyper",
    tagline: "Types your script like a person would.",
    description:
      "Paste some text, set a speed, and MrTyper types it into whatever window you click on. It pauses to think, makes the odd typo and goes back to fix it. It can apply Google Docs formatting along the way.",
    platforms: "Windows, macOS, Linux",
    builtWith: "Rust, TypeScript, Tauri, React",
    color: "#ffc93c",
    ink: "#24262a",
    logo: "images/mrtyper-logo.svg",
    image: "images/mrtyper.png",
    width: 1220,
    height: 900,
    alt: "MrTyper's main screen, with a script on the left and a words-per-minute dial on the right",
    repo: "https://github.com/dyingfunds/MrTyper",
    download: "https://github.com/dyingfunds/MrTyper/releases/latest",
  },
  {
    name: "Quill",
    tagline: "An intuitive minimalist terminal.",
    description:
      "Quill is a small, fast, black and white terminal with no tabs, title bar or prompt. A feather draws itself when it opens, then becomes the cursor and leaves a blade-shaped trail as you type. Right-click to change nearly anything.",
    platforms: "Linux (X11/Wayland)",
    builtWith: "Rust",
    color: "#0a0a0a",
    ink: "#f2f2f2",
    logo: "images/quill-logo.svg",
    image: "images/quill.gif",
    still: "images/quill-settings.png",
    width: 640,
    height: 360,
    alt: "Quill, a black and white terminal with a feather logo",
    repo: "https://github.com/dyingfunds/Quill",
    download: "https://github.com/dyingfunds/Quill#installing",
    downloadLabel: "How to install",
  },
  {
    name: "Redpoint",
    tagline: "Every ThinkPad setting in one window.",
    description:
      "Battery charge limits, power profile, fan, TrackPoint and lights, all in one small window. Changes apply straight away and come back after a restart or sleep. Only what your ThinkPad has shows up, and it gets along with TLP.",
    platforms: "Linux (X11/Wayland)",
    builtWith: "Rust",
    color: "#101010",
    ink: "#f2f2f2",
    logo: "images/redpoint-logo.svg",
    image: "images/redpoint.png",
    width: 820,
    height: 560,
    alt: "Redpoint's Battery section, with charge limits set to 75–80% and battery health",
    repo: "https://github.com/dyingfunds/Redpoint",
    download: "https://github.com/dyingfunds/Redpoint#installing",
    downloadLabel: "How to install",
  },
];

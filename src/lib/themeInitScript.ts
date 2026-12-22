export const THEME_KEY = "devtools.theme";

/**
 * Runs inline before first paint so a dark page never flashes white. Follows the operating system
 * until the visitor picks a theme. Storage access can throw when cookies are blocked.
 */
export const themeInitScript = `(function () {
  var root = document.documentElement;
  var system = window.matchMedia("(prefers-color-scheme: dark)");
  function apply() {
    var saved = null;
    try { saved = localStorage.getItem("${THEME_KEY}"); } catch (e) {}
    root.dataset.theme = saved === "light" || saved === "dark" ? saved : system.matches ? "dark" : "light";
  }
  apply();
  system.addEventListener("change", apply);
  window.addEventListener("storage", apply);
})();`;

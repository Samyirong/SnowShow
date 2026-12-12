// 首頁樣式選單；打開過的樣式會記下來，讓雪具間亮燈
(() => {
  const menu = document.querySelector(".home-switch");
  if (!menu) return;
  const here = menu.querySelector("[aria-current]")?.dataset.home;
  if (here && here !== "cabin") {
    try {
      const key = "snowshow-played";
      const saved = JSON.parse(localStorage.getItem(key));
      const played = new Set(Array.isArray(saved) ? saved : []);
      localStorage.setItem(key, JSON.stringify([...played.add(here)]));
    } catch {}
  }
  menu.addEventListener("click", (event) => {
    const link = event.target.closest("[data-home]");
    if (link?.hasAttribute("aria-current")) {
      event.preventDefault();
      menu.open = false;
    }
  });
  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !menu.open) return;
    menu.open = false;
    menu.querySelector("summary").focus();
  });
})();

// 首頁內容由程式補上後高度會改變，重新對準網址指定的段落（例如「關於我」）
document.addEventListener("DOMContentLoaded", () => {
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target)
    requestAnimationFrame(() => target.scrollIntoView({ behavior: "instant" }));
});

// 記住訪客選的首頁樣式；index.html 會依這個值帶回上次的頁面
(() => {
  const menu = document.querySelector(".home-switch");
  if (!menu) return;
  menu.addEventListener("click", (event) => {
    const link = event.target.closest("[data-home]");
    if (!link) return;
    try {
      localStorage.setItem("snowshow-home", link.dataset.home);
    } catch {}
    if (link.hasAttribute("aria-current")) {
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

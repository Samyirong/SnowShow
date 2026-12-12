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

// 雪具間：玩過的亮燈（由 home-switch.js 記錄）、隨機挑一樣，離開前讓東西先動一下
(() => {
  const KEY = "snowshow-played";
  const $ = (s) => document.querySelector(s);
  const links = [...document.querySelectorAll(".things a")];
  const room = $(".room"), pick = $(".pick"), count = $(".count");
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const read = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  };

  function refresh() {
    const played = new Set(read());
    let n = 0;
    for (const a of links) {
      const on = played.has(a.dataset.home);
      n += on;
      a.classList.remove("hit", "spot");
      a.classList.toggle("played", on);
      $(`[data-bulb="${a.dataset.home}"]`).classList.toggle("on", on);
    }
    room.classList.remove("leaving");
    room.classList.toggle("all", n === links.length);
    pick.disabled = false;
    pick.textContent = "幫我挑一個";
    count.textContent = !n
      ? "每玩一樣，就亮一顆燈。"
      : n < links.length
        ? `玩過 ${n} / ${links.length}，還有 ${links.length - n} 顆燈沒亮。`
        : "十一顆燈都亮了，看看窗外。";
  }

  let leaving = false;
  async function leave(a) {
    if (leaving) return;
    leaving = true;
    if (!still) {
      a.classList.add("hit");
      room.classList.add("leaving");
      await wait(750);
    }
    location.href = a.href;
  }

  for (const a of document.querySelectorAll(".room a[data-home]"))
    a.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      leave(a.closest(".things") ? a : links.find((l) => l.dataset.home === a.dataset.home));
    });

  // 優先挑還沒玩過的；亮框在東西之間跳，越跳越慢
  pick.addEventListener("click", async () => {
    const fresh = links.filter((a) => !a.classList.contains("played"));
    const pool = fresh.length ? fresh : links;
    const goal = pool[Math.floor(Math.random() * pool.length)];
    pick.disabled = true;
    pick.textContent = "挑選中";
    if (!still) {
      let last;
      for (let i = 0; i < 12 && !leaving; i++) {
        const rest = links.filter((a) => a !== last && a !== goal);
        last?.classList.remove("spot");
        last = rest[Math.floor(Math.random() * rest.length)];
        last.classList.add("spot");
        await wait(60 + i * i * 1.8);
      }
      last?.classList.remove("spot");
    }
    if (leaving) return;
    goal.classList.add("spot");
    const name = goal.querySelector("b").textContent;
    pick.textContent = `就玩${name}`;
    count.textContent = `${name}：${goal.querySelector("i").textContent}`;
    goal.scrollIntoView({ block: "nearest", behavior: still ? "instant" : "smooth" });
    await wait(1100);
    leave(goal);
  });

  // 按上一頁回來時，燈要更新
  addEventListener("pageshow", () => {
    leaving = false;
    refresh();
  });
  // 在別的分頁玩過，也跟著亮燈
  addEventListener("storage", () => {
    if (!leaving && !pick.disabled) refresh();
  });
})();

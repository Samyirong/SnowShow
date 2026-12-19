// 雪具間：玩過的亮燈（由 home-switch.js 記錄）、隨機挑一樣，離開前讓東西先動一下
(() => {
  const KEY = "snowshow-played";
  // 第 13 樣（GPS 手錶）加進來後換新的鑰匙：集滿十二燈的人，十三燈全亮時會再拿到一張新的紀念票
  const SEEN_KEY = "snowshow-award13-seen";
  const DATE_KEY = "snowshow-award13-date";
  const $ = (s) => document.querySelector(s);
  const links = [...document.querySelectorAll(".things a")];
  const room = $(".room"), pick = $(".pick"), count = $(".count");
  const passBtn = $(".pass-btn"), award = $("#award");
  const awardCard = award?.querySelector(".award-card");
  const awardFlip = award?.querySelector(".award-flip");
  const awardClose = award?.querySelector(".award-close");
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
  const readStr = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const writeStr = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  };

  function setFlipped(flipped) {
    if (!awardCard) return;
    awardCard.classList.toggle("flipped", flipped);
    awardCard.setAttribute("aria-pressed", String(flipped));
    award.querySelector(".award-front")?.setAttribute("aria-hidden", String(flipped));
    award.querySelector(".award-back")?.setAttribute("aria-hidden", String(!flipped));
    if (awardFlip) awardFlip.textContent = flipped ? "翻回正面" : "翻到背面";
  }

  function openAward() {
    if (!award || award.open) return;
    let date = readStr(DATE_KEY);
    if (!date) { date = today(); writeStr(DATE_KEY, date); }
    for (const el of award.querySelectorAll(".award-date, .award-date-back")) el.textContent = date;
    setFlipped(false);
    award.showModal();
    writeStr(SEEN_KEY, "1");
  }

  let autoTimer = 0;
  function maybeAutoOpen() {
    if (!award || award.open || readStr(SEEN_KEY) === "1") return;
    if (document.documentElement.classList.contains("locked")) return;
    clearTimeout(autoTimer);
    autoTimer = setTimeout(() => {
      if (!leaving && room.classList.contains("all") && !document.documentElement.classList.contains("locked")) openAward();
    }, still ? 150 : 950);
  }

  passBtn?.addEventListener("click", openAward);
  awardFlip?.addEventListener("click", () => setFlipped(!awardCard.classList.contains("flipped")));
  awardCard?.addEventListener("click", () => setFlipped(!awardCard.classList.contains("flipped")));
  awardCard?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setFlipped(!awardCard.classList.contains("flipped"));
    }
  });
  awardClose?.addEventListener("click", () => award.close());
  award?.addEventListener("click", (e) => { if (e.target === award) award.close(); });

  // 如果剛打開密碼鎖時已經是十三燈全亮且尚未領過雪票，解鎖後補彈一次
  if (document.documentElement.classList.contains("locked")) {
    const mo = new MutationObserver(() => {
      if (!document.documentElement.classList.contains("locked")) {
        mo.disconnect();
        if (room.classList.contains("all")) maybeAutoOpen();
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  }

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
    const all = n === links.length;
    room.classList.remove("leaving");
    room.classList.toggle("all", all);
    if (passBtn) passBtn.hidden = !all;
    pick.disabled = false;
    pick.textContent = "幫我挑一個";
    count.textContent = !n
      ? "每玩一樣，就亮一顆燈。"
      : !all
        ? `玩過 ${n} / ${links.length}，還有 ${links.length - n} 顆燈沒亮。`
        : "十三顆燈都亮了，看看窗外。";
    if (all) {
      if (!readStr(DATE_KEY)) writeStr(DATE_KEY, today());
      maybeAutoOpen();
    }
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

// 雪具間門口的密碼鎖：轉對四個數字才進得去，這個分頁關掉前不用再轉一次
(() => {
  // 換算過的密碼，最多兩組，哪一組都能開；要換密碼就執行 python3 scripts/set-lock-code.py
  const CODES = ["b6ca7d87fff54d4010ca85015be839db:21b8c9e474b6b53f71707106de4d0e0ec0db589dbbd09ad4f5d366e34c922f1e", "1c7c28883059202c85b6a5e294f051c5:b02ea36171a20a8114e067372d0d833aa20420d815486e04cf3215adfd33c0ea"];
  const page = document.documentElement;
  if (!page.classList.contains("locked")) return;
  const gate = document.getElementById("gate"), box = gate.querySelector(".dials");
  const say = gate.querySelector(".say"), open = gate.querySelector(".open");
  const behind = document.querySelectorAll("body > header, main, body > footer");
  for (const el of behind) el.inert = true;
  let done = false, near = false;
  const digit = (p) => ((Math.round(p) % 10) + 10) % 10;

  const dials = [0, 1, 2, 3].map((n) => {
    const el = document.createElement("div");
    el.className = "dial"; el.tabIndex = 0;
    el.setAttribute("role", "spinbutton");
    el.setAttribute("aria-label", `第 ${n + 1} 個數字`);
    el.setAttribute("aria-valuemin", 0); el.setAttribute("aria-valuemax", 9);
    const drum = document.createElement("div");
    drum.className = "drum";
    for (let i = 0; i < 10; i++) { const b = document.createElement("b"); b.style.setProperty("--i", i); b.textContent = i; drum.append(b); }
    el.append(drum); box.append(el);
    const d = { el, pos: 0, to: 0, frame: 0 };
    d.draw = () => { drum.style.transform = `translateZ(calc(-83*var(--u))) rotateX(${d.pos * 36}deg)`; el.setAttribute("aria-valuenow", digit(d.to)); };
    const step = () => {
      d.pos += (d.to - d.pos) * 0.24;
      if (Math.abs(d.to - d.pos) < 0.004) { d.pos = d.to; d.draw(); d.frame = 0; return; }
      d.draw(); d.frame = requestAnimationFrame(step);
    };
    d.turn = (to) => { if (done) return; d.to = to; d.el.setAttribute("aria-valuenow", digit(to)); if (!d.frame) d.frame = requestAnimationFrame(step); };
    // 走最近的方向轉到某個數字
    d.set = (v) => { const gap = (((v - digit(d.to)) % 10) + 15) % 10 - 5; d.turn(Math.round(d.to) + gap); };

    let y0 = null, p0, moved, lastY, lastT, speed;
    const face = () => drum.offsetHeight;
    el.addEventListener("pointerdown", (e) => {
      if (done || y0 !== null) return;
      el.setPointerCapture(e.pointerId); cancelAnimationFrame(d.frame); d.frame = 0;
      y0 = lastY = e.clientY; lastT = e.timeStamp; p0 = d.pos; moved = false; speed = 0;
    });
    el.addEventListener("pointermove", (e) => {
      if (y0 === null) return;
      if (Math.abs(e.clientY - y0) > 5) moved = true;
      speed = (lastY - e.clientY) / Math.max(1, e.timeStamp - lastT); lastY = e.clientY; lastT = e.timeStamp;
      if (moved) { d.pos = d.to = p0 + (y0 - e.clientY) / face(); d.draw(); }
    });
    const up = (e) => {
      if (y0 === null) return;
      y0 = null;
      if (e.type === "pointercancel") return d.turn(Math.round(d.pos));
      if (moved) { if (e.timeStamp - lastT > 80) speed = 0; return d.turn(Math.round(d.pos + Math.max(-2, Math.min(2, speed * 70 / face())))); }
      // 點上面或下面的數字，就把它轉到中間；點中間往下一個
      const r = el.getBoundingClientRect(), k = (e.clientY - r.top) / r.height;
      d.turn(Math.round(d.to) + (k < 0.32 ? -1 : 1));
    };
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    let roll = 0;
    el.addEventListener("wheel", (e) => { if (document.activeElement !== el) return; e.preventDefault(); roll += e.deltaY; if (Math.abs(roll) > 30) { d.turn(Math.round(d.to) + Math.sign(roll)); roll = 0; } }, { passive: false });
    d.draw();
    return d;
  });

  addEventListener("keydown", (e) => {
    if (done || !near || e.metaKey || e.ctrlKey || e.altKey) return;
    const at = dials.findIndex((d) => d.el === document.activeElement);
    if (/^[0-9]$/.test(e.key)) { const i = Math.max(0, at); dials[i].set(+e.key); (dials[i + 1]?.el || open).focus(); return; }
    if (at < 0) return;
    const d = dials[at];
    if (e.key === "ArrowUp") d.turn(Math.round(d.to) + 1);
    else if (e.key === "ArrowDown") d.turn(Math.round(d.to) - 1);
    else if (e.key === "ArrowLeft") dials[at - 1]?.el.focus();
    else if (e.key === "ArrowRight") (dials[at + 1]?.el || open).focus();
    else if (e.key === "Backspace") { d.set(0); dials[at - 1]?.el.focus(); }
    else if (e.key === "Enter") open.click();
    else return;
    e.preventDefault();
  });

  gate.addEventListener("animationend", () => gate.classList.remove("no"));
  const bytes = (hex) => Uint8Array.from(hex.match(/../g), (h) => parseInt(h, 16));
  const right = async (code) => (await Promise.all(CODES.map((c) => fits(code, c)))).includes(true);
  async function fits(code, stored) {
    const [salt, want] = stored.split(":");
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveBits"]);
    const got = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: bytes(salt), iterations: 300000 }, key, 256);
    return bytes(want).every((b, i) => b === new Uint8Array(got)[i]);
  }

  // 從別頁被帶過來的，打開後送回原本要看的那一頁；只接受站內的頁面
  const to = new URLSearchParams(location.search).get("to");
  const next = /^[a-z-]+(?:\.html)?(?:[?#].*)?$/.test(to || "") ? to : "";

  let trying = false;
  open.addEventListener("click", async () => {
    if (done || trying) return;
    trying = true;
    const ok = await right(dials.map((d) => digit(d.to)).join(""));
    trying = false;
    if (!ok) {
      gate.classList.remove("no"); void gate.offsetWidth; gate.classList.add("no");
      say.textContent = "拉不開，數字不對。";
      return;
    }
    done = true; say.textContent = "開了。"; window.snowMusic?.open(); gate.classList.add("done"); page.classList.add("opening");
    setTimeout(enter, matchMedia("(prefers-reduced-motion:reduce)").matches ? 50 : 2000);
  });

  function enter() {
    try { sessionStorage.setItem("snowshow-gear", "open"); } catch {}
    if (next) return location.replace(next);
    page.classList.remove("locked", "opening");
    for (const el of behind) el.inert = false;
    const title = document.querySelector(".room h2");
    title.tabIndex = -1; title.style.outline = "none"; title.focus({ preventScroll: true });
  }

  new IntersectionObserver(([e]) => (near = e.isIntersecting), { threshold: 0.5 }).observe(gate);

  // 想進雪具間或後面的段落，都先帶到鎖前面
  const go = (behavior) => gate.scrollIntoView({ behavior });
  document.querySelector(".snow .down").addEventListener("click", (e) => {
    if (done) return;
    e.preventDefault();
    go(matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth");
  });
  const inside = document.referrer.startsWith(location.origin) && performance.getEntriesByType("navigation")[0]?.type === "navigate";
  if (location.hash ? location.hash !== "#snow" : inside) addEventListener("load", () => requestAnimationFrame(() => go("instant")));
})();

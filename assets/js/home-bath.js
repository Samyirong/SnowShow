// 旅館的溫泉：撈木桶看照片、喝牛奶、走回雪街
(() => {
  // 檔名編號、年份、地方、一句話
  const TUBS = [
    [1, 2011, "長野", "紅的女湯，紫的男湯，別走錯。"],
    [10, 2019, "赤倉溫泉", "晚上七點半，冒著雪開進溫泉街。"],
    [7, 2016, "藏王溫泉", "浴衣加外套，整套穿好。"],
    [21, 2020, "長野", "菅乃湯到了，腰彎一半請進。"],
    [8, 2018, "白馬", "八方の湯，亮著燈的門口。"],
    [3, 2011, "長野", "浴衣換好，毛巾掛著，在走廊集合。"],
    [15, 2019, "赤倉溫泉", "有縁之湯的大匾額下，四個人一張。"],
    [6, 2015, "苗場、神樂", "哆啦A夢、大雄和靜香的入浴劑。"],
    [11, 2019, "赤倉溫泉", "樓下就是湯屋，跟著燈走。"],
    [22, 2020, "長野", "大大的「ゆ」，大家擠進鏡頭。"],
    [5, 2010, "苗場、神樂", "休息區裡，掛著足湯的牌子。"],
    [13, 2019, "赤倉溫泉", "泡完一輪，在沙發上攤平。"],
    [26, 2019, "妙高", "岳人の湯的櫃檯前，五個人到齊。"],
    [9, 2019, "妙高", "岳人の湯的木牌和新年擺飾。"],
    [12, 2019, "赤倉溫泉", "石割の湯門口，毛巾都拿在手上。"],
    [25, 2013, "白馬", "石磚浴室裡，淺綠色的浴缸。"],
    [24, 2020, "長野", "小小的浴室，一次泡一個人。"],
    [14, 2019, "赤倉溫泉", "往湯屋的走廊，地上也點著燈。"],
    [27, 2019, "赤倉溫泉", "有縁之湯，坐成一排再拍一張。"],
    [23, 2020, "長野", "換個角度，菅乃湯再來一張。"],
    [20, 2019, "赤倉溫泉", "泡完出來，車頂已經積了這麼厚。"],
  ].map(([n, y, at, line]) => {
    const k = String(n).padStart(2, "0");
    return { y, at, line, src: `images/inn/bath-${k}.webp`, small: `images/inn/bath-${k}-s.webp` };
  });
  const $ = (s) => document.querySelector(s);
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const go = (el) => el.scrollIntoView({ behavior: still ? "instant" : "smooth" });

  const yu = $(".noren.yu");
  yu.onclick = async () => {
    yu.classList.add("open");
    if (!still) await wait(480);
    go($("#bath"));
    await wait(1300);
    yu.classList.remove("open");
  };

  /* ---------- 露天池 ---------- */
  const bath = $(".bath"), pool = $(".pool"), cv = $(".mist"), c = cv.getContext("2d");
  const count = $(".tubs-left"), scoop = $(".scoop");
  // 水面在照片裡的範圍（比例，順時針），木桶只能待在裡面
  const WATER = [[0.3, 0.6], [0.62, 0.6], [0.84, 0.73], [0.97, 0.84], [0.97, 0.97], [0.5, 0.97], [0.4, 0.86], [0.3, 0.72]];
  const SPOTS = [[0.4, 0.69], [0.56, 0.66], [0.7, 0.76], [0.53, 0.83], [0.86, 0.86], [0.7, 0.93]];
  const SMALL = [[0.5, 0.66], [0.66, 0.73], [0.5, 0.82], [0.66, 0.92]];
  let W = 0, H = 0, D = 1, box = null, tubs = [], next = 0, found = new Set(), seen = false, raf = 0, last = 0;
  let rings = [], flakes = [], puffs = [];

  const X = (u) => box.x + u * box.w, Y = (v) => box.y + v * box.h;
  const inWater = (x, y) => {
    let ok = true;
    WATER.forEach(([a, b], i) => {
      const [p, q] = WATER[(i + 1) % WATER.length];
      if ((X(p) - X(a)) * (y - Y(b)) - (Y(q) - Y(b)) * (x - X(a)) < 0) ok = false;
    });
    return ok;
  };
  const ring = (x, y, r = 60, a = 0.5) => rings.length < 70 && rings.push({ x, y, r, a, t: 0 });

  const TUB = `<svg viewBox="0 0 160 150" aria-hidden="true"><ellipse cx="80" cy="58" rx="76" ry="22" fill="#7d5129"/><ellipse cx="80" cy="60" rx="68" ry="17" fill="#3b2412"/></svg><img alt="" draggable="false"><svg viewBox="0 0 160 150" aria-hidden="true"><path d="M4 58c4 16 38 22 76 22s72-6 76-22l-10 66c-3 14-30 22-66 22s-63-8-66-22Z" fill="#d9a765"/><path d="M32 74l7 64M56 79l4 65M80 80v66M104 79l-4 65M128 74l-7 64" stroke="#a87339" stroke-width="2.500"/><path d="M8 84c12 14 40 18 72 18s60-4 72-18M13 112c12 12 38 17 67 17s55-5 67-17" fill="none" stroke="#b0612d" stroke-width="6"/><path d="M4 58c4 16 38 22 76 22s72-6 76-22" fill="none" stroke="#f0c98e" stroke-width="5"/></svg>`;

  function load(t) {
    // 先給還沒看過的，也不跟水上其他木桶重複
    const free = TUBS.map((_, i) => TUBS[(next + i) % TUBS.length]).filter((d) => !tubs.some((o) => o.d === d));
    t.d = free.find((d) => !found.has(d)) || free[0];
    next = TUBS.indexOf(t.d) + 1;
    t.b.querySelector("img").src = t.d.small;
    t.b.setAttribute("aria-label", `撈起木桶：${t.d.y} 年，${t.d.at}`);
  }
  function layout() {
    W = pool.clientWidth;
    H = pool.clientHeight;
    D = Math.min(1.5, devicePixelRatio || 1);
    cv.width = W * D;
    cv.height = H * D;
    // 跟 CSS 的 object-fit:cover 算法一樣，才對得上照片裡的水面
    const s = Math.max(W / 2400, H / 1800), w = 2400 * s, h = 1800 * s;
    const small = W / H < 0.9;
    box = { w, h, x: (W - w) * (small ? 0.62 : 0.5), y: (H - h) * 0.85 };
    const spots = small ? SMALL : SPOTS;
    while (tubs.length > spots.length) tubs.pop().b.remove();
    while (tubs.length < spots.length) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tub";
      b.innerHTML = TUB;
      const t = { b, vx: 0, vy: 0, k: Math.random() * 6 };
      wire(t);
      load(t);
      tubs.push(t);
      $(".tubs").append(b);
    }
    tubs.forEach((t, i) => {
      t.hx = t.x = X(spots[i][0]);
      t.hy = t.y = Y(spots[i][1]);
      t.w = t.b.offsetWidth;
    });
    flakes = Array.from({ length: still ? 0 : Math.min(90, W / 9) }, () => flake(true));
    puffs = Array.from({ length: still ? 0 : small ? 16 : 26 }, () => puff(Math.random()));
    place(0);
  }
  const flake = (any) => ({ x: Math.random() * W, y: any ? Math.random() * H : -6, r: 0.8 + Math.random() * 2, k: Math.random() * 6, land: Y(0.6 + Math.random() * 0.4) });
  const puff = (age = 0) => ({ x: X(0.3 + Math.random() * 0.65), y: Y(0.62 + Math.random() * 0.3), s: 0.5 + Math.random() * 0.9, age, life: 7 + Math.random() * 6, vx: (Math.random() - 0.5) * 16 });

  // 一團熱氣先畫好，之後重複貼
  const steam = document.createElement("canvas");
  steam.width = steam.height = 256;
  {
    const s = steam.getContext("2d"), g = s.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "#e9eff0aa");
    g.addColorStop(0.5, "#dfe8ea44");
    g.addColorStop(1, "#dfe8ea00");
    s.fillStyle = g;
    s.fillRect(0, 0, 256, 256);
  }

  function place(t) {
    for (const o of tubs) {
      // 越遠的越小
      const far = 0.62 + 0.55 * ((o.y - box.y) / box.h - 0.6) / 0.37;
      const s = Math.max(0.6, Math.min(1.15, far));
      const bob = still ? 0 : Math.sin(t / 900 + o.k) * 3, tilt = still ? 0 : Math.sin(t / 1300 + o.k) * 2.4 + o.vx * 0.03;
      o.s = s;
      o.b.style.transform = `translate(${(o.x - o.w / 2).toFixed(1)}px,${(o.y - o.w * 0.86 + bob).toFixed(1)}px) rotate(${tilt.toFixed(2)}deg) scale(${s.toFixed(3)})`;
      o.b.style.zIndex = Math.round(o.y);
    }
  }
  function float(dt) {
    tubs.forEach((o, i) => {
      if (o.drag) return;
      o.vx += (o.hx - o.x) * 0.12 * dt;
      o.vy += (o.hy - o.y) * 0.12 * dt;
      for (let j = i + 1; j < tubs.length; j++) {
        const q = tubs[j], dx = q.x - o.x, dy = (q.y - o.y) * 2.2, d = Math.hypot(dx, dy) || 1, min = (o.w * o.s + q.w * q.s) / 2;
        if (d < min) {
          const f = (min - d) * 3 * dt;
          o.vx -= dx / d * f * 2; o.vy -= dy / d * f;
          q.vx += dx / d * f * 2; q.vy += dy / d * f;
        }
      }
      const drag = Math.exp(-dt * 0.9);
      o.vx *= drag;
      o.vy *= drag;
      const x = o.x + o.vx * dt, y = o.y + o.vy * dt, half = o.w * o.s / 2;
      // 碰到石頭或畫面邊就彈回來
      if (inWater(x, y) && x > half && x < W - half) [o.x, o.y] = [x, y];
      else [o.vx, o.vy] = [-o.vx * 0.5, -o.vy * 0.5];
      if (Math.random() < dt * 0.35) ring(o.x, o.y, o.w * 0.75, 0.22);
    });
  }
  function frame(t) {
    raf = 0;
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    float(dt);
    place(t);
    c.setTransform(D, 0, 0, D, 0, 0);
    c.clearRect(0, 0, W, H);
    c.lineWidth = 1.5;
    rings = rings.filter((r) => (r.t += dt / 1.8) < 1);
    for (const r of rings) {
      c.strokeStyle = `rgba(214,232,230,${(r.a * (1 - r.t)).toFixed(3)})`;
      c.beginPath();
      c.ellipse(r.x, r.y, 4 + r.r * r.t, (4 + r.r * r.t) * 0.36, 0, 0, 7);
      c.stroke();
    }
    c.fillStyle = "#ffffffd9";
    c.beginPath();
    flakes.forEach((f, i) => {
      f.y += dt * (22 + f.r * 16);
      f.x += Math.sin(t / 1300 + f.k) * dt * 14;
      if (f.y > f.land && inWater(f.x, f.y)) {
        ring(f.x, f.y, 9, 0.35);
        flakes[i] = flake();
      } else if (f.y > H) flakes[i] = flake();
      c.moveTo(f.x + f.r, f.y);
      c.arc(f.x, f.y, f.r, 0, 7);
    });
    c.fill();
    puffs.forEach((p, i) => {
      p.age += dt / p.life;
      if (p.age > 1) return (puffs[i] = puff());
      p.x += p.vx * dt;
      p.vx *= Math.exp(-dt * 0.25);
      const r = box.w * 0.15 * p.s * (0.7 + p.age);
      c.globalAlpha = Math.sin(p.age * Math.PI) * 0.5;
      c.drawImage(steam, p.x - r, p.y - p.age * H * 0.34 - r * 0.7, r * 2, r * 1.4);
    });
    c.globalAlpha = 1;
    if (seen && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const run = () => {
    if (still || raf || !seen) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  // 撥水：推開木桶，也吹散熱氣
  let hand = null;
  pool.addEventListener("pointermove", (e) => {
    const r = pool.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const dx = hand ? x - hand.x : 0, dy = hand ? y - hand.y : 0;
    hand = { x, y, n: (hand?.n || 0) + Math.hypot(dx, dy) };
    if (still || Math.hypot(dx, dy) > 200) return;
    if (inWater(x, y) && hand.n > 26) {
      hand.n = 0;
      ring(x, y, 46, 0.5);
    }
    if (inWater(x, y))
      for (const o of tubs) {
        const d = Math.hypot(o.x - x, (o.y - y) * 2);
        if (!o.drag && d < 170 && !e.target.closest(".tub")) {
          o.vx += dx * (1 - d / 170) * 0.9;
          o.vy += dy * (1 - d / 170) * 0.5;
        }
      }
    for (const p of puffs) if (Math.hypot(p.x - x, p.y - p.age * H * 0.34 - y) < 190) p.vx = Math.max(-160, Math.min(160, p.vx + dx * 0.7));
  });
  pool.addEventListener("pointerleave", () => (hand = null));
  pool.addEventListener("pointerdown", (e) => {
    const r = pool.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (inWater(x, y)) [50, 90].forEach((n) => ring(x, y, n, 0.6));
  });

  function wire(t) {
    let from = null, moved = 0;
    t.b.addEventListener("pointerdown", (e) => {
      from = { x: e.clientX, y: e.clientY, ox: t.x, oy: t.y };
      moved = 0;
    });
    t.b.addEventListener("pointermove", (e) => {
      if (!from || still) return;
      const dx = e.clientX - from.x, dy = e.clientY - from.y;
      moved = Math.max(moved, Math.hypot(dx, dy));
      if (moved < 8) return;
      if (!t.drag) t.b.setPointerCapture(e.pointerId);
      t.drag = true;
      const x = from.ox + dx, y = from.oy + dy;
      if (!inWater(x, y)) return;
      t.vx = (x - t.x) * 14;
      t.vy = (y - t.y) * 14;
      t.x = x;
      t.y = y;
    });
    const up = () => {
      from = null;
      t.drag = false;
    };
    t.b.addEventListener("pointerup", up);
    t.b.addEventListener("pointercancel", up);
    t.b.addEventListener("click", (e) => {
      if (e.detail && moved >= 8) return;
      lift(t);
    });
  }

  let held = null;
  function fill(t) {
    held = t;
    found.add(t.d);
    const im = scoop.querySelector("img");
    im.src = t.d.src;
    im.alt = `${t.d.y} 年，${t.d.at}`;
    $("#st").textContent = `${t.d.y}，${t.d.at}`;
    scoop.querySelector("p").textContent = t.d.line;
    const left = TUBS.length - found.size;
    count.textContent = left ? `撈過 ${found.size} 個，還有 ${left} 個漂在水上。` : `${TUBS.length} 個木桶都撈過了，手指也泡皺了。`;
  }
  function lift(t) {
    const a = t.b.getBoundingClientRect();
    ring(t.x, t.y, 130, 0.7);
    fill(t);
    scoop.showModal();
    if (still) return;
    const f = scoop.querySelector("figure"), b = f.getBoundingClientRect();
    f.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 3 - b.top - b.height / 2}px) scale(.16)`, opacity: 0.4 }, { transform: "none", opacity: 1 }], { duration: 480, easing: "cubic-bezier(.2,.8,.3,1)" });
  }
  scoop.addEventListener("click", (e) => {
    if (e.target.closest(".more-tub")) {
      load(held);
      fill(held);
    } else if (e.target === scoop || e.target.closest(".back")) scoop.close();
  });
  scoop.addEventListener("close", () => {
    load(held);
    ring(held.x, held.y, 110, 0.6);
    held.b.focus({ preventScroll: true });
  });

  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    run();
  }).observe(pool);
  document.addEventListener("visibilitychange", run);
  new ResizeObserver(layout).observe(pool);

  /* ---------- 牛奶 ---------- */
  const milk = $(".milk"), act = $(".sip"), told = $(".told"), shots = [...document.querySelectorAll(".cheers img")];
  const bottles = [...document.querySelectorAll(".bottle")];
  let mine = null, step = 0, busy = false;
  const frameAt = (n) => shots.forEach((im, i) => im.classList.toggle("on", i === n));
  function choose(b) {
    if (busy) return;
    mine = b;
    step = 0;
    frameAt(0);
    bottles.forEach((o) => {
      o.classList.remove("open");
      o.style.setProperty("--left", 1);
      o.setAttribute("aria-pressed", String(o === b));
    });
    told.textContent = `拿了${b.dataset.name}。先拉開瓶蓋。`;
    act.textContent = "拉開瓶蓋";
    act.hidden = false;
  }
  async function drink() {
    if (busy || !mine) return;
    busy = true;
    step++;
    if (step === 1) {
      mine.classList.add("open");
      told.textContent = "啵！開了。大家靠過來。";
      act.textContent = "乾杯";
    } else if (step === 2) {
      // 當晚連拍的五張，依序播就是一次碰瓶
      for (let i = 1; i < shots.length; i++) {
        frameAt(i);
        if (!still) await wait(i === 3 ? 420 : 300);
      }
      if (!still) $(".cheers").animate([{ transform: "none" }, { transform: "translate(-5px,3px) rotate(-.5deg)" }, { transform: "translate(5px,-2px) rotate(.5deg)" }, { transform: "none" }], 260);
      told.textContent = "鏘！2019 年，我們在赤倉碰過。";
      act.textContent = "喝一口";
    } else if (step < 5) {
      mine.style.setProperty("--left", [0.62, 0.28][step - 3]);
      told.textContent = ["冰的，剛好。", "再一口就沒了。"][step - 3];
      act.textContent = step === 4 ? "喝光" : "再喝一口";
    } else if (step === 5) {
      mine.style.setProperty("--left", 0);
      told.textContent = "喝完了。外面還在下雪，走回去吧。";
      act.textContent = "走回雪街";
    } else {
      go($("#street"));
      step = 5;
    }
    busy = false;
  }
  bottles.forEach((b) => (b.onclick = () => (b === mine && step < 5 ? drink() : choose(b))));
  act.onclick = drink;
  // 快到時才下載連拍
  new IntersectionObserver((es, ob) => {
    if (!es[0].isIntersecting) return;
    ob.disconnect();
    shots.forEach((im) => (im.src = im.dataset.src));
  }, { rootMargin: "600px" }).observe(milk);

  /* ---------- 雪街 ---------- */
  const st = $(".street"), sv = st.querySelector("canvas"), sc = sv.getContext("2d");
  let F = [], sw = 0, sh = 0, on = false, sr = 0, sl = 0;
  new ResizeObserver(() => {
    sw = st.clientWidth;
    sh = st.clientHeight;
    sv.width = sw * D;
    sv.height = sh * D;
    F = Array.from({ length: Math.min(170, sw / 5) }, () => ({ x: Math.random() * sw, y: Math.random() * sh, r: 0.8 + Math.random() ** 2 * 4, k: Math.random() * 6 }));
  }).observe(st);
  const fall = (t) => {
    sr = 0;
    const dt = Math.min(0.05, (t - sl) / 1000);
    sl = t;
    sc.setTransform(D, 0, 0, D, 0, 0);
    sc.clearRect(0, 0, sw, sh);
    sc.fillStyle = "#ffffffd9";
    sc.beginPath();
    for (const f of F) {
      f.y += dt * (26 + f.r * 26);
      f.x += (Math.sin(t / 1200 + f.k) * 16 - 10) * dt;
      if (f.y > sh + 5) f.y = -5;
      if (f.x < -5) f.x = sw + 5;
      sc.moveTo(f.x + f.r, f.y);
      sc.arc(f.x, f.y, f.r, 0, 7);
    }
    sc.fill();
    if (on) sr = requestAnimationFrame(fall);
  };
  if (!still)
    new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (on && !sr) {
        sl = performance.now();
        sr = requestAnimationFrame(fall);
      }
    }).observe(st);
  $(".home-again").onclick = () => go($(".night"));
})();

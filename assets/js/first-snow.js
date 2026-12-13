// 一打開先看雪：三十四張雪景，從清晨排到夜裡
(() => {
  // 檔名、地點、年份、照片說明；想加一句當時的感覺，就寫在第五格
  const SCENES = [
    ["nagano-2011", "長野", 2011, "晨光照著山頂整排的樹冰"],
    ["hakuba-2013", "白馬", 2013, "清晨積雪中的木屋與杉林"],
    ["naeba-2010", "苗場", 2010, "層層疊疊的雪山與谷底的湖"],
    ["togakushi-trees-2020", "戶隱", 2020, "三棵覆著雪的冷杉"],
    ["naeba-lake-2010", "苗場", 2010, "雪山環抱著藍綠色的湖"],
    ["naeba-gondola-2015", "苗場", 2015, "纜車穿過積雪的深谷"],
    ["zao-2016", "藏王", 2016, "太陽從樹冰後面透出來"],
    ["cortina-2018", "白馬 Cortina", 2018, "霧裡的紅屋頂旅館"],
    ["kokusai-2025", "札幌國際", 2025, "雪地裡的紅色鳥居"],
    ["whistler-gondola-2026", "惠斯勒", 2026, "雲海上的紅色纜車"],
    ["zao-sky-2016", "藏王", 2016, "坐在雪坡上看遠山和雲"],
    ["tsugaike-2018", "栂池", 2018, "飄雪的湖面與岸邊的樹"],
    ["hakuba-valley-2013", "白馬", 2013, "從雪道上俯瞰整片白馬谷地"],
    ["niseko-sun-2016", "二世谷", 2016, "陽光穿過雪林的枝椏"],
    ["kiroro-2025", "KIRORO", 2025, "藍天下壓滿積雪的樹"],
    ["appi-domes-2014", "安比高原", 2014, "藍天下一整排圓圓的雪屋"],
    ["hakuba-cedars-2018", "白馬", 2018, "坐在積雪的杉林裡"],
    ["joetsu-2024", "上越國際", 2024, "藍天下綿延的雪山"],
    ["yuzawa-sky-2023", "越後湯澤", 2023, "藍天下的雪國平原"],
    ["furano-2025", "富良野", 2025, "從山頂俯瞰雪白的盆地"],
    ["niseko-branch-2015", "二世谷", 2015, "樹枝下望出去的雪原"],
    ["river-2012", "苗場", 2012, "小溪穿過厚厚的積雪"],
    ["nagano-icicles-2011", "長野", 2011, "屋簷垂下一排長長的冰柱"],
    ["whistler-carving-2026", "惠斯勒", 2026, "山頂的木雕望著群峰"],
    ["niseko-run-2015", "二世谷", 2015, "雪道一路滑進山谷"],
    ["whistler-sun-2026", "惠斯勒", 2026, "太陽落在雪稜上"],
    ["eldora-2008", "美國 Eldora", 2008, "雲層下的雪山與松林"],
    ["furano-sky-2025", "富良野", 2025, "雪原上方染上夕色的雲"],
    ["shrine-2020", "戶隱", 2020, "大雪中的神社鳥居"],
    ["maiko-2023", "舞子", 2023, "雲縫裡的光落在山頭"],
    ["niseko-yotei-2015", "二世谷", 2015, "午後陽光照亮羊蹄山頂"],
    ["madarao-dusk-2019", "斑尾", 2019, "黃昏的山與雪坡"],
    ["furano-night-2025", "富良野", 2025, "夜裡雪林中亮著燈的木屋"],
    ["akakura-2019", "赤倉溫泉", 2019, "下著雪的溫泉街"],
  ];
  const STAY = 7000;
  const $ = (s) => snow.querySelector(s);
  const snow = document.querySelector(".snow");
  const where = $(".where"), note = $(".note"), bar = $(".day"), play = $(".play");
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const shots = [$(".shot")];
  let now = 0, timer, playing = !still, seen = true;

  function shot(i) {
    if (shots[i]) return shots[i];
    const [file, , , alt] = SCENES[i];
    const p = document.createElement("picture");
    p.className = "shot";
    p.innerHTML = `<source media="(max-aspect-ratio:4/5)" srcset="images/snow/${file}-tall.webp"><img srcset="images/snow/${file}-m.webp 1440w, images/snow/${file}.webp 2400w" sizes="max(100vw,160vh)" src="images/snow/${file}-m.webp" alt="${alt}" draggable="false">`;
    p.setAttribute("aria-hidden", "true");
    snow.prepend(p);
    return (shots[i] = p);
  }

  function wait() {
    clearTimeout(timer);
    if (playing && seen && !document.hidden) timer = setTimeout(() => show(now + 1), STAY);
  }

  async function show(to) {
    const i = (to + SCENES.length) % SCENES.length;
    clearTimeout(timer);
    now = i;
    bar.value = i;
    const next = shot(i);
    // 照片載好才換，不讓人看到空白
    await next.querySelector("img").decode().catch(() => {});
    if (now !== i) return;
    for (const p of shots)
      if (p) {
        p.classList.toggle("on", p === next);
        p.setAttribute("aria-hidden", String(p !== next));
      }
    const [, place, year, , words = ""] = SCENES[i];
    where.textContent = `${place}，${year}`;
    note.textContent = words;
    bar.setAttribute("aria-valuetext", `${place}，${year}`);
    snow.classList.toggle("away", i !== 0);
    shot((i + 1) % SCENES.length);
    wait();
  }

  function setPlaying(on) {
    playing = on;
    play.classList.toggle("paused", !on);
    play.setAttribute("aria-label", on ? "暫停" : "自動播放");
    wait();
  }

  bar.addEventListener("input", () => show(+bar.value));
  play.addEventListener("click", () => setPlaying(!playing));

  // 左右滑換照片，點一下看下一張；上下滑照常捲動頁面
  let from = null;
  snow.addEventListener("pointerdown", (e) => {
    from = e.isPrimary && e.button === 0 && !e.target.closest("a,button,input") ? [e.clientX, e.clientY] : null;
  });
  snow.addEventListener("pointercancel", () => (from = null));
  snow.addEventListener("pointerup", (e) => {
    if (!from) return;
    const x = e.clientX - from[0], y = e.clientY - from[1];
    from = null;
    if (Math.hypot(x, y) < 8) show(now + 1);
    else if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y)) show(now + (x < 0 ? 1 : -1));
  });
  addEventListener("keydown", (e) => {
    if (!seen || e.altKey || e.metaKey || e.ctrlKey || e.target.matches("input")) return;
    if (e.key === "ArrowRight") show(now + 1);
    if (e.key === "ArrowLeft") show(now - 1);
  });

  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    document.body.classList.toggle("in-snow", seen);
    wait();
  }, { threshold: 0.5 }).observe(snow);
  document.addEventListener("visibilitychange", wait);

  // 從站內其他頁回來，直接回到雪具間
  const first = performance.getEntriesByType("navigation")[0]?.type === "navigate";
  if (first && !location.hash && document.referrer.startsWith(location.origin))
    document.getElementById("room").scrollIntoView({ behavior: "instant" });

  setPlaying(playing);
  addEventListener("load", () => shot(1));
})();

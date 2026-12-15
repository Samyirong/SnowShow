// 整站共用一首配樂：要有人先按一下才會出聲，換頁時從剛才的地方接著播
(() => {
  const FILE = "assets/music/snow.m4a";
  const KEY = "snowshow-music", AT = "snowshow-music-at";
  const store = (s, k, v) => { try { v === undefined ? s.removeItem(k) : s.setItem(k, v); } catch {} };
  const read = (s, k) => { try { return s.getItem(k); } catch { return null; } };

  const audio = new Audio();
  audio.loop = true; audio.preload = "none"; audio.volume = 0.55;
  audio.src = (location.pathname.includes("/SnowShow/") ? "/SnowShow/" : "/") + FILE;
  let want = read(localStorage, KEY) === "on", waiting = false;

  const svg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="wave" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/><path class="hush" d="M16 9l6 6M22 9l-6 6"/></svg>';
  const buttons = [];
  const make = (cls) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = cls; b.innerHTML = svg;
    b.addEventListener("click", () => (playing() ? stop() : start()));
    buttons.push(b);
    return b;
  };
  const playing = () => want && (!audio.paused || waiting);
  const draw = () => {
    for (const b of buttons) {
      b.classList.toggle("on", playing());
      b.setAttribute("aria-label", playing() ? "關掉音樂" : "播放音樂");
      b.setAttribute("aria-pressed", playing());
    }
  };

  // 從上一頁停下的地方接著播
  const at = +read(sessionStorage, AT) || 0;
  if (at) audio.addEventListener("loadedmetadata", () => { audio.currentTime = at % (audio.duration || Infinity); }, { once: true });
  let last = 0;
  audio.addEventListener("timeupdate", () => { if (audio.currentTime - last > 1 || audio.currentTime < last) store(sessionStorage, AT, (last = audio.currentTime)); });
  addEventListener("pagehide", () => store(sessionStorage, AT, audio.currentTime || at));
  audio.addEventListener("play", draw); audio.addEventListener("pause", draw);

  const later = () => {
    if (waiting) return;
    waiting = true;
    const go = () => { if (waiting && want) audio.play().then(() => { waiting = false; draw(); }, () => {}); };
    for (const t of ["pointerup", "touchend", "keydown", "click"]) addEventListener(t, go, { capture: true, passive: true });
    draw();
  };
  function start() {
    want = true; store(localStorage, KEY, "on");
    audio.play().then(() => { waiting = false; draw(); }, later);
    draw();
  }
  function stop() {
    want = false; waiting = false; store(localStorage, KEY, "off");
    audio.pause(); draw();
  }

  // 影片開了聲音，音樂就先停下
  addEventListener("play", (e) => { if (e.target instanceof HTMLMediaElement && e.target !== audio && !e.target.muted) { audio.pause(); want = false; draw(); } }, true);
  addEventListener("volumechange", (e) => { if (e.target instanceof HTMLMediaElement && e.target !== audio && !e.target.muted && !e.target.paused) { audio.pause(); want = false; draw(); } }, true);

  if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: "SnowShow 雪，給你看", artist: "Sam Chen" });

  // 雪景裡的喇叭放在時間軸旁邊，其他地方是右下角那顆
  document.querySelector(".snow .time")?.append(make("sound in-line"));
  document.body.append(make("sound float"));
  draw();
  if (want) start();

  // 開鎖的那一下也算按過，沒有特別關掉音樂就跟著播
  window.snowMusic = { open: () => { if (read(localStorage, KEY) !== "off") start(); } };
})();

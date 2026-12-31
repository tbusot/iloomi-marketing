// The app's scenes: one tap sets the source, the audio mode and every room.
(() => {
  const scenes = {
    movie: { mark: "mountain", title: "Apple TV", under: "Dolby Atmos", sets: ["Apple TV", "Dolby Atmos", 48, 14, 10] },
    dinner: { mark: "wave", title: "The Entertainer", under: "Scott Joplin", sets: ["Spotify", "Dolby Surround", 30, 22, 12] },
    vinyl: { mark: "bowl", title: "Turntable", under: "Stereo", sets: ["Turntable", "Stereo", 42, 14, 10] },
    night: { mark: "moon", title: "Clair de Lune", under: "Claude Debussy", sets: ["Off", "Off", "Off", 8, 6] },
  };
  const get = id => document.getElementById(id);
  const phone = get("live"), ink = get("live-edge"), drop = get("live-drop"), number = morphingNumber(get("live-level")), now = get("live-now"), wave = get("live-wave");
  const tiles = [...phone.querySelectorAll("[data-scene]")], row = tiles[0].parentElement, facts = [...get("sets").querySelectorAll("dd")];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const loudest = sets => Math.max(...sets.filter(Number.isFinite));
  let level = 48, shown = scenes.movie.sets, run = 0;

  const paint = to => { level = to; brushDial(ink, drop, to); number(Math.round(to)); };
  const swap = (el, change) => {
    if (still) return change();
    el.style.opacity = 0;
    setTimeout(() => { change(); el.style.opacity = 1; }, 220);
  };

  const set = name => {
    const { mark, title, under, sets } = scenes[name], mine = ++run, from = level, to = loudest(sets), before = shown;
    shown = sets;
    for (const t of tiles) t.setAttribute("aria-pressed", t.dataset.scene === name);
    swap(now, () => {
      now.querySelector("i").style.setProperty("--mark", `url(/hiro/n-${mark}.webp)`);
      now.querySelector("strong").textContent = title;
      now.querySelector("small").textContent = under;
    });
    facts.forEach((el, i) => { if (!Number.isFinite(sets[i]) || !Number.isFinite(before[i])) swap(el, () => { el.textContent = shown[i]; }); });
    const began = performance.now(), length = still ? 1 : 1100;
    const step = time => {
      if (mine !== run) return;
      const p = Math.min(1, Math.max(0, time - began) / length), eased = p * p * (3 - 2 * p);
      paint(from + (to - from) * eased);
      facts.forEach((el, i) => { if (Number.isFinite(sets[i]) && Number.isFinite(before[i])) el.textContent = Math.round(before[i] + (sets[i] - before[i]) * eased); });
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  let touched = false;
  for (const tile of tiles) tile.addEventListener("click", () => {
    touched = true;
    const name = tile.dataset.scene, [source, mode, living, kitchen, office] = scenes[name].sets;
    set(name);
    get("said").textContent = `${tile.textContent} is set. ${source === "Off" ? "Receiver off" : `${source}, ${mode}, Living Room ${living}`}, Kitchen ${kitchen}, Office ${office}.`;
    // Brings one at the edge into view, without moving the page.
    const middle = tile.offsetLeft + tile.offsetWidth / 2 - row.clientWidth / 2;
    if (tile.offsetLeft < row.scrollLeft || tile.offsetLeft + tile.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollTo({ left: middle, behavior: still ? "auto" : "smooth" });
  });

  // Wet ink that swells while something plays.
  const ripple = t => {
    const { sin, min, PI } = Math, W = 330, reach = (x, side) => {
      const a = sin(x * .047 - t * .55 + side * .5), b = sin(x * .083 + t * .38 + 1.3 + side * .9), c = sin(x * .021 + t * .7 + 4);
      return .16 + (Math.abs(a * b) * (.55 + .45 * (.5 + .5 * sin(t * 1.9 + x * .034))) + .11 * (c + 1)) * .67 + .026 * sin(x * .31 + side * 2 + t * .12);
    };
    const y = (x, side) => 28 + side * 28 * sin(min(1, x / 46) * PI / 2) * sin(min(1, (W - x) / 90) * PI / 2) * reach(x, side);
    let d = "M0,28";
    for (let x = 3; x < W; x += 3) d += `L${x},${y(x, -1).toFixed(1)}`;
    d += `L${W},28`;
    for (let x = W - 3; x > 0; x -= 3) d += `L${x},${y(x, 1).toFixed(1)}`;
    wave.setAttribute("d", d + "Z");
  };
  paint(48);
  ripple(4);

  let seen = false, last = 0;
  const flow = time => {
    if (!seen) return;
    if (time - last > 40) { last = time; ripple(4 + time / 1000); }
    requestAnimationFrame(flow);
  };
  if (!still) new IntersectionObserver(([e]) => {
    const was = seen;
    seen = e.isIntersecting;
    if (seen && !was) requestAnimationFrame(flow);
  }).observe(phone);

  // Sets one by itself, once, to show what a tap does.
  if (!still) {
    const first = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      first.disconnect();
      setTimeout(() => { if (!touched) set("dinner"); }, 900);
    }, { threshold: .6 });
    first.observe(phone);
  }
})();

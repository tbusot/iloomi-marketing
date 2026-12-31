// Paints a dial's ink up to a level, with the red drop at its edge.
const brushDial = (() => {
  const rad = Math.PI / 180, start = 198;
  const at = (deg, r) => [155 + Math.sin(deg * rad) * r, 142 - Math.cos(deg * rad) * r];
  // How far each bristle runs past the end of the stroke.
  const bristle = (q, v) => {
    const burst = (a, b) => Math.max(0, a * b) ** 2, sin = Math.sin;
    return 1.5 * sin(q * .31 + v * .05) + 1.3 * sin(q * .83 + 1.7) + 1.1 * sin(q * 1.6 + v * .11) + .8 * sin(q * 2.9 + .6)
      + 3 * burst(sin(q * .57 + 2 + v * .03), sin(q * 2.3)) - 5 * burst(sin(q * .44 + 4), sin(q * 2.9 + 1));
  };
  const points = list => list.map(p => p.map(n => n.toFixed(1)).join()).join(" ");
  return (ink, drop, level) => {
    const end = 196 + 3.4 * level, edge = [[155, 142]];
    for (let d = start; d < end; d += 5) edge.push(at(d, 190));
    for (let q = 190; q >= 60; q -= .8) edge.push(at(Math.max(start, end + bristle(q, level) / q / rad), q));
    ink.setAttribute("points", points(edge));
    const [x, y] = at(end, 115 - 6 * Math.sin(end * rad)), blob = [];
    for (let i = 0; i < 40; i++) {
      const a = i * 9 * rad, r = 7.8 * (1 + .07 * Math.sin(2 * a + level * .13) + .05 * Math.sin(3 * a - level * .09));
      blob.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    drop.setAttribute("points", points(blob));
  };
})();

// The app's volume dial: one hand on it moves every room, in proportion.
(() => {
  const dial = document.getElementById("dial"), range = document.getElementById("master"), number = morphingNumber(document.getElementById("level"));
  const ink = document.getElementById("ink-edge"), drop = document.getElementById("drop");
  const rooms = [...document.querySelectorAll("[data-room]")].map(el => ({ el, share: el.dataset.room / 48, value: morphingNumber(el.querySelector("b")) }));
  let level = 48;
  const paint = to => {
    level = Math.min(100, Math.max(0, to));
    brushDial(ink, drop, level);
    const whole = Math.round(level);
    number(whole);
    range.value = whole;
    for (const { el, share, value } of rooms) {
      el.style.setProperty("--level", level * share + "%");
      value(Math.round(level * share));
    }
  };
  paint(level);

  // Shows what it does once, until a hand takes over.
  let touched = false;
  const show = () => {
    const stops = [[0, 48], [1300, 74], [1600, 74], [3300, 30], [3600, 30], [4900, 48]], began = performance.now();
    const step = now => {
      if (touched) return;
      const t = now - began, i = stops.findIndex(([ms]) => ms > t);
      if (i < 1) { if (i < 0) paint(48); else requestAnimationFrame(step); return; }
      const [a, from] = stops[i - 1], [b, to] = stops[i], p = (t - a) / (b - a);
      paint(from + (to - from) * p * p * (3 - 2 * p));
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); if (!touched) show(); } }, { threshold: .7 });
    seen.observe(dial);
  }

  range.addEventListener("input", () => { touched = true; paint(+range.value); });
  let hand = null;
  dial.addEventListener("pointerdown", e => {
    if (e.button) return;
    touched = true;
    hand = { x: e.clientX, level, moved: false };
    dial.setPointerCapture(e.pointerId);
  });
  dial.addEventListener("pointermove", e => {
    if (!hand) return;
    const dx = e.clientX - hand.x;
    if (Math.abs(dx) > 4) hand.moved = true;
    if (hand.moved) paint(hand.level + dx / dial.clientWidth * 80);
  });
  dial.addEventListener("pointerup", e => {
    // A tap on either half is one step, as in the app.
    if (hand && !hand.moved) { const box = dial.getBoundingClientRect(); paint(Math.round(level) + (e.clientX > box.left + box.width / 2 ? 1 : -1)); }
    hand = null;
  });
  dial.addEventListener("pointercancel", () => { hand = null; });
})();

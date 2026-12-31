// The app's numbers. Each digit is one brush line, so a change bends the line
// itself into the next digit: no fading, scrolling or blur.
const morphingNumber = (() => {
  const POINTS = 144, BRISTLES = 9, WEIGHT = 10.8, LENGTH = 360, EDGE = 8;
  const { min, max, abs, sin, round, floor, hypot, PI } = Math;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Brush strokes, each running to a corner or an end.
  const digits = [
    [[43, 8, 23, 9, 9, 36, 10, 71, 27, 94, 47, 82, 57, 52, 51, 21, 38, 7]],
    [[37, 4, 35, 32, 33, 64, 29, 98]],
    [[10, 26, 22, 9, 41, 6, 51, 20, 44, 43, 26, 69, 7, 92], [7, 92, 21, 89, 39, 93, 60, 91]],
    [[11, 15, 28, 5, 46, 10, 46, 28, 34, 40, 22, 45], [22, 45, 43, 47, 55, 64, 49, 84, 29, 95, 6, 88]],
    [[62, 65, 31, 67, 6, 69], [6, 69, 25, 36, 45, 5], [45, 5, 44, 50, 39, 98]],
    [[57, 5, 37, 8, 19, 9], [19, 9, 16, 26, 13, 45], [13, 45, 31, 39, 50, 49, 53, 69, 41, 89, 22, 95, 6, 87]],
    [[45, 4, 25, 23, 11, 50, 10, 76, 25, 94, 45, 88, 53, 71, 41, 56, 24, 58, 13, 71]],
    [[5, 12, 28, 10, 57, 7], [57, 7, 45, 35, 34, 66, 27, 98]],
    [[49, 18, 34, 6, 15, 12, 16, 30, 33, 45, 50, 63, 50, 84, 31, 95, 11, 86, 12, 67, 29, 48, 44, 33, 50, 20]],
    [[51, 20, 36, 7, 15, 14, 9, 34, 21, 50, 39, 43, 51, 20], [51, 20, 49, 50, 44, 76, 38, 98]],
  ];

  // A smooth line through every point, as many short steps.
  const through = flat => {
    const p = [];
    for (let i = 0; i < flat.length; i += 2) p.push([flat[i], flat[i + 1]]);
    const line = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const [a, b] = [p[i], p[i + 1]], before = p[i - 1] ?? a.map((n, k) => 2 * n - b[k]), after = p[i + 2] ?? b.map((n, k) => 2 * n - a[k]);
      for (let s = 1; s <= 40; s++) {
        const t = s / 40, u = 1 - t;
        line.push([0, 1].map(k => u ** 3 * a[k] + 3 * u * u * t * (a[k] + (b[k] - before[k]) / 6) + 3 * u * t * t * (b[k] - (after[k] - a[k]) / 6) + t ** 3 * b[k]));
      }
    }
    const along = [0];
    for (let i = 1; i < line.length; i++) along.push(along[i - 1] + hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    return { line, along, length: along.at(-1) };
  };
  const pointAt = ({ line, along, length }, share) => {
    const d = share * length;
    let i = along.findIndex(a => a >= d);
    if (i < 1) i = i ? line.length - 1 : 1;
    const t = min(1, (d - along[i - 1]) / (along[i] - along[i - 1]));
    return [0, 1].map(k => line[i - 1][k] + (line[i][k] - line[i - 1][k]) * t);
  };

  // Every digit has the same number of points, one exactly on each corner.
  const shapes = digits.map(strokes => {
    const parts = strokes.map(through), total = parts.reduce((sum, s) => sum + s.length, 0), line = [];
    let walked = 0;
    parts.forEach((part, n) => {
      walked += part.length;
      const upTo = n === parts.length - 1 ? POINTS : round(walked / total * (POINTS - 1)) + 1;
      const from = line.length ? 1 : 0, count = upTo - line.length;
      for (let i = 0; i < count; i++) line.push(pointAt(part, (i + from) / (count - 1 + from)));
    });
    return line;
  });
  const ways = shapes.map(line => [line, [...line].reverse()]);

  // The least total movement needed to pair up two lines, for every pair of points.
  const align = (a, b) => {
    const m = b.length, costs = new Float64Array(a.length * m);
    for (let i = 0; i < a.length; i++) for (let j = 0; j < m; j++) {
      const before = i || j ? min(i && j ? costs[(i - 1) * m + j - 1] : Infinity, i ? costs[(i - 1) * m + j] : Infinity, j ? costs[i * m + j - 1] : Infinity) : 0;
      costs[i * m + j] = before + (a[i][0] - b[j][0]) ** 2 + (a[i][1] - b[j][1]) ** 2;
    }
    return costs;
  };
  const rough = line => Array.from({ length: 24 }, (_, i) => line[floor(i * (line.length - 1) / 23)]);

  // Pairs each point of one line with one on the next digit, so that everything
  // moves as little as it can.
  const match = (from, digit) => {
    if (!shapes.includes(from)) {
      // Leaves out points that ran together in an unfinished change.
      const thin = [from[0]];
      for (const p of from) if (hypot(p[0] - thin.at(-1)[0], p[1] - thin.at(-1)[1]) > .6) thin.push(p);
      from = thin;
    }
    const sketch = rough(from), [one, two] = ways[digit].map(way => align(sketch, rough(way)).at(-1));
    const to = ways[digit][two < one ? 1 : 0], m = to.length, costs = align(from, to), a = [], b = [];
    const cost = (i, j) => i < 0 || j < 0 ? Infinity : costs[i * m + j];
    for (let i = from.length - 1, j = m - 1; ;) {
      a.push(from[i]);
      b.push(to[j]);
      if (!i && !j) return [a, b];
      const both = cost(i - 1, j - 1), up = cost(i - 1, j), left = cost(i, j - 1);
      if (both <= up && both <= left) { i--; j--; } else if (up <= left) i--; else j--;
    }
  };

  // Corners soften as a digit lets go, and return as it sets.
  const relax = (line, amount) => {
    if (amount < .001) return line;
    for (let pass = 0; pass < 2; pass++) {
      const before = line, last = before.length - 1;
      line = before.map((p, i) => {
        const reach = min(9, i, last - i);
        let x = 0, y = 0;
        for (let j = i - reach; j <= i + reach; j++) { x += before[j][0]; y += before[j][1]; }
        const n = reach * 2 + 1;
        return [p[0] + (x / n - p[0]) * amount, p[1] + (y / n - p[1]) * amount];
      });
    }
    return line;
  };

  const uneven = seed => { const x = sin(seed * 12.9898) * 43758.5453; return x - floor(x); };

  const draw = (canvas, line) => {
    const tall = canvas.clientHeight * min(3, devicePixelRatio || 1);
    if (!tall) return;
    const unit = tall / (100 + 2 * EDGE), pen = canvas.getContext("2d");
    canvas.width = round(80 * unit);
    canvas.height = round(tall);
    pen.setTransform(unit, 0, 0, unit, 8 * unit, EDGE * unit);
    const last = line.length - 1, along = [0], sides = [];
    for (let i = 1; i <= last; i++) along.push(along[i - 1] + hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    const length = along[last];
    if (length < 1) return;
    let side = [1, 0];
    for (let i = 0; i <= last; i++) {
      const a = line[max(i - 2, 0)], b = line[min(i + 2, last)], run = hypot(b[0] - a[0], b[1] - a[1]);
      if (run > .01) side = [(a[1] - b[1]) / run, (b[0] - a[0]) / run];
      sides.push(side);
    }
    const low = line[last][1] >= line[0][1], flip = low ? 1 : -1;
    pen.beginPath();
    for (let b = 0; b < BRISTLES; b++) {
      // The brush lands square and leaves dry, so the low end is ragged.
      const across = b / (BRISTLES - 1) - .5, land = 1.2 * uneven(b + .5), leave = 5.5 * uneven(b + 7.3);
      const skip = uneven(b + 3.1) > .62 && b > 0 && b < BRISTLES - 1;
      let down = false;
      for (let i = 0; i <= last; i++) {
        const toLow = low ? length - along[i] : along[i], toHigh = length - toLow;
        if (toLow < leave || toHigh < land || (skip && toLow > 9 && toLow < 17 + 9 * uneven(b + 9.7))) { down = false; continue; }
        // Full on a downstroke, lighter across.
        const width = WEIGHT * (.72 + .34 * abs(sides[i][0])) * (.8 + .2 * min(1, toLow / 22, toHigh / 6));
        const x = line[i][0] + sides[i][0] * across * width * flip, y = line[i][1] + sides[i][1] * across * width * flip;
        down ? pen.lineTo(x, y) : pen.moveTo(x, y);
        down = true;
      }
    }
    pen.strokeStyle = getComputedStyle(canvas).color;
    pen.lineJoin = pen.lineCap = "round";
    pen.lineWidth = WEIGHT / BRISTLES * 1.75;
    pen.stroke();
  };

  const inOut = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, out = t => 1 - (1 - t) ** 3;

  // One place in a number.
  const place = canvas => {
    let digit = 0, from = shapes[0], to = from, ease = inOut, began = 0, moving = false;
    const line = now => {
      const t = moving ? ease(min(1, max(0, now - began) / LENGTH)) : 1;
      if (t >= 1) return shapes[digit];
      return relax(from.map((p, i) => [p[0] + (to[i][0] - p[0]) * t, p[1] + (to[i][1] - p[1]) * t]), sin(PI * t));
    };
    const step = now => {
      if (now - began >= LENGTH) moving = false;
      draw(canvas, line(now));
      if (moving) requestAnimationFrame(step);
    };
    return {
      draw: () => draw(canvas, line(performance.now())),
      set(next, bend) {
        if (next === digit) return;
        if (!bend || still) { digit = next; moving = false; return draw(canvas, shapes[digit]); }
        // Interrupted, it bends on from where it is without pausing to start.
        const now = performance.now();
        [from, to] = match(line(now), next);
        ease = moving ? out : inOut;
        digit = next;
        began = now;
        if (!moving) { moving = true; requestAnimationFrame(step); }
      },
    };
  };

  // Turns an element into a number from 0 to 100. Returns how to set it.
  return el => {
    let shown = null;
    const words = document.createElement("span"), slots = [];
    words.className = "said";
    el.classList.add("morph");
    el.replaceChildren(words);
    for (let i = 0; i < 3; i++) {
      const slot = document.createElement("i"), canvas = document.createElement("canvas");
      slot.setAttribute("aria-hidden", "true");
      slot.append(canvas);
      el.append(slot);
      slots.push({ slot, ...place(canvas) });
    }
    new ResizeObserver(() => slots.forEach(s => s.draw())).observe(slots[2].slot);
    return value => {
      if (value === shown) return;
      const first = shown === null;
      shown = value;
      words.textContent = value;
      slots.forEach((s, i) => {
        const size = 10 ** (2 - i), on = i === 2 || value >= size, was = s.slot.classList.contains("on");
        // A place that empties keeps its last digit while it closes up.
        if (on) s.set(floor(value / size) % 10, !first && was);
        s.slot.classList.toggle("on", on);
      });
    };
  };
})();

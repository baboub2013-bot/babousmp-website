(()=>{const VOXEL=(function () {
  const HALF = 12, SLOPE = 6, SIDE = 13, SPRITE_W = 24, SPRITE_H = 25;
  const noise = (a, b, c) => {
    const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const parts = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const shade = (hex, k) => "#" + parts(hex).map(c => Math.max(0, Math.min(255, Math.round(c * k))).toString(16).padStart(2, "0")).join("");
  const LIGHT = [.84, .62, 1.06];
  const KINDS = {
    grass: ["cover", "#7CA534", "#6B4423"], dirt: ["noise", "#7A4F2A"], path: ["noise", "#B08D57"], sand: ["noise", "#DCCB91"],
    snow: ["cover", "#F1F6F8", "#6B4423"], stone: ["noise", "#8B908B"], cobble: ["cobble", "#878C88"], brick: ["brick", "#A4523F"],
    slate: ["brick", "#5B6067"], log: ["log", "#5B4426", "#B69660"], plank: ["plank", "#B58A52"], darkplank: ["plank", "#6B4A2B"],
    leaf: ["leaf", "#5F9632"], cherry: ["leaf", "#E9A3C1"], autumn: ["leaf", "#D0802F"], glass: ["window", "#F1D27A", "#B58A52"],
    door: ["door", "#432F17", "#B58A52"], roof: ["plank", "#A9C43A"], redroof: ["plank", "#B8412F"], blueroof: ["plank", "#3F6FB5"],
    white: ["noise", "#EDEFEA"], black: ["noise", "#2A2D31"], lamp: ["lamp", "#FFC95C"], water: ["liquid", "#3E7FD6"],
    lava: ["liquid", "#F07A22"], ice: ["ice", "#9CCBF2"], gold: ["metal", "#F2C53D"], iron: ["metal", "#DADFDC"],
    gem: ["metal", "#62DDD8"], emerald: ["metal", "#35C46A"], coalore: ["ore", "#8B908B", "#25282B"], goldore: ["ore", "#8B908B", "#F2C53D"],
    gemore: ["ore", "#8B908B", "#62DDD8"], netherrack: ["noise", "#7E3030"], obsidian: ["noise", "#2B2140"], portal: ["portal", "#8B4FD9"],
    endstone: ["noise", "#DDE0A6"], purple: ["brick", "#A678A8"], tnt: ["tnt", "#D8443A"], chest: ["chest", "#A8722F"],
    pumpkin: ["pumpkin", "#E08A2B"], ghost: ["ghost", "#BED854"]
  };
  const GLOW = { lamp: 1, lava: .9, glass: .55, portal: .6 };
  const CLEAR = { water: .82, ice: .85, portal: .8, ghost: 0 };
  const pick = (hex, n) => shade(hex, n < .33 ? .92 : n < .72 ? 1 : 1.08);
  const PAINT = {
    noise: (f, u, v, n, a) => pick(a, n),
    cover: (f, u, v, n, a, b) => f === 2 || v < 3 + noise(u, f, 9) * 3 ? pick(f === 2 ? a : shade(a, .88), n) : pick(b, n),
    cobble: (f, u, v, n, a) => (u + (v >> 2) * 3) % 6 === 0 || v % 4 === 3 ? shade(a, .72) : pick(a, noise((u + (v >> 2) * 3) / 6 | 0, v >> 2, f)),
    brick: (f, u, v, n, a) => f === 2 ? pick(a, n) : v % 4 === 3 || (u + (v >> 2) * 3) % 6 === 0 ? shade(a, .7) : pick(a, noise((u + (v >> 2) * 3) / 6 | 0, v >> 2, f)),
    log: (f, u, v, n, a, b) => f === 2 ? pick(b, n) : pick(a, noise(u, f, 3)),
    plank: (f, u, v, n, a) => f !== 2 && v % 4 === 3 ? shade(a, .74) : pick(a, n),
    leaf: (f, u, v, n, a) => shade(a, n < .28 ? .78 : n < .7 ? 1 : 1.16),
    window: (f, u, v, n, a, b) => f === 2 ? pick(b, n) : u < 2 || u > 9 || v < 2 || v > 10 ? pick(b, n) : (u + v) % 9 < 2 ? shade(a, 1.3) : shade(a, 1.12),
    door: (f, u, v, n, a, b) => f === 2 || u < 2 || u > 9 ? pick(b, n) : shade(a, u === 8 && v === 6 ? 3 : 1.1),
    lamp: (f, u, v, n, a) => f !== 2 && (u < 1 || u > 10 || v < 1 || v > 11) ? "#6A4A2A" : shade(a, 1 + n * .3),
    liquid: (f, u, v, n, a) => shade(a, n > .82 ? 1.28 : n < .3 ? .92 : 1),
    ice: (f, u, v, n, a) => shade(a, (u + v) % 11 < 2 ? 1.2 : 1),
    metal: (f, u, v, n, a) => f !== 2 && (u < 1 || u > 10 || v < 1 || v > 11) ? shade(a, .74) : (u + v) % 10 < 2 ? shade(a, 1.14) : a,
    ore: (f, u, v, n, a, b) => noise(u >> 1, v >> 1, f + 31) > .76 ? b : pick(a, n),
    portal: (f, u, v, n, a) => shade(a, .75 + noise(u >> 1, (v >> 1) + u, f) * .7),
    tnt: (f, u, v, n, a) => f === 2 ? pick(a, n) : v > 4 && v < 9 ? (v > 5 && v < 8 && u % 4 < 2 ? "#33363A" : "#F0EFE8") : u % 4 === 3 ? shade(a, .75) : a,
    chest: (f, u, v, n, a) => f === 2 ? pick(a, n) : v === 4 || u < 1 || u > 10 || v < 1 || v > 11 ? "#3C2712" : f === 0 && u > 4 && u < 7 && v > 2 && v < 7 ? "#E8ECE8" : pick(a, n),
    pumpkin: (f, u, v, n, a) => f === 0 && ((v > 3 && v < 6 && (u > 1 && u < 4 || u > 7 && u < 10)) || (v > 7 && v < 10 && u > 2 && u < 9 && (u + v) % 3)) ? "#3B1E08" : u % 4 === 3 ? shade(a, .82) : pick(a, n)
  };
  const face = (px, py) => {
    if (px < 0 || px >= HALF * 2) return -1;
    const edge = SLOPE - Math.abs(px + .5 - HALF) / 2;
    if (Math.abs(py + .5 - SLOPE) <= edge) return 2;
    const under = py - Math.round(SLOPE + edge - .5);
    return py > SLOPE && under >= 0 && under < SIDE ? (px < HALF ? 0 : 1) : -1;
  };
  const outline = pen => {
    pen.strokeStyle = "rgba(190, 216, 84, .9)";
    pen.setLineDash([2, 2]);
    pen.beginPath();
    for (const [x, y, move] of [[HALF, .5, 1], [23.5, SLOPE], [23.5, SLOPE + SIDE], [HALF, SLOPE * 2 + SIDE - .5], [.5, SLOPE + SIDE], [.5, SLOPE], [HALF, .5], [.5, SLOPE, 1], [HALF, SLOPE * 2], [23.5, SLOPE], [HALF, SLOPE * 2, 1], [HALF, SLOPE * 2 + SIDE - .5]]) move ? pen.moveTo(x, y) : pen.lineTo(x, y);
    pen.stroke();
  };
  const cache = {};
  const sprite = kind => {
    if (cache[kind]) return cache[kind];
    const [style, a, b] = KINDS[kind] || KINDS.stone;
    const canvas = cache[kind] = document.createElement("canvas");
    canvas.width = SPRITE_W;
    canvas.height = SPRITE_H;
    const pen = canvas.getContext("2d");
    if (style === "ghost") {
      outline(pen);
      return canvas;
    }
    for (let py = 0; py < SPRITE_H; py++) for (let px = 0; px < SPRITE_W; px++) {
      const f = face(px, py);
      if (f < 0) continue;
      const edge = SLOPE - Math.abs(px + .5 - HALF) / 2;
      const v = f === 2 ? py : py - Math.round(SLOPE + edge - .5);
      const u = f === 1 ? px - HALF : px;
      const n = noise(f === 2 ? px >> 1 : u >> 1, f === 2 ? py : v >> 1, f + kind.length);
      const lit = style === "lamp" || style === "window" && f !== 2 && u > 1 && u < 10 && v > 1 && v < 11;
      pen.fillStyle = shade(PAINT[style](f, u, v, n, a, b), lit ? (f === 1 ? .9 : 1) : LIGHT[f]);
      pen.fillRect(px, py, 1, 1);
    }
    return canvas;
  };
  const spin = (x, y, size, turn) => turn === 1 ? [size - 1 - y, x] : turn === 2 ? [size - 1 - x, size - 1 - y] : turn === 3 ? [y, size - 1 - x] : [x, y];
  const list = (scene, turn = 0) => {
    const size = scene.size || 9, cells = scene.cells || {};
    const solid = (x, y, z) => { const kind = cells[x + "," + y + "," + z]; return kind && !(kind in CLEAR); };
    const front = [[1, 1], [-1, 1], [-1, -1], [1, -1]][turn % 4 === 1 ? 3 : turn % 4 === 3 ? 1 : turn % 4];
    const blocks = [];
    for (const key in cells) {
      const [x, y, z] = key.split(",").map(Number);
      if (solid(x + front[0], y, z) && solid(x, y + front[1], z) && solid(x, y, z + 1)) continue;
      const [rx, ry] = spin(x, y, size, turn % 4);
      blocks.push({ key, x, y, z, rx, ry, kind: cells[key], px: (rx - ry) * HALF - HALF, py: (rx + ry) * SLOPE - z * SIDE });
    }
    return blocks.sort((a, b) => a.rx + a.ry + a.z - b.rx - b.ry - b.z || a.z - b.z || a.rx - b.rx);
  };
  const bounds = blocks => {
    if (!blocks.length) return { x: 0, y: 0, w: SPRITE_W, h: SPRITE_H };
    const xs = blocks.map(b => b.px), ys = blocks.map(b => b.py);
    const x = Math.min(...xs), y = Math.min(...ys);
    return { x, y, w: Math.max(...xs) - x + SPRITE_W, h: Math.max(...ys) - y + SPRITE_H };
  };
  const night = (pen, w, h, blocks, ox, oy, power = 1) => {
    pen.save();
    pen.globalCompositeOperation = "source-atop";
    pen.fillStyle = `rgba(9, 13, 48, ${(.56 * Math.min(1, power)).toFixed(3)})`;
    pen.fillRect(0, 0, w, h);
    pen.globalCompositeOperation = "lighter";
    const force = Math.min(1, 5 / Math.max(1, blocks.filter(b => GLOW[b.kind]).length) + .12);
    for (const b of blocks) if (GLOW[b.kind] && b.alpha !== 0) {
      const cx = b.px + ox + HALF, cy = b.py + oy + SLOPE + 6, r = 46;
      const glow = pen.createRadialGradient(cx, cy, 2, cx, cy, r);
      const tone = b.kind === "portal" ? "150, 80, 240" : "255, 176, 74";
      glow.addColorStop(0, `rgba(${tone}, ${(.5 * GLOW[b.kind] * force * power).toFixed(3)})`);
      glow.addColorStop(1, `rgba(${tone}, 0)`);
      pen.fillStyle = glow;
      pen.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    pen.restore();
  };
  const chips = {};
  const chip = (color, H) => chips[color + H] ||= (() => {
    const canvas = document.createElement("canvas"), S = H / 2, pen = canvas.getContext("2d");
    canvas.width = H * 2;
    canvas.height = H * 2;
    for (let x = 0; x < H * 2; x++) {
      const k = x < H ? x : H * 2 - 1 - x, from = Math.round(S - (k + 1) / 2), to = S * 2 - from;
      pen.fillStyle = shade(color, LIGHT[2]);
      pen.fillRect(x, from, 1, to - from);
      pen.fillStyle = shade(color, LIGHT[x < H ? 0 : 1]);
      pen.fillRect(x, to, 1, H);
    }
    return canvas;
  })();
  const bake = (voxels, H, dx = 1, dy = 0, cx = 0, cy = 0) => {
    const S = H / 2;
    const all = voxels.map(([x, y, z, color]) => {
      const u = x + .5 - cx, v = y + .5 - cy, X = u * dx - v * dy, Y = u * dy + v * dx;
      return { order: X + Y + z, z, color, px: Math.floor((X - Y) * H - H), py: Math.floor((X + Y - 1) * S - z * H) };
    }).sort((a, b) => a.order - b.order || a.z - b.z);
    const left = Math.min(...all.map(v => v.px)), top = Math.min(...all.map(v => v.py)), canvas = document.createElement("canvas");
    canvas.width = Math.max(...all.map(v => v.px)) - left + H * 2;
    canvas.height = Math.max(...all.map(v => v.py)) - top + H * 2;
    const pen = canvas.getContext("2d");
    for (const v of all) pen.drawImage(chip(v.color, H), v.px - left, v.py - top);
    return { canvas, left, top: top - H };
  };
  const cube = (x, y, z, w, d, h, color) => Array.from({ length: w * d * h }, (_, i) => [x + i % w, y + (i / w | 0) % d, z + (i / w / d | 0), color]);
  const legs = (a, b, h, color, f) => [[a, 0, 1], [b, 2, 1], [a, 2, 2], [b, 0, 2]].flatMap(([x, y, pair]) => Array.from({ length: h }, (_, z) => [x + (f === pair && !z ? 1 : 0), y, z, color]));
  const eyes = (x, z, color = "#22242A") => [[x, 0, z, color], [x, 2, z, color]];
  const jelly = (color, eye) => f => f === 1 ? [...cube(0, 0, 0, 5, 5, 3, color), [4, 1, 1, eye], [4, 3, 1, eye], [3, 4, 1, eye]] : [...cube(0, 0, 0, 4, 4, 4, color), [3, 0, 2, eye], [3, 2, 2, eye], [2, 3, 2, eye]];
  const MOBS = {
    sheep: (f, flat) => [...legs(1, 4, 2, "#C9AE95", f), ...cube(0, 0, 2, 6, 3, 3, "#EFEDE4"), ...cube(6, 0, 3, 2, 3, 2, "#D3B49A"), ...cube(6, 0, 5, 1, 3, 1, "#EFEDE4"), ...eyes(flat ? 6 : 7, 4)],
    pig: (f, flat) => [...legs(1, 4, 1, "#D98A88", f), ...cube(0, 0, 1, 6, 3, 3, "#EE9F9C"), ...cube(5, 0, 2, 3, 3, 3, "#F2ABA8"), [8, 1, 2, "#CF7776"], ...eyes(flat ? 6 : 7, 3)],
    cow: (f, flat) => [...legs(1, 4, 2, "#4A3426", f), ...cube(0, 0, 2, 6, 3, 3, "#6A4A35"), ...cube(1, 0, 3, 2, 3, 2, "#E9E5DC"), ...cube(4, 0, 2, 1, 3, 1, "#E9E5DC"), ...cube(6, 0, 3, 2, 3, 3, "#6A4A35"), ...cube(7, 0, 3, 1, 3, 1, "#D9C7B8"), [6, 0, 6, "#D8D3C4"], [6, 2, 6, "#D8D3C4"], ...eyes(flat ? 6 : 7, 4)],
    chicken: f => [[f === 1 ? 2 : 1, 0, 0, "#E0A13A"], [f === 2 ? 2 : 1, 2, 0, "#E0A13A"], ...cube(0, 0, 1, 4, 3, 2, "#F3F3EE"), [0, 1, 3, "#F3F3EE"], ...cube(3, 1, 3, 2, 1, 2, "#F3F3EE"), [5, 1, 3, "#E0A13A"], [4, 1, 2, "#D8443A"], [4, 1, 5, "#D8443A"], [4, 1, 4, "#22242A"]],
    fox: (f, flat) => [...legs(2, 5, 1, "#4B3A33", f), ...cube(1, 0, 1, 5, 3, 2, "#DB7A2E"), ...cube(5, 0, 2, 2, 3, 2, "#DB7A2E"), [7, 1, 2, "#EFE6DA"], [5, 0, 4, "#4B3A33"], [5, 2, 4, "#4B3A33"], ...cube(-1, 1, 2, 2, 1, 1, "#DB7A2E"), [-2, 1, 2, "#EFE6DA"], ...eyes(flat ? 5 : 6, 3)],
    slime: jelly("#6FBF4A", "#1F3A17"),
    magma: jelly("#8A3427", "#F2C53D"),
    ender: jelly("#8B4FD9", "#F1E6FF")
  };
  const HERDS = { grass: ["sheep", "pig", "cow", "chicken"], snow: ["fox"], stone: ["slime"], nether: ["magma"], end: ["ender"] };
  const HOME = { grass: "grass", dirt: "grass", path: "grass", sand: "grass", snow: "snow", ice: "snow", stone: "stone", cobble: "stone", slate: "stone", netherrack: "nether", obsidian: "nether", endstone: "end" };
  const jumps = kind => ["slime", "magma", "ender"].includes(kind);
  const mobs = {};
  const mobSprite = (kind, frame, dx, dy) => mobs[[kind, frame, dx, dy]] ||= (() => { const size = jumps(kind) ? frame === 1 ? 5 : 4 : 0; return bake(MOBS[kind](frame), 2, dx, dy, size ? size / 2 : kind === "chicken" ? 2 : 4, size ? size / 2 : 1.5); })();
  const mobSide = (kind, frame) => mobs["side" + kind + frame] ||= (() => {
    const front = {};
    for (const [x, y, z, color] of MOBS[kind](frame, true)) if (!front[x + "," + z] || front[x + "," + z].y <= y) front[x + "," + z] = { x, y, z, color };
    const all = Object.values(front), left = Math.min(...all.map(v => v.x)), high = Math.max(...all.map(v => v.z)), canvas = document.createElement("canvas"), pen = canvas.getContext("2d");
    canvas.width = Math.max(...all.map(v => v.x)) - left + 1;
    canvas.height = high + 1;
    for (const v of all) { pen.fillStyle = shade(v.color, front[v.x + "," + (v.z + 1)] ? .93 : 1.04); pen.fillRect(v.x - left, high - v.z, 1, 1); }
    return canvas;
  })();
  const CLOUDS = [[[0, 1, 5, 2], [1, 0, 4, 4], [4, 1, 4, 2]], [[0, 0, 4, 2], [2, 1, 4, 2]], [[0, 1, 7, 2], [2, 0, 3, 4]]];
  const clouds = {};
  const cloud = n => clouds[n] ||= (() => { const seen = {}; for (const [x, y, w, d] of CLOUDS[n]) for (const [a, b] of cube(x, y, 0, w, d, 1)) seen[a + "," + b] = [a, b, 0, "#EEF3F7"]; return bake(Object.values(seen), 4).canvas; })();
  const HEART = [".x.x.", "xxxxx", "xxxxx", ".xxx.", "..x.."], ZED = ["xxx", "..x", ".x.", "x..", "xxx"];
  const stamp = (pen, rows, x, y, color) => { pen.fillStyle = color; rows.forEach((row, b) => [...row].forEach((c, a) => c === "x" && pen.fillRect(Math.round(x) + a, Math.round(y) + b, 1, 1))); };
  const ease = t => t * t * (3 - 2 * t);
  const DAY = 38, darkness = seconds => { const t = seconds % DAY; return t < 20 ? 0 : t < 23 ? ease((t - 20) / 3) : t < 32 ? 1 : t < 35 ? 1 - ease((t - 32) / 3) : 0; };

  const mount = (canvas, scene, options = {}) => {
    const { motion = "build", still = false, dark = false, breakable = false, animal = "auto", phase = () => null } = options;
    const live = motion === "live", moving = live && !still;
    const pen = canvas.getContext("2d");
    const pad = motion === "float" ? 6 : 0, side = live ? 8 : 0, sky = live ? 26 : 0;
    let turn = scene.turn || 0, blocks, box, begin = 0, end = 0, raf = 0, stopped = false, paused = 0, drawnAt = 0, bits = [], waiting = 0, herd = [], ground = {}, sources = [], nextBit = 0;
    const offset = () => [4 - box.x + side, 4 - box.y + pad + sky];
    const setup = () => {
      blocks = list(scene, turn);
      box = bounds(blocks);
      canvas.width = box.w + 8 + side * 2;
      canvas.height = box.h + 8 + pad * 2 + sky;
      let clock = 150;
      const step = Math.min(34, 3600 / Math.max(1, blocks.length));
      for (const b of [...blocks].sort((a, c) => a.z - c.z || a.rx + a.ry - c.rx - c.ry)) {
        b.start = clock;
        clock += b.z < 1 ? step * .3 : step;
      }
      end = clock + 450;
      begin = 0;
      if (moving) settle();
    };
    const settle = () => {
      const tops = {};
      for (const b of blocks) if (!(tops[b.rx + "," + b.ry]?.z > b.z)) tops[b.rx + "," + b.ry] = b;
      ground = Object.fromEntries(Object.entries(tops).filter(([, b]) => HOME[b.kind]));
      sources = blocks.filter(b => ["leaf", "cherry", "autumn", "lava", "lamp", "portal", "water"].includes(b.kind));
      const free = Object.values(ground).filter(b => neighbours(b).length);
      if (animal === "none" || !free.length) return;
      const count = Math.min(3, Math.ceil(free.length / 16));
      const used = [];
      for (let i = 0; i < count; i++) {
        const home = free.splice(Math.floor(Math.random() * free.length), 1)[0];
        if (!home) break;
        const family = HERDS[HOME[home.kind]], fresh = family.filter(k => !used.includes(k)), kind = MOBS[animal] ? animal : (fresh.length ? fresh : family)[Math.floor(Math.random() * (fresh.length || family.length))];
        used.push(kind);
        herd.push({ kind, at: home, to: home, from: 0, until: end + 300 + i * 500, born: end + i * 350, dir: Math.random() < .5 ? [1, 0] : [0, 1], hop: 0 });
      }
    };
    const neighbours = b => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => ({ dir: [x, y], b: ground[(b.rx + x) + "," + (b.ry + y)] })).filter(n => n.b && Math.abs(n.b.z - b.z) < 2);
    const roam = (mob, time, sleepy) => {
      if (time < mob.until || sleepy) return;
      if (mob.at !== mob.to) {
        mob.at = mob.to;
        if (Math.random() < .4) { mob.until = time + 700 + Math.random() * 2600; return; }
      }
      const ways = neighbours(mob.at).filter(n => !n.b.gone && !herd.some(o => o !== mob && (o.to === n.b || o.at === n.b)));
      const ahead = ways.find(n => n.dir[0] === mob.dir[0] && n.dir[1] === mob.dir[1]), way = ahead && Math.random() < .55 ? ahead : ways[Math.floor(Math.random() * ways.length)];
      if (!way) { mob.until = time + 900; return; }
      mob.dir = way.dir;
      mob.to = way.b;
      mob.from = time;
      mob.until = time + (jumps(mob.kind) ? 620 : 820);
    };
    const drawMob = (mob, time, ox, oy, sleepy) => {
      const walk = mob.at !== mob.to, t = walk ? Math.min(1, (time - mob.from) / (mob.until - mob.from)) : 0, { at, to, dir, kind } = mob;
      const x = at.rx + (to.rx - at.rx) * t, y = at.ry + (to.ry - at.ry) * t, z = at.z + (to.z - at.z) * (t < .5 ? to.z > at.z ? Math.min(1, t * 3) : 0 : to.z > at.z ? 1 : Math.min(1, (t - .5) * 3));
      const springy = jumps(kind), leap = walk && (springy || to.z !== at.z) ? Math.sin(t * Math.PI) * (springy ? 8 : 5) : 0, joy = time < mob.hop ? Math.abs(Math.sin((mob.hop - time) / 260 * Math.PI)) * 9 : 0;
      const frame = springy ? walk && t > .1 && t < .9 ? 2 : (time / 420 | 0) % 2 : walk ? 1 + (time / 150 | 0) % 2 : 0;
      const art = mobSprite(kind, frame, dir[0], dir[1]), fall = Math.max(0, 1 - (time - mob.born) / 380);
      const px = Math.round((x - y) * HALF + ox), py = Math.round((x + y + 1) * SLOPE - z * SIDE + oy - leap - joy - 60 * fall ** 2);
      pen.drawImage(art.canvas, px + art.left, py + art.top);
      mob.spot = { x: px, y: py + art.top, w: art.canvas.width, h: art.canvas.height, left: px + art.left };
      if (sleepy && !walk && time > (mob.snore || 0)) {
        mob.snore = time + 1500 + Math.random() * 900;
        bits.push({ x: px + 3, y: py + art.top - 4, vx: 3, vy: -9, g: 0, rows: ZED, color: "#DCE6F5", from: time, until: time + 1500 });
      }
    };
    const breathe = (time, ox, oy) => {
      if (time < nextBit || !sources.length) return;
      nextBit = time + 160 + Math.random() * 260;
      const b = sources[Math.floor(Math.random() * sources.length)], x = b.px + ox + 3 + Math.random() * 18, y = b.py + oy, hot = ["lava", "lamp"].includes(b.kind);
      if (b.gone) return;
      if (b.kind === "water") bits.push({ x, y: y + 4 + Math.random() * 5, vx: 0, vy: 0, g: 0, wide: 4, color: "rgba(255,255,255,.55)", from: time, until: time + 420 });
      else if (hot || b.kind === "portal") bits.push({ x, y: y + 6, vx: (Math.random() - .5) * 8, vy: -14 - Math.random() * 12, g: 0, color: hot ? "#FFC95C" : "#B58AF0", from: time, until: time + 1000 });
      else bits.push({ x, y: y + 16, vx: -4 - Math.random() * 6, vy: 11 + Math.random() * 6, g: 0, sway: 3, color: shade(KINDS[b.kind][1], 1.15), from: time, until: time + 2000 });
    };
    const heaven = (time, dim) => {
      const w = canvas.width, t = Math.max(0, time - end) / 1000, day = (t + 9) % DAY;
      pen.save();
      pen.globalCompositeOperation = "destination-over";
      const arc = (part, paint) => { if (part <= 0 || part >= 1) return; pen.globalAlpha = Math.min(1, part * 8, (1 - part) * 8); paint(Math.round(w * (.06 + part * .8)), Math.round(3 + (1 - Math.sin(part * Math.PI)) * canvas.height * .3)); };
      CLOUDS.forEach((_, i) => {
        const art = cloud(i), span = w + art.width, x = (t * (5 + i * 1.7) + span * (i * .37 + .25)) % span - art.width, edge = Math.min(x + art.width / 2, w - x - art.width / 2);
        pen.globalAlpha = Math.max(0, Math.min(1, edge / 34)) * (.9 - dim * .62) * Math.min(1, time / 900);
        pen.drawImage(art, Math.round(x), 1 + i * 13 % 27);
      });
      arc(dark ? .35 : ((day - 21 + DAY) % DAY) / 13, (x, y) => { pen.fillStyle = "#C3CCDD"; pen.fillRect(x + 2, y + 3, 3, 3); pen.fillRect(x + 7, y + 7, 2, 2); pen.fillStyle = "#EDF1F8"; pen.fillRect(x, y, 12, 12); });
      if (!dark) arc(((day - 33 + DAY) % DAY) / 27, (x, y) => { pen.fillStyle = "#FFF0B0"; pen.fillRect(x + 3, y + 3, 8, 8); pen.fillStyle = "#F9D34F"; pen.fillRect(x, y, 14, 14); });
      if (dim > .05) for (let i = 0; i < 22; i++) { pen.globalAlpha = dim * (.35 + .5 * Math.abs(Math.sin(time / 900 + i * 2.1))); pen.fillStyle = "#DCE6F5"; pen.fillRect(Math.round(noise(i, 4, 2) * w), Math.round(noise(i, 9, 5) * canvas.height * .62), 1, 1); }
      pen.restore();
    };
    const render = time => {
      const [ox, oy] = offset(), outside = phase(), dim = dark ? 1 : moving && outside !== null ? outside : moving ? darkness(Math.max(0, time - end) / 1000 + 9) : 0;
      const sleepy = moving && dim > .7, walkers = moving ? herd.filter(m => time > m.born) : [];
      for (const mob of walkers) roam(mob, time, sleepy && mob.at === mob.to);
      const queue = walkers.map(mob => ({ mob, key: Math.max(mob.at.rx + mob.at.ry, mob.to.rx + mob.to.ry) + Math.max(mob.at.z, mob.to.z) + 1 })).sort((a, b) => a.key - b.key);
      pen.clearRect(0, 0, canvas.width, canvas.height);
      for (const b of blocks) {
        while (queue.length && queue[0].key < b.rx + b.ry + b.z) drawMob(queue.shift().mob, time, ox, oy, sleepy);
        const t = motion === "build" || motion === "turn" || live ? Math.max(0, Math.min(1, (time - b.start) / 420)) : 1;
        b.alpha = t;
        if (!t) continue;
        if (b.gone) {
          if (time < b.gone) { b.alpha = 0; continue; }
          b.gone = 0;
          b.start = time;
        }
        const lift = motion === "float" ? Math.sin(time / 700 + (b.rx + b.ry) * .55) * 3 : -70 * (1 - t) ** 3;
        pen.globalAlpha = Math.min(1, t * 3) * (CLEAR[b.kind] || 1);
        pen.drawImage(sprite(b.kind), b.px + ox, Math.round(b.py + oy + lift));
      }
      pen.globalAlpha = 1;
      for (const { mob } of queue) drawMob(mob, time, ox, oy, sleepy);
      if (dim) night(pen, canvas.width, canvas.height, blocks, ox, oy, dim * (moving ? .94 + Math.sin(time / 130) * .03 + Math.sin(time / 47) * .03 : 1));
      if (moving && time > end) breathe(time, ox, oy);
      bits = bits.filter(bit => time < bit.until);
      for (const bit of bits) {
        const age = (time - bit.from) / 1000, x = bit.x + bit.vx * age + (bit.sway ? Math.sin(age * 5) * bit.sway : 0), y = bit.y + bit.vy * age + (bit.g ?? 160) * age * age;
        if (bit.rows) { stamp(pen, bit.rows, x, y, bit.color); continue; }
        pen.fillStyle = bit.color;
        pen.fillRect(Math.round(x), Math.round(y), bit.wide || 2, bit.wide ? 1 : 2);
      }
      if (moving && outside === null) heaven(time, dim);
    };
    const frame = now => {
      raf = 0;
      if (stopped || paused) return;
      begin = begin || now;
      const time = now - begin;
      if (!live || time < end || now - drawnAt > 30) {
        drawnAt = now;
        render(time);
      }
      if (motion === "turn" && time > end + 3200) {
        turn = (turn + 1) % 4;
        setup();
      }
      const busy = moving || motion === "float" || motion === "turn" || time < end || bits.length || time < waiting;
      raf = busy ? requestAnimationFrame(frame) : 0;
    };
    const wake = () => { if (!raf && !stopped && !paused) raf = requestAnimationFrame(frame); };
    const spot = event => { const rect = canvas.getBoundingClientRect(); return [Math.floor((event.clientX - rect.left) * canvas.width / rect.width), Math.floor((event.clientY - rect.top) * canvas.height / rect.height)]; };
    const hit = event => {
      const [x, y] = spot(event), [ox, oy] = offset();
      for (let i = blocks.length - 1; i >= 0; i--) {
        const b = blocks[i];
        if (!b.gone && face(x - b.px - ox, y - b.py - oy) >= 0) return { b, x, y };
      }
    };
    const pet = event => {
      const [x, y] = spot(event), mob = herd.find(m => m.spot && x >= m.spot.left && x <= m.spot.left + m.spot.w && y >= m.spot.y && y <= m.spot.y + m.spot.h);
      if (!mob || !begin) return false;
      const now = performance.now() - begin;
      mob.hop = now + 520;
      for (let i = 0; i < 3; i++) bits.push({ x: mob.spot.x - 8 + i * 6, y: mob.spot.y - 5, vx: (i - 1) * 6, vy: -16 - Math.random() * 8, g: 0, rows: HEART, color: "#E5484D", from: now, until: now + 900 + i * 120 });
      return true;
    };
    const smash = event => {
      if (moving && pet(event) || !breakable) return;
      const found = hit(event);
      if (!found || !begin) return;
      const now = performance.now() - begin;
      found.b.gone = now + 3500;
      waiting = now + 4200;
      const [, a, c] = KINDS[found.b.kind];
      for (let i = 0; i < 16; i++) bits.push({ x: found.x, y: found.y, vx: (Math.random() - .5) * 90, vy: -30 - Math.random() * 60, color: shade(i % 3 && a || c || a, .7 + Math.random() * .5), from: now, until: now + 700 });
      wake();
    };
    const pause = on => {
      if (on === !!paused) return;
      const now = performance.now();
      if (on) { paused = now; cancelAnimationFrame(raf); raf = 0; return; }
      if (begin) begin += now - paused;
      paused = 0;
      wake();
    };
    setup();
    if (still) render(1e7);
    else wake();
    if (!still && (breakable || live)) {
      if (breakable) canvas.style.cursor = "crosshair";
      canvas.addEventListener("click", smash);
    }
    return { pause, stop() { stopped = true; cancelAnimationFrame(raf); canvas.removeEventListener("click", smash); } };
  };
  return { KINDS, CLEAR, HALF, SLOPE, SIDE, SPRITE_W, SPRITE_H, shade, face, sprite, spin, list, bounds, night, mount, mobSide, mobSprite, jumps, HERDS, MOBS: Object.keys(MOBS), HEART };
})();const unpackScene=packed => {
  const [head, ...groups] = String(packed || "9.0").split(";");
  const [size, turn] = head.split(".").map(Number);
  const cells = {};
  for (const group of groups) {
    const [kind, list = ""] = group.split(":");
    for (let i = 0; i + 3 <= list.length; i += 3) cells[[0, 1, 2].map(n => parseInt(list[i + n], 36)).join(",")] = kind;
  }
  return { size: size || 9, turn: turn || 0, cells };
};const site=(function (VOXEL, unpackScene, settings, MOTION, WORLD) {
  const root = document.documentElement;
  const $$ = (box, query) => [...(box.matches?.(query) ? [box] : []), ...box.querySelectorAll(query)];
  const make = (tag, props = {}, ...kids) => { const node = Object.assign(document.createElement(tag), props); node.append(...kids); return node; };
  const store = { get(key) { try { return localStorage.getItem("babousmp-" + key); } catch { return null; } }, set(key, value) { try { localStorage.setItem("babousmp-" + key, value); } catch {} } };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches || !!store.get("still");
  const cleanups = new Map();
  const keep = (node, run) => cleanups.set(node, [...(cleanups.get(node) || []), run]);
  const motion = MOTION(VOXEL, settings, { still, make, $$, keep, store });
  const world = WORLD(VOXEL, settings, { still, make });
  const every = (node, ms, run) => {
    const id = setInterval(() => document.hidden || run(), ms);
    cleanups.set(node, [...(cleanups.get(node) || []), () => clearInterval(id)]);
  };
  const whenSeen = (node, run, margin = "0px 0px -8% 0px") => {
    if (!("IntersectionObserver" in window)) return run();
    const eye = new IntersectionObserver(list => { if (list.some(e => e.isIntersecting)) { eye.disconnect(); run(); } }, { rootMargin: margin });
    eye.observe(node);
  };
  const money = value => { const whole = Math.abs(value) >= 1e4 || Number.isInteger(value); return "$" + value.toLocaleString("en-US", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 }); };

  const scene = canvas => {
    if (canvas.mounted) return;
    canvas.mounted = true;
    const box = canvas.parentElement;
    let view;
    const fit = () => {
      if (!canvas.width || !box.clientWidth) return;
      const ratio = devicePixelRatio || 1;
      const room = Math.min(box.clientWidth / canvas.width, box.clientHeight / canvas.height) * ratio;
      const scale = (room >= 1 ? Math.floor(room * 2) / 2 : room) / ratio;
      canvas.style.width = canvas.width * scale + "px";
      canvas.style.height = canvas.height * scale + "px";
    };
    whenSeen(canvas, () => {
      view = VOXEL.mount(canvas, unpackScene(canvas.dataset.scene), { motion: canvas.dataset.motion, still: still || canvas.dataset.motion === "none", dark: "night" in canvas.dataset, breakable: "breakable" in canvas.dataset, animal: canvas.dataset.animal, phase: world.dim });
      fit();
      const eye = "IntersectionObserver" in window && new IntersectionObserver(([entry]) => view.pause(!entry.isIntersecting), { rootMargin: "80px" });
      if (eye) { eye.observe(canvas); keep(canvas, () => eye.disconnect()); }
      const watch = new ResizeObserver(fit);
      watch.observe(box);
      keep(canvas, () => view.stop());
      keep(canvas, () => watch.disconnect());
    }, "120px");
  };

  const countUp = node => {
    const target = node.querySelector("span") || node, text = target.textContent, found = text.match(/\d[\d,.]*/);
    if (!found || still || settings.edit) return;
    const goal = Number(found[0].replace(/,/g, "")), digits = (found[0].split(".")[1] || "").length, comma = found[0].includes(",");
    if (!Number.isFinite(goal)) return;
    whenSeen(node, () => {
      const from = performance.now();
      const step = now => {
        const t = Math.min(1, (now - from) / 1100), value = goal * (1 - (1 - t) ** 3);
        target.textContent = t === 1 ? text : text.replace(found[0], comma ? value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits }) : value.toFixed(digits));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  };

  const countdown = node => {
    const goal = Date.parse(node.dataset.countdown);
    if (!goal) return;
    const cells = node.querySelectorAll("b");
    const tick = () => {
      const left = Math.floor((goal - Date.now()) / 1000);
      if (left <= 0) { node.replaceChildren(make("p", { className: "finished", textContent: node.dataset.done })); return; }
      [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60].forEach((value, i) => { if (cells[i]) cells[i].textContent = String(value).padStart(2, "0"); });
    };
    tick();
    every(node, 1000, tick);
  };

  const events = list => {
    const now = Date.now(), week = 6048e5, none = list.parentElement.querySelector("[data-none]");
    const rows = [...list.children].map(row => {
      let at = Date.parse(row.dataset.date);
      if (at && "weekly" in row.dataset) while (at < now - 36e5) at += week;
      return { row, at };
    });
    for (const { row, at } of rows) {
      if (!at) continue;
      const left = at - now, hours = Math.round(left / 36e5);
      row.hidden = left < -36e5;
      row.querySelector("time").textContent = new Date(at).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
      row.querySelector("time").dateTime = new Date(at).toISOString();
      row.querySelector("[data-in]").textContent = left < 0 ? "Happening now" : hours < 1 ? "In less than an hour" : hours < 48 ? `In ${hours} hour${hours > 1 ? "s" : ""}` : `In ${Math.round(hours / 24)} days`;
    }
    rows.sort((a, b) => (a.at || 1e15) - (b.at || 1e15)).forEach(({ row }) => list.append(row));
    if (none) none.hidden = rows.some(({ row }) => !row.hidden);
  };

  const status = async node => {
    const show = ({ online, players }) => {
      node.querySelector(".dot").className = "dot " + (online ? "on" : "off");
      node.querySelector("[data-players]").textContent = online ? `${players?.online ?? 0} / ${players?.max ?? 0}` : "Not answering";
      node.querySelector("[data-label]").textContent = online ? "players online" : "It may be restarting.";
      if ("names" in node.dataset) node.querySelector("[data-list]").replaceChildren(...(online && players?.list || []).slice(0, 40).map(p => make("li", { textContent: p.name ?? p })));
    };
    if ("demo" in node.dataset) return show({ online: true, players: { online: 12, max: 150, list: ["Alex", "Steve", "Example_Player"] } });
    const load = async () => {
      try {
        const answer = await fetch("https://api.mcsrvstat.us/3/" + encodeURIComponent(node.dataset.status));
        if (!answer.ok) throw 0;
        show(await answer.json());
      } catch {
        node.querySelector("[data-players]").textContent = "?";
        node.querySelector("[data-label]").textContent = "status not available";
      }
    };
    whenSeen(node, () => { load(); every(node, 300000, load); }, "200px");
  };

  const discord = node => {
    const show = (members, online) => { node.querySelector("[data-members]").textContent = members.toLocaleString("en-US"); node.querySelector("[data-online]").textContent = online.toLocaleString("en-US"); };
    if ("demo" in node.dataset) return show(128, 24);
    whenSeen(node, async () => {
      try {
        const answer = await fetch(`https://discord.com/api/v10/invites/${encodeURIComponent(node.dataset.discord)}?with_counts=true`);
        if (!answer.ok) throw 0;
        const data = await answer.json();
        show(data.approximate_member_count, data.approximate_presence_count);
      } catch { node.querySelectorAll("p").forEach(p => p.hidden = true); }
    }, "200px");
  };

  const filter = box => {
    const input = box.querySelector("input[type=search]"), rows = [...box.querySelectorAll("[data-row]")], none = box.querySelector("[data-none]");
    if (!input) return;
    let tag = "";
    const run = () => {
      const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      let count = 0;
      for (const row of rows) { row.hidden = !!(tag && row.dataset.row !== tag) || !words.every(w => row.textContent.toLowerCase().includes(w)); count += !row.hidden; }
      if (none) none.hidden = count > 0;
    };
    input.addEventListener("input", run);
    box.querySelectorAll("[data-tag]").forEach(chip => chip.addEventListener("click", () => {
      tag = chip.dataset.tag;
      box.querySelectorAll("[data-tag]").forEach(other => other.setAttribute("aria-pressed", other === chip));
      run();
    }));
  };

  const tabs = box => {
    const all = [...box.querySelectorAll("[role=tab]")];
    const open = (tab, focus) => {
      all.forEach(other => { const on = other === tab; other.setAttribute("aria-selected", on); other.tabIndex = on ? 0 : -1; box.querySelector("#" + CSS.escape(other.getAttribute("aria-controls"))).hidden = !on; });
      if (focus) tab.focus();
    };
    all.forEach((tab, i) => {
      tab.addEventListener("click", () => open(tab));
      tab.addEventListener("keydown", e => { const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (move) { e.preventDefault(); open(all[(i + move + all.length) % all.length], true); } });
    });
  };

  const docs = box => {
    const links = [...box.querySelectorAll("nav a")], articles = [...box.querySelectorAll("article")], input = box.querySelector("input"), none = box.querySelector("[data-none]");
    const open = id => {
      const target = articles.find(a => a.id === id);
      if (!target) return false;
      articles.forEach(a => a.hidden = a !== target);
      links.forEach(l => l.getAttribute("href") === "#" + id ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current"));
      return true;
    };
    links.forEach(link => link.addEventListener("click", e => { e.preventDefault(); open(link.getAttribute("href").slice(1)); if (!settings.preview) history.replaceState(null, "", link.getAttribute("href")); }));
    input?.addEventListener("input", () => {
      const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      const hits = links.filter((link, i) => { const ok = words.every(w => articles[i].textContent.toLowerCase().includes(w)); link.hidden = !ok; return ok; });
      none.hidden = hits.length > 0;
      if (hits.length && words.length) open(hits[0].getAttribute("href").slice(1));
    });
    open(decodeURIComponent(location.hash.slice(1)));
  };

  const shop = box => {
    const options = JSON.parse(box.dataset.shop), all = settings.prices || [];
    const list = (options.only.length ? all.filter(([id]) => options.only.includes(id)) : all).map(([id, price]) => ({ id, price, name: id.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()) }));
    const input = box.querySelector("input[type=search]"), sort = box.querySelector("select"), body = box.querySelector("tbody"), pager = box.querySelector(".pager"), cart = new Map();
    let page = 0;
    const sells = item => item.price * options.sell / 100;
    const draw = () => {
      const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      const found = list.filter(item => words.every(w => item.name.toLowerCase().includes(w)));
      if (sort.value !== "name") found.sort((a, b) => sort.value === "high" ? b.price - a.price : a.price - b.price);
      const pages = Math.max(1, Math.ceil(found.length / options.rows));
      page = Math.max(0, Math.min(page, pages - 1));
      body.replaceChildren(...found.slice(page * options.rows, (page + 1) * options.rows).map(item => {
        const row = make("tr", {}, make("th", { scope: "row", textContent: item.name }), make("td", { textContent: item.price ? money(item.price) : "Not sold" }));
        if (options.sell) row.append(make("td", { textContent: item.price ? money(sells(item)) : "-" }));
        if (options.calc) row.append(make("td", {}, item.price ? make("button", { type: "button", textContent: "+", ariaLabel: "Add " + item.name, onclick: () => { cart.set(item.id, { item, count: (cart.get(item.id)?.count || 0) + 64 }); total(); } }) : ""));
        return row;
      }));
      if (!found.length) body.append(make("tr", {}, make("td", { colSpan: 4, textContent: "No item with that name." })));
      pager.querySelector("span").textContent = `Page ${page + 1} of ${pages}`;
      pager.hidden = pages < 2;
      pager.querySelectorAll("button").forEach(b => b.disabled = Number(b.dataset.page) < 0 ? !page : page === pages - 1);
    };
    const total = () => {
      const calc = box.querySelector(".calc");
      const sum = () => {
        const value = [...cart.values()].reduce((n, { item, count }) => n + sells(item) * count, 0);
        calc.querySelector(".total b").textContent = money(value);
        calc.querySelector(".total").hidden = !cart.size;
        calc.querySelector(":scope > p").hidden = cart.size > 0;
      };
      calc.querySelector("ul").replaceChildren(...[...cart.values()].map(entry => make("li", {}, make("span", { textContent: entry.item.name }),
        make("input", { type: "number", min: 0, value: entry.count, ariaLabel: "How many " + entry.item.name, oninput: e => { entry.count = Math.max(0, Number(e.target.value) || 0); sum(); } }),
        make("button", { type: "button", textContent: "×", ariaLabel: "Remove " + entry.item.name, onclick: () => { cart.delete(entry.item.id); total(); } }))));
      sum();
    };
    input.addEventListener("input", () => { page = 0; draw(); });
    sort.addEventListener("change", () => { page = 0; draw(); });
    pager.addEventListener("click", e => { const move = Number(e.target.dataset.page); if (move) { page += move; draw(); } });
    draw();
  };

  const quiz = form => {
    const steps = [...form.querySelectorAll("fieldset")], score = form.querySelector(".score");
    let right = 0;
    form.addEventListener("submit", e => e.preventDefault());
    const show = index => {
      steps.forEach((step, i) => step.hidden = i !== index);
      score.hidden = index < steps.length;
      if (index < steps.length) return;
      const part = steps.length ? right / steps.length * 100 : 0;
      score.querySelector(".big").textContent = `${right} / ${steps.length}`;
      score.querySelector("[data-message]").textContent = part >= Number(form.dataset.quiz) ? form.dataset.win : form.dataset.lose;
    };
    steps.forEach((step, index) => {
      const answers = [...step.querySelectorAll("div > button")];
      answers.forEach(answer => answer.addEventListener("click", () => {
        const good = "right" in answer.dataset;
        right += good;
        answers.forEach(other => { other.disabled = true; if ("right" in other.dataset) other.classList.add("good"); });
        if (!good) answer.classList.add("bad");
        const why = step.querySelector(".why");
        why.textContent = `${good ? "Right." : "Wrong."} ${why.dataset.text ??= why.textContent}`;
        why.hidden = false;
        const next = step.querySelector("[data-next]");
        next.hidden = false;
        next.focus();
      }));
      step.querySelector("[data-next]").addEventListener("click", () => show(index + 1));
    });
    form.querySelector("[data-again]").addEventListener("click", () => {
      right = 0;
      steps.forEach(step => { step.querySelectorAll("div > button").forEach(b => { b.disabled = false; b.className = ""; }); step.querySelector(".why").hidden = true; step.querySelector("[data-next]").hidden = true; });
      show(0);
    });
  };

  const game = box => {
    const options = JSON.parse(box.dataset.game), field = box.querySelector(".ores"), over = box.querySelector(".over"), message = over.querySelector("[data-message]"), start = over.querySelector("button");
    const KINDS = [["stone", 10, 40, "Stone"], ["coalore", 25, 24, "Coal"], ["goldore", 60, 14, "Gold"], ["gemore", 150, 7, "Diamond"], ["tnt", -200, 13, "TNT"]];
    let score = 0, left = 0, playing = false, timer;
    const best = Number(store.get("best")) || 0;
    box.querySelector("[data-best]").textContent = best;
    const deal = button => {
      let roll = Math.random() * KINDS.reduce((n, k) => n + k[2], 0);
      const kind = KINDS.find(k => (roll -= k[2]) < 0) || KINDS[0], art = VOXEL.sprite(kind[0]);
      const canvas = make("canvas", { width: art.width, height: art.height });
      canvas.getContext("2d").drawImage(art, 0, 0);
      button.className = "";
      button.ariaLabel = kind[3];
      button.replaceChildren(canvas);
      button.kind = kind;
    };
    const slots = Array.from({ length: 20 }, () => {
      const button = make("button", { type: "button" });
      button.addEventListener("pointerdown", e => { e.preventDefault(); hit(button); });
      button.addEventListener("click", e => { if (!e.detail) hit(button); });
      deal(button);
      return button;
    });
    field.replaceChildren(...slots);
    const hit = button => {
      if (!playing || button.className) return;
      const gain = button.kind[1];
      score = Math.max(0, score + gain);
      box.querySelector("[data-score]").textContent = score;
      button.className = "hit";
      button.append(make("em", { textContent: gain > 0 ? "+" + gain : gain }));
      if (gain < 0) { box.classList.add("boom"); setTimeout(() => box.classList.remove("boom"), 300); }
      setTimeout(() => deal(button), 420);
    };
    start.addEventListener("click", () => {
      clearInterval(timer);
      score = 0;
      left = options.seconds;
      playing = true;
      over.hidden = true;
      box.querySelector("[data-score]").textContent = 0;
      box.querySelector("[data-time]").textContent = left;
      timer = setInterval(() => {
        box.querySelector("[data-time]").textContent = --left;
        if (left > 0) return;
        clearInterval(timer);
        playing = false;
        over.hidden = false;
        message.textContent = `${score} points. ${score >= options.goal ? options.win : options.lose}`;
        start.textContent = "Play again";
        if (score > Number(box.querySelector("[data-best]").textContent)) { box.querySelector("[data-best]").textContent = score; store.set("best", score); }
      }, 1000);
      cleanups.set(box, [() => clearInterval(timer)]);
    });
  };

  const lightbox = box => {
    const shots = [...box.querySelectorAll("button")];
    shots.forEach((shot, at) => shot.addEventListener("click", () => {
      let index = at;
      const image = make("img"), text = make("p"), dialog = make("dialog", { className: "lightbox" });
      const show = move => { index = (index + move + shots.length) % shots.length; const from = shots[index].querySelector("img"); image.src = from.src; image.alt = from.alt; text.textContent = shots[index].parentElement.querySelector("figcaption")?.textContent || ""; };
      dialog.append(image, text, ...(shots.length > 1 ? [make("button", { textContent: "Previous", onclick: () => show(-1) }), make("button", { textContent: "Next", onclick: () => show(1) })] : []), make("button", { textContent: "Close", onclick: () => dialog.close() }));
      dialog.addEventListener("keydown", e => { if (e.key === "ArrowRight") show(1); if (e.key === "ArrowLeft") show(-1); });
      dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
      dialog.addEventListener("close", () => dialog.remove());
      document.body.append(dialog);
      show(0);
      dialog.showModal();
    }));
  };

  const more = box => {
    const all = [...box.children], max = Number(box.dataset.more);
    if (settings.edit || all.length <= max) return;
    all.slice(max).forEach(a => a.hidden = true);
    const button = make("button", { type: "button", className: "button second", textContent: "Show more", onclick: () => { all.forEach(a => a.hidden = false); button.remove(); } });
    box.append(button);
  };

  const menu = links => {
    const top = links.closest(".top");
    const measure = () => { top.classList.remove("tight"); if (links.scrollWidth > links.clientWidth + 1) top.classList.add("tight"); };
    const watch = new ResizeObserver(measure);
    watch.observe(top.firstElementChild);
    document.fonts?.ready.then(measure);
    cleanups.set(links, [() => watch.disconnect()]);
  };

  const mount = part => {
    $$(part, ".top .links").forEach(menu);
    $$(part, "canvas[data-scene]").forEach(scene);
    $$(part, "[data-count]").forEach(countUp);
    $$(part, "[data-countdown]").forEach(countdown);
    $$(part, "[data-events]").forEach(events);
    $$(part, "[data-status]").forEach(status);
    $$(part, "[data-discord]").forEach(discord);
    $$(part, "[data-filter]").forEach(filter);
    $$(part, "[data-tabs]").forEach(tabs);
    $$(part, "[data-docs]").forEach(docs);
    $$(part, "[data-shop]").forEach(shop);
    $$(part, "[data-quiz]").forEach(quiz);
    $$(part, "[data-game]").forEach(game);
    $$(part, "[data-lightbox]").forEach(lightbox);
    $$(part, "[data-more]").forEach(more);
    $$(part, "[data-until]").forEach(node => { if (!settings.edit && Date.now() > Date.parse(node.dataset.until + "T23:59:59")) node.hidden = true; });
    $$(part, ".rich a[href^=http], .social a, .votes a").forEach(link => link.rel = "noopener");
  };
  const unmount = part => $$(part, "*").forEach(node => { (cleanups.get(node) || []).forEach(run => run()); cleanups.delete(node); });

  let effect;
  const particles = kind => {
    effect?.();
    effect = null;
    if (!kind || kind === "none" || still) return;
    const canvas = make("canvas", { className: "effect" }), pen = canvas.getContext("2d");
    const LOOK = {
      snow: { n: 70, c: ["#FFFFFF", "#DCE8F0"], s: [3, 6], v: [22, 55], w: 16 }, embers: { n: 45, c: ["#F07A22", "#F2C53D", "#D8443A"], s: [2, 5], v: [-60, -22], w: 14, fade: 1 },
      fireflies: { n: 26, c: ["#E9F27A", "#BED854"], s: [3, 5], v: [-9, 9], w: 26, blink: 1 }, petals: { n: 38, c: ["#F3BBD1", "#E9A3C1", "#FBE0EA"], s: [5, 8], v: [24, 48], w: 42 },
      rain: { n: 110, c: ["#7FA9D8"], s: [2, 2], v: [520, 760], w: 0, tall: 9 }, dust: { n: 55, c: ["#8B4FD9", "#B58AF0", "#5A2F9E"], s: [3, 5], v: [-26, 26], w: 30, blink: 1 }
    }[kind];
    if (!LOOK) return;
    let id, last = 0, w, h;
    const size = () => { w = canvas.width = innerWidth; h = canvas.height = innerHeight; };
    size();
    const between = ([a, b]) => a + Math.random() * (b - a);
    const bits = Array.from({ length: Math.round(LOOK.n * Math.min(1, innerWidth / 1100 + .25)) }, () => ({ x: Math.random() * w, y: Math.random() * h, s: Math.round(between(LOOK.s)), v: between(LOOK.v), p: Math.random() * 9, c: LOOK.c[Math.floor(Math.random() * LOOK.c.length)] }));
    const step = now => {
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      pen.clearRect(0, 0, w, h);
      for (const b of bits) {
        b.y += b.v * dt;
        b.x += Math.sin(now / 1100 + b.p) * LOOK.w * dt;
        if (b.y > h + 9) { b.y = -9; b.x = Math.random() * w; }
        if (b.y < -9) { b.y = h + 8; b.x = Math.random() * w; }
        pen.globalAlpha = LOOK.blink ? Math.max(0, Math.sin(now / 700 + b.p * 3)) * .8 : LOOK.fade ? Math.max(.1, b.y / h) * .8 : .75;
        pen.fillStyle = b.c;
        pen.fillRect(Math.round(b.x), Math.round(b.y), b.s, LOOK.tall || b.s);
      }
      id = requestAnimationFrame(step);
    };
    document.body.append(canvas);
    addEventListener("resize", size);
    id = requestAnimationFrame(step);
    effect = () => { cancelAnimationFrame(id); removeEventListener("resize", size); canvas.remove(); };
  };

  const secret = () => {
    const { kind, text } = settings.secret, note = make("div", { className: "secret", textContent: text, role: "status" });
    document.body.append(note);
    setTimeout(() => note.remove(), 6000);
    if (still) return;
    const canvas = make("canvas", { className: "effect", width: innerWidth, height: innerHeight }), pen = canvas.getContext("2d");
    canvas.style.zIndex = 39;
    pen.imageSmoothingEnabled = false;
    const kinds = { blocks: ["grass", "gem", "gold", "tnt", "chest", "pumpkin"], tnt: ["tnt"], gems: ["gem", "emerald", "gold"], creepers: ["leaf"] }[kind] || ["grass"];
    const drops = Array.from({ length: 70 }, () => ({ x: Math.random() * innerWidth, y: -60 - Math.random() * innerHeight, v: 260 + Math.random() * 300, k: kinds[Math.floor(Math.random() * kinds.length)] }));
    document.body.append(canvas);
    const from = performance.now();
    let last = from;
    const step = now => {
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      pen.clearRect(0, 0, canvas.width, canvas.height);
      for (const d of drops) { d.v += 420 * dt; d.y += d.v * dt; if (d.y > innerHeight && now - from < 3500) { d.y = -60; d.v = 260; } pen.drawImage(VOXEL.sprite(d.k), Math.round(d.x), Math.round(d.y), 48, 50); }
      if (now - from < 5000) requestAnimationFrame(step); else canvas.remove();
    };
    requestAnimationFrame(step);
  };

  const finder = () => {
    const input = make("input", { type: "search", placeholder: "Search the site", ariaLabel: "Search the site" }), list = make("ul"), dialog = make("dialog", { className: "finder", ariaLabel: "Search" }, input, list);
    const run = () => {
      const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      const rate = entry => words.reduce((n, w) => n + (entry.t.toLowerCase().includes(w) ? 3 : 0) + (entry.x.toLowerCase().includes(w) ? 1 : 0), 0);
      const hits = words.length ? (settings.search || []).filter(e => words.every(w => (e.t + " " + e.x).toLowerCase().includes(w))).sort((a, b) => rate(b) - rate(a)).slice(0, 12) : [];
      list.replaceChildren(...hits.map(e => { const link = make("a", { href: e.href || "#" }, make("b", { textContent: e.t }), make("small", { textContent: `${e.p} · ${e.x}` })); if (e.go) link.dataset.go = e.go; link.addEventListener("click", () => dialog.close()); return make("li", {}, link); }));
      if (words.length && !hits.length) list.append(make("li", { textContent: "No result." }));
    };
    input.addEventListener("input", run);
    input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); list.querySelector("a")?.click(); } });
    dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => dialog.remove());
    document.body.append(dialog);
    dialog.showModal();
  };

  const load = (box, url, title) => box.replaceChildren(make("iframe", { src: url, title, allow: "fullscreen; encrypted-media; picture-in-picture", allowFullscreen: true, referrerPolicy: "strict-origin-when-cross-origin" }));
  document.addEventListener("click", async event => {
    if (settings.edit) return;
    const on = query => event.target.closest(query);
    const copy = on("[data-copy]");
    if (copy && !copy.dataset.busy) {
      const label = copy.innerHTML;
      copy.dataset.busy = 1;
      try { await navigator.clipboard.writeText(copy.dataset.copy); copy.textContent = "Copied"; } catch { copy.textContent = copy.dataset.copy; }
      setTimeout(() => { copy.innerHTML = label; delete copy.dataset.busy; }, 1600);
    }
    if (on(".menu a")) on(".menu").open = false;
    if (on("[data-close]")) on(".banner").hidden = true;
    if (on("[data-find]")) finder();
    if (on("[data-up]")) { event.preventDefault(); scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }); }
    if (on("[data-theme-switch]")) {
      const next = root.dataset.theme === "alt" ? "" : "alt";
      next ? root.dataset.theme = next : delete root.dataset.theme;
      store.set("theme", next);
      world.refresh();
    }
    const video = on("[data-video]");
    if (video && on("button")) load(video, `https://www.youtube-nocookie.com/embed/${video.dataset.video}?autoplay=1`, "YouTube video");
    const embed = on("[data-embed]");
    if (embed && on("button")) load(embed, embed.dataset.embed, embed.dataset.name);
  });
  let typed = "";
  document.addEventListener("keydown", event => {
    if (settings.edit || !settings.secret?.word || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName) || event.key.length !== 1) return;
    typed = (typed + event.key.toLowerCase()).slice(-30);
    if (typed.endsWith(settings.secret.word.toLowerCase())) { typed = ""; secret(); }
  });
  addEventListener("scroll", () => document.querySelectorAll("[data-up]").forEach(b => b.hidden = scrollY < innerHeight), { passive: true });
  root.classList.add("js");
  return { mount: part => { mount(part); motion.mount(part); motion.xp(); root.classList.add("ready"); world.refresh(); }, unmount, particles, secret, settings, store, play: motion.play, refresh: world.refresh };
})(VOXEL,unpackScene,window.SITE||{},function (VOXEL, settings, tools) {
  const { still, make, $$, keep, store } = tools;
  const root = document.documentElement;
  const wants = key => settings.motion?.[key];
  const off = () => still || settings.bare || !settings.motion || settings.motion.level === "off";
  const lively = () => !off() && settings.motion.level === "live";
  const any = list => list[Math.floor(Math.random() * list.length)];

  let sky, dust = [];
  const open = () => {
    if (sky) return;
    const canvas = make("canvas", { className: "effect", width: innerWidth, height: innerHeight }), pen = canvas.getContext("2d");
    canvas.style.zIndex = 45;
    document.body.append(canvas);
    sky = canvas;
    let last = performance.now();
    const step = now => {
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      pen.clearRect(0, 0, canvas.width, canvas.height);
      dust = dust.filter(b => (b.wait > 0 ? b.wait -= dt : b.life -= dt) > -1 && b.life > 0);
      for (const b of dust) {
        if (b.wait > 0) continue;
        b.vy += b.g * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        pen.globalAlpha = Math.min(1, b.life * 5);
        if (b.heart) {
          pen.fillStyle = "#E5484D";
          VOXEL.HEART.forEach((row, y) => [...row].forEach((c, x) => c === "x" && pen.fillRect(Math.round(b.x) + x * 3, Math.round(b.y) + y * 3, 3, 3)));
          continue;
        }
        pen.fillStyle = b.color;
        pen.fillRect(Math.round(b.x), Math.round(b.y), b.size, b.size);
        if (b.tint) { pen.fillStyle = b.tint; pen.fillRect(Math.round(b.x), Math.round(b.y), b.size, b.size); }
      }
      if (dust.length) return requestAnimationFrame(step);
      canvas.remove();
      sky = null;
    };
    requestAnimationFrame(step);
  };
  const tints = ["", "rgba(0,0,0,.28)", "rgba(255,255,255,.3)"];
  const burst = (x, y, color, n = 16) => {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, power = 60 + Math.random() * 170; dust.push({ x, y, vx: Math.cos(a) * power, vy: Math.sin(a) * power - 110, g: 720, life: .45 + Math.random() * .3, size: any([5, 6, 8]), color, tint: any(tints) }); }
    open();
  };
  const hearts = (x, y) => { for (let i = 0; i < 4; i++) dust.push({ heart: true, x: x - 24 + i * 12, y: y - Math.random() * 10, vx: (i - 1.5) * 14, vy: -46 - Math.random() * 30, g: 0, wait: i * .05, life: .8 + Math.random() * .3 }); open(); };
  const colorOf = node => { for (let at = node; at; at = at.parentElement) { const color = getComputedStyle(at).backgroundColor; if (at.matches(".button:not(.link)") && !/^rgba\(.*, 0\)$|transparent/.test(color)) return color; } return getComputedStyle(node).getPropertyValue("--accent").trim() || "#8FA827"; };

  const GROUPS = ".grid,.lines,.events,.faq,.stats,.roadmap,.commands,.rules,.ranks,.news,.votes,.social,.gallery:not(.slide),.quotes,.podium,.board,.team,.steps,.recipes,.countdown";
  const split = node => [...node.children].flatMap(kid => kid.matches(".join,[data-filter]:not(.faq)") ? split(kid) : kid.matches(GROUPS) && kid.children.length < 80 ? [...kid.children] : [kid]).filter(kid => !kid.hidden && !kid.matches("script,style"));
  const finish = node => { node.classList.remove("bit", "seen"); node.style.removeProperty("--d"); };
  const show = (node, delay) => {
    if (!node.classList.contains("bit") || node.classList.contains("seen")) return;
    node.style.setProperty("--d", delay + "ms");
    node.classList.add("seen");
    const done = event => { if (event.target === node) { node.removeEventListener("animationend", done); finish(node); } };
    node.addEventListener("animationend", done);
    setTimeout(finish, delay + 1600, node);
    if (lively() && node.matches(".card") && node.closest("[data-anim=blocks]")) setTimeout(() => {
      const box = node.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      const color = getComputedStyle(node).borderTopColor;
      for (let i = 0; i < 9; i++) dust.push({ x: box.left + Math.random() * box.width, y: box.bottom - 4, vx: (Math.random() - .5) * 90, vy: -30 - Math.random() * 60, g: 260, life: .3 + Math.random() * .25, size: 4, color });
      open();
    }, delay + 270);
  };
  const eye = "IntersectionObserver" in window && new IntersectionObserver(list => {
    const seen = list.filter(e => e.isIntersecting).map(e => e.target).sort((a, b) => a.compareDocumentPosition(b) & 2 ? 1 : -1);
    seen.forEach((node, i) => { eye.unobserve(node); show(node, Math.min(i, 14) * 75); });
  }, { rootMargin: "0px 0px -7% 0px" });

  const words = title => {
    const kind = wants("title");
    if (!["drop", "type"].includes(kind) || title.dataset.cut) return 0;
    title.dataset.cut = kind;
    title.setAttribute("aria-label", title.textContent);
    const texts = [], walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) texts.push(walk.currentNode);
    let n = 0;
    for (const text of texts) text.replaceWith(...text.data.split(kind === "drop" ? /(\s+)/ : /(?=[\s\S])/u).filter(Boolean).map(bit => {
      if (!bit.trim()) { if (kind === "type") n++; return bit; }
      const span = make("span", { className: kind === "drop" ? "word" : "letter", textContent: bit });
      span.style.setProperty("--i", n++);
      return span;
    }));
    const wait = kind === "drop" ? n * 110 + 260 : n * 42 + 120;
    setTimeout(() => { if (!title.isConnected) return; title.querySelectorAll(".word,.letter").forEach(span => span.replaceWith(span.textContent)); title.normalize(); title.removeAttribute("aria-label"); delete title.dataset.cut; }, wait + 900);
    return wait;
  };
  const hero = section => {
    const text = section.querySelector(".hero-text"), title = text?.querySelector("h1");
    if (!title) return;
    const wait = words(title);
    if (wait) [...text.children].filter(kid => !kid.contains(title)).forEach((kid, i) => { kid.classList.add("bit"); show(kid, wait * .7 + i * 110); });
  };
  const reveal = (section, now) => {
    const wrap = section.querySelector(":scope>.wrap");
    if (!wrap) return;
    split(wrap).forEach((node, i) => { node.classList.add("bit"); now || !eye ? show(node, Math.min(i, 14) * 75) : eye.observe(node); });
  };

  const ridge = x => { const at = ((Math.round(x) % 48) + 48) % 48; return Math.round(2 + Math.sin(at / 48 * Math.PI * 4) + Math.sin(at / 48 * Math.PI * 10) * .8); };
  const walkers = box => {
    const family = box.dataset.mob.split(" "), unit = box.clientHeight / 16;
    if (!box.clientWidth || !family[0]) return;
    const wide = () => box.clientWidth / unit, count = family.length > 1 ? Math.max(1, Math.min(4, Math.round(box.clientWidth / 420))) : Math.max(1, Math.min(3, Math.round(box.clientWidth / 600)));
    const herd = Array.from({ length: count }, (_, i) => {
      const kind = family[(i + (family.start ??= Math.floor(Math.random() * family.length))) % family.length], node = make("canvas", { className: "mob" });
      box.append(node);
      return { kind, node, pen: node.getContext("2d"), x: wide() * (i + .3 + Math.random() * .4) / count, dir: any([-1, 1]), mode: "walk", until: 0, frame: -1, hop: 0, bounce: VOXEL.jumps(kind) };
    });
    let raf = 0, last = 0, mouse = null, visible = true;
    const paint = (mob, frame) => {
      if (mob.frame === frame) return;
      mob.frame = frame;
      const art = VOXEL.mobSide(mob.kind, frame);
      mob.node.width = art.width;
      mob.node.height = art.height;
      mob.w = art.width;
      mob.h = art.height;
      mob.node.style.width = art.width * unit + "px";
      mob.pen.drawImage(art, 0, 0);
    };
    const step = now => {
      raf = 0;
      if (!visible || !box.isConnected) return;
      raf = requestAnimationFrame(step);
      if (now - last < 32) return;
      const dt = Math.min(.1, (now - last) / 1000);
      last = now;
      for (const mob of herd) {
        const near = mouse && Math.abs(mouse - mob.x) < 9;
        if (near && mob.mode !== "run") { mob.mode = "run"; mob.dir = mouse > mob.x ? -1 : 1; mob.until = now + 900 + Math.random() * 500; }
        else if (now > mob.until) { mob.mode = Math.random() < .62 ? "walk" : "stand"; mob.until = now + 1500 + Math.random() * 3800; if (Math.random() < .3) mob.dir *= -1; }
        const moving = mob.mode !== "stand", t = now / (mob.mode === "run" ? 300 : 560) % 1, leap = mob.bounce && moving ? Math.abs(Math.sin(t * Math.PI)) * 4 : 0;
        if (moving) mob.x += mob.dir * dt * (mob.mode === "run" ? 26 : 6) * (mob.bounce ? 1.4 : 1);
        if (mob.x < 6) mob.dir = 1;
        if (mob.x > wide() - 6) mob.dir = -1;
        mob.x = Math.max(3, Math.min(wide() - 3, mob.x));
        paint(mob, mob.bounce ? moving ? leap > 1 ? 2 : 1 : (now / 520 | 0) % 2 : moving ? 1 + (now / (mob.mode === "run" ? 90 : 170) | 0) % 2 : 0);
        const joy = now < mob.hop ? Math.abs(Math.sin((mob.hop - now) / 260 * Math.PI)) * 6 : 0;
        const y = ridge(mob.x) - mob.h - leap - joy;
        mob.node.style.transform = `translate(${((mob.x - mob.w / 2) * unit).toFixed(1)}px,${(y * unit).toFixed(1)}px) scaleX(${mob.dir})`;
      }
    };
    const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    const watch = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); }, { rootMargin: "60px" });
    watch.observe(box);
    const move = event => { if (event.pointerType !== "mouse") return; const rect = box.getBoundingClientRect(); mouse = event.clientY > rect.top - 34 && event.clientY < rect.bottom ? (event.clientX - rect.left) / unit : null; };
    addEventListener("pointermove", move, { passive: true });
    for (const mob of herd) mob.node.addEventListener("click", event => { if (settings.edit) return; mob.hop = performance.now() + 520; const rect = mob.node.getBoundingClientRect(); hearts(rect.left + rect.width / 2 - 7, rect.top - 12); event.stopPropagation(); });
    keep(box, () => { visible = false; watch.disconnect(); removeEventListener("pointermove", move); herd.forEach(mob => mob.node.remove()); });
  };

  const mount = part => {
    if (off()) return;
    if (!wants("world")) $$(part, "[data-mob]").forEach(walkers);
    if (settings.edit) return;
    $$(part, ".t-hero").forEach(section => section.dataset.anim || hero(section));
    $$(part, "[data-anim]").forEach(section => { if (section.matches(".t-hero")) words(section.querySelector("h1") || section); reveal(section); });
  };
  const play = section => {
    if (off() || !section) return;
    if (section.dataset.anim) reveal(section, true);
    else if (section.matches(".t-hero")) hero(section);
  };

  let level = 0;
  const xp = () => {
    const bar = document.querySelector(".xp");
    if (!bar) return;
    const room = root.scrollHeight - innerHeight, part = room > 160 ? Math.min(1, Math.max(0, scrollY / room)) : 0;
    bar.style.setProperty("--xp", part.toFixed(4));
    if (part > .985 && !level) { level = 1; bar.classList.remove("full"); void bar.offsetWidth; bar.classList.add("full"); if (lively() && !settings.edit) { const box = bar.getBoundingClientRect(); for (let i = 0; i < 40; i++) dust.push({ x: Math.random() * innerWidth, y: box.bottom, vx: (Math.random() - .5) * 60, vy: 20 + Math.random() * 90, g: 240, life: .4 + Math.random() * .4, size: any([4, 6]), color: getComputedStyle(bar).color }); open(); } }
    if (part < .8) level = 0;
  };
  addEventListener("scroll", xp, { passive: true });
  addEventListener("resize", xp);

  document.addEventListener("click", event => {
    if (settings.edit || off()) return;
    const node = event.target.closest?.(".button,.tool,summary,.brand,.chips button,[role=tab],.card .mark");
    if (!node || !wants("burst")) return;
    const box = node.getBoundingClientRect(), typed = !event.detail;
    burst(typed ? box.left + box.width / 2 : event.clientX, typed ? box.top + box.height / 2 : event.clientY, colorOf(node));
  });
  let crumb = 0;
  document.addEventListener("pointermove", event => {
    if (off() || settings.edit || !wants("trail") || event.pointerType !== "mouse" || performance.now() - crumb < 26) return;
    crumb = performance.now();
    dust.push({ x: event.clientX + 6 + Math.random() * 6, y: event.clientY + 8 + Math.random() * 6, vx: (Math.random() - .5) * 24, vy: 10, g: 130, life: .5, size: any([4, 5, 6]), color: getComputedStyle(document.body).getPropertyValue("--accent").trim() || "#8FA827", tint: any(tints) });
    open();
  }, { passive: true });

  $$(document, "[data-calm]").forEach(button => {
    button.textContent = store.get("still") ? "Turn the animations on" : "Turn the animations off";
    button.addEventListener("click", () => { store.set("still", store.get("still") ? "" : "1"); location.reload(); });
  });
  if (still) for (const name of ["pageswap", "pagereveal"]) addEventListener(name, event => event.viewTransition?.skipTransition());
  return { mount, play, xp, off };
},function (VOXEL, settings, tools) {
  const { still, make } = tools, root = document.documentElement, T = 16;
  const wants = key => settings.motion?.[key];
  const on = () => !still && !settings.bare && settings.motion && settings.motion.level !== "off" && !!settings.motion.world;
  const hash = (a, b, c = 0) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 974634777) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const any = list => list[Math.floor(Math.random() * list.length)], rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const blend = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
  const css = (c, a = 1) => `rgba(${c.map(Math.round).join()},${a})`;
  const MAT = {
    grass: "#7CA534", dirt: "#7A5233", stone: "#7E848A", slate: "#4C515C", bedrock: "#33363C", brick: "#666B74", moss: "#5B7F38", clay: "#8A7A6B", rack: "#8E3232", black: "#403842", basalt: "#5D5D68",
    end: "#C9CB95", purpur: "#A678A8", snow: "#DCE7EE", ice: "#8FBBE6", gravel: "#6E675F", gold: "#F2C53D", iron: "#D9B79A", coal: "#25282B", gem: "#62DDD8", emerald: "#35C46A", quartz: "#EFE7DC", ender: "#B58AF0", berry: "#F2A33D"
  };
  const BIOME = {
    over: { layers: [[0, "dirt"], [.14, "stone"], [.6, "slate"]], ores: ["coal", "iron", "gold", "gem"], bands: ["cart", "slime", "gems", "loot", "water", "lava"], names: ["Dirt", "Stone", "Deep stone"], air: "dust", tint: "#FFC95C" },
    mine: { layers: [[0, "stone"], [.3, "gravel"], [.55, "stone"], [.8, "slate"]], ores: ["gold", "gold", "gem", "emerald"], bands: ["cart", "loot", "tnt", "gems"], names: ["Gold mine"], air: "gold", tint: "#FFC95C", rich: 2 },
    fort: { layers: [[0, "brick"], [.5, "slate"], [.75, "brick"]], ores: ["coal", "iron"], bands: ["chase", "water", "cart", "loot"], names: ["Old fortress"], air: "dust", tint: "#FFB45C" },
    nether: { layers: [[0, "rack"], [.45, "black"], [.7, "rack"]], ores: ["gold", "quartz", "quartz"], bands: ["lava", "magma", "loot", "lava"], names: ["Nether"], air: "ember", tint: "#FF8A3C", rich: 1.3 },
    lush: { layers: [[0, "moss"], [.25, "stone"], [.55, "clay"], [.7, "moss"]], ores: ["emerald", "iron", "gem"], bands: ["slime", "water", "gems"], names: ["Lush cave"], air: "spore", tint: "#E9F27A", vines: true },
    end: { layers: [[0, "end"], [.4, "purpur"], [.6, "end"]], ores: ["ender", "ender", "gem"], bands: ["ender", "gems", "loot"], names: ["The End"], air: "ender", tint: "#B58AF0" },
    ice: { layers: [[0, "snow"], [.3, "ice"], [.7, "stone"]], ores: ["gem", "iron"], bands: ["chase", "water", "gems"], names: ["Frozen cave"], air: "snow", tint: "#BFE3FF" }
  };
  const SPOTS = new Uint8Array(256);
  for (const [x, y, w, h] of [[2, 3, 4, 2], [3, 2, 2, 1], [10, 2, 3, 3], [9, 3, 1, 1], [6, 7, 4, 2], [7, 6, 2, 1], [2, 11, 3, 3], [5, 12, 1, 1], [11, 10, 3, 3], [10, 12, 1, 1], [7, 13, 2, 1]]) for (let v = y; v < y + h; v++) for (let u = x; u < x + w; u++) SPOTS[v * 16 + u] = u === x && v === y ? 2 : u === x + w - 1 && v === y + h - 1 ? 3 : 1;
  const drawn = {};
  const art = (name, rows, colors) => drawn[name] ||= (() => { const c = make("canvas", { width: Math.max(...rows.map(r => r.length)), height: rows.length }), p = c.getContext("2d"); rows.forEach((row, y) => [...row].forEach((k, x) => { if (colors[k]) { p.fillStyle = colors[k]; p.fillRect(x, y, 1, 1); } })); return c; })();
  const WOOD = { b: "#5B4426", w: "#8A6238", d: "#3E2C17", l: "#A97B49", g: "#F2C53D", i: "#B9C0C6", k: "#6D747B", r: "#D8443A", c: "#F0EFE8", x: "#25282B", o: "#E08A2B", e: "#7CA534", f: "#5F9632", n: "#4C7A29", p: "#E9A3C1", q: "#D487A8", a: "#D0802F", s: "#B0641F", y: "#FFD978", t: "#62DDD8", m: "#C9543F", v: "#93402F" };
  const cart = load => art("cart" + load, [load === "gold" ? "..gg.gyg..." : load === "gem" ? "..tt.ttt..." : "...........", load === "gold" ? ".gyggggyg.." : load === "gem" ? ".tttcttct.." : "...........", "iiiiiiiiiii", ".kkkkkkkkk.", ".kikkkkkik.", ".kkkkkkkkk.", "..kkkkkkk..", "..xx...xx..", "..xx...xx.."], WOOD);
  const chest = open => art("chest" + open, open ? [".bbbbbbbbb.", "bwwwwwwwwwb", "bddddddddb.", ".gygggyggy.", "bbbbbbbbbbb", "bwwwwiwwwwb", "bwwwwiwwwwb", "bwwwwwwwwwb", "bbbbbbbbbbb"] : ["...........", "...........", ".bbbbbbbbb.", "bwwwwwwwwwb", "bbbbbibbbbb", "bwwwwiwwwwb", "bwwwwwwwwwb", "bwwwwwwwwwb", "bbbbbbbbbbb"], WOOD);
  const TNT = () => art("tnt", ["rrvrrvrrvr", "rrvrrvrrvr", "cccccccccc", "cxcxccxcxc", "cccccccccc", "rrvrrvrrvr", "rrvrrvrrvr", "rrvrrvrrvr"], WOOD);
  const TREES = {
    oak: () => art("oak", ["......ffff.......", "....ffeeffff.....", "...feeffffnff....", "..ffffeeffffnf...", ".ffeeffffffnfff..", ".fffffffeefffnn..", "ffffeeffffffnnnn.", "nffffffnffeffnnn.", ".nnffnnnfffnnnn..", "..nnnndbnnnnn....", "......dbb........", "......dbb........", "......dbb........", "......dbb........", ".....ddbbb......."], WOOD),
    pine: () => art("pine", ["......n......", ".....nfn.....", ".....nff.....", "....nnfff....", "...nnffff....", "....nnfff....", "...nnnffff...", "..nnnffffff..", "...nnnffff...", "..nnnfffffff.", ".nnnnffffffff", "...nnnfffff..", "..nnnnffffff.", ".nnnnfffffffff", "nnnnnffffffff.", "......db.....", "......db....."], WOOD),
    cherry: () => art("cherry", [".....pppp......", "...pppcpppp....", "..ppcpppppqp...", ".pppppppcppqq..", "ppcppppppppqqq.", "pppppcpppqqqq..", ".qppppppqqqq...", "..qqqdbqqq.....", "......db.......", ".....db........", ".....dbb......."], WOOD),
    autumn: () => art("autumn", [".....aaaa......", "...aaaoaaaa....", "..aaoaaaaasa...", ".aaaaaaaoaass..", "aaoaaaaaaaasss.", "aaaaaoaaassss..", ".saaaaaassss...", "..sssdbsss.....", "......db.......", "......db.......", ".....ddbb......"], WOOD)
  };
  const hut = lit => art("hut" + lit, ["....................", "......mmmmmmmmm.....", ".....mmmmmmmmmmm....", "....vmvmvmvmvmvmv...", "...mmmmmmmmmmmmmmm..", "..vmvmvmvmvmvmvmvmv.", ".mmmmmmmmmmmmmmmmmmm", "..llllllllllllllll..", "..llllllllllllllll..", lit ? "..lyyyllllbbbbllll.." : "..lxxxllllbbbbllll..", lit ? "..lyyyllllbwwbllll.." : "..lxxxllllbwwbllll..", lit ? "..lyyyllllbwwbllll.." : "..lxxxllllbwwbllll..", "..lllllllbbwwbblll..", "..llllllllbwgbllll..", "..llllllllbwwbllll.."], WOOD);
  const mill = () => art("mill", ["....vvvv....", "...vmmmmv...", "..vmmmmmmv..", "..cccccccc..", "..cccccccc..", "..ccccxccc..", "..cccccccc..", ".cccccccccc.", ".cccccccccc.", ".ccccccxxcc.", ".ccccccxxcc.", ".cccccccccc.", "cccccccccccc", "ccccbbbbcccc", "ccccbwwbcccc", "ccccbwwbcccc", "ccccbwwbcccc", "ccccbwwbcccc"], WOOD);
  const miner = frame => art("miner" + frame, [
    ["..hhhhh...", ".hhhhhhh..", ".hssssss..", ".ssxssxs..", ".sssssss..", "..sssss...", ".jjjjjjj..", "jjjjjjjjj.", "ssjjjjjss.", "..jjjjj...", "..uuuuu...", "..uu.uu...", "..uu.uu...", "..xx.xx..."],
    ["..hhhhh...", ".hhhhhhh..", ".hssssss..", ".ssxssxs..", ".sssssss..", "..sssss.ss", ".jjjjjjjjj", "jjjjjjjjj.", "ssjjjjj...", "..jjjjj...", "..uuuuu...", "..uu.uu...", "..uu.uu...", "..xx.xx..."],
    ["..hhhhh...", ".hhhhhhh..", ".hhhhhhh..", ".hhhhhhhs.", "s.sssss.s.", "sj.....jj.", ".jjjjjjj..", "..jjjjj...", "..jjjjj...", "..jjjjj...", "..uuuuu...", "..uu.uu...", "..uu.xx...", "..xx......"],
    ["..hhhhh...", ".hhhhhhh..", ".hhhhhhh..", "shhhhhhh..", "s.sssss.s.", "jj.....js.", ".jjjjjjj..", "..jjjjj...", "..jjjjj...", "..jjjjj...", "..uuuuu...", "..uu.uu...", "..xx.uu...", ".....xx..."]
  ][frame], { h: "#4A2F1B", s: "#D9A37A", j: accent, u: "#3B4A6B", x: "#1F2226" });
  const pickaxe = down => art("pick" + down, down ? ["......b..", ".....b...", "i...b....", "ii.b.....", ".iib.....", "..iii....", "....iii.."] : [".iiii....", "....ii...", "...b.ii..", "..b...i..", ".b....i..", "b........"], WOOD);
  const FISH = side => art("fish" + side, side > 0 ? ["o.ooo.", "oooxoo", "o.ooo."] : [".ooo.o", "ooxooo", ".ooo.o"], WOOD);
  const BAT = up => art("bat" + up, up ? ["d.....d", "dd.d.dd", ".ddddd.", "...d..."] : [".......", "...d...", ".ddddd.", "dd.d.dd", "d.....d"], { d: "#7D6A8E" });

  let deep, front, frame, solid, pen, roof = 0, off = 0, pace = 31, effort = 0, ridge = [], crust = [], chunks = [], W = 0, H = 0, U = 4, biome, bg, dark, accent = "#8FA827", surface = -1, bands = [], column = [0, 0], gone = new Set(), found = 0, running = 0, last = 0, bits = [], herd = [], props = [], stars = [], birds = null, meteor = null, dig = null, light = null, badge, glints = [], ghosts = [], built = "", sleeping = false;
  const DAY = 64, clock = () => (performance.now() / 1000 + 14) % DAY;
  const ease = t => t * t * (3 - 2 * t);
  const phase = () => { const t = clock(); return t < 28 ? 0 : t < 33 ? ease((t - 28) / 5) : t < 54 ? 1 : t < 59 ? 1 - ease((t - 54) / 5) : 0; };
  const dusk = () => { const t = clock(); return Math.max(0, 1 - Math.abs(t - 30.5) / 4, 1 - Math.abs(t - 56.5) / 4); };
  const CHUNK = 48;
  const rise = x => crust[x = Math.round(x)] ?? (crust[x] = surface + Math.round(1.7 * Math.sin(x / 23) + 1.4 * Math.sin(x / 9.5 + 2)));
  const bandAt = (x, y) => bands.find(b => y >= b.y0 && y < b.y1);
  const layerAt = (tx, ty) => { const d = (ty * T - surface) / Math.max(1, H - surface) + hash(tx, ty, 3) * .07 - .035; let name = biome.layers[0][1]; for (const [from, kind] of biome.layers) if (d >= from) name = kind; return ty * T > H - T * 1.5 ? "bedrock" : name; };
  const oreAt = (tx, ty) => { if (ty * T < surface + T || gone.has(tx + "," + ty)) return ""; const n = hash(tx, ty, 11), rate = .085 * (biome.rich || 1) * (side(tx * T + 8) < .3 ? .3 : 1); return n < rate && layerAt(tx, ty) !== "bedrock" ? biome.ores[Math.min(biome.ores.length - 1, Math.floor(n / rate * biome.ores.length))] : ""; };
  const hollow = (x, y) => {
    if (y < rise(x)) return true;
    const band = bandAt(x, y);
    if (band && (band.open || y >= band.y0 + Math.round(hash(x >> 2, band.y0, 5) * 4) && y < band.floor)) return true;
    return gone.has((x / T | 0) + "," + (y / T | 0));
  };
  const side = x => { const gap = Math.max(1, Math.min(column[0], 44)); return clamp(Math.max(column[0] - x, x - column[1]) / gap + .15, 0, 1); };
  const colors = {};
  const tone = name => colors[name] ||= rgb(MAT[name]);
  const inside = (band, x, y) => !!band && (band.open || y < band.floor && y >= band.y0 + ((band.edge ||= [])[x >> 2] ??= Math.round(hash(x >> 2, band.y0, 5) * 4)));
  const paint = (x0, y0, x1, y1) => {
    x0 = clamp(x0, 0, W); x1 = clamp(x1, 0, W); y0 = clamp(y0, 0, H); y1 = clamp(y1, 0, H);
    if (x1 <= x0 || y1 <= y0) return;
    const wide = x1 - x0, image = solid.createImageData(wide, y1 - y0), data = image.data, base = dark ? .25 : .3, hole = blend(bg, dark ? [0, 0, 0] : [40, 44, 60], dark ? .5 : .16), lid = blend(hole, [0, 0, 0], .4), [br, bg2, bb] = bg, dug = gone.size > 0, skins = tone("grass");
    const cols = Array.from({ length: wide }, (_, i) => ({ top: rise(x0 + i), far: side(x0 + i), skin: 3 + hash(x0 + i, 2) * 3 }));
    const tiles = [];
    for (let y = y0; y < y1; y++) {
      const band = bandAt(0, y), above = y > 0 ? bandAt(0, y - 1) : null, ty = y / T | 0, v = y % T, line = ty * 4096, seam = v === 15, lip = v === 0;
      for (let x = x0; x < x1; x++) {
        const { top, far, skin: deepness } = cols[x - x0];
        if (surface > 0 && y < top) continue;
        const i = ((y - y0) * wide + x - x0) * 4, tx = x / T | 0, u = x % T;
        const tile = tiles[line + tx] ||= { mat: layerAt(tx, ty), ore: oreAt(tx, ty), flip: hash(tx, ty, 5) > .5, open: dug && gone.has(tx + "," + ty), up: dug && gone.has(tx + "," + (ty - 1)) };
        const over = y > 1 && (y - 1 < top || inside(above, x, y - 1) || (lip ? tile.up : tile.open));
        data[i + 3] = 255;
        if (tile.open || inside(band, x, y)) { const c = y > 1 && !over ? lid : hole; data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; continue; }
        const n = hash(x, y, 1), skin = surface > 0 && y < top + deepness;
        let k = (.86 + (n > .8 ? .26 : n > .3 ? .13 : 0)) * (u === 15 || seam ? .72 : u === 0 || lip ? 1.14 : 1), color, mix = base + far * .16;
        if (skin) { color = skins; mix = .78; }
        else {
          const bit = tile.ore ? SPOTS[v * 16 + (tile.flip ? 15 - u : u)] : 0;
          if (tile.mat === "brick") k *= v % 8 === 7 || (u + (v > 7 ? 8 : 0)) % 16 === 15 ? .7 : 1;
          color = tone(bit ? tile.ore : tile.mat);
          if (bit) { mix = .36 + far * .5; k = bit === 2 ? 1.3 : bit === 3 ? .72 : 1; }
          else if (over) { mix += .25; k = 1.15; }
        }
        let r = br + (Math.min(255, color[0] * k) - br) * mix, g = bg2 + (Math.min(255, color[1] * k) - bg2) * mix, b = bb + (Math.min(255, color[2] * k) - bb) * mix;
        if (!skin && far < 1) {
          const luma = r * .3 + g * .59 + b * .11, free = far > .15 ? (far - .15) * 230 : 0, high = 62 + free, low = 196 - free;
          if (dark && luma > high) { const f = high / luma; r *= f; g *= f; b *= f; }
          else if (!dark && luma < low) { const f = (low - luma) / (255 - luma); r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
        }
        data[i] = r; data[i + 1] = g; data[i + 2] = b;
      }
    }
    solid.putImageData(image, x0, y0);
  };

  const fill = (from, to, limit) => { for (let i = Math.max(0, Math.floor(from / CHUNK)); i <= Math.min(chunks.length - 1, Math.floor(to / CHUNK)); i++) if (!chunks[i]) { chunks[i] = 1; paint(0, i * CHUNK, W, (i + 1) * CHUNK); if (!--limit) return; } };
  const rows = value => Math.round(value / U);
  const layout = () => {
    const main = document.querySelector("main");
    if (!main || !on()) return stop();
    const blocks = [...main.children].filter(n => n.matches("section") && n.offsetHeight), style = getComputedStyle(root), at = scrollY;
    if (!blocks.length) return stop();
    root.classList.add("world");
    const unit = root.clientWidth < 760 ? 3 : 4, wide = Math.ceil(root.clientWidth / unit), tall = Math.floor(Math.max(document.body.getBoundingClientRect().height, innerHeight) / unit);
    const theme = [style.getPropertyValue("--bg").trim(), style.getPropertyValue("--accent").trim()], name = main.dataset.world || "over";
    const place = blocks.map(n => { const r = n.getBoundingClientRect(), s = getComputedStyle(n); return { n, y: r.top + at, end: r.bottom + at, up: parseFloat(s.paddingTop), down: parseFloat(s.paddingBottom), solid: /tone-(accent|invert|image)/.test(n.className), gap: n.matches(".t-divider") }; });
    const key = JSON.stringify([unit, wide, tall, theme, name, place.map(p => [Math.round(p.y), p.solid, p.gap, p.up])]);
    if (key === built) return;
    built = key;
    U = unit; W = wide; H = tall;
    bg = rgb(/^#[0-9a-f]{6}$/i.test(theme[0]) ? theme[0] : "#0E1014");
    accent = theme[1] || accent;
    dark = bg[0] * .3 + bg[1] * .59 + bg[2] * .11 < 120;
    biome = BIOME[name] || BIOME.over;
    const wrap = blocks[0].querySelector(".wrap"), box = wrap?.getBoundingClientRect(), inner = wrap ? parseFloat(getComputedStyle(wrap).paddingLeft) : 0;
    column = box ? [rows(box.left + inner), rows(box.right - inner)] : [0, W];
    const hero = place[0].n.matches(".t-hero") && !place[0].solid && name === "over";
    surface = hero ? rows(place[0].end) - 9 : -1;
    crust = [];
    roof = rows(place[0].y) + 10;
    ridge = [];
    if (hero) for (let x = 0; x < W; x++) { const y = rise(x), end = ridge.at(-1); end && end[2] === y ? end[1]++ : ridge.push([x, 1, y]); }
    bands = [];
    const add = (y0, y1, open) => { const n = bands.length; if (y1 - y0 >= 13) bands.push({ y0, y1, floor: y1 - 3, kind: biome.bands[n % biome.bands.length], data: null, seed: n * 7 + 1 }); };
    if (!hero && !place[0].solid) add(rows(place[0].y) - 2, rows(place[0].y + place[0].up * .86));
    place.forEach((p, i) => {
      const next = place[i + 1];
      if (p.gap) { const before = place[i - 1]; add(rows(p.y - (before && !before.solid ? before.down * .5 : 0)), rows(p.end + (next && !next.solid && !next.gap ? next.up * .2 : 0))); return; }
      if (!next || next.gap || i === 0 && hero) return;
      const up = p.solid ? 0 : p.down * .74, low = next.solid ? 0 : next.up * .74, half = 19 * U;
      if (!p.solid && !next.solid) add(rows(next.y - Math.min(up, half)), rows(next.y + Math.min(low, half)));
    });
    gone.clear();
    glints = [];
    ghosts = [];
    herd = [];
    props = [];
    if (!deep) {
      deep = make("canvas");
      front = make("canvas");
      frame = make("div", { className: "earth" }, deep, front);
      solid = deep.getContext("2d");
      pen = front.getContext("2d");
      document.body.append(frame);
    }
    deep.width = front.width = W;
    deep.height = H;
    front.height = 0;
    deep.style.width = front.style.width = W * U + "px";
    chunks = Array(Math.ceil(H / CHUNK)).fill(0);
    fill(at / U - 20, (at + innerHeight) / U + 20, running ? 99 : 3);
    if (hero) landscape();
    const free = W - column[1];
    dig = wants("miner") && free >= 17 ? { x: column[1] + Math.round(free / 2) - 6, y: Math.max(surface, 0) + 6, low: Math.max(surface, 0) + 6, swing: 0 } : null;
    stars = Array.from({ length: Math.round(W / 4) }, (_, i) => [hash(i, 1, 2) * W, hash(i, 2, 3) * Math.max(surface, 40) * .8, hash(i, 3, 4) * 6]);
    if (!running) { last = performance.now(); running = requestAnimationFrame(step); }
    if (!badge && wants("depth")) { badge = make("div", { className: "depth", ariaHidden: "true" }); document.body.append(badge); }
    if (badge && !wants("depth")) { badge.remove(); badge = null; }
    if (badge) badge.hidden = column[0] * U < 148;
  };
  const stop = () => {
    if (!deep) return;
    cancelAnimationFrame(running);
    running = 0;
    frame.remove();
    badge?.remove();
    deep = front = frame = badge = null;
    built = "";
    root.classList.remove("world", "minable");
  };

  const landscape = () => {
    const kinds = ["oak", "pine", "oak", "cherry", "autumn", "pine"];
    let x = 4;
    const things = [];
    const wide = W > 200;
    while (x < W - 14) { things.push({ kind: "tree", art: TREES[kinds[Math.floor(hash(x, 5) * kinds.length)]](), x }); x += 18 + Math.floor(hash(x, 8) * 34); }
    const spot = (from, size, thing) => { for (let i = things.length - 1; i >= 0; i--) { const t = things[i]; if (t.kind === "tree" && t.x + 17 > from - 3 && t.x < from + size + 3) things.splice(i, 1); } things.push({ ...thing, x: from }); };
    spot(Math.round(W * (wide ? .3 : .12)), 20, { kind: "hut" });
    spot(Math.round(W * (wide ? .3 : .12)) + 27, 7, { kind: "fire" });
    spot(Math.round(W * (wide ? .82 : .7)), 16, { kind: "mill" });
    if (wide) spot(Math.round(W * .58), 20, { kind: "hut" });
    props = things;
    const count = clamp(Math.round(W / 62), 2, 7);
    herd = Array.from({ length: count }, (_, i) => walker(["sheep", "cow", "chicken", "pig"][i % 4], W * (i + .5) / count, [4, W - 4], rise));
  };
  const walker = (kind, x, range, floor, speed = 6) => ({ kind, x, range, floor, speed, dir: any([-1, 1]), until: 0, mode: "walk", hop: 0, seed: Math.random() * 1000 });
  const walk = (m, now, dt, sleepy) => {
    if (now > m.until) { m.mode = sleepy ? "sleep" : Math.random() < .66 ? "walk" : "stand"; m.until = now + rand(1400, 4800); if (Math.random() < .3) m.dir *= -1; }
    const moving = m.mode === "walk", springy = VOXEL.jumps(m.kind), beat = (now + m.seed) / 560 % 1, leap = springy && moving ? Math.abs(Math.sin(beat * Math.PI)) * 6 : 0;
    if (moving) m.x += m.dir * dt * m.speed * (springy ? 1.6 : 1);
    if (m.x < m.range[0]) m.dir = 1;
    if (m.x > m.range[1]) m.dir = -1;
    m.x = clamp(m.x, m.range[0], m.range[1]);
    const joy = now < m.hop ? Math.abs(Math.sin((m.hop - now) / 260 * Math.PI)) * 7 : 0;
    mob(m.kind, m.x, m.floor(m.x) - leap - joy, m.dir, springy ? moving ? leap > 1 ? 2 : 1 : (now / 520 | 0) % 2 : moving ? 1 + (now / 170 | 0) % 2 : 0, m);
    if (m.mode === "sleep" && Math.random() < dt * .5) bits.push({ x: m.x + 3 * m.dir, y: m.floor(m.x) - 9, vx: 2, vy: -5, g: 0, life: 1.6, text: 1, color: "#DCE6F5" });
  };
  const mob = (kind, x, y, dir, frame, keep) => {
    const a = VOXEL.mobSide(kind, frame), px = Math.round(x - a.width / 2), py = Math.round(y - a.height);
    if (dir < 0) { pen.save(); pen.translate(px + a.width, py); pen.scale(-1, 1); pen.drawImage(a, 0, 0); pen.restore(); }
    else pen.drawImage(a, px, py);
    if (keep) keep.box = [px, py, a.width, a.height];
  };
  const dot = (x, y, color, w = 1, h = 1) => { pen.fillStyle = color; pen.fillRect(Math.round(x), Math.round(y), w, h); };
  const halos = {};
  const halo = (color, r) => halos[color + r] ||= (() => {
    const c = make("canvas", { width: r * 2, height: r * 2 }), p = c.getContext("2d"), g = p.createRadialGradient(r, r, 0, r, r, r), shade = rgb(color);
    for (const [at, power] of [[0, 1], [.5, .35], [1, 0]]) g.addColorStop(at, css(shade, power));
    p.fillStyle = g;
    p.fillRect(0, 0, r * 2, r * 2);
    return c;
  })();
  const glow = (x, y, r, color, power) => {
    const before = pen.globalAlpha;
    r = Math.round(r);
    pen.globalAlpha = before * clamp(power, 0, 1);
    pen.globalCompositeOperation = dark ? "lighter" : "source-over";
    pen.drawImage(halo(color, r), Math.round(x - r), Math.round(y - r));
    pen.globalCompositeOperation = "source-over";
    pen.globalAlpha = before;
  };
  const torch = (x, y, now) => {
    dot(x, y, "#8A6238", 2, 5);
    const f = (now / 140 + x | 0) % 3;
    dot(x, y - 3 + (f === 1 ? 1 : 0), "#F07A22", 2, 3);
    dot(x + (f === 2 ? 1 : 0), y - 2 - (f === 0 ? 2 : 0), "#FFE08A", 1, 2);
    glow(x + 1, y - 1, 24 + Math.sin(now / 90 + x) * 1.5, biome.tint, .34);
    if (Math.random() < .02) bits.push({ x: x + 1, y: y - 4, vx: rand(-2, 2), vy: -9, g: 0, life: .8, color: "#FFC95C" });
  };
  const burst = (x, y, color, n = 14, power = 34) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3; bits.push({ x, y, vx: Math.cos(a) * power * Math.random(), vy: Math.sin(a) * power * Math.random() - 18, g: 90, life: rand(.4, .9), color: css(blend(rgb(color), i % 3 ? [0, 0, 0] : [255, 255, 255], .18)), size: any([1, 2, 2]) }); } };

  const pool = (b, now, color, height, top) => {
    const y = b.floor - height, c = rgb(color);
    for (let x = 0; x < W; x += 2) {
      const wave = Math.round(Math.sin(x / 7 + now / 520) * .9 + Math.sin(x / 17 - now / 900) * .9), light = hash((x + now / 160 | 0) >> 3, 4) > .55;
      dot(x, y + wave, css(blend(c, [255, 255, 255], top)), 2, 1);
      dot(x, y + wave + 1, css(blend(c, light ? [255, 255, 255] : [0, 0, 0], light ? .1 : .06), color === "#3E7FD6" ? .72 : .94), 2, height - wave - 1);
    }
    return y;
  };
  const SCENES = {
    cart: (b, now, dt) => {
      const f = b.floor, d = b.data ||= { x: -20, dir: 1, wait: now + 300, load: "pig" };
      for (let x = hash(b.seed, 1) * 20 | 0; x < W; x += 58) { dot(x, b.y0 + 2, "#6B4A2B", 3, f - b.y0 - 2); dot(x - 5, b.y0 + 4, "#7A5733", 13, 2); if ((x / 58 | 0) % 2 === 0) torch(x + 20, b.y0 + Math.round((f - b.y0) * .42), now); }
      for (let x = 0; x < W; x += 5) dot(x, f - 1, "#5B4426", 3, 1);
      dot(0, f - 2, "#9AA2A9", W, 1);
      if (now < d.wait) return;
      d.x += d.dir * dt * 58;
      const bob = (now / 90 | 0) % 6 === 0 ? 1 : 0, y = f - 11 - bob;
      if (["pig", "chicken", "sheep"].includes(d.load)) mob(d.load, d.x + 1, y + 6, d.dir, 0);
      pen.drawImage(cart(d.load), Math.round(d.x - 5), y);
      if (Math.random() < dt * 18) bits.push({ x: d.x - d.dir * 4, y: f - 3, vx: -d.dir * rand(8, 26), vy: -rand(4, 18), g: 80, life: .35, color: "#FFC95C" });
      if (d.x > W + 24 || d.x < -24) { d.dir *= -1; d.wait = now + rand(900, 3000); d.load = any(["pig", "gold", "gem", "chicken", "sheep", "gold"]); }
    },
    slime: (b, now, dt, kind = "slime", cap = "#62DDD8") => {
      b.data ||= Array.from({ length: clamp(Math.round(W / 80), 2, 6) }, (_, i, l) => walker(kind, W * (i + .5) / 5 % W, [5, W - 5], () => b.floor, 7));
      for (let i = 0; i < W / 26; i++) { const x = 6 + i * 26 + hash(i, b.seed) * 14 | 0, tall = 2 + hash(i, b.seed, 2) * 4 | 0; dot(x, b.floor - tall, "#D8D3C4", 1, tall); dot(x - 2, b.floor - tall - 2, cap, 5, 2); dot(x - 1, b.floor - tall - 3, cap, 3, 1); if (i % 2 === 0) glow(x, b.floor - tall - 1, 13 + Math.sin(now / 500 + i) * 2, cap, .3); }
      for (const m of b.data) walk(m, now, dt);
    },
    magma: (b, now, dt) => { SCENES.slime(b, now, dt, "magma", "#F07A22"); },
    ender: (b, now, dt) => {
      SCENES.slime(b, now, dt, "ender", "#B58AF0");
      const x = Math.round(W * .74), h = Math.min(18, b.floor - b.y0 - 5);
      dot(x - 7, b.floor - h - 2, "#2B2140", 14, h + 2);
      for (let v = 0; v < h; v++) for (let u = 0; u < 8; u += 2) dot(x - 4 + u, b.floor - h + v, css(blend(rgb("#5A2F9E"), rgb("#C79BFF"), hash(u + (now / 180 | 0), v + (now / 120 | 0) + u, 6))), 2, 1);
      glow(x, b.floor - h / 2, 26, "#8B4FD9", .5);
      if (Math.random() < dt * 7) bits.push({ x: x + rand(-14, 14), y: b.floor - rand(2, h), vx: 0, vy: -5, pull: x, g: 0, life: 1.1, color: "#B58AF0" });
    },
    gems: (b, now, dt) => {
      const shades = biome === BIOME.end ? ["#B58AF0", "#E3CCFF"] : biome === BIOME.ice ? ["#8FBBE6", "#E4F2FF"] : any.gem ||= ["#62DDD8", "#D3FBF8"];
      for (let i = 0; i < W / 17; i++) {
        const x = i * 17 + hash(i, b.seed) * 11 | 0, tall = 4 + hash(i, b.seed, 2) * 11 | 0, hang = i % 3 === 0;
        for (let k = 0; k < tall; k++) { const w = Math.max(1, Math.round((tall - k) / 2.6)); dot(x - (w >> 1), hang ? b.y0 + 2 + k : b.floor - 1 - k, k % 4 === 3 ? shades[1] : shades[0], w, 1); }
        if (i % 4 === 1) glow(x, hang ? b.y0 + 4 : b.floor - 3, 16, shades[0], .24 + Math.sin(now / 700 + i) * .1);
        if (Math.sin(now / 420 + i * 2.7) > .985) spark(x, (hang ? b.y0 + 2 + tall : b.floor - tall));
      }
      b.data ||= Array.from({ length: clamp(Math.round(W / 100), 2, 5) }, (_, i) => ({ s: rand(0, 99), v: rand(14, 26) * any([-1, 1]), y: rand(.25, .6) }));
      for (const bat of b.data) { const span = W + 30, x = (((now / 1000 + bat.s) * bat.v) % span + span) % span - 15, y = b.y0 + (b.floor - b.y0) * bat.y + Math.sin(now / 340 + bat.s) * 4; pen.drawImage(BAT((now / 110 + bat.s | 0) % 2 === 0), Math.round(x), Math.round(y)); }
    },
    lava: (b, now, dt) => {
      const y = pool(b, now, "#F07A22", Math.min(9, (b.floor - b.y0) * .4 | 0), .55), falls = [.18, .86];
      for (const f of falls) { const x = Math.round(W * f); for (let v = b.y0; v < y + 2; v++) dot(x, v, hash(x, v - (now / 60 | 0), 2) > .6 ? "#FFD257" : "#F07A22", 4, 1); glow(x + 2, y, 26, "#FF8A3C", .4); }
      for (let x = 20; x < W; x += 70) glow(x, y + 2, 34, "#FF7A2C", .26 + Math.sin(now / 600 + x) * .06);
      if (Math.random() < dt * 5) bits.push({ x: rand(0, W), y, vx: rand(-5, 5), vy: -rand(14, 34), g: 30, life: 1.1, color: any(["#FFD257", "#F07A22"]) });
      b.data ||= walker("magma", W * .5, [W * .3, W * .7], () => b.floor - 7, 9);
      for (let x = Math.round(W * .28); x < W * .72; x += 13) dot(x, y - 1, "#3A3238", 8, 3);
      b.data.floor = () => y - 1;
      walk(b.data, now, dt);
    },
    water: (b, now, dt) => {
      const height = Math.min(14, (b.floor - b.y0) * .55 | 0);
      b.data ||= Array.from({ length: clamp(Math.round(W / 75), 2, 6) }, (_, i) => ({ s: rand(0, 99), v: rand(6, 14) * any([-1, 1]), y: rand(.35, .8) }));
      const y = pool(b, now, "#3E7FD6", height, .45);
      for (const fish of b.data) { const span = W + 20, x = (((now / 1000 + fish.s) * fish.v) % span + span) % span - 10; pen.globalAlpha = .9; pen.drawImage(FISH(fish.v), Math.round(x), Math.round(y + height * fish.y + Math.sin(now / 500 + fish.s) * 1.2)); pen.globalAlpha = 1; if (Math.random() < dt * .25) bits.push({ x, y: y + height * fish.y, vx: 0, vy: -7, g: 0, life: height * fish.y / 7, color: "rgba(255,255,255,.7)" }); }
      if (Math.random() < dt * 2.4) bits.push({ x: rand(0, W), y: b.y0 + 4, vx: 0, vy: 0, g: 70, life: 3, color: "#9CC4F2", floor: y });
      for (let i = 0; i < W / 90; i++) torch(24 + i * 90, b.y0 + 5, now);
    },
    loot: (b, now, dt) => {
      const n = clamp(Math.round(W / 110), 1, 4);
      b.data ||= Array.from({ length: n }, () => ({ open: 0, next: now + rand(500, 3000) }));
      b.data.forEach((c, i) => {
        const x = Math.round(W * (i + .5) / n), f = b.floor;
        for (const [dx, h] of [[-13, 2], [-10, 4], [-8, 2], [9, 3], [12, 5], [15, 2]]) { dot(x + dx - 2, f - h, "#D9A72B", 5, h); dot(x + dx - 1, f - h, "#FFE08A", 1, 1); }
        if (now > c.next) { c.open = !c.open; c.next = now + (c.open ? 1700 : rand(1600, 4200)); }
        if (c.open) { glow(x, f - 7, 20, "#FFC95C", .5); if (Math.random() < dt * 16) bits.push({ x: x + rand(-4, 4), y: f - 6, vx: rand(-14, 14), vy: -rand(22, 40), g: 90, life: 1, color: any(["#F2C53D", "#FFE08A", "#62DDD8", "#35C46A"]), size: 2, floor: f }); }
        pen.drawImage(chest(!!c.open), x - 5, f - 9);
        torch(x + 28, b.y0 + 7, now);
      });
    },
    chase: (b, now, dt) => {
      const d = b.data ||= { x: -10, dir: 1, wait: 0 }, f = b.floor;
      for (let x = 14; x < W; x += 74) torch(x, b.y0 + Math.round((f - b.y0) * .4), now);
      if (now < d.wait) return;
      d.x += d.dir * dt * 46;
      const hop = Math.abs(Math.sin(now / 130)) * 3;
      mob("chicken", d.x, f - hop, d.dir, 1 + (now / 70 | 0) % 2);
      mob("fox", d.x - d.dir * (17 + Math.sin(now / 400) * 4), f - Math.abs(Math.sin(now / 150)) * 2, d.dir, 1 + (now / 80 | 0) % 2);
      if (Math.random() < dt * 8) bits.push({ x: d.x - d.dir * 3, y: f - 3, vx: -d.dir * 8, vy: -8, g: 20, life: .7, color: "#F3F3EE" });
      if (d.x > W + 40 || d.x < -40) { d.dir *= -1; d.wait = now + rand(400, 1800); }
    },
    tnt: (b, now) => {
      const d = b.data ||= { x: W * .5, at: now + 600 }, f = b.floor, t = (now - d.at) / 1000;
      for (let x = 14; x < W; x += 74) torch(x, b.y0 + Math.round((f - b.y0) * .4), now);
      if (t < 0) return;
      const y = Math.min(f - 8, b.y0 + 90 * t * t);
      if (t < 2.4) { pen.drawImage(TNT(), Math.round(d.x), Math.round(y)); if (t > .6 && (t * 5 | 0) % 2) dot(d.x, y, "rgba(255,255,255,.35)", 10, 8); if (Math.random() < .3) bits.push({ x: d.x + 5, y, vx: rand(-4, 4), vy: -10, g: 0, life: .6, color: "#B9C0C6" }); return; }
      burst(d.x + 5, f - 4, "#F07A22", 26, 70);
      burst(d.x + 5, f - 4, "#8B908B", 26, 60);
      d.at = now + rand(1600, 3600);
      d.x = rand(12, W - 22);
    }
  };
  const spark = (x, y) => { dot(x, y - 2, "#FFFFFF", 1, 5); dot(x - 2, y, "#FFFFFF", 5, 1); };

  const heaven = (v0, v1, now, dt) => {
    const night = phase(), warm = dusk(), k = dark ? .44 : .5 - night * .3, low = surface + 6;
    const mixSky = (day, red, dim) => blend(bg, blend(blend(rgb(day), rgb(dim), night), rgb(red), warm * .75), k);
    const top = mixSky("#2F6FB8", "#51407E", "#0A1036"), base = mixSky("#8CC4EE", "#EE9455", "#25356E"), step = Math.max(4, Math.round(low / 13));
    for (let y = Math.floor(Math.max(0, v0) / step) * step; y < Math.min(low, v1); y += step) dot(0, y, css(blend(top, base, Math.min(1, (y / low) ** 1.4))), W, step);
    if (night > .05) for (const [x, y, s] of stars) { pen.globalAlpha = night * (.35 + .6 * Math.abs(Math.sin(now / 1100 + s))); dot(x, y, "#E8EEFA"); }
    pen.globalAlpha = 1;
    const t = clock(), sun = (t + 7) % DAY / 41, moon = ((t - 29 + DAY) % DAY) / 31, arc = p => { pen.globalAlpha = Math.min(1, p * 9, (1 - p) * 9); return [Math.round(W * (.03 + p * .94)), Math.round(roof + (1 - Math.sin(p * Math.PI)) * 24)]; };
    if (sun < 1) { const [x, y] = arc(sun); glow(x, y, 46, "#FFD978", .4); dot(x - 8, y - 8, "#F9D34F", 16, 16); dot(x - 5, y - 5, "#FFF0B0", 10, 10); }
    if (moon < 1) { const [x, y] = arc(moon); glow(x, y, 38, "#BFD0F0", .3); dot(x - 7, y - 7, "#EDF1F8", 14, 14); dot(x - 4, y - 3, "#C3CCDD", 4, 4); dot(x + 2, y + 1, "#C3CCDD", 3, 3); dot(x - 2, y + 4, "#C3CCDD", 2, 2); }
    pen.globalAlpha = 1;
    if (night > .7 && !meteor && Math.random() < dt * .22) meteor = { x: rand(W * .2, W), y: rand(2, surface * .3), life: 1 };
    if (meteor) { meteor.x -= dt * 130; meteor.y += dt * 52; meteor.life -= dt * 1.1; for (let i = 0; i < 12; i++) { pen.globalAlpha = Math.max(0, meteor.life * (1 - i / 12)); dot(meteor.x + i * 2, meteor.y - i * .8, "#FFFFFF", 2, 1); } pen.globalAlpha = 1; if (meteor.life <= 0) meteor = null; }
    const drift = scrollY / U, look = light ? light.x / W - .5 : 0;
    const far = blend(base, rgb(dark ? "#3E4C66" : "#7D90AD"), .5), near = blend(base, rgb(dark ? "#2F4A3A" : "#6E9468"), .62);
    const hills = (color, size, speed, span, seed) => { const shift = look * -speed * 40, lift = drift * speed; pen.fillStyle = css(color); for (let x = 0; x < W; x += 3) { const u = Math.round(x + shift + 400) / span, h = Math.round((Math.sin(u + seed) * .5 + Math.sin(u * 2.3 + seed * 3) * .3 + Math.sin(u * 5.1 + seed) * .14 + .75) * size / 3) * 3; const y = Math.round(surface - h - 4 + lift); pen.fillRect(x, y, 3, Math.max(0, low - y)); } };
    hills(far, surface * .3, .22, 34, 1.3);
    for (let i = 0; i < 6; i++) {
      const size = 16 + hash(i, 3) * 26 | 0, speed = 3 + hash(i, 5) * 5, x = Math.round(((now / 1000 * speed + hash(i, 7) * (W + 60)) % (W + 80)) - 50 - look * 14), y = Math.round(roof - 4 + hash(i, 9) * (surface - roof) * .42 + drift * .12), c = css(blend(blend(base, [255, 255, 255], dark ? .5 : .75), rgb("#1A2350"), night * .45), .9);
      dot(x, y + 3, c, size, 4); dot(x + 4, y, c, size - 11, 3); dot(x - 4, y + 5, c, size + 7, 2);
      dot(x - 4, y + 7, css(blend(base, [120, 135, 165], .5), .7), size + 7, 1);
    }
    hills(near, surface * .15, .1, 21, 4.1);
    if (!birds && night < .3 && Math.random() < dt * .25) birds = { x: -20, y: rand(roof, roof + (surface - roof) * .35), n: 3 + Math.random() * 4 | 0 };
    if (birds) { birds.x += dt * 26; for (let i = 0; i < birds.n; i++) { const x = birds.x - i * 7, y = birds.y + (i % 2 ? i : -i) * 1.6 + Math.sin(now / 300 + i) * 1.5, up = (now / 160 + i | 0) % 2; dot(x - 2, y - up, "#E8ECEF", 2, 1); dot(x + 1, y - up, "#E8ECEF", 2, 1); dot(x, y, "#E8ECEF"); } if (birds.x > W + 50) birds = null; }
    for (const p of props) {
      const y = rise(p.x + 8);
      if (p.kind === "tree") { const sway = Math.sin(now / 1400 + p.x) > .75 ? 1 : 0, a = p.art, half = a.height - 6; pen.drawImage(a, 0, half, a.width, 6, p.x, y - 6 + 1, a.width, 6); pen.drawImage(a, 0, 0, a.width, half, p.x + sway, y - a.height + 1, a.width, half); if (Math.random() < dt * .25) bits.push({ x: p.x + rand(2, 14), y: y - 9, vx: rand(-6, -2), vy: rand(4, 8), g: 0, sway: 1.4, life: 1.8, color: a === drawn.cherry ? "#F3BBD1" : a === drawn.autumn ? "#E08A2B" : "#7CA534" }); }
      if (p.kind === "mill") { pen.drawImage(mill(), p.x, y - 17); const cx = p.x + 6, cy = y - 13; for (let i = 0; i < 4; i++) { const a = now / 900 + i * Math.PI / 2; for (let r = 1; r < 13; r++) dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r > 3 ? "#E9E5DC" : "#6B4A2B", r > 3 ? 2 : 1, r > 3 ? 2 : 1); } dot(cx - 1, cy - 1, "#3E2C17", 3, 3); }
    }
    if (night > .02) { const g = pen.createLinearGradient(0, surface - 44, 0, surface + 8); g.addColorStop(0, "rgba(8,12,44,0)"); g.addColorStop(.6, `rgba(8,12,44,${.42 * night})`); g.addColorStop(1, `rgba(8,12,44,${.42 * night})`); pen.fillStyle = g; pen.fillRect(0, surface - 44, W, 60); }
    for (const [x, w, y] of ridge) { pen.clearRect(x, y, w, low + step + 14 - y); if (night > .02) dot(x, y, `rgba(8,12,44,${.42 * night})`, w, 6); }
    for (const p of props) {
      const y = rise(p.x + 8);
      if (p.kind === "hut") { pen.drawImage(hut(night > .35), p.x, y - 14); if (night > .35) glow(p.x + 5, y - 4, 20, "#FFC95C", .5); if (Math.random() < dt * 5) bits.push({ x: p.x + 15, y: y - 15, vx: rand(1, 4), vy: -rand(5, 8), g: 0, life: 2.2, color: dark ? "rgba(214,220,226,.5)" : "rgba(120,130,140,.45)", size: 2 }); }
      if (p.kind === "fire") { dot(p.x, y - 1, "#5B4426", 7, 2); const f = now / 110 | 0; for (let i = 0; i < 5; i++) { const h = 2 + hash(i, f) * 5 | 0; dot(p.x + 1 + i, y - 1 - h, i % 2 ? "#FFD257" : "#F07A22", 1, h); } glow(p.x + 3, y - 4, 22 + hash(1, f) * 3, "#FF9A3C", .32 + night * .3); if (Math.random() < dt * 5) bits.push({ x: p.x + 3, y: y - 6, vx: rand(-4, 4), vy: -14, g: 0, life: 1.2, color: "#FFC95C" }); }
    }
    for (let x = 3; x < W; x += 5) { const n = hash(x, 21); if (n < .5) { const y = rise(x), lean = Math.sin(now / 700 + x / 9) > .3 ? 1 : 0; dot(x, y - 1, "#8FBF3F"); dot(x + lean, y - 2, "#8FBF3F"); if (n < .12) dot(x + lean, y - 3, n < .04 ? "#E5484D" : n < .08 ? "#FFD257" : "#EFEDF6", 1, 1); } }
    for (const m of herd) walk(m, now, dt, night > .8);
    if (night > .5 && Math.random() < dt * 6) bits.push({ x: rand(0, W), y: surface - rand(3, 26), vx: rand(-5, 5), vy: rand(-4, 2), g: 0, sway: 2, life: 2.2, color: "#E9F27A", blink: 1 });
  };

  const AIR = { ember: [9, ["#FFC95C", "#F07A22", "#D8443A"], -13], gold: [3, ["#FFE08A", "#F2C53D"], -3], spore: [6, ["#C6E88A", "#E9F27A"], 4], ender: [8, ["#B58AF0", "#8B4FD9", "#E3CCFF"], -5], snow: [9, ["#FFFFFF", "#DCE8F0"], 11], dust: [2.5, ["#C9C3B4"], 3] };
  const miners = (v0, v1, now, dt) => {
    if (!dig) return;
    const start = surface > 0 ? rise(dig.x + 5) : 6, view = innerHeight / U, goal = clamp(scrollY / U + view * .58, start + 1, H - 22), gap = goal - dig.y, pace = Math.min(Math.abs(gap), Math.max(26, Math.abs(gap) * 2.4) * dt);
    if (Math.abs(gap) > view * 1.4) dig.y = goal - Math.sign(gap) * view * .6;
    const before = dig.low;
    dig.y += Math.sign(gap) * pace;
    const busy = Math.abs(gap) > 1.5, fresh = dig.y > dig.low;
    dig.low = Math.max(dig.low, dig.y);
    const a = Math.max(v0, start), b = Math.min(v1, dig.low + 1), hole = css(blend(bg, [0, 0, 0], dark ? .55 : .25));
    if (b > a) {
      dot(dig.x - 1, a, hole, 14, b - a);
      for (let y = Math.floor(a / 4) * 4; y < b - 2; y += 4) if (y >= a) { dot(dig.x + 2, y, "#8A6238", 8, 1); }
      dot(dig.x + 2, a, "#6B4A2B", 1, b - a); dot(dig.x + 9, a, "#6B4A2B", 1, b - a);
      for (let y = Math.ceil(a / 46) * 46; y < b - 16; y += 46) torch(dig.x - 1, y, now);
    }
    if (fresh && busy) { dig.swing += dt; if (Math.random() < dt * 40) { const kind = layerAt((dig.x + 5) / T | 0, dig.y / T | 0); bits.push({ x: dig.x + rand(0, 12), y: dig.y, vx: rand(-26, 26), vy: -rand(14, 44), g: 110, life: rand(.4, .8), color: css(blend(tone(kind), [255, 255, 255], Math.random() * .2)), size: any([1, 2, 2]) }); } }
    const y = Math.round(dig.y - 14), climbing = !fresh && busy || dig.y < dig.low - 1.5, hit = busy && (now / 130 | 0) % 2;
    if (Math.floor(before / T) !== Math.floor(dig.low / T)) { const tx = (dig.x + 5) / T | 0, ty = dig.low / T | 0, ore = oreAt(tx, ty); if (ore) collect(ore, dig.x + 5, dig.low); }
    glow(dig.x + 5, y + 6, 34, "#FFD28A", .3);
    pen.drawImage(miner(climbing ? 2 + (busy ? (now / 150 | 0) % 2 : 0) : hit ? 1 : 0), dig.x + 1, y);
    if (!climbing) pen.drawImage(pickaxe(!!hit), dig.x + (hit ? 5 : 7), y + (hit ? 7 : 1));
  };
  const collect = (ore, x, y) => { found++; ghosts.push({ x, y, ore, life: 1.2 }); badge?.classList.remove("got"); if (badge) { void badge.offsetWidth; badge.classList.add("got"); } };

  const step = now => {
    running = requestAnimationFrame(step);
    if (sleeping) return;
    const v0 = Math.max(0, Math.floor(scrollY / U) - 18), view = Math.ceil(innerHeight / U) + 36, v1 = Math.min(H, v0 + view), tall = Math.min(H, view + 60), moved = v0 < off || v1 > off + front.height || front.height < tall;
    if (!moved && now - last < pace) return;
    const dt = Math.min(.08, (now - last) / 1000);
    if (front.height < tall) front.height = tall;
    if (moved) { off = clamp(v0 - 30, 0, H - front.height); front.style.top = off * U + "px"; }
    pen.setTransform(1, 0, 0, 1, 0, -off);
    last = now;
    fill(v0 - 40, v1 + 40, 3);
    if (effort < 12) fill(chunks.indexOf(0) * CHUNK, H, 1);
    pen.clearRect(0, off, W, front.height);
    pen.save();
    pen.beginPath();
    pen.rect(0, off, W, front.height);
    pen.clip();
    if (surface > 0 && v0 < surface + 8) heaven(v0, v1, now, dt);
    if (light && light.y > surface) glow(light.x, light.y, 44, biome.tint, dark ? .2 : .16);
    for (const b of bands) if (b.y1 > v0 && b.y0 < v1) {
      pen.save();
      pen.beginPath();
      pen.rect(0, b.y0, W, b.y1 - b.y0);
      pen.clip();
      if (biome.vines) for (let i = 0; i < W / 9; i++) { const x = i * 9 + hash(i, b.seed) * 6 | 0, n = 3 + hash(i, b.seed, 4) * 11 | 0; for (let k = 0; k < n; k++) dot(x + Math.round(Math.sin(now / 900 + i + k / 5) * k / 9), b.y0 + 2 + k, k % 3 ? "#5F9632" : "#7CA534"); if (i % 3 === 0) { dot(x - 1 + Math.round(Math.sin(now / 900 + i + n / 5) * n / 9), b.y0 + 2 + n, "#F2A33D", 2, 2); if (i % 6 === 0) glow(x, b.y0 + 3 + n, 12, "#F2A33D", .4); } }
      SCENES[b.kind](b, now, dt);
      pen.restore();
    }
    miners(v0, v1, now, dt);
    const [rate, shades, lift] = AIR[biome.air], from = Math.max(v0, surface + 4);
    if (from < v1 && Math.random() < dt * rate * Math.max(1, W / 170)) bits.push({ x: rand(0, W), y: rand(from, v1), vx: rand(-4, 4), vy: lift * rand(.6, 1.4), g: 0, sway: 1.5, life: rand(1.6, 3.4), color: any(shades), blink: 1 });
    if (Math.random() < dt * 5) { const tx = Math.random() * W / T | 0, ty = rand(v0, v1) / T | 0, ore = oreAt(tx, ty); if (ore && !hollow(tx * T + 7, ty * T + 7)) glints.push({ x: tx * T + rand(4, 11), y: ty * T + rand(4, 11), life: .5 }); }
    glints = glints.filter(g => (g.life -= dt) > 0);
    for (const g of glints) { const s = Math.sin(g.life / .5 * Math.PI) * 2.6 | 0; pen.globalAlpha = .8; dot(g.x - s, g.y, "#FFFFFF", s * 2 + 1, 1); dot(g.x, g.y - s, "#FFFFFF", 1, s * 2 + 1); }
    pen.globalAlpha = 1;
    bits = bits.filter(b => (b.life -= dt) > 0 && b.y > v0 - 40 && b.y < v1 + 40);
    if (bits.length > 420) bits.splice(0, bits.length - 420);
    for (const b of bits) {
      b.vy += b.g * dt;
      if (b.pull) b.x += (b.pull - b.x) * dt * 2;
      b.x += (b.vx + (b.sway ? Math.sin(now / 420 + b.y) * b.sway * 3 : 0)) * dt;
      b.y += b.vy * dt;
      if (b.floor && b.y > b.floor) { if (b.size) { b.y = b.floor - 1; b.vy = b.vx = 0; b.g = 0; } else { b.life = 0; dot(b.x - 2, b.floor, "rgba(255,255,255,.6)", 5, 1); continue; } }
      pen.globalAlpha = Math.min(1, b.life * 3) * (b.blink ? .35 + .55 * Math.abs(Math.sin(now / 380 + b.x)) : 1);
      if (b.text) { dot(b.x, b.y, b.color, 3, 1); dot(b.x + 1, b.y + 1, b.color); dot(b.x, b.y + 2, b.color, 3, 1); }
      else if (b.heart) VOXEL.HEART.forEach((row, y) => [...row].forEach((c, x) => c === "x" && dot(b.x + x, b.y + y, "#E5484D")));
      else dot(b.x, b.y, b.color, b.size || 1, b.size || 1);
    }
    pen.globalAlpha = 1;
    ghosts = ghosts.filter(g => (g.life -= dt) > 0);
    for (const g of ghosts) { g.y -= dt * 14; pen.globalAlpha = Math.min(1, g.life * 2); const c = MAT[g.ore]; dot(g.x - 2, g.y - 1, c, 5, 3); dot(g.x - 1, g.y - 2, c, 3, 5); dot(g.x - 1, g.y - 1, "#FFFFFF"); }
    pen.globalAlpha = 1;
    pen.restore();
    if (badge) tell();
    effort += (performance.now() - now - effort) * .04;
    pace = effort > 14 ? 64 : effort > 9 ? 47 : 31;
  };
  let told = "";
  const tell = () => {
    const mid = scrollY / U + innerHeight / U * .5, under = mid > surface && surface > 0 || surface < 0, d = clamp((mid - Math.max(surface, 0)) / Math.max(1, H - Math.max(surface, 0) - innerHeight / U * .5), 0, 1), level = under ? Math.round(64 - d * 128) : Math.round(64 + (surface - mid) / 3);
    const name = !under ? "Overworld" : biome.names[Math.min(biome.names.length - 1, d < .14 ? 0 : d < .6 ? 1 : 2)], text = `Y ${level}|${name}|${found}`;
    if (text === told) return;
    told = text;
    badge.replaceChildren(make("b", { textContent: "Y " + level }), make("span", { textContent: name }), make("i", { textContent: found }));
  };

  const plain = target => !target.closest?.("a,button,input,select,textarea,summary,label,canvas,video,iframe,dialog,.card,.top,.banner,.address,.mark,img,svg,table,[data-row],[data-mob],h1,h2,h3,p,li,code,blockquote,dt,dd,[class*=tone-accent],[class*=tone-invert],[class*=tone-image]") || false;
  const point = event => [Math.floor((event.clientX + scrollX) / U), Math.floor((event.clientY + scrollY) / U)];
  document.addEventListener("pointermove", event => {
    if (!running) return;
    const [x, y] = point(event);
    light = event.pointerType === "mouse" ? { x, y } : null;
    if (!settings.edit) root.classList.toggle("minable", plain(event.target) && y > surface && !hollow(x, y));
  }, { passive: true });
  document.addEventListener("click", event => {
    if (!running || settings.edit || !plain(event.target)) return;
    const [x, y] = point(event), now = performance.now(), crowd = [...herd, ...bands.flatMap(b => Array.isArray(b.data) ? b.data : b.data ? [b.data] : [])], pet = crowd.find(m => m.box && x >= m.box[0] - 2 && x <= m.box[0] + m.box[2] + 2 && y >= m.box[1] - 2 && y <= m.box[1] + m.box[3] + 2);
    if (pet) { pet.hop = now + 520; for (let i = 0; i < 3; i++) bits.push({ heart: 1, x: x - 8 + i * 6, y: y - 8, vx: (i - 1) * 5, vy: -14 - Math.random() * 6, g: 0, life: 1 + i * .1 }); return; }
    if (y <= rise(x) && surface > 0 || hollow(x, y)) return;
    const tx = x / T | 0, ty = y / T | 0, kind = layerAt(tx, ty), ore = oreAt(tx, ty);
    if (kind === "bedrock" || surface > 0 && ty * T < surface + 6) { burst(x, y, MAT[kind], 7, 20); return; }
    gone.add(tx + "," + ty);
    paint(tx * T - 1, ty * T - 1, tx * T + T + 1, ty * T + T + 2);
    burst(tx * T + 8, ty * T + 8, MAT[ore || kind], 22, 46);
    if (ore) collect(ore, tx * T + 8, ty * T + 6);
  });
  document.addEventListener("visibilitychange", () => { sleeping = document.hidden; last = performance.now(); });
  let timer;
  const refresh = () => { clearTimeout(timer); timer = setTimeout(layout, built ? 160 : 0); };
  if ("ResizeObserver" in window) new ResizeObserver(refresh).observe(document.body);
  addEventListener("resize", refresh);
  document.fonts?.ready.then(refresh);
  return { refresh, layout, dim: () => running ? phase() : null };
});site.particles("none");site.mount(document.body);})();

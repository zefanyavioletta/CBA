import './honeycomb.css';

const SHAPE = 'hex';
const COLUMNS = 25; // jumlah sel per baris (desktop)
const COLUMNS_MOBILE = 12; // jumlah sel per baris (mobile)
const ROWS = 7;
const APPEAR = [0, 0.34, 0.5, 0.7, 0.7]; //peluang sel muncul per baris
const REVEAL_RATIO = 0.5; // 0-50% scroll: sel muncul, 50-100%: sel jadi gelap
const RANGE = 0.9; // kecepatan animasi
const EASE = 0.1; // softness animasi

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function seededRandom(seed) {
  let t = seed % 2147483647;
  if (t <= 0) t += 2147483646;
  return () => {
    t = (t * 16807) % 2147483647;
    return (t - 1) / 2147483646;
  };
}

function shuffle(arr, rnd) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function initHoneycomb(section) {
  if (!section) return;

  const canvas = section.querySelector('.honeycomb_canvas');
  const ctx = canvas.getContext('2d');

  let cells = [];
  let activeCount = 0;
  let width = 0;
  let height = 0;
  let size = 32;
  let colors = {};
  let current = 0;
  let target = 0;
  let raf = 0;

  function readColors() {
    const s = getComputedStyle(section);
    const get = (name, fallback) => s.getPropertyValue(name).trim() || fallback;
    colors = {
      from: get('--hc-from', '#000'),
      to: get('--hc-to', '#141414'),
      accent: get('--hc-accent', '#8a8a8a'),
    };
  }

  function setup() {
    readColors();
    const dpr = window.devicePixelRatio || 1;
    const cols = window.innerWidth < 700 ? COLUMNS_MOBILE : COLUMNS;
    width = section.clientWidth;

    let stepX, stepY, rawHeight;
    if (SHAPE === 'hex') {
      size = width / (cols * Math.sqrt(3));
      stepX = Math.sqrt(3) * size;
      stepY = size * 1.5;
      rawHeight = (ROWS - 1) * stepY + size * 0.5; // potong rata di tepi bawah
    } else {
      size = width / cols;
      stepX = stepY = size;
      rawHeight = ROWS * size;
    }

    height = Math.ceil(rawHeight);
    section.style.height = height + 'px';
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const rnd = seededRandom(100);
    cells = [];
    for (let row = 0; row < ROWS; row++) {
      const shift = SHAPE === 'hex' && row % 2 ? stepX / 2 : 0;
      const appear = APPEAR[Math.min(row, APPEAR.length - 1)];
      for (let c = -1; c <= cols; c++) {
        let type = null;
        if (row === 0) {
          type = null; // baris atas kosong, tidak ada potongan di tepi atas
        } else if (row >= ROWS - 2) {
          type = 1; // dua baris bawah selalu gelap
        } else if (rnd() < appear) {
          const p = rnd();
          type = p < 0.55 ? 1 : p < 0.82 ? 2 : 3;
        }
        cells.push({
          x: c * stepX + shift,
          y: row * stepY,
          type,
          revealRank: -1,
          blackRank: -1,
        });
      }
    }

    const active = cells.filter((c) => c.type);
    shuffle(active, seededRandom(200)).forEach((c, i) => (c.revealRank = i));
    shuffle(active, seededRandom(300)).forEach((c, i) => (c.blackRank = i));
    activeCount = active.length;
  }

  function path(x, y, r) {
    if (SHAPE === 'hex') {
      ctx.moveTo(x + r * Math.cos(-Math.PI / 6), y + r * Math.sin(-Math.PI / 6));
      for (let i = 1; i < 6; i++) {
        const a = (Math.PI / 180) * (60 * i - 30);
        ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
      }
      ctx.closePath();
    } else {
      ctx.rect(x, y, size + 1, size + 1);
    }
  }

  function draw() {
    const p = clamp(current);
    const n = activeCount;

    const pr = clamp(p / REVEAL_RATIO);
    const pb = clamp((p - REVEAL_RATIO) / (1 - REVEAL_RATIO));
    const revealCount = p >= 0.997 ? n : Math.floor(pr * n);
    const blackCount = p <= REVEAL_RATIO ? 0 : pb >= 0.997 ? n : Math.floor(pb * n);

    ctx.clearRect(0, 0, width, height);

    if (pb >= 0.997 && p > REVEAL_RATIO) {
      ctx.fillStyle = colors.to;
      ctx.fillRect(0, 0, width, height);
      return;
    }

    for (const cell of cells) {
      if (!cell.type || cell.revealRank >= revealCount) continue;

      let color;
      if (cell.blackRank < blackCount) color = colors.to;
      else color = cell.type === 1 ? colors.to : cell.type === 2 ? colors.from : colors.accent;

      if (color === colors.from) continue;
      ctx.fillStyle = color;
      ctx.beginPath();
      path(cell.x, cell.y, SHAPE === 'hex' ? size + 0.5 : size);
      ctx.fill();
    }
  }

  function tick() {
    raf = 0;
    current += (target - current) * EASE;
    if (Math.abs(target - current) < 0.0005) current = target;
    draw();
    if (current !== target) raf = requestAnimationFrame(tick);
  }

  function onScroll() {
    const rect = section.getBoundingClientRect();
    const vh = window.innerHeight;
    target = clamp((vh - rect.top) / (vh * RANGE));
    if (!raf) raf = requestAnimationFrame(tick);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    setup();
    onScroll();
    draw();
  });

  setup();
  onScroll();
  current = target;
  draw();
}
import './honeycomb.css';

const FLICKER_STEPS = 80; // makin besar, makin cepat kelap-kelipnya saat scroll
const ZONE = 0.12;        // lebar area kelap-kelip di tepi bagian gelap

export function initHoneycomb(section) {
  if (!section) return;

  const sticky = section.querySelector('.honeycomb__sticky');
  const canvas = section.querySelector('.honeycomb__canvas');
  const ctx = canvas.getContext('2d');

  let cells = [];
  let width = 0;
  let height = 0;
  let size = 32; // radius hexagon
  let progress = 0;

  function setup() {
    const dpr = window.devicePixelRatio || 1;
    width = sticky.clientWidth;
    height = sticky.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    size = width < 700 ? 22 : 32;
    const stepX = Math.sqrt(3) * size;
    const stepY = size * 1.5;

    // grid hexagon, baris ganjil digeser setengah
    cells = [];
    for (let row = 0; row * stepY < height + size; row++) {
      const shift = row % 2 ? stepX / 2 : 0;
      for (let x = shift; x < width + stepX; x += stepX) {
        const y = row * stepY;
        cells.push({ x, y, t: y / height, r: Math.random() });
      }
    }
  }

  function hexPath(x, y, radius) {
    ctx.moveTo(x + radius * Math.cos(-Math.PI / 6), y + radius * Math.sin(-Math.PI / 6));
    for (let i = 1; i < 6; i++) {
      const angle = (Math.PI / 180) * (60 * i - 30);
      ctx.lineTo(x + radius * Math.cos(angle), y + radius * Math.sin(angle));
    }
    ctx.closePath();
  }

  // angka acak 0-1 yang selalu sama untuk kombinasi sel + langkah scroll yang sama,
  // jadi kalau scroll balik ke atas, kelap-kelipnya ikut mundur
  function noise(i, step) {
    const s = Math.sin(i * 12.9898 + step * 78.233) * 43758.5453;
    return s - Math.floor(s);
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const step = Math.floor(progress * FLICKER_STEPS);

    cells.forEach((cell, i) => {
      // positif = bagian gelap sudah naik melewati sel ini
      const diff = cell.t + progress * 2.4 - 1.2 - cell.r;

      if (diff > ZONE) {
        ctx.fillStyle = '#141414'; // sudah gelap
      } else if (diff > -ZONE) {
        // area peralihan: sel berkedip antara gelap, abu-abu, dan kosong
        const n = noise(i, step);
        if (n < 0.45) ctx.fillStyle = '#141414';
        else if (n < 0.6) ctx.fillStyle = '#8a8a8a';
        else return;
      } else {
        return; // belum tersentuh
      }

      ctx.beginPath();
      hexPath(cell.x, cell.y, size + 0.5);
      ctx.fill();
    });
  }

  function onScroll() {
    const distance = section.offsetHeight - window.innerHeight;
    const top = section.getBoundingClientRect().top;
    progress = Math.min(Math.max(-top / distance, 0), 1);
    draw();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    setup();
    onScroll();
  });

  setup();
  onScroll();
}
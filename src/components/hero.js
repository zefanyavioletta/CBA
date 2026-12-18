import './hero.css';

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const lerp = (a, b, t) => a + (b - a) * t;
const SMOOTHING = 0.12; // makin kecil makin halus

export function initHero(hero) {
  if (!hero) return;

  const video = hero.querySelector('.hero__video');
  setupVideo(hero, video);

  // Hormati pengguna yang mematikan animasi: tampilan statis
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  hero.classList.add('is-animated');

  let target = 0;
  let current = 0;
  let rafId = 0;

  const readVar = (name, fallback) => {
    const v = parseFloat(getComputedStyle(hero).getPropertyValue(name));
    return Number.isFinite(v) ? v : fallback;
  };

  let finalScale = readVar('--hero-final-scale', 0.46);
  let titleFrom = readVar('--hero-title-from', 1.1);

  function render() {
    current += (target - current) * SMOOTHING;
    if (Math.abs(target - current) < 0.0005) current = target;

    hero.style.setProperty('--progress', current.toFixed(4));
    hero.style.setProperty('--card-scale', lerp(1, finalScale, current).toFixed(4));
    hero.style.setProperty('--title-scale', lerp(titleFrom, 1, current).toFixed(4));

    rafId = current !== target ? requestAnimationFrame(render) : 0;
  }

  function onScroll() {
    const rect = hero.getBoundingClientRect();
    const distance = rect.height - window.innerHeight;
    target = distance > 0 ? clamp(-rect.top / distance, 0, 1) : 0;
    if (!rafId) rafId = requestAnimationFrame(render);
  }

  function onResize() {
    finalScale = readVar('--hero-final-scale', 0.46);
    titleFrom = readVar('--hero-title-from', 1.1);
    onScroll();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);

  onScroll();
  current = target; // tanpa animasi saat refresh di tengah halaman
  render();
}

function setupVideo(hero, video) {
  if (!video) return;

  const markReady = () => hero.classList.add('has-video');
  if (video.readyState >= 2) markReady();
  else video.addEventListener('loadeddata', markReady, { once: true });

  // Hemat resource: pause saat hero tidak terlihat
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) video.play().catch(() => {});
    else video.pause();
  }).observe(hero);
}
import './carousel.css';

export function initCarousel(section) {
  if (!section) return;

  const pin = section.querySelector('.carousel__pin');
  const track = section.querySelector('.carousel__track');
  let travel = 0;

  function measure() {
    // jarak geser sampai kartu terakhir kelihatan penuh
    travel = Math.max(track.offsetWidth - window.innerWidth, 0);

    // tinggi area scroll = tinggi layar + jarak geser
    // jadi 1px scroll = 1px kartu bergeser, dan halaman baru lanjut setelah kartu habis
    pin.style.height = window.innerHeight + travel + 'px';
  }

  function onScroll() {
    if (!travel) return;
    const top = pin.getBoundingClientRect().top;
    const p = Math.min(Math.max(-top / travel, 0), 1);
    track.style.transform = `translate3d(${-p * travel}px, 0, 0)`;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    measure();
    onScroll();
  });

  measure();
  onScroll();
}
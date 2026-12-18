import './carousel.css';

export function initCarousel(section) {
  if (!section) return;

  const pin = section.querySelector('.carousel_pin');
  const track = section.querySelector('.carousel_track');
  let travel = 0;

  function measure() {
    travel = Math.max(track.offsetWidth - window.innerWidth, 0);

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
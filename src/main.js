import '@fontsource-variable/montserrat/wght.css';
import './style.css';

import { initHero } from './components/hero.js';
import { initHoneycomb } from './components/honeycomb.js';
import { initCarousel } from './components/carousel.js';

initHero(document.querySelector('.hero'));
initHoneycomb(document.querySelector('.honeycomb'));
initCarousel(document.querySelector('.carousel'));
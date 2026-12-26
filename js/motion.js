/* Home and service page motion. Blocks already on screen never move; without this file the page is static. */
(() => {
  'use strict';
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !('IntersectionObserver' in window)) return;

  // Read every position first, then change classes, so the page is laid out once.
  const groups = [
    '.solution-card', '.step-card', '.case-side', '.sector-card', '.process-list li',
    '.service-card', '.service-steps > li', '.template-showcase'
  ];
  const fold = window.innerHeight;
  const blocks = groups.flatMap((selector) => [...document.querySelectorAll(selector)])
    .map((node) => ({ node, box: node.getBoundingClientRect() }))
    .filter(({ box }) => box.top > fold);
  const rows = new Map();
  blocks.forEach(({ node, box }) => {
    const row = Math.round(box.top);
    const place = rows.get(row) || 0;
    rows.set(row, place + 1);
    node.style.setProperty('--wait', `${Math.min(place, 3) * 0.09}s`);
    node.classList.add('will-rise');
  });
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, boundingClientRect, target }) => {
      if (!isIntersecting && boundingClientRect.top > 0) return;
      target.classList.add('is-in');
      reveal.unobserve(target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  blocks.forEach(({ node }) => reveal.observe(node));

  const letter = document.querySelector('[data-letter]');
  if (!letter) return;
  const replay = letter.querySelector('.letter-replay');
  const play = () => {
    letter.classList.remove('is-waiting', 'is-playing');
    void letter.offsetWidth; // Restart the CSS animations.
    letter.classList.add('is-playing');
  };
  replay.hidden = false;
  replay.addEventListener('click', play);
  letter.classList.add('is-waiting');
  const start = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    start.disconnect();
    play();
  }, { threshold: 0.6 });
  start.observe(letter.querySelector('.letter-stage'));
})();

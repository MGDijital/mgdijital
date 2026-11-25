/* Shared progressive enhancement. Content and navigation work without JavaScript. */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const mobile = window.matchMedia('(max-width: 1000px)');

  // Map public page URLs to local HTML files when opening the site from disk.
  if (window.location.protocol === 'file:') {
    const siteRoot = new URL('../', document.currentScript.src);
    for (const link of document.querySelectorAll('a[href^="/"]:not([href^="//"])')) {
      const target = new URL(link.getAttribute('href').slice(1), siteRoot);
      if (target.pathname.split('/').pop().includes('.')) continue;
      target.pathname += target.pathname.endsWith('/') ? 'index.html' : '.html';
      link.href = target.href;
    }
  }

  document.querySelectorAll('[data-menu-toggle]').forEach((toggle) => {
    const panel = document.getElementById(toggle.getAttribute('aria-controls'));
    if (!panel) return;
    const setOpen = (open, restoreFocus = false) => {
      panel.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
      toggle.textContent = open ? '×' : '☰';
      if (restoreFocus) toggle.focus();
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    panel.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') setOpen(false, true);
    });
    document.addEventListener('click', (event) => {
      if (!panel.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
    });
    document.addEventListener('focusin', (event) => {
      if (!panel.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
    });
    mobile.addEventListener('change', () => setOpen(false));
  });

  const nav = document.querySelector('[data-site-nav]');
  if (nav) {
    const updateNav = () => nav.classList.toggle('scrolled', window.scrollY > 12);
    updateNav();
    window.addEventListener('scroll', updateNav, { passive: true });
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Keep consent preferences reachable after dismissing the banner.
  const settings = document.getElementById('mgConsentSettings');
  if (settings && document.getElementById('mgConsentBanner')) settings.hidden = false;

  const sectionLinks = [...document.querySelectorAll('[data-menu-panel] a[href^="#"]')];
  if ('IntersectionObserver' in window && sectionLinks.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach((link) => {
          if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-15% 0px -60% 0px', threshold: 0 });
    sectionLinks.forEach((link) => {
      const section = document.getElementById(link.hash.slice(1));
      if (section) observer.observe(section);
    });
  }
})();

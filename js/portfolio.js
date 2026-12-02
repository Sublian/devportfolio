/*!
  Luis Gonzalez — Portfolio interactions
  Vanilla JS (no jQuery / Bootstrap dependency)
*/
(function () {
  'use strict';

  var header = document.querySelector('header');
  var toggle = document.getElementById('nav-toggle');
  var drawer = document.getElementById('nav-drawer');
  var toTop = document.querySelector('.to-top');

  /* Mark purely decorative glyphs so screen readers skip them */
  document.querySelectorAll('.cs-icon, .proj-icon, .tl-dot, .section-heading .bar').forEach(function (el) {
    el.setAttribute('aria-hidden', 'true');
  });

  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 24);
    if (toTop) toTop.classList.toggle('show', window.scrollY > 640);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile drawer */
  function closeDrawer() {
    if (!drawer || !toggle) return;
    drawer.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  }
  if (toggle && drawer) {
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = drawer.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    document.addEventListener('click', function (e) {
      if (!drawer.contains(e.target) && !toggle.contains(e.target)) closeDrawer();
    });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeDrawer);
    });
  }

  /* Case study accordion (accessible) */
  document.querySelectorAll('.cs-card').forEach(function (card) {
    var head = card.querySelector('.cs-header');
    if (!head) return;
    head.setAttribute('role', 'button');
    head.setAttribute('tabindex', '0');
    head.setAttribute('aria-expanded', card.classList.contains('open') ? 'true' : 'false');

    function toggleCard() {
      var open = card.classList.toggle('open');
      head.setAttribute('aria-expanded', open ? 'true' : 'false');
      var arrow = card.querySelector('.arrow');
      if (arrow) arrow.textContent = open ? '▴' : '▾';
    }
    head.addEventListener('click', toggleCard);
    head.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        toggleCard();
      }
    });
  });

  /* Case study filters */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.cs-card'));
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      var filter = btn.getAttribute('data-filter');
      cards.forEach(function (card) {
        var match = filter === 'all' || card.getAttribute('data-company') === filter;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* Back to top */
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Safety net for deep links: reveal anything at or above the fold */
  function revealNow() {
    document.querySelectorAll('.reveal:not(.in)').forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('in');
    });
    document.querySelectorAll('.timeline:not(.tl-visible)').forEach(function (tl) {
      var r = tl.getBoundingClientRect();
      if (r.top < window.innerHeight) {
        tl.classList.add('tl-visible');
        tl.querySelectorAll('.tl-item').forEach(function (item, i) {
          setTimeout(function () { item.classList.add('tl-in'); }, 100 + i * 70);
        });
      }
    });
  }
  window.addEventListener('load', function () {
    onScroll();
    revealNow();
    setTimeout(revealNow, 350);
  });
  window.addEventListener('hashchange', function () { setTimeout(revealNow, 60); });

  if ('IntersectionObserver' in window && !reduce) {
    /* Reveal-on-scroll for cards */
    var revealEls = document.querySelectorAll(
      '.proj-card, .edu-card, .cs-card, .metric-card, .skill-group, .about-layout'
    );
    revealEls.forEach(function (el) { el.classList.add('reveal'); });

    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) {
      /* Deep links can land mid-page: never leave content above the fold hidden */
      if (el.getBoundingClientRect().top < window.innerHeight * 0.95) {
        el.classList.add('in');
      } else {
        revealIO.observe(el);
      }
    });

    /* Timeline reveal */
    var tlIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var tl = entry.target;
        tl.classList.add('tl-visible');
        tl.querySelectorAll('.tl-item').forEach(function (item, i) {
          setTimeout(function () { item.classList.add('tl-in'); }, 150 + i * 90);
        });
        tlIO.unobserve(tl);
      });
    }, { threshold: 0.06 });
    document.querySelectorAll('.timeline').forEach(function (tl) { tlIO.observe(tl); });

    /* Active nav link while scrolling */
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('#nav-menu a'));
    var pairs = [];
    navLinks.forEach(function (link) {
      var id = link.getAttribute('href');
      if (id && id.charAt(0) === '#') {
        var section = document.querySelector(id);
        if (section) pairs.push({ link: link, section: section });
      }
    });
    var spyIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        pairs.forEach(function (pair) {
          pair.link.classList.toggle('active', pair.section === entry.target);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    pairs.forEach(function (pair) { spyIO.observe(pair.section); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
    document.querySelectorAll('.timeline').forEach(function (tl) {
      tl.classList.add('tl-visible');
      tl.querySelectorAll('.tl-item').forEach(function (item) { item.classList.add('tl-in'); });
    });
  }

  /* Social / footer year */
  var year = document.getElementById('current-year');
  if (year) year.textContent = new Date().getFullYear();
})();

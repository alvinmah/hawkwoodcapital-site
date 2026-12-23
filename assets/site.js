/* Hawkwood Capital - site behaviour. Plain JavaScript, no libraries. */
(function () {
  'use strict';
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function inView(el) {
    var r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < (window.innerHeight || document.documentElement.clientHeight);
  }

  /* Mobile menu button */
  all('.navbar-toggle').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var menu = document.querySelector(btn.getAttribute('data-target') || '.navbar-collapse');
      if (!menu) return;
      var open = menu.classList.toggle('in');
      btn.classList.toggle('collapsed', !open);
    });
  });

  /* Header shadow once the page is scrolled, headline highlight, animated figures */
  var header = document.querySelector('.page-header-wrapper');
  var highlights = all('.highlightText > strong');
  var figures = document.querySelector('.highlight-numbers');
  var counted = false;
  function countUp() {
    all('.animateNumber').forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-count')) || 0;
      var start = null;
      el.classList.add('numberCount');
      function step(t) {
        if (start === null) start = t;
        var p = Math.min((t - start) / 800, 1);
        el.textContent = p < 1 ? Math.floor(target * p) : el.getAttribute('data-count');
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }
  function onScroll() {
    if (header) header.classList.toggle('sticky-header', window.pageYOffset >= 1);
    highlights.forEach(function (h) { h.classList.toggle('scroll-highlight-transition', inView(h)); });
    if (figures) {
      if (inView(figures)) {
        if (!counted) { counted = true; countUp(); }
      } else if (counted) {
        counted = false;
        all('.animateNumber').forEach(function (el) { el.classList.remove('numberCount'); el.textContent = '0'; });
      }
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  if (header) header.classList.toggle('sticky-header', window.pageYOffset >= 1);

  /* Home video: keep the still frame visible until the Vimeo player is actually playing */
  all('.block-block_video-vimeo').forEach(function (box) {
    var frame = box.querySelector('iframe');
    if (!frame || !window.postMessage) return;
    box.classList.add('hw-video-wait');
    function show() { box.classList.add('hw-video-on'); }
    var fallback = setTimeout(show, 6000);
    function ask() {
      try { frame.contentWindow.postMessage(JSON.stringify({ method: 'addEventListener', value: 'playProgress' }), 'https://player.vimeo.com'); } catch (err) {}
    }
    var asking = setInterval(function () { if (box.classList.contains('hw-video-on')) clearInterval(asking); else ask(); }, 500);
    frame.addEventListener('load', ask);
    window.addEventListener('message', function (e) {
      if (!/^https:\/\/player\.vimeo\.com$/.test(e.origin) || e.source !== frame.contentWindow) return;
      var d = e.data;
      try { if (typeof d === 'string') d = JSON.parse(d); } catch (err) { return; }
      if (!d) return;
      if (d.event === 'ready') {
        frame.contentWindow.postMessage(JSON.stringify({ method: 'addEventListener', value: 'playProgress' }), 'https://player.vimeo.com');
      } else if (d.event === 'playProgress') {
        clearTimeout(fallback); show();
      }
    });
  });

  /* Featured-transaction slider */
  all('[data-hw-slider]').forEach(function (slider) {
    var track = slider.querySelector('.slick-track');
    var slides = all('.slick-slide', slider);
    if (!track || slides.length < 2) return;
    var i = 0;
    function go(n) {
      i = (n + slides.length) % slides.length;
      track.style.transform = 'translate3d(' + (-100 * i) + '%,0,0)';
      slides.forEach(function (s, k) { s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
    }
    var prev = slider.querySelector('.slick-prev'), next = slider.querySelector('.slick-next');
    if (prev) prev.addEventListener('click', function () { go(i - 1); });
    if (next) next.addEventListener('click', function () { go(i + 1); });
    var x0 = null;
    slider.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) go(dx < 0 ? i + 1 : i - 1);
    });
    go(0);
  });

  /* Tabs (Lending Services, desktop) */
  all('.ui-tabs').forEach(function (tabs) {
    var heads = all('.ui-tabs-nav > li', tabs);
    heads.forEach(function (li) {
      var a = li.querySelector('a');
      if (!a) return;
      a.addEventListener('click', function (e) {
        e.preventDefault();
        heads.forEach(function (o) {
          var on = o === li, link = o.querySelector('a');
          o.classList.toggle('ui-tabs-active', on);
          o.classList.toggle('ui-state-active', on);
          o.setAttribute('aria-selected', on ? 'true' : 'false');
          var panel = link && document.getElementById(link.getAttribute('href').slice(1));
          if (panel) { panel.style.display = on ? '' : 'none'; panel.setAttribute('aria-hidden', on ? 'false' : 'true'); }
        });
      });
    });
  });

  /* Accordion (Lending Services, phones and tablets) */
  all('.ui-accordion').forEach(function (acc) {
    var heads = all('.ui-accordion-header', acc);
    function set(h, open) {
      var panel = h.nextElementSibling, icon = h.querySelector('.ui-accordion-header-icon');
      h.classList.toggle('ui-accordion-header-active', open);
      h.classList.toggle('ui-state-active', open);
      h.classList.toggle('ui-accordion-header-collapsed', !open);
      h.classList.toggle('ui-corner-all', !open);
      h.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (icon) { icon.classList.toggle('ui-icon-triangle-1-s', open); icon.classList.toggle('ui-icon-triangle-1-e', !open); }
      if (panel) { panel.style.display = open ? '' : 'none'; panel.classList.toggle('ui-accordion-content-active', open); }
    }
    heads.forEach(function (h) {
      h.addEventListener('click', function () {
        var wasOpen = h.classList.contains('ui-accordion-header-active');
        heads.forEach(function (o) { set(o, false); });
        if (!wasOpen) set(h, true);
      });
    });
  });

  /* The "Type" filter on Recent Transactions has no server behind it on the static site */
  all('form[data-hw-filter]').forEach(function (f) {
    f.addEventListener('submit', function (e) { e.preventDefault(); });
  });
})();

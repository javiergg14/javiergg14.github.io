(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var scriptSrc = document.currentScript && document.currentScript.src;

  /* ---------- 3D viewers: load three.js only when one gets close to the screen ---------- */
  var viewers = document.querySelectorAll('[data-viewer]');
  if (viewers.length && scriptSrc && 'IntersectionObserver' in window) {
    var loaded = false;
    var vio = new IntersectionObserver(function (entries) {
      if (loaded || !entries.some(function (e) { return e.isIntersecting; })) return;
      loaded = true;
      vio.disconnect();
      import(new URL('viewer.bundle.js?v=7', scriptSrc).href).catch(function () {
        viewers.forEach(function (v) {
          var s = v.querySelector('.viewer-status');
          if (s) s.textContent = 'The 3D viewer could not load.';
        });
      });
    }, { rootMargin: '400px' });
    viewers.forEach(function (v) { vio.observe(v); });
  }

  /* ---------- Custom cursor: a level-editor crosshair ----------
     Turned on by the first real mouse movement, so it works on touch-screen
     laptops too, and stays off on phones and tablets. */
  (function () {
    var cur, ring, dot, xy, label;
    var mx = -100, my = -100, on = false;
    var CELL = 24;

    var place = function (el, x, y) { el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; };
    var build = function () {
      cur = document.createElement('div');
      cur.className = 'cursor';
      cur.setAttribute('aria-hidden', 'true');
      cur.innerHTML = '<span class="cursor-ring"></span><span class="cursor-dot"></span><span class="cursor-xy"></span><span class="cursor-label"></span>';
      document.body.appendChild(cur);
      ring = cur.querySelector('.cursor-ring');
      dot = cur.querySelector('.cursor-dot');
      xy = cur.querySelector('.cursor-xy');
      label = cur.querySelector('.cursor-label');
    };

    var enable = function () {
      if (!cur) build();
      on = true;
      document.documentElement.classList.add('has-cursor');
      cur.classList.add('is-on');
    };
    var disable = function () {
      on = false;
      document.documentElement.classList.remove('has-cursor');
      if (cur) cur.classList.remove('is-on');
    };

    var hover = function (target) {
      if (!cur || !target || !target.closest) return;
      var hint = target.closest('[data-cursor]');
      var link = target.closest('a, button, label, summary, [role="button"], input');
      var inBar = target.closest('.viewer-bar');
      cur.classList.toggle('is-link', !!link);
      var text = hint && !link && !inBar ? hint.getAttribute('data-cursor') : '';
      label.textContent = text;
      cur.classList.toggle('has-label', !!text);
    };

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') { if (on) disable(); return; }
      mx = e.clientX; my = e.clientY;
      if (!on) { enable(); hover(e.target); }
      place(ring, mx, my); place(dot, mx, my); place(xy, mx, my); place(label, mx, my);
      xy.textContent = 'X ' + Math.floor((mx + window.scrollX) / CELL) + ' · Y ' + Math.floor((my + window.scrollY) / CELL);
    }, { passive: true });

    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') { disable(); return; }
      if (cur) cur.classList.add('is-down');
    });
    document.addEventListener('pointerup', function () { if (cur) cur.classList.remove('is-down'); });
    document.addEventListener('mouseover', function (e) { if (on) hover(e.target); });
    document.documentElement.addEventListener('mouseleave', function () { if (cur) cur.classList.remove('is-on'); });
    document.documentElement.addEventListener('mouseenter', function () { if (cur && on) cur.classList.add('is-on'); });
  })();

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Scroll spy: nav on the home page, checkpoints on case studies ---------- */
  function spy(links, onChange) {
    var targets = links.map(function (a) {
      var id = a.getAttribute('href').split('#')[1];
      return id ? document.getElementById(id) : null;
    });
    if (!targets.every(Boolean)) return;
    var update = function () {
      var line = window.innerHeight * 0.35;
      var current = -1;
      targets.forEach(function (t, i) { if (t.getBoundingClientRect().top <= line) current = i; });
      onChange(current);
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  if (navLinks.length) {
    spy(navLinks, function (current) {
      navLinks.forEach(function (a, i) {
        if (i === current) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }

  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc a'));
  if (tocLinks.length) {
    spy(tocLinks, function (current) {
      tocLinks.forEach(function (a, i) {
        var li = a.parentElement;
        li.classList.toggle('is-current', i === current);
        li.classList.toggle('is-passed', i < current);
        if (i === current) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }

  /* ---------- Annotated map: pins <-> notes ---------- */
  document.querySelectorAll('[data-map]').forEach(function (map) {
    var pins = Array.prototype.slice.call(map.querySelectorAll('.pin'));
    var notes = Array.prototype.slice.call(map.querySelectorAll('.map-notes li'));
    var select = function (i) {
      pins.forEach(function (p, j) { p.setAttribute('aria-pressed', String(i === j)); });
      notes.forEach(function (n, j) { n.classList.toggle('is-active', i === j); });
    };
    pins.forEach(function (pin, i) {
      pin.addEventListener('click', function () {
        select(i);
        var note = notes[i];
        if (note && window.matchMedia('(max-width: 860px)').matches) {
          note.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
        }
      });
    });
    notes.forEach(function (note, i) {
      note.addEventListener('mouseenter', function () { select(i); });
    });
    select(0);
  });

  /* ---------- Before / after slider ---------- */
  document.querySelectorAll('.compare').forEach(function (box) {
    var input = box.querySelector('input[type="range"]');
    if (!input) return;
    var set = function () { box.style.setProperty('--pos', input.value + '%'); };
    input.addEventListener('input', set);
    set();
  });

  /* ---------- Beat chart, drawn from the list below it ---------- */
  var SVG = 'http://www.w3.org/2000/svg';
  function el(name, attrs, text) {
    var n = document.createElementNS(SVG, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }

  document.querySelectorAll('[data-beats]').forEach(function (wrap) {
    var list = document.getElementById(wrap.getAttribute('data-beats'));
    if (!list) return;
    var beats = Array.prototype.slice.call(list.querySelectorAll('li')).map(function (li) {
      return {
        v: Math.max(0, Math.min(10, parseFloat(li.getAttribute('data-intensity')) || 0)),
        kind: (li.querySelector('.kind') || {}).textContent || ''
      };
    });
    if (beats.length < 2) return;

    var W = 720, H = 240, L = 40, R = 16, T = 16, B = 44;
    var iw = W - L - R, ih = H - T - B;
    var x = function (i) { return L + (iw * i) / (beats.length - 1); };
    var y = function (v) { return T + ih - (ih * v) / 10; };

    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Intensity of the level beat by beat, from 0 to 10.' });

    [0, 5, 10].forEach(function (v) {
      svg.appendChild(el('line', { class: 'gridline', x1: L, x2: W - R, y1: y(v), y2: y(v) }));
    });
    svg.appendChild(el('text', { class: 'ylab', x: 0, y: y(10) + 4 }, 'HIGH'));
    svg.appendChild(el('text', { class: 'ylab', x: 0, y: y(0) + 4 }, 'LOW'));

    // Smooth curve through the points (monotone-ish cardinal spline)
    var pts = beats.map(function (b, i) { return [x(i), y(b.v)]; });
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      c1y = Math.max(T, Math.min(T + ih, c1y)); c2y = Math.max(T, Math.min(T + ih, c2y));
      d += ' C' + c1x + ' ' + c1y + ' ' + c2x + ' ' + c2y + ' ' + p2[0] + ' ' + p2[1];
    }
    svg.appendChild(el('path', { class: 'area', d: d + ' L' + pts[pts.length - 1][0] + ' ' + (T + ih) + ' L' + pts[0][0] + ' ' + (T + ih) + ' Z' }));
    svg.appendChild(el('path', { class: 'curve', d: d }));
    svg.appendChild(el('line', { class: 'axis', x1: L, x2: W - R, y1: T + ih, y2: T + ih }));

    pts.forEach(function (p, i) {
      svg.appendChild(el('circle', { class: 'dot', cx: p[0], cy: p[1], r: 5 }));
      var num = 'B' + String(i + 1).padStart(2, '0');
      svg.appendChild(el('text', { class: 'tick-num', x: p[0], y: T + ih + 18, 'text-anchor': 'middle' }, num));
      svg.appendChild(el('text', { class: 'tick', x: p[0], y: T + ih + 32, 'text-anchor': 'middle' }, beats[i].kind.toUpperCase()));
    });

    wrap.appendChild(svg);
  });
})();

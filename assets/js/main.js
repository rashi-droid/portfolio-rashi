/* Shared interactions for every page. Plain script, works from file:// too. */
(function () {
  var doc = document;

  // Top bar turns solid after scrolling a little
  var bar = doc.querySelector('.topbar');
  var solid = null;
  function onScroll() { var v = window.scrollY > 40; if (bar && v !== solid) { solid = v; bar.classList.toggle('is-solid', v); } }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Reveal on scroll
  var items = doc.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else items.forEach(function (el) { el.classList.add('in'); });

  // Cursor pill: any element with data-cursor="label"
  var cur = doc.createElement('div'); cur.className = 'cursor'; cur.innerHTML = '<span></span>';
  doc.body.appendChild(cur);
  var label = cur.firstChild, x = 0, y = 0, cx = 0, cy = 0, running = false, shown = false;
  function loop() {
    cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
    cur.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
    if (shown && (Math.abs(x - cx) > 0.5 || Math.abs(y - cy) > 0.5)) requestAnimationFrame(loop); else running = false;
  }
  doc.addEventListener('mousemove', function (e) {
    x = e.clientX; y = e.clientY;
    var t = e.target.closest && e.target.closest('[data-cursor]');
    if (t) {
      var txt = t.getAttribute('data-cursor');
      if (label.textContent !== txt) label.textContent = txt;
      if (!shown) { cx = x; cy = y; shown = true; cur.classList.add('on'); }
      if (!running) { running = true; requestAnimationFrame(loop); }
    } else if (shown) { shown = false; cur.classList.remove('on'); }
  }, { passive: true });

  // Gentle parallax on decorations with data-depth
  var deco = doc.querySelectorAll('[data-depth]');
  if (deco.length) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var s = window.scrollY; ticking = false;
        if (s > window.innerHeight * 1.2) return;
        deco.forEach(function (el) { el.style.translate = '0 ' + (s * parseFloat(el.dataset.depth)) + 'px'; });
      });
    }, { passive: true });
  }

  // Filter buttons: <div data-filter-for="#target"> <button data-filter="all|key">
  doc.querySelectorAll('[data-filter-for]').forEach(function (group) {
    var target = doc.querySelector(group.getAttribute('data-filter-for'));
    group.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var k = b.getAttribute('data-filter');
      doc.querySelectorAll('[data-filter-for="' + group.getAttribute('data-filter-for') + '"] button').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-filter') === k); });
      target.querySelectorAll('[data-cat]').forEach(function (it) {
        it.classList.toggle('hide', k !== 'all' && it.getAttribute('data-cat').split(' ').indexOf(k) < 0);
      });
      target.querySelectorAll('[data-group]').forEach(function (g) { g.hidden = !g.querySelector('[data-cat]:not(.hide)'); });
    });
  });

  // Photoshop-style document tabs
  doc.querySelectorAll('.ps-tabs').forEach(function (tabs) {
    var ws = tabs.closest('.ps-workspace');
    tabs.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !b.dataset.pane) return;
      tabs.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      ws.querySelectorAll('.ps-pane').forEach(function (p) { p.classList.toggle('on', p.id === b.dataset.pane); });
      ws.querySelectorAll('[data-pane-show]').forEach(function (p) { p.hidden = p.getAttribute('data-pane-show') !== b.dataset.pane; });
    });
  });

  // Carousel dots, buttons and arrow keys
  doc.querySelectorAll('.carousel').forEach(function (c) {
    var tr = c.querySelector('.track'), dots = c.querySelectorAll('.dots i');
    tr.addEventListener('scroll', function () {
      var i = Math.round(tr.scrollLeft / tr.clientWidth);
      dots.forEach(function (d, j) { d.classList.toggle('on', i === j); });
    }, { passive: true });
    function go(d) { tr.scrollBy({ left: d * tr.clientWidth, behavior: 'smooth' }); }
    c.querySelectorAll('[data-dir]').forEach(function (b) { b.addEventListener('click', function () { go(+b.dataset.dir); }); });
    tr.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { go(1); e.preventDefault(); } if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); } });
  });

  // Slide strips with previous/next buttons and arrow keys
  doc.querySelectorAll('.slides-wrap').forEach(function (w) {
    var tr = w.querySelector('.slides');
    function go(d) { var f = tr.querySelector('figure'); tr.scrollBy({ left: d * (f ? f.offsetWidth + 14 : 300), behavior: 'smooth' }); }
    w.querySelectorAll('[data-dir]').forEach(function (b) { b.addEventListener('click', function () { go(+b.dataset.dir); }); });
    tr.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { go(1); e.preventDefault(); } if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); } });
  });

  // Lightbox for anything with data-zoom
  var zoomables = doc.querySelectorAll('[data-zoom]');
  if (zoomables.length) {
    var lb = doc.createElement('div'); lb.className = 'lightbox';
    lb.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure>';
    doc.body.appendChild(lb);
    var img = lb.querySelector('img'), cap = lb.querySelector('figcaption');
    zoomables.forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (el.tagName === 'A') e.preventDefault();
        var i = el.querySelector('img');
        img.src = el.getAttribute('data-full') || i.getAttribute('src'); img.alt = i ? i.alt : el.getAttribute('data-zoom');
        cap.textContent = el.getAttribute('data-zoom');
        var pdf = el.getAttribute('data-pdf');
        if (pdf) { var dl = doc.createElement('a'); dl.href = pdf; dl.className = 'lb-dl'; dl.textContent = 'Open PDF ↗'; dl.target = '_blank'; dl.rel = 'noopener'; cap.appendChild(doc.createTextNode('  ·  ')); cap.appendChild(dl); }
        lb.classList.toggle('dark', el.hasAttribute('data-dark'));
        lb.classList.toggle('doc', el.hasAttribute('data-doc')); lb.scrollTop = 0;
        lb.classList.add('on');
      });
    });
    lb.addEventListener('click', function () { lb.classList.remove('on'); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.classList.remove('on'); });
  }

  // Year in footers
  doc.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

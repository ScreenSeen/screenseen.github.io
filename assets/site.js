// The phone menu, the contents column on Privacy, Support and Terms that marks where you are, and the theme button.
(function () {
  var button = document.querySelector('.menu-btn');
  if (button) {
    var header = button.closest('header');
    var set = function (open) {
      header.classList.toggle('open', open);
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    button.addEventListener('click', function () { set(!header.classList.contains('open')); });
    header.querySelectorAll('nav a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  }

  var toc = document.querySelector('.toc');
  if (toc) {
    var links = Array.prototype.slice.call(toc.querySelectorAll('a'));
    var heads = links.map(function (a) { return document.getElementById(a.hash.slice(1)); });
    var queued = false;
    var mark = function () {
      queued = false;
      var current = 0;
      heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < 140) current = i; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = heads.length - 1;
      links.forEach(function (a, i) {
        a.classList.toggle('on', i === current);
        if (i === current) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
    };
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
    mark();
  }
})();

// The theme button: one click switches to the other theme for this visit. The page starts on the system's theme and
// nothing is stored. The colours fade over 0.25 s by stepping the theme's variables on <html>; with Reduce Motion the
// switch is instant.
(function () {
  var button = document.querySelector('.theme-btn');
  if (!button) return;
  var root = document.documentElement;
  var light = window.matchMedia('(prefers-color-scheme: light)');
  var dark = window.matchMedia('(prefers-color-scheme: dark)');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var metas = Array.prototype.slice.call(document.querySelectorAll('meta[name="theme-color"]'));
  var bars = { dark: '#101211', light: '#f2f2f7' };
  var VARS = ['--bg', '--cell', '--raise', '--frame', '--text', '--muted', '--accent'];
  var ru = (root.getAttribute('lang') || '').indexOf('ru') === 0;
  var clock = null;
  var looks = function () { return root.getAttribute('data-theme') || (dark.matches ? 'dark' : 'light'); };
  var label = function () {
    var toLight = looks() === 'dark';
    button.setAttribute('aria-label', ru ? (toLight ? 'Светлая тема' : 'Тёмная тема') : (toLight ? 'Switch to light theme' : 'Switch to dark theme'));
  };
  var read = function () {
    var cs = getComputedStyle(root);
    return VARS.map(function (v) {
      var s = cs.getPropertyValue(v).trim();
      var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(s) || /^rgb\((\d+), *(\d+), *(\d+)\)$/.exec(s);
      if (!m) return null;
      return m[0].charAt(0) === '#' ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [+m[1], +m[2], +m[3]];
    });
  };
  var clear = function () {
    VARS.forEach(function (v) { root.style.removeProperty(v); });
    if (!root.getAttribute('style')) root.removeAttribute('style');
    clock = null;
  };
  var paint = function (from, to, k) {
    VARS.forEach(function (v, i) {
      var c = from[i].map(function (x, j) { return Math.round(x + (to[i][j] - x) * k); });
      root.style.setProperty(v, 'rgb(' + c.join(', ') + ')');
    });
  };
  button.addEventListener('click', function () {
    var next = looks() === 'dark' ? 'light' : 'dark';
    var from = read();
    if (clock) clock.cancel();
    clear();
    root.setAttribute('data-theme', next);
    metas.forEach(function (m) { m.setAttribute('content', bars[next]); });
    label();
    var to = read();
    if (still.matches || !root.animate || from.concat(to).indexOf(null) !== -1) return;
    paint(from, to, 0);
    var mine = clock = root.animate([{ '--theme-clock': '0' }, { '--theme-clock': '1' }], { duration: 250, easing: 'ease' });
    var tick = function () {
      if (clock !== mine) return;
      var k = mine.effect.getComputedTiming().progress;
      if (mine.playState === 'finished' || k === null) { clear(); return; }
      paint(from, to, k);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  if (light.addEventListener) light.addEventListener('change', label);
  label();
})();

// Phones: the hero's App Store button docks at the bottom of the screen once it has scrolled away, and leaves again
// where the page's other App Store buttons, the card of the other app or the footer come into view. The dock is a copy
// of the hero's link, so its words and language follow the page; it is inert while hidden.
(function () {
  var hero = document.querySelector('.hero .btn.p');
  if (!hero || !('IntersectionObserver' in window)) return;
  var dock = document.createElement('div');
  dock.className = 'dock';
  dock.setAttribute('inert', '');
  dock.appendChild(hero.cloneNode(true));
  document.body.appendChild(dock);
  var heroGone = false, ends = [];
  var update = function () {
    var on = heroGone && ends.length === 0;
    dock.classList.toggle('on', on);
    if (on) dock.removeAttribute('inert'); else dock.setAttribute('inert', '');
  };
  new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { heroGone = !e.isIntersecting && e.boundingClientRect.top < 0; });
    update();
  }).observe(hero);
  var watch = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var i = ends.indexOf(e.target);
      if (e.isIntersecting && i < 0) ends.push(e.target);
      if (!e.isIntersecting && i >= 0) ends.splice(i, 1);
    });
    update();
  });
  [].slice.call(document.querySelectorAll('main .btn.p, .sibling, footer.site')).forEach(function (el) {
    if (el !== hero) watch.observe(el);
  });
})();

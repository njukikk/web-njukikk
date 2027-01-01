// Interactive three-part composition. Dot size is a Gaussian kernel on Aitchison distance.
(function () {
  var fig = document.getElementById('kn-simplex');
  if (!fig) return;
  var svg = fig.querySelector('svg'), handle = fig.querySelector('.kn-handle');
  var bars = fig.querySelectorAll('.kn-mix span'), V = [[200, 24], [20, 336], [380, 336]], MIN = 0.03, H = 0.62;
  function clr(p) {
    var l = p.map(Math.log), m = (l[0] + l[1] + l[2]) / 3;
    return l.map(function (v) { return v - m; });
  }
  var dots = [].map.call(svg.querySelectorAll('circle'), function (el) {
    return { el: el, z: clr(el.getAttribute('data-p').split(',').map(Number)) };
  });
  var mix = [0.5, 0.3, 0.2];
  function clamp(p) {
    p = p.map(function (v) { return Math.max(MIN, v); });
    var s = p[0] + p[1] + p[2];
    return p.map(function (v) { return v / s; });
  }
  function draw() {
    var z = clr(mix);
    dots.forEach(function (d) {
      var q = 0;
      for (var i = 0; i < 3; i++) q += Math.pow(d.z[i] - z[i], 2);
      d.el.setAttribute('r', (3.6 + 4.6 * Math.exp(-q / (2 * H * H))).toFixed(2));
    });
    var x = 0, y = 0;
    V.forEach(function (v, i) { x += v[0] * mix[i]; y += v[1] * mix[i]; });
    handle.style.left = (x / 4) + '%';
    handle.style.top = ((y + 14) / 400 * svg.getBoundingClientRect().width) + 'px';
    var a = Math.round(mix[0] * 100), b = Math.round(mix[1] * 100), pct = [a, b, 100 - a - b];
    bars.forEach(function (s, i) { s.style.flexGrow = mix[i]; s.textContent = 'ABC'[i] + ' ' + pct[i] + '%'; });
    handle.setAttribute('aria-valuenow', pct[0]);
    handle.setAttribute('aria-valuetext', 'Part A ' + pct[0] + '%, part B ' + pct[1] + '%, part C ' + pct[2] + '%');
  }
  function fromEvent(e) {
    var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 400, y = (e.clientY - r.top) / r.width * 400 - 14;
    var a = (336 - y) / 312, c = (x - 20 - 180 * a) / 360;
    mix = clamp([a, 1 - a - c, c]);
    draw();
  }
  var dragging = false;
  handle.addEventListener('pointerdown', function (e) { dragging = true; handle.setPointerCapture(e.pointerId); });
  handle.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
  ['pointerup', 'pointercancel'].forEach(function (t) { handle.addEventListener(t, function () { dragging = false; }); });
  svg.addEventListener('click', fromEvent);
  handle.addEventListener('keydown', function (e) {
    var s = 0.03, m = { ArrowUp: [s, -s / 2, -s / 2], ArrowDown: [-s, s / 2, s / 2], ArrowLeft: [0, s, -s], ArrowRight: [0, -s, s] }[e.key];
    if (!m) return;
    e.preventDefault();
    mix = clamp(mix.map(function (v, i) { return v + m[i]; }));
    draw();
  });
  window.addEventListener('resize', draw);
  window.addEventListener('load', draw);
  draw();
})();

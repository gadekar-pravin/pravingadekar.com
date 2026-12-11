/* Shared Studio Hub motion: cursor spotlight on the dot grid, the bot mark that
   watches the cursor, tile tilt, and the ping origin. Pages add their own logic.
   A page whose .hub has data-intro="auto" gets its entrance ended here. */
(function () {
  var root = document.querySelector('.hub');
  if (!root) return;
  var bot = root.querySelector('.bot-mark');
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduced = function () { return !!(mq && mq.matches); };
  var paused = function () { return root.classList.contains('motion-paused'); };
  var TILT = 3, raf = 0, pt = null, tiltTile = null;

  function placeBot() {
    if (!bot) return;
    var r = root.getBoundingClientRect(), b = bot.getBoundingClientRect();
    root.style.setProperty('--bx', (b.left - r.left + b.width / 2).toFixed(0) + 'px');
    root.style.setProperty('--by', (b.top - r.top + 10).toFixed(0) + 'px');
    root.style.setProperty('--pace', '1');
    // the running spine stops at the last row's connector
    var spine = root.querySelector('.spine'), rows = root.querySelectorAll('.bento > .row');
    if (spine && rows.length) {
      var last = rows[rows.length - 1];
      spine.style.bottom = Math.max(0, spine.parentNode.clientHeight - last.offsetTop - 30) + 'px';
    }
  }
  function resetTile(tile) {
    if (!tile) return;
    tile.style.setProperty('--rx', '0deg');
    tile.style.setProperty('--ry', '0deg');
  }
  function calm() {
    resetTile(tiltTile); tiltTile = null;
    root.style.setProperty('--spot', '0');
    if (bot) {
      bot.style.setProperty('--ex', '0px');
      bot.style.setProperty('--ey', '0px');
      bot.style.setProperty('--hr', '0deg');
      bot.style.setProperty('--beacon', '#e08a1e');
    }
  }
  function frame() {
    raf = 0;
    var e = pt;
    if (!e || paused() || reduced()) return;
    var r = root.getBoundingClientRect();
    root.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
    root.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
    root.style.setProperty('--spot', '1');
    var target = e.target && e.target.closest ? e.target.closest('.tile') : null;
    if (bot) {
      var br = bot.getBoundingClientRect();
      var dx = e.clientX - (br.left + br.width / 2), dy = e.clientY - (br.top + br.height / 2);
      var dist = Math.sqrt(dx * dx + dy * dy) || 1;
      var k = Math.min(1, dist / 260);
      bot.style.setProperty('--ex', (dx / dist * 2.4 * k).toFixed(2) + 'px');
      bot.style.setProperty('--ey', (dy / dist * 1.6 * k).toFixed(2) + 'px');
      bot.style.setProperty('--hr', (dx / dist * 5 * k).toFixed(2) + 'deg');
      bot.style.setProperty('--beacon', target ? (target.getAttribute('data-accent') || '#e08a1e') : '#e08a1e');
    }
    if (target !== tiltTile) { resetTile(tiltTile); tiltTile = target; }
    if (target && e.pointerType === 'mouse') {
      var tr = target.getBoundingClientRect();
      var px = (e.clientX - tr.left) / tr.width, py = (e.clientY - tr.top) / tr.height;
      target.style.setProperty('--ry', ((px - 0.5) * 2 * TILT).toFixed(2) + 'deg');
      target.style.setProperty('--rx', (-(py - 0.5) * 2 * TILT).toFixed(2) + 'deg');
      target.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
      target.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
    }
  }

  root.addEventListener('pointermove', function (e) {
    pt = e;
    if (!raf) raf = requestAnimationFrame(frame);
  });
  root.addEventListener('pointerleave', calm);
  window.addEventListener('resize', placeBot);
  placeBot();

  if (root.getAttribute('data-intro') === 'auto') {
    if (reduced()) root.classList.remove('intro');
    else setTimeout(function () { root.classList.remove('intro'); }, 2600);
  }

  window.hubCalm = calm;
})();

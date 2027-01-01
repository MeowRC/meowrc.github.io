/* module: compat-detect.js */
/*!
 * compat-detect.js — legacy engine capability probe (v10)
 *
 * Runs synchronously in <head>, before any stylesheet or script. ES3 syntax
 * only, no listeners, no timers, no dependencies.
 *
 * CSS @supports cannot distinguish flex `gap` from grid `gap`: EdgeHTML 18
 * and Chrome 57~83 support Grid (so `@supports not (display:grid)` is false)
 * but ignore `gap` on flex containers. This probe measures an actual two-item
 * flex row and marks the document only when the spacing is missing.
 *
 *   data-no-flex-gap="1"  -> compat-android7.css restores margins
 *
 * Capable engines are completely untouched.
 */
(function (w, d) {
  var r = d.documentElement;
  if (!r || !r.setAttribute || !d.createElement) return;

  try {
    var box = d.createElement('div');
    var a = d.createElement('i');
    var b = d.createElement('i');
    box.style.cssText = 'display:-webkit-box;display:flex;gap:10px;' +
      'position:absolute;left:-9999px;top:0;visibility:hidden';
    a.style.cssText = 'display:block;width:1px;height:1px;font-size:0';
    b.style.cssText = a.style.cssText;
    box.appendChild(a);
    box.appendChild(b);
    r.appendChild(box);
    var measured = b.getBoundingClientRect().left - a.getBoundingClientRect().right;
    r.removeChild(box);
    if (measured < 9) r.setAttribute('data-no-flex-gap', '1');
  } catch (e) {
    /* No layout API at all: assume the oldest path. */
    try { r.setAttribute('data-no-flex-gap', '1'); } catch (e2) {}
  }
})(window, document);
;
/* module: mobile-perf.js */
/*!
 * mobile-perf.js — Android mobile performance profile (v8.7)
 *
 * Runs synchronously in <head>, BEFORE every other script, so the heavy
 * enhancement layers (aesthetic.js, glow-fx.js) can short-circuit on the
 * same marker instead of creating GPU-expensive DOM and listeners first.
 *
 * ES5, zero dependencies, no timers, no listeners. Sets:
 *   data-perf="mobile"       on Android phones/tablets
 *   data-perf-tier="low"     additionally on low-core / low-RAM / slow-net
 *
 * All visual consequences live in assets/mobile-perf.css. Without the marker
 * this script has zero effect, and desktop / iOS / Android TV are untouched.
 */
(function (w, d) {
  var r = d.documentElement;
  if (!r || !r.setAttribute) return;

  var ua = w.navigator.userAgent || '';
  if (!/Android/i.test(ua)) return;

  function mq(query) {
    try { return !!(w.matchMedia && w.matchMedia(query).matches); }
    catch (e) { return false; }
  }

  /* A coarse pointer or a mobile/tablet UA marks a handheld Android device.
     Android TV / desktop builds (fine pointer, no Mobile token) stay full. */
  if (!mq('(pointer: coarse)') && !/Mobile|Tablet|Silk|Kindle/i.test(ua)) return;

  r.setAttribute('data-perf', 'mobile');

  var nav = w.navigator;
  var cores = nav.hardwareConcurrency || 0;
  var mem = nav.deviceMemory || 0;
  var conn = nav.connection || nav.mozConnection || nav.webkitConnection;
  var low = (cores > 0 && cores <= 4) ||
            (mem > 0 && mem <= 3) ||
            (conn && (conn.saveData ||
              /^(slow-2g|2g|3g)$/.test(conn.effectiveType || '')));
  if (low) r.setAttribute('data-perf-tier', 'low');
})(window, document);

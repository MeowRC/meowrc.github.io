/* module: online-compat.js */
/*!
 * online-compat.js — v8.4 Fix
 *
 * Old-engine fallback for every page under /online/.
 * Activated ONLY when <html data-compat="legacy"> is set by the inline
 * capability probe in <head>. Modern browsers do nothing here.
 *
 * Constraints (deliberate, do not "modernise" this file):
 *   - ES3 syntax only. No const/let/arrow/template literal/"use strict" deps.
 *   - No classList, no Array#forEach, no querySelector(All),
 *     no addEventListener, no IntersectionObserver, no CSS variables,
 *     no Promise, no matchMedia, no Date.now(), no localStorage assumption.
 *   - Only getElementById / getElementsByTagName / getAttribute /
 *     setAttribute / className / style / attachEvent-onclick fallbacks.
 *
 * Why it exists: online-base.css hides [data-reveal] with opacity:0 and
 * relies on the enhancement scripts to add .is-in. On old engines those
 * scripts abort on classList / forEach, so the hub cards (the entries to
 * the download / music / game sub-projects) stay invisible forever.
 * This file makes content visible first, then restores basic interactions.
 */
(function (w, d) {
  var r = d.documentElement;

  if (!r.getAttribute || r.getAttribute('data-compat') !== 'legacy') {
    return;
  }

  function hasClass(el, name) {
    if (!el) return false;
    return (' ' + (el.className || '') + ' ').indexOf(' ' + name + ' ') > -1;
  }

  function addClass(el, name) {
    if (!el || hasClass(el, name)) return;
    el.className = el.className ? el.className + ' ' + name : name;
  }

  function removeClass(el, name) {
    if (!el || !hasClass(el, name)) return;
    var c = (' ' + (el.className || '') + ' ').replace(' ' + name + ' ', ' ');
    el.className = c.replace(/^\s+|\s+$/g, '');
  }

  function toggleClass(el, name) {
    if (hasClass(el, name)) {
      removeClass(el, name);
      return false;
    }
    addClass(el, name);
    return true;
  }

  function on(el, type, fn) {
    if (!el) return;
    if (el.addEventListener) el.addEventListener(type, fn, false);
    else if (el.attachEvent) el.attachEvent('on' + type, fn);
    else el['on' + type] = fn;
  }

  function setStyle(el, prop, value) {
    if (!el || !el.style) return;
    try { el.style[prop] = value; } catch (e) {}
  }

  function collect(attr) {
    var nodes = d.getElementsByTagName('*');
    var out = [];
    var i;
    for (i = 0; i < nodes.length; i++) {
      if (nodes[i].getAttribute && nodes[i].getAttribute(attr) !== null) {
        out.push(nodes[i]);
      }
    }
    return out;
  }

  /* 1) Content first: force every reveal element visible.
        Inline styles are a second safety net on top of the CSS override,
        so the entries are visible even if a stylesheet fails to load. */
  function forceVisible() {
    var els = collect('data-reveal');
    var i, el;
    for (i = 0; i < els.length; i++) {
      el = els[i];
      addClass(el, 'is-in');
      addClass(el, 'fx-in');
      setStyle(el, 'opacity', '1');
      setStyle(el, 'visibility', 'visible');
      setStyle(el, 'filter', 'none');
      setStyle(el, 'transform', 'none');
      setStyle(el, 'webkitTransform', 'none');
      setStyle(el, 'msTransform', 'none');
    }

    var heads = d.getElementsByTagName('header');
    for (i = 0; i < heads.length; i++) {
      if (hasClass(heads[i], 'section-head')) {
        addClass(heads[i], 'fx-in');
        setStyle(heads[i], 'opacity', '1');
      }
    }
  }

  /* 3) Expandable download cards (kernel / ROM / ShenEternal lists) */
  function initExpand() {
    var btns = d.getElementsByTagName('button');
    var i, btn, card;
    for (i = 0; i < btns.length; i++) {
      btn = btns[i];
      if (!hasClass(btn, 'dl-expand-head')) continue;
      card = btn.parentNode;
      while (card && card.nodeType === 1 && !hasClass(card, 'dl-card--expand')) {
        card = card.parentNode;
      }
      (function (b, c) {
        if (!c) return;
        on(b, 'click', function () {
          var open = toggleClass(c, 'expanded');
          b.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
      })(btn, card);
    }
  }

  /* 4) Mobile nav */
  function initMenu() {
    var btn = d.getElementById('mobileMenuBtn');
    var list = d.getElementById('navLinks');
    if (!btn || !list) return;
    on(btn, 'click', function () {
      var open = toggleClass(list, 'open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* 5) Back to top */
  function initToTop() {
    var btn = d.getElementById('toTop');
    if (!btn) return;
    on(btn, 'click', function () {
      try { w.scrollTo(0, 0); } catch (e) {
        try { d.body.scrollTop = 0; } catch (e2) {}
      }
    });
  }

  /* 6) Never let the enhancement layer hide content on old engines */
  function stripFx() {
    removeClass(r, 'fx-on');
  }

  function boot() {
    stripFx();
    forceVisible();
    initExpand();
    initMenu();
    initToTop();
  }

  /* defer is ignored by IE8, so this script is placed at the end of <body>.
     Keep the ready fallback anyway for robustness. */
  if (d.body) {
    boot();
  } else if (d.addEventListener) {
    d.addEventListener('DOMContentLoaded', boot, false);
  } else if (d.attachEvent) {
    d.attachEvent('onreadystatechange', function () {
      if (d.readyState === 'complete' || d.readyState === 'interactive') boot();
    });
  } else {
    var prev = w.onload;
    w.onload = function () {
      if (prev) prev();
      boot();
    };
  }
})(window, document);
;
/* module: aesthetic.js */
!function(){"use strict";var e=document,t=e.documentElement;if((t.getAttribute&&(t.getAttribute("data-compat")==="legacy"||t.getAttribute("data-perf")==="mobile"||t.getAttribute("data-ios-tier")==="lite"))||!t.classList||typeof Array.prototype.forEach!=="function"||!window.addEventListener)return;function mq(e){return window.matchMedia&&window.matchMedia(e)?window.matchMedia(e):{matches:!1}}var i=mq("(prefers-reduced-motion: reduce)").matches,n=mq("(pointer: fine)").matches,a=mq("(pointer: coarse)").matches,r=(navigator.hardwareConcurrency||4)<=2,o=a||!n;function $$(t,i){return Array.prototype.slice.call((i||e).querySelectorAll(t))}function make(t,i){var n=e.createElement(t);return i&&(n.className=i),n}function clamp(e,t,i){return e<t?t:e>i?i:e}t.classList.add("fx-on");var s=window.requestAnimationFrame&&window.requestAnimationFrame.bind(window)||function(e){return setTimeout(e,16)},d=[],l=0;function makeSpring(e,t,i,n,a,r){for(var o=e.length,s={v:e.slice(),t:e.slice(),vel:[],eps:"number"==typeof n?function(){for(var e=[],t=0;t<o;t++)e.push(n);return e}():n.slice(),k:t,damp:i,apply:a,onRest:r,active:!1,resting:!1},l=0;l<o;l++)s.vel.push(0);return d.push(s),s}function springTo(e,t){for(var i=0;i<t.length;i++)void 0!==t[i]&&(e.t[i]=t[i]);e.active=!0,e.resting=!1,l||(l=s(springStep))}function springSnap(e,t){for(var i=0;i<t.length;i++)void 0!==t[i]&&(e.t[i]=t[i],e.v[i]=t[i],e.vel[i]=0);e.active=!1,e.apply(e.v)}function springRest(e,t,i){e.onRest=i,e.resting=!0,springTo(e,t)}function springStep(){for(var e=!1,t=0;t<d.length;t++){var i=d[t];if(i.active){for(var n=!1,a=0;a<i.v.length;a++){var r=i.t[a]-i.v[a];Math.abs(r)>i.eps[a]||Math.abs(i.vel[a])>i.eps[a]?(i.vel[a]=(i.vel[a]+r*i.k)*i.damp,i.v[a]+=i.vel[a],n=!0):(i.v[a]=i.t[a],i.vel[a]=0)}i.apply(i.v),n?e=!0:(i.active=!1,i.resting&&(i.resting=!1,i.onRest&&i.onRest()))}}l=e?s(springStep):0}var c=!1,u=[];function revealEl(e){e.classList.add("fx-in"),e.hasAttribute("data-reveal")&&setTimeout(function(){e.classList.add("fx-done")},1500),setTimeout(function(){e.classList.add("fx-settled")},1700)}function openGate(){if(!c){c=!0;for(var e=0;e<u.length;e++)(function(e,t){setTimeout(function(){revealEl(e)},Math.min(75*t,480))})(u[e],e);u.length=0}}function initNavPill(){var t=e.getElementById("navLinks");if(t){var i=make("span","fx-nav-pill");if(i.setAttribute("aria-hidden","true"),t.appendChild(i),t.classList.add("fx-has-pill"),place(),window.addEventListener("resize",place,{passive:!0}),window.addEventListener("scroll",function(){initNavPill._t||(initNavPill._t=setTimeout(function(){initNavPill._t=0,place()},120))},{passive:!0}),"MutationObserver"in window){var n=new MutationObserver(place);$$("a",t).forEach(function(e){n.observe(e,{attributes:!0,attributeFilter:["class"]})})}}function place(){var e=t.querySelector("a.active");if(!e||window.innerWidth<=720)return i.style.opacity="0",void(i.style.height="0");var n=t.getBoundingClientRect(),a=e.getBoundingClientRect();a.width?(i.style.width=a.width+"px",i.style.height=a.height+"px",i.style.transform="translate3d("+(a.left-n.left)+"px,"+(a.top-n.top)+"px,0)",i.style.opacity="1"):i.style.opacity="0"}}!function(){var n=e.documentElement,r=function(){n.classList.toggle("fx-paused",!!e.hidden)};e.addEventListener("visibilitychange",r),r()}();try{!function boot(){!function buildDecor(){if(!i){var t=make("div","fx-aurora");t.setAttribute("aria-hidden","true"),t.appendChild(make("i")),t.appendChild(make("i")),r||t.appendChild(make("i")),e.body.insertBefore(t,e.body.firstChild);var n=make("div","fx-grain");n.setAttribute("aria-hidden","true"),e.body.appendChild(n)}}(),function buildHeroOrb(){if(!i){var t=e.querySelector(".hero")||e.querySelector(".page-hero");if(t){var n=make("div","fx-hero-orb");n.setAttribute("aria-hidden","true"),t.insertBefore(n,t.firstChild)}}}();var t=function buildProgress(){var t=make("div","fx-progress");return t.setAttribute("aria-hidden","true"),e.body.appendChild(t),t}();!function initLoader(){var t=e.getElementById("loader");if(t&&!i){var n=t.querySelector(".loader-logo");n&&n.classList.add("fx-logo");var a=make("div","fx-load-halo"),o=make("div","fx-load-ring"),s=make("div","fx-load-ring-2");a.setAttribute("aria-hidden","true"),o.setAttribute("aria-hidden","true"),s.setAttribute("aria-hidden","true"),t.insertBefore(a,t.firstChild),t.insertBefore(o,t.firstChild),t.insertBefore(s,t.firstChild);var d=make("div","fx-load-dots");d.setAttribute("aria-hidden","true"),d.appendChild(make("i")),d.appendChild(make("i")),d.appendChild(make("i")),t.appendChild(d);var l=["is-out","slide-out"],c=!1,u=null;"MutationObserver"in window&&(u=new MutationObserver(function(){t.isConnected?isOut()&&startExit():startExit()})).observe(t,{attributes:!0,attributeFilter:["class"]});var p=0,f=setInterval(function(){if(p++,!t.isConnected)return startExit(),void openGate();isOut()?startExit():p>100&&(clearInterval(f),openGate())},180)}else openGate();function isOut(){for(var e=0;e<l.length;e++)if(t.classList.contains(l[e]))return!0;return!1}function startExit(){c||(c=!0,f&&clearInterval(f),u&&u.disconnect(),r?openGate():(t.classList.add("fx-out"),setTimeout(openGate,380)))}}(),function initSweep(){i||$$(".card, .dl-card").forEach(function(e){e.setAttribute("data-fx","")})}(),function initTilt(){if(!(i||o||r)){var e=$$(".card, .dl-card");e.length&&e.forEach(function(e){e.setAttribute("data-fx",""),e.setAttribute("data-fx-tilt","");var i=null,n=e.classList.contains("dl-card")?0:-6,a=makeSpring([0,0,50,50,0,1],.14,.7,[.008,.008,.04,.04,.03,4e-4],function(t){e.style.transform="perspective(950px) rotateX("+t[0].toFixed(3)+"deg) rotateY("+t[1].toFixed(3)+"deg) translate3d(0,"+t[4].toFixed(2)+"px,0) scale("+t[5].toFixed(4)+")"},function(){e.classList.remove("fx-tilting"),e.style.transform=""});e.addEventListener("mouseenter",function(){i=e.getBoundingClientRect(),e.classList.add("fx-tilting")}),e.addEventListener("mousemove",function(t){i||(i=e.getBoundingClientRect());var r=clamp((t.clientX-i.left)/i.width,0,1),o=clamp((t.clientY-i.top)/i.height,0,1);springTo(a,[6.4*(.5-o),7.2*(r-.5),100*r,100*o,n,1.014])}),e.addEventListener("mouseleave",function(){i=null,springRest(a,[0,0,50,50,0,1])});var r=[void 0,void 0,void 0,void 0,.3*n,.982],o=[void 0,void 0,void 0,void 0,n,1.014];e.addEventListener("pointerdown",function(){springTo(a,r)}),e.addEventListener("pointerup",function(){springTo(a,o)}),e.addEventListener("pointercancel",function(){springTo(a,o)})})}}(),function initReveal(){var e=$$("[data-reveal]"),t=$$(".section-head");if(e.length||t.length){var n=null,a=0;if(e.forEach(function(e){var t=e.parentNode;t!==n&&(n=t,a=0),e.style.setProperty("--fx-d",Math.min(90*a,450)+"ms"),a++}),i||!("IntersectionObserver"in window))return openGate(),e.forEach(function(e){e.classList.add("fx-in","fx-done")}),void t.forEach(function(e){e.classList.add("fx-in")});var r=new IntersectionObserver(function(e){e.forEach(function(e){if(e.isIntersecting){var t=e.target;r.unobserve(t),c?revealEl(t):u.push(t)}})},{threshold:.12,rootMargin:"0px 0px -8% 0px"});e.forEach(function(e){r.observe(e)}),t.forEach(function(e){r.observe(e)})}}(),function initMagnet(){i||o||($$(".social-link").forEach(function(e){e.classList.add("fx-sheen")}),$$(".dl-btn").forEach(function(e){e.classList.add("fx-sheen")}),$$(".dl-btn").forEach(function(e){e.setAttribute("data-fx-magnet","");var t=null,i=makeSpring([0,0,1],.18,.62,[.02,.02,6e-4],function(t){e.style.transform="translate3d("+t[0].toFixed(2)+"px,"+t[1].toFixed(2)+"px,0) scale("+t[2].toFixed(4)+")"},function(){e.classList.remove("fx-magneting"),e.style.transform=""});e.addEventListener("mouseenter",function(){t=e.getBoundingClientRect(),e.classList.add("fx-magneting")}),e.addEventListener("mousemove",function(n){t||(t=e.getBoundingClientRect());var a=(n.clientX-t.left)/t.width-.5,r=(n.clientY-t.top)/t.height-.5;springTo(i,[13*a,13*r-3,1.035])}),e.addEventListener("mouseleave",function(){t=null,springRest(i,[0,0,1])})}))}(),function initRipple(){i||($$(".social-link, .dl-btn, .icon-btn, .nav-links a").forEach(function(e){e.classList.add("fx-ripple-host")}),e.addEventListener("pointerdown",function(t){for(var i=t.target;i&&i!==e&&(!i.classList||!i.classList.contains("fx-ripple-host"));)i=i.parentNode;if(i&&i!==e){var n=i.getBoundingClientRect(),a=2.4*Math.max(n.width,n.height),r=make("span","fx-ripple");r.setAttribute("aria-hidden","true"),r.style.width=r.style.height=a+"px",r.style.left=t.clientX-n.left+"px",r.style.top=t.clientY-n.top+"px",i.appendChild(r),setTimeout(function(){r.parentNode&&r.parentNode.removeChild(r)},750)}}))}(),function initCursor(){if(!i&&!o&&n){var t=make("div","fx-cursor"),a=make("div","fx-cursor-dot");t.setAttribute("aria-hidden","true"),a.setAttribute("aria-hidden","true"),e.body.appendChild(t),e.body.appendChild(a),t.style.opacity="0",a.style.opacity="0";var r=window.innerWidth/2,s=window.innerHeight/2,d=!1,l=makeSpring([r,s,1],.11,.76,[.25,.25,.0012],function(e){t.style.transform="translate3d("+e[0].toFixed(1)+"px,"+e[1].toFixed(1)+"px,0) scale("+e[2].toFixed(3)+")"});springSnap(l,[r,s,1]),e.addEventListener("mousemove",function(e){a.style.transform="translate3d("+e.clientX+"px,"+e.clientY+"px,0)",springTo(l,[e.clientX,e.clientY]),d||(d=!0,t.style.opacity="",a.style.opacity="")},{passive:!0}),e.addEventListener("pointerdown",function(){springTo(l,[void 0,void 0,.78])}),e.addEventListener("pointerup",function(){springTo(l,[void 0,void 0,1])}),e.addEventListener("mouseover",function(i){for(var n=i.target,a=!1;n&&n!==e;){var r=n.tagName;if("A"===r||"BUTTON"===r){a=!0;break}if(n.classList&&(n.classList.contains("card")||n.classList.contains("dl-card"))){a=!0;break}n=n.parentNode}springTo(l,[void 0,void 0,a?1.6:1]),a?t.classList.add("is-active"):t.classList.remove("is-active")},{passive:!0}),e.addEventListener("mouseleave",function(){t.style.opacity="0",a.style.opacity="0"}),e.addEventListener("mouseenter",function(){t.style.opacity="",a.style.opacity=""})}}(),function initScrollFx(P){var n=e.querySelector(".hero-inner")||e.querySelector(".page-hero-inner"),a=e.querySelector(".hero")||e.querySelector(".page-hero"),r=e.querySelector(".hero-particles"),o=!1,s=!1,d=!i&&a&&n?makeSpring([0],.14,.74,[.04],function(e){var t=e[0],i=a.offsetHeight||1;t>i+160||(n.style.transform="translate3d(0,"+(.2*t).toFixed(2)+"px,0)",n.style.opacity=String(clamp(1-t/i*.8,0,1)),r&&(r.style.transform="translate3d(0,"+(.34*t).toFixed(2)+"px,0)"))}):null,l=P?makeSpring([0],.3,.68,[6e-4],function(e){P.style.transform="scaleX("+e[0].toFixed(4)+")"}):null;function apply(){o=!1;var t=window.pageYOffset||e.documentElement.scrollTop||0,i=e.documentElement.scrollHeight-window.innerHeight,n=i>0?clamp(t/i,0,1):0;P&&P.classList.toggle("is-active",n>5e-4),l&&(s?springTo(l,[n]):springSnap(l,[n])),d?(s?springTo(d,[t]):springSnap(d,[t]),s=!0):s=!0}window.addEventListener("scroll",function(){o||(o=!0,requestAnimationFrame(apply))},{passive:!0}),window.addEventListener("resize",function(){o||(o=!0,requestAnimationFrame(apply))},{passive:!0}),apply()}(t),initNavPill(),function initParticles(){var t=e.querySelector(".hero-particles");if(t&&!i){for(var n=e.createDocumentFragment(),a=r?5:10,o=0;o<a;o++){var s=make("i"),d=(3+7*Math.random()).toFixed(1);s.style.width=d+"px",s.style.height=d+"px",s.style.left=(96*Math.random()).toFixed(2)+"%",s.style.top=(18+76*Math.random()).toFixed(2)+"%",s.style.animationDelay=(10*Math.random()).toFixed(2)+"s",s.style.animationDuration=(9+9*Math.random()).toFixed(2)+"s",n.appendChild(s)}t.appendChild(n)}}()}()}catch(e){openGate(),$$("[data-reveal]").forEach(function(e){e.classList.add("fx-in","fx-done")}),$$(".section-head").forEach(function(e){e.classList.add("fx-in")})}}();
;
/* module: glow-fx.js */
/*!
 * glow-fx.js — v8.5 conditional light effects
 *
 * Decides whether a device may enable assets/glow-fx.css by setting
 * <html data-glow="on">. Without the marker the stylesheet is a no-op, so
 * legacy / low-end / motion-sensitive devices keep the exact v8.4 rendering.
 *
 * ES5 syntax, zero dependencies, no framework. Pointer tracking is done in a
 * single rAF-throttled listener; no scroll/resize loops, no timers.
 */
(function (w, d) {
  var r = d.documentElement;
  if (!r || !r.setAttribute || !r.style || !r.style.setProperty) return;

  /* 1) Never override the v8.4 Fix legacy fallback. */
  if (r.getAttribute('data-compat') === 'legacy') return;

  /* 1a) iOS lite tier (v9) strips every continuous animation; keep it off. */
  if (r.getAttribute('data-ios-tier') === 'lite') return;

  /* 1b) Android mobile uses the reduced rendering budget (v8.7): skip the
         GPU-heavy light layer entirely; mobile-perf.css handles the visuals. */
  if (r.getAttribute('data-perf') === 'mobile') return;

  function mq(query) {
    try { return !!(w.matchMedia && w.matchMedia(query).matches); }
    catch (e) { return false; }
  }

  /* 2) Explicit opt-out (privacy-mode storage failures are ignored). */
  try {
    if (w.localStorage && w.localStorage.getItem('glowFx') === 'off') return;
  } catch (e) {}

  /* 3) Modern capability floor. */
  if (!w.matchMedia || typeof w.requestAnimationFrame !== 'function') return;
  if (!w.CSS || typeof w.CSS.supports !== 'function') return;
  if (!w.CSS.supports('--gx', '0') || !w.CSS.supports('display', 'grid')) return;
  if (!('IntersectionObserver' in w)) return;

  /* 4) Accessibility and data-saver preferences. */
  if (mq('(prefers-reduced-motion: reduce)')) return;
  if (mq('(prefers-reduced-data: reduce)')) return;
  var conn = w.navigator.connection ||
             w.navigator.mozConnection ||
             w.navigator.webkitConnection;
  if (conn && (conn.saveData ||
      /^(slow-2g|2g|3g)$/.test(conn.effectiveType || ''))) return;

  /* 5) Performance floor. Missing signals are not treated as "fast". */
  var cores = w.navigator.hardwareConcurrency || 0;
  var mem = w.navigator.deviceMemory || 0;
  var dpr = w.devicePixelRatio || 1;
  if (cores && cores < 4) return;
  if (mem && mem < 4) return;
  if (dpr > 2.5) return;
  if (!cores && !mem && !mq('(pointer: fine)') && !mq('(min-width: 1024px)')) return;
  if (mq('(pointer: coarse)') && (w.innerWidth || 0) < 768) return;

  /* 6) Activate. */
  r.setAttribute('data-glow', 'on');

  var fine = mq('(pointer: fine)');
  var pending = false;
  var px = 50, py = 22;

  /* Only the page-level pointer glow remains; cards keep their default look. */
  function flush() {
    pending = false;
    r.style.setProperty('--px', px + '%');
    r.style.setProperty('--py', py + '%');
  }

  if (fine && d.addEventListener) {
    d.addEventListener('mousemove', function (e) {
      px = (e.clientX / (w.innerWidth || 1) * 100).toFixed(2);
      py = (e.clientY / (w.innerHeight || 1) * 100).toFixed(2);
      if (!pending) {
        pending = true;
        w.requestAnimationFrame(flush);
      }
    }, { passive: true });
  }

  /* 7) Stop animating while the tab is hidden. */
  if (d.addEventListener) {
    d.addEventListener('visibilitychange', function () {
      if (d.hidden) r.setAttribute('data-glow-paused', '1');
      else r.removeAttribute('data-glow-paused');
    }, false);
  }
})(window, document);

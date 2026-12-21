/* -------------------------------------------------------------------
   The home page, one work at a time.

   Every work is built in the same place as the one before it, out of
   squares cut from its own photograph, and the scroll is what builds
   it. The settings are the ones the bench was left on — they live at
   the top of this file so they can be argued with in one place.

   Nothing here touches the ordinary home page; this is a page of its
   own, linked from nowhere, so the two can be looked at side by side.
   ----------------------------------------------------------------- */
(function () {
  "use strict";

  var LOOK = {
    cols: 2,            // squares across
    span: 0.65,         // how much of a crossing the squares are spread over
    soft: 0.004,        // a single square's own crossing
    order: "scatter",   // which square goes first
    hold: 40,           // vh of scroll a work holds
    width: 72,          // the frame's width, as a share of the page
    vary: 0.425,        // how much a work's size is its own (85% on the bench)
    place: 8,           // vw a work sits from the middle, its own each time
    contain: true       // the whole photograph, never a crop of it
  };

  var DATA = window.SITE_DATA;
  if (!DATA) return;

  var stage = document.getElementById("swap-home");
  if (!stage) return;

  /* Every work that has a photograph, the home page's first and the
     course work after it — the same run the bench shows. */
  function allWorks() {
    var out = [];
    var seen = {};
    function take(w) {
      if (!w || !w.id || seen[w.id] || w.draft) return;
      if (!(w.images && (w.images.medium || w.images.full))) return;
      seen[w.id] = true;
      out.push(w);
    }
    (DATA.works || []).forEach(take);
    function walk(node) {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) return node.forEach(walk);
      if (node.id && node.images) take(node);
      Object.keys(node).forEach(function (k) {
        if (k !== "images" && k !== "gallery") walk(node[k]);
      });
    }
    walk(DATA.studies || {});
    return out;
  }

  var WORKS = allWorks();
  if (!WORKS.length) return;

  function srcOf(work) {
    return (work.images && (work.images.medium || work.images.full)) || "";
  }

  function hrefOf(work) {
    return "project.html?id=" + encodeURIComponent(work.id);
  }

  /* The hero, which shared.js only writes on the ordinary home page. */
  var nameEl = document.querySelector(".hero .name");
  if (nameEl) nameEl.textContent = DATA.person.name + ".";
  var tagEl = document.querySelector(".hero .tagline");
  if (tagEl) tagEl.textContent = DATA.person.tagline;

  /* A number between 0 and 1 that is this work's own and the same on
     every visit, so a work keeps its size and its place in the run. */
  function hash01(id, salt) {
    var n = 0;
    var text = String(id) + "|" + salt;
    for (var i = 0; i < text.length; i++) n = (n * 31 + text.charCodeAt(i)) % 100000;
    var x = Math.sin(n) * 10000;
    return x - Math.floor(x);
  }

  function metricsOf(work) {
    if (!work) return { size: 1, dx: 0, dy: 0 };
    return {
      size: 1 - LOOK.vary * hash01(work.id, "size"),
      dx: (hash01(work.id, "x") * 2 - 1) * LOOK.place,
      dy: (hash01(work.id, "y") * 2 - 1) * LOOK.place * 0.6
    };
  }

  /* The proportion a work was photographed at, read from the picture
     itself: the frame takes it rather than cropping every work to one
     shape. Until it has arrived the frame stands at 3/4. */
  var ARS = {};
  function arOf(work) {
    if (!work) return 0;
    if (ARS[work.id] !== undefined) return ARS[work.id];
    ARS[work.id] = 0;
    var im = new Image();
    im.decoding = "async";
    im.addEventListener("load", function () {
      ARS[work.id] = im.naturalWidth / im.naturalHeight || 0.75;
      index = -1;
      frame();
    });
    im.src = srcOf(work);
    return 0;
  }

  // Which square goes first, scattered but the same scatter every time.
  function delayFor(col, row) {
    var x = Math.sin((col + 1) * 12.9898 + (row + 1) * 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  /* -----------------------------------------------------------------
     The frame: two grids of squares, one for the work standing there
     and one for the work arriving, and under them the photographs
     themselves for the moment the squares are all in place.
     --------------------------------------------------------------- */
  var el = document.createElement("div");
  el.className = "swap-stage";
  var inner = document.createElement("div");
  inner.className = "swap-inner";
  var link = document.createElement("a");
  link.className = "swap-card";
  var visual = document.createElement("div");
  visual.className = "swap-visual";
  var under = document.createElement("div");
  under.className = "swap-tiles is-under";
  var over = document.createElement("div");
  over.className = "swap-tiles is-over";
  visual.appendChild(under);
  visual.appendChild(over);
  link.appendChild(visual);

  var meta = document.createElement("div");
  meta.className = "swap-meta";
  function metaLine(cls) {
    var line = document.createElement("div");
    line.className = "swap-line " + cls;
    var title = document.createElement("span");
    title.className = "swap-title";
    var tags = document.createElement("span");
    tags.className = "swap-tags";
    line.appendChild(title);
    line.appendChild(tags);
    meta.appendChild(line);
    return { title: title, tags: tags };
  }
  var lineA = metaLine("is-under");
  var lineB = metaLine("is-over");
  link.appendChild(meta);

  inner.appendChild(link);
  el.appendChild(inner);
  stage.appendChild(el);

  var steps = Math.max(1, WORKS.length - 1);
  el.style.setProperty("--steps", steps);
  el.style.setProperty("--hold", LOOK.hold + "vh");
  visual.style.setProperty("--cols", LOOK.cols);
  visual.style.setProperty("--spread", Math.max(0, LOOK.span - LOOK.soft));
  visual.style.setProperty("--soft", LOOK.soft);
  link.style.width = "calc(" + LOOK.width + "% * var(--size, 1))";
  if (LOOK.contain) visual.dataset.fit = "contain";

  var rows = 0;
  function fill(layer, count) {
    layer.textContent = "";
    var frag = document.createDocumentFragment();
    for (var row = 0; row < count; row++) {
      for (var col = 0; col < LOOK.cols; col++) {
        var cell = document.createElement("i");
        cell.style.setProperty("--col", col);
        cell.style.setProperty("--row", row);
        cell.style.setProperty("--d", delayFor(col, row).toFixed(4));
        var img = document.createElement("img");
        img.alt = "";
        img.decoding = "async";
        cell.appendChild(img);
        frag.appendChild(cell);
      }
    }
    layer.appendChild(frag);
  }

  function setRows(count) {
    if (count === rows) return;
    rows = count;
    visual.style.setProperty("--rows", count);
    fill(under, count);
    fill(over, count);
  }
  setRows(Math.max(1, Math.round(LOOK.cols / 0.75)));

  var index = -1;
  function showPair(i) {
    if (index === i) return;
    index = i;
    var cur = WORKS[i];
    var next = WORKS[i + 1] || null;

    var want = Math.max(1, Math.round(LOOK.cols / (arOf(cur) || 0.75)));
    setRows(want);

    function paint(layer, work) {
      var src = work ? srcOf(work) : "";
      var cells = layer.children;
      for (var k = 0; k < cells.length; k++) {
        var img = cells[k].firstChild;
        if (img.getAttribute("src") !== src) img.setAttribute("src", src);
      }
      layer.style.visibility = work ? "" : "hidden";
    }
    paint(under, cur);
    paint(over, next);

    function say(line, work) {
      line.title.textContent = work ? work.title : "";
      line.tags.textContent = work
        ? (work.year || "") + (work.category ? " · " + work.category : "") : "";
    }
    say(lineA, cur);
    say(lineB, next);
  }

  /* The frame is a link, and halfway through a crossing it stops
     leading to the work leaving and starts leading to the one
     arriving — the same moment the title changes over. */
  var leadsTo = null;
  function leadTo(work) {
    if (!work || work === leadsTo) return;
    leadsTo = work;
    link.href = hrefOf(work);
    link.setAttribute("aria-label", work.title + ", " + (work.year || ""));
  }

  var at = { t: -1, size: 0, dx: 0, dy: 0, ar: 0 };

  function frame() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var r = el.getBoundingClientRect();
    var travel = r.height - vh;
    if (travel <= 0) return;

    var u = -r.top / travel;
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    var x = u * steps;
    var i = Math.min(steps - 1, Math.floor(x));
    var t = x - i;
    if (u >= 1) { i = steps; t = 0; }

    showPair(i);
    leadTo(t > 0.5 ? (WORKS[i + 1] || WORKS[i]) : WORKS[i]);

    // Proportion, size and place all travel across the crossing, so the
    // work arriving settles into its own rather than snapping to it.
    var a0 = arOf(WORKS[i]) || 0.75;
    var a1 = arOf(WORKS[i + 1]) || a0;
    var ar = a0 + (a1 - a0) * t;
    var m0 = metricsOf(WORKS[i]);
    var m1 = WORKS[i + 1] ? metricsOf(WORKS[i + 1]) : m0;
    var size = m0.size + (m1.size - m0.size) * t;
    var dx = m0.dx + (m1.dx - m0.dx) * t;
    var dy = m0.dy + (m1.dy - m0.dy) * t;

    if (Math.abs(ar - at.ar) > 0.0008) {
      at.ar = ar;
      visual.style.setProperty("--ar", ar.toFixed(4));
      link.style.setProperty("--arn", ar.toFixed(4));
    }
    if (Math.abs(size - at.size) > 0.002 ||
        Math.abs(dx - at.dx) > 0.02 || Math.abs(dy - at.dy) > 0.02) {
      at.size = size; at.dx = dx; at.dy = dy;
      link.style.setProperty("--size", size.toFixed(3));
      link.style.setProperty("--dx", dx.toFixed(2));
      link.style.setProperty("--dy", dy.toFixed(2));
    }
    var q = Math.round(t * 1000) / 1000;
    if (q !== at.t) {
      at.t = q;
      link.style.setProperty("--t", q);
    }
  }

  var queued = false;
  function queue() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(function () { queued = false; frame(); });
  }

  /* A reader who has asked for less movement gets the works as they
     are: whole photographs, one after another, nothing built. */
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  if (still && still.matches) {
    document.body.dataset.view = "plain";
    stage.textContent = "";
    WORKS.forEach(function (work) {
      var a = document.createElement("a");
      a.className = "swap-plain-entry";
      a.href = hrefOf(work);
      var img = document.createElement("img");
      img.src = srcOf(work);
      img.alt = work.title;
      img.loading = "lazy";
      var cap = document.createElement("span");
      cap.textContent = work.title + " · " + (work.year || "");
      a.appendChild(img);
      a.appendChild(cap);
      stage.appendChild(a);
    });
    return;
  }

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  frame();
})();

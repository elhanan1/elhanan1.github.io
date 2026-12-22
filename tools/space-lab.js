/* -------------------------------------------------------------------
   How far the frame of works sits below the logo.

   The real home page runs in a frame here and the knobs write custom
   properties straight into it, so what is being judged is the page
   itself rather than a drawing of it. The readout prints the :root
   block that would make the choice permanent in style.css.
   ----------------------------------------------------------------- */
(function () {
  "use strict";

  var SPEC = [
    {
      group: "המרחק מהלוגו", fields: [
        { id: "herotop", type: "range", label: "מעל השם", value: 128, min: 0, max: 220, step: 4, unit: "px",
          css: "--hero-top" },
        { id: "heromin", type: "range", label: "גובה אזור השם", value: 0, min: 0, max: 100, step: 1, unit: "vh",
          css: "--hero-min" },
        { id: "herogap", type: "range", label: "מתחת לשם, עד המסגרת", value: 128, min: -320, max: 220, step: 4, unit: "px",
          css: "--hero-gap" },
        { id: "rise", type: "range", label: "כמה המסגרת עולה במסך", value: 0, min: 0, max: 40, step: 1, unit: "vh",
          css: "--stage-rise" }
      ]
    },
    {
      group: "החלון", fields: [
        { id: "view", type: "select", label: "רוחב", value: "1280", options: [
          ["1280", "מחשב · 1280"], ["1024", "טאבלט · 1024"], ["390", "טלפון · 390"]
        ] },
        { id: "tall", type: "range", label: "גובה החלון", value: 760, min: 420, max: 1000, step: 20, unit: "px" }
      ]
    }
  ];

  var V = {};
  SPEC.forEach(function (g) { g.fields.forEach(function (f) { V[f.id] = f.value; }); });

  var STORE = "space-lab-v1";
  try {
    var saved = JSON.parse(localStorage.getItem(STORE) || "null");
    if (saved) Object.keys(V).forEach(function (k) {
      if (saved[k] !== undefined) V[k] = saved[k];
    });
  } catch (e) {}

  function remember() {
    try { localStorage.setItem(STORE, JSON.stringify(V)); } catch (e) {}
  }

  var panel = document.getElementById("panel");
  var body = document.getElementById("panel-body");
  var toggle = document.getElementById("panel-toggle");
  var frame = document.getElementById("frame");
  var site = document.getElementById("site");

  function field(f) {
    var wrap = document.createElement("label");
    wrap.className = "lab-field";
    var label = document.createElement("span");
    label.className = "lab-label";
    var text = document.createElement("span");
    text.textContent = f.label;
    label.appendChild(text);

    var out = null;
    if (f.type === "range") {
      out = document.createElement("span");
      out.className = "lab-value";
      label.appendChild(out);
    }
    wrap.appendChild(label);

    var input;
    if (f.type === "select") {
      input = document.createElement("select");
      f.options.forEach(function (pair) {
        var opt = document.createElement("option");
        opt.value = pair[0];
        opt.textContent = pair[1];
        input.appendChild(opt);
      });
      input.value = V[f.id];
      input.addEventListener("change", function () {
        V[f.id] = input.value; remember(); apply();
      });
    } else {
      input = document.createElement("input");
      input.type = "range";
      input.min = f.min; input.max = f.max; input.step = f.step;
      input.value = V[f.id];
      var show = function () { out.textContent = V[f.id] + (f.unit || ""); };
      show();
      input.addEventListener("input", function () {
        V[f.id] = +input.value; show(); remember(); apply();
      });
    }
    wrap.appendChild(input);
    return wrap;
  }

  SPEC.forEach(function (g) {
    var set = document.createElement("fieldset");
    set.className = "lab-group";
    var legend = document.createElement("legend");
    legend.textContent = g.group;
    set.appendChild(legend);
    g.fields.forEach(function (f) { set.appendChild(field(f)); });
    body.appendChild(set);
  });

  /* Jumping the page inside the frame to the two places worth judging:
     the top, where the name stands under the logo, and the first work
     standing finished. */
  var jumps = document.createElement("div");
  jumps.className = "lab-actions";
  [["לראש העמוד", 0], ["לעבודה הראשונה", 1]].forEach(function (pair) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = pair[0];
    btn.addEventListener("click", function () {
      var doc = reach();
      if (!doc) return;
      if (!pair[1]) { doc.defaultView.scrollTo(0, 0); return; }
      var stage = doc.querySelector(".swap-stage");
      if (stage) doc.defaultView.scrollTo(0, stage.getBoundingClientRect().top + doc.defaultView.scrollY);
    });
    jumps.appendChild(btn);
  });
  body.appendChild(jumps);

  var readout = document.createElement("pre");
  readout.className = "lab-readout";
  body.appendChild(readout);

  var actions = document.createElement("div");
  actions.className = "lab-actions";
  var copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.textContent = "העתק";
  var resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.textContent = "איפוס";
  actions.appendChild(copyBtn);
  actions.appendChild(resetBtn);
  body.appendChild(actions);

  copyBtn.addEventListener("click", function () {
    var done = function () {
      copyBtn.textContent = "הועתק";
      setTimeout(function () { copyBtn.textContent = "העתק"; }, 1200);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(readout.textContent).then(done, done);
    else done();
  });

  resetBtn.addEventListener("click", function () {
    SPEC.forEach(function (g) { g.fields.forEach(function (f) { V[f.id] = f.value; }); });
    remember();
    window.location.reload();
  });

  toggle.addEventListener("click", function () {
    var open = panel.dataset.open !== "false";
    panel.dataset.open = open ? "false" : "true";
    toggle.setAttribute("aria-expanded", open ? "false" : "true");
  });
  panel.dataset.open = window.innerWidth >= 960 ? "true" : "false";
  toggle.setAttribute("aria-expanded", panel.dataset.open);

  /* The frame's own document, when it is there and ours to touch. */
  function reach() {
    try {
      var doc = site.contentDocument;
      return doc && doc.documentElement ? doc : null;
    } catch (e) { return null; }
  }

  function rule() {
    return ":root {\n"
      + "  --hero-top: " + V.herotop + "px;\n"
      + "  --hero-min: " + V.heromin + "vh;\n"
      + "  --hero-gap: " + V.herogap + "px;\n"
      + "  --stage-rise: " + V.rise + "vh;\n"
      + "}";
  }

  /* Written as a stylesheet of the frame's own rather than as inline
     style, so a page the frame walks to — a work, and back — picks the
     numbers up again on arrival. */
  function paint() {
    var doc = reach();
    if (!doc) return;
    var tag = doc.getElementById("space-lab-vars");
    if (!tag) {
      tag = doc.createElement("style");
      tag.id = "space-lab-vars";
      doc.head.appendChild(tag);
    }
    tag.textContent = rule();
  }

  site.addEventListener("load", paint);

  /* The page is asked for afresh every time the bench opens. Without
     this the browser serves the copy it already has — stylesheet and
     all — and the knobs write variables into a page whose CSS has
     never heard of them, which looks exactly like a bench that does
     nothing. */
  site.src = "../index.html?lab=" + Date.now();

  function apply() {
    frame.style.setProperty("--view-w", V.view + "px");
    frame.style.setProperty("--view-h", V.tall + "px");
    paint();
    readout.textContent = rule();
  }

  apply();
  paint();
})();

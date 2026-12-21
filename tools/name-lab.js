/* -------------------------------------------------------------------
   The name, tried on.

   One name, one set of knobs, and a readout of the CSS they come to.
   The faces are fetched as they are asked for rather than all at once:
   a bench that pulls twenty webfonts on load spends its first seconds
   showing you a fallback.

   Nothing here is part of the site. What it is for is deciding what
   goes into style.css, which is why the readout prints exactly the
   rule that would.
   ----------------------------------------------------------------- */
(function () {
  "use strict";

  var DATA = window.SITE_DATA || {};
  var PERSON = DATA.person || { name: "elhanan itzkovich", tagline: "" };

  /* The faces worth a look, each with the stack it needs behind it.
     Grouped the way a type specimen is: what the site has now, then
     the grotesques, the geometrics, the serifs and the odd ones. */
  var FONTS = [
    { id: "Spline Sans Mono", kind: "של האתר · מונו", stack: "'Spline Sans Mono', ui-monospace, monospace" },
    { id: "IBM Plex Mono", kind: "מונו", stack: "'IBM Plex Mono', ui-monospace, monospace" },
    { id: "JetBrains Mono", kind: "מונו", stack: "'JetBrains Mono', ui-monospace, monospace" },
    { id: "Inter", kind: "גרוטסק", stack: "'Inter', system-ui, sans-serif" },
    { id: "Archivo", kind: "גרוטסק", stack: "'Archivo', system-ui, sans-serif" },
    { id: "Work Sans", kind: "גרוטסק", stack: "'Work Sans', system-ui, sans-serif" },
    { id: "Libre Franklin", kind: "גרוטסק", stack: "'Libre Franklin', system-ui, sans-serif" },
    { id: "Space Grotesk", kind: "גרוטסק חריג", stack: "'Space Grotesk', system-ui, sans-serif" },
    { id: "DM Sans", kind: "גיאומטרי", stack: "'DM Sans', system-ui, sans-serif" },
    { id: "Syne", kind: "תצוגה", stack: "'Syne', system-ui, sans-serif" },
    { id: "Unbounded", kind: "תצוגה", stack: "'Unbounded', system-ui, sans-serif" },
    { id: "Anton", kind: "תצוגה כבדה", stack: "'Anton', system-ui, sans-serif" },
    { id: "Oswald", kind: "צר", stack: "'Oswald', system-ui, sans-serif" },
    { id: "Instrument Serif", kind: "סריף", stack: "'Instrument Serif', Georgia, serif" },
    { id: "Fraunces", kind: "סריף", stack: "'Fraunces', Georgia, serif" },
    { id: "Playfair Display", kind: "סריף ניגודי", stack: "'Playfair Display', Georgia, serif" },
    { id: "Bodoni Moda", kind: "סריף ניגודי", stack: "'Bodoni Moda', Georgia, serif" },
    { id: "Cormorant Garamond", kind: "סריף ישן", stack: "'Cormorant Garamond', Georgia, serif" }
  ];

  // Already on the page from the document's own <link>.
  var LOADED = { "Spline Sans Mono": true, "Heebo": true };

  /* One face, fetched the moment something asks to be set in it. Every
     weight the bench can ask for, since the weight is a knob here. */
  function ensureFont(id) {
    if (LOADED[id]) return;
    LOADED[id] = true;
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family="
      + id.replace(/ /g, "+") + ":wght@300;400;500;600;700;800;900&display=swap";
    document.head.appendChild(link);
  }

  var SPEC = [
    {
      group: "מה מוצג", fields: [
        { id: "mode", type: "select", label: "תצוגה", value: "one", options: [
          ["one", "שם אחד, גדול"],
          ["all", "כל הפונטים, זה מתחת לזה"]
        ] },
        { id: "font", type: "select", label: "פונט", value: "Spline Sans Mono",
          options: FONTS.map(function (f) { return [f.id, f.id + " · " + f.kind]; }) },
        { id: "theme", type: "select", label: "רקע", value: "light", options: [
          ["light", "בהיר"], ["dark", "כהה"]
        ] },
        { id: "tagline", type: "toggle", label: "להראות את שורת התיאור", value: true }
      ]
    },
    {
      group: "האותיות", fields: [
        { id: "letters", type: "select", label: "אותיות", value: "lowercase", options: [
          ["lowercase", "קטנות"], ["uppercase", "גדולות"],
          ["capitalize", "ראשונה גדולה"], ["none", "כפי שנכתב"]
        ] },
        { id: "weight", type: "range", label: "משקל", value: 700, min: 300, max: 900, step: 100 },
        { id: "size", type: "range", label: "גודל", value: 100, min: 40, max: 160, step: 2, unit: "%" },
        { id: "tracking", type: "range", label: "מרווח בין אותיות", value: -85, min: -140, max: 60, step: 5, unit: "/1000em" },
        { id: "leading", type: "range", label: "מרווח בין שורות", value: 98, min: 70, max: 160, step: 2, unit: "%" },
        { id: "italic", type: "toggle", label: "נטוי", value: false }
      ]
    },
    {
      group: "הסידור", fields: [
        { id: "lines", type: "select", label: "שבירת שורה", value: "flow", options: [
          ["flow", "כמו שיוצא"], ["one", "הכל בשורה אחת"],
          ["stack", "שם פרטי ומשפחה זה מתחת לזה"]
        ] },
        { id: "align", type: "select", label: "יישור", value: "start", options: [
          ["start", "לצד ההתחלה"], ["center", "למרכז"], ["end", "לצד הסוף"]
        ] },
        { id: "dot", type: "toggle", label: "נקודה בסוף", value: true },
        { id: "accent", type: "toggle", label: "הנקודה בצבע", value: true }
      ]
    }
  ];

  var V = {};
  SPEC.forEach(function (g) {
    g.fields.forEach(function (f) { V[f.id] = f.value; });
  });

  var STORE = "name-lab-v1";
  try {
    var saved = JSON.parse(localStorage.getItem(STORE) || "null");
    if (saved) Object.keys(V).forEach(function (k) {
      if (saved[k] !== undefined) V[k] = saved[k];
    });
  } catch (e) { /* a bench with no memory is still a bench */ }

  function remember() {
    try { localStorage.setItem(STORE, JSON.stringify(V)); } catch (e) {}
  }

  function stackOf(id) {
    var found = FONTS.filter(function (f) { return f.id === id; })[0];
    return found ? found.stack : FONTS[0].stack;
  }

  /* -------------------------------------------------------------------
     The panel
     ----------------------------------------------------------------- */
  var panel = document.getElementById("panel");
  var body = document.getElementById("panel-body");
  var toggle = document.getElementById("panel-toggle");

  function field(f) {
    var wrap = document.createElement("label");
    wrap.className = "lab-field" + (f.type === "toggle" ? " is-toggle" : "");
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
        V[f.id] = input.value;
        remember();
        apply();
      });
    } else if (f.type === "toggle") {
      input = document.createElement("input");
      input.type = "checkbox";
      input.checked = !!V[f.id];
      input.addEventListener("change", function () {
        V[f.id] = input.checked;
        remember();
        apply();
      });
    } else {
      input = document.createElement("input");
      input.type = "range";
      input.min = f.min;
      input.max = f.max;
      input.step = f.step;
      input.value = V[f.id];
      var show = function () {
        out.textContent = V[f.id] + (f.unit || "");
      };
      show();
      input.addEventListener("input", function () {
        V[f.id] = +input.value;
        show();
        remember();
        apply();
      });
    }

    if (f.type === "toggle") wrap.insertBefore(input, wrap.firstChild);
    else wrap.appendChild(input);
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
    SPEC.forEach(function (g) {
      g.fields.forEach(function (f) { V[f.id] = f.value; });
    });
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

  /* -------------------------------------------------------------------
     The name itself
     ----------------------------------------------------------------- */
  var stage = document.getElementById("stage");

  /* The name, word by word, so a line can only break between words and
     never inside one — and with the last letter in a box of its own,
     since the full stop after it is the one coloured thing on the site
     and the bench has to be able to show it. */
  function writeName(el, text, dot) {
    el.textContent = "";
    var words = text.split(" ");
    words.forEach(function (word, w) {
      var wordEl = document.createElement("span");
      wordEl.className = "name-word";
      wordEl.textContent = word;
      el.appendChild(wordEl);
      if (w < words.length - 1) {
        var space = document.createElement("span");
        space.className = "name-space";
        space.textContent = " ";
        el.appendChild(space);
      }
    });
    if (dot) {
      var stop = document.createElement("span");
      stop.className = "name-stop";
      stop.textContent = ".";
      el.appendChild(stop);
    }
  }

  function dressName(el, fontId) {
    ensureFont(fontId);
    el.style.fontFamily = stackOf(fontId);
    el.style.fontWeight = V.weight;
    el.style.fontStyle = V.italic ? "italic" : "normal";
    el.style.letterSpacing = (V.tracking / 1000).toFixed(3) + "em";
    el.style.lineHeight = (V.leading / 100).toFixed(2);
    el.style.textTransform = V.letters === "none" ? "none" : V.letters;
    el.style.textAlign = V.align;
    el.dataset.lines = V.lines;
    el.dataset.accent = V.accent ? "true" : "false";
  }

  function buildOne() {
    stage.textContent = "";
    var hero = document.createElement("div");
    hero.className = "name-hero";

    var name = document.createElement("h2");
    name.className = "name-line";
    name.style.fontSize = "calc(" + (V.size / 100).toFixed(2)
      + " * clamp(2.8rem, 10vw, 7rem))";
    writeName(name, PERSON.name, V.dot);
    dressName(name, V.font);
    hero.appendChild(name);

    if (V.tagline && PERSON.tagline) {
      var tag = document.createElement("p");
      tag.className = "name-tagline";
      tag.textContent = PERSON.tagline;
      tag.style.textAlign = V.align;
      hero.appendChild(tag);
    }
    stage.appendChild(hero);
  }

  /* Every face at once, one line each, at a size where a line is a
     line rather than a headline: this is the view for choosing, and
     the one above is the view for settling. */
  function buildAll() {
    stage.textContent = "";
    var list = document.createElement("div");
    list.className = "name-list";
    FONTS.forEach(function (f) {
      var row = document.createElement("button");
      row.type = "button";
      row.className = "name-row";
      row.dataset.on = f.id === V.font ? "true" : "false";

      var label = document.createElement("span");
      label.className = "name-rowlabel";
      label.textContent = f.id + " · " + f.kind;

      var line = document.createElement("span");
      line.className = "name-line is-row";
      writeName(line, PERSON.name, V.dot);
      dressName(line, f.id);

      row.appendChild(label);
      row.appendChild(line);
      // Picking one here is picking it for the big view.
      row.addEventListener("click", function () {
        V.font = f.id;
        V.mode = "one";
        remember();
        window.location.reload();
      });
      list.appendChild(row);
    });
    stage.appendChild(list);
  }

  /* What would go into style.css, written the way it is written there:
     this is the whole point of the bench. */
  function describe() {
    var lines = [];
    lines.push("/* the name, in the hero */");
    lines.push(".hero .name {");
    lines.push("  font-family: " + stackOf(V.font) + ";");
    lines.push("  font-weight: " + V.weight + ";");
    if (V.italic) lines.push("  font-style: italic;");
    lines.push("  font-size: " + (V.size === 100
      ? "clamp(2.8rem, 10vw, 7rem)"
      : "calc(" + (V.size / 100).toFixed(2) + " * clamp(2.8rem, 10vw, 7rem))") + ";");
    lines.push("  letter-spacing: " + (V.tracking / 1000).toFixed(3) + "em;");
    lines.push("  line-height: " + (V.leading / 100).toFixed(2) + ";");
    lines.push("  text-transform: " + (V.letters === "none" ? "none" : V.letters) + ";");
    if (V.align !== "start") lines.push("  text-align: " + V.align + ";");
    lines.push("}");
    lines.push("");
    if (V.font !== "Spline Sans Mono") {
      lines.push("<!-- and the face itself, in the <head> of the page that shows the name -->");
      lines.push('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family='
        + V.font.replace(/ /g, "+") + ":wght@" + V.weight + '&display=swap" />');
      lines.push("");
    }
    lines.push("// the full stop: " + (V.dot ? "on" : "off")
      + (V.dot ? ", " + (V.accent ? "in --accent" : "in the page's ink") : ""));
    readout.textContent = lines.join("\n");
  }

  function apply() {
    document.body.dataset.theme = V.theme;
    document.documentElement.dataset.theme = V.theme;
    if (V.mode === "all") buildAll();
    else buildOne();
    describe();
  }

  apply();
})();

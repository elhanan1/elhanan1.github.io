/**
 * The preview lab.
 *
 * A bench for the one open question in the feed: a card is a photograph
 * with a drawn line over it, and some works don't want the line. So here
 * are seven other ways the photograph can arrive, each with its own
 * knobs, over the real works out of data/works.js.
 *
 * How it works, in one paragraph: every card is given a single number,
 * `--p`, its progress through the window, written once a frame. Every
 * treatment is CSS off that number — opacity, a mask position, a blur
 * radius — so a card cut into two hundred squares still costs one
 * property write per frame. Nothing here is imported by the site; when
 * a treatment is chosen, what moves across is the handful of rules the
 * readout prints.
 */
(function () {
  "use strict";

  var DATA = window.SITE_DATA;
  if (!DATA) {
    document.getElementById("feed").textContent =
      "data/works.js לא נטען. פתח את העמוד דרך שרת " +
      "(python3 -m http.server) ולא ישירות מהדיסק.";
    return;
  }

  /* Every photograph in data/works.js is named from the site's own root,
     and this bench lives a folder down. */
  var BASE = "../";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -------------------------------------------------------------------
     The works, flattened: the front page's own, then everything hanging
     off the degree, so a course photograph with no line for it can be
     tried here too — those are the cards the question is really about.
     ----------------------------------------------------------------- */
  function allWorks() {
    var out = [];
    var seen = {};
    function take(w) {
      if (!w || !w.id || seen[w.id]) return;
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
    walk(DATA.studies || DATA.degree || DATA.courses || {});
    return out;
  }

  var WORKS = allWorks();
  if (!WORKS.length) return;

  /* -------------------------------------------------------------------
     The treatments. `note` is what shows above each specimen in compare
     mode, so the thing you are looking at says what it is.
     ----------------------------------------------------------------- */
  var TREATMENTS = [
    ["tiles",   "ריבועים", "ריבועים חתוכים מהתמונה, מגיעים בלי סדר"],
    ["dim",     "חשיפה",   "התמונה כולה, בעוצמה שאתה קובע"],
    ["mask",    "מסכה",    "וילון שנמשך בגלילה"],
    ["clean",   "נקי",     "תמונה וטיפוגרפיה, כלום מעבר"],
    ["sharpen", "חידוד",   "רכה ואפורה בכניסה, עצמה באמצע"],
    ["slits",   "תריס",    "רצועות שנפתחות אחת-אחת"],
    ["window",  "צוהר",    "פתח אחד שנוסע על פני התמונה"]
  ];

  /* -------------------------------------------------------------------
     Controls. One spec; the panel, the storage and the readout are all
     built off it, so another knob is a line here and a rule in lab.css.
     ----------------------------------------------------------------- */
  var SPEC = [
    {
      group: "השולחן", always: true, fields: [
        { id: "mode", type: "select", label: "מה מוצג", value: "compare", options: [
          ["compare", "עבודה אחת · כל התצוגות"],
          ["feed", "כל העבודות · תצוגה אחת"],
          ["swap", "החלפה במקום · עבודה נבנית על הקודמת"]
        ] },
        { id: "work", type: "select", label: "עבודה", value: WORKS[0].id,
          options: WORKS.map(function (w) { return [w.id, w.title]; }) },
        { id: "treatment", type: "select", label: "תצוגה", value: "tiles",
          options: TREATMENTS.map(function (t) { return [t[0], t[1]]; }) },
        { id: "width", type: "range", label: "רוחב הכרטיס", value: 72, min: 30, max: 100, step: 1, unit: "%" },
        { id: "sketch", type: "toggle", label: "לצייר את הקו מעל", value: false },
        { id: "sizes", type: "select", label: "גודל הכרטיסים", value: "same", options: [
          ["same", "אחיד — כולם באותו רוחב"],
          ["random", "רנדומלי — לכל עבודה גודל משלה"]
        ] },
        { id: "sizespread", type: "range", label: "כמה הגדלים נבדלים", value: 50, min: 0, max: 100, step: 5, unit: "%" },
        { id: "align", type: "select", label: "איפה הם יושבים", value: "start", options: [
          ["start", "צמודים לצד אחד"], ["alternate", "לסירוגין"],
          ["random", "רנדומלי"], ["scatter", "מפוזרים על פני הרוחב"],
          ["centre", "במרכז"]
        ] },
        { id: "drift", type: "select", label: "זזים בגלילה", value: "none", options: [
          ["none", "לא זזים"], ["vertical", "למעלה / למטה"],
          ["side", "ימינה / שמאלה"], ["both", "לכל כיוון"]
        ] },
        { id: "driftamt", type: "range", label: "כמה הם זזים", value: 60, min: 0, max: 240, step: 10, unit: "px" }
      ]
    },
    {
      group: "גלילה", always: true, fields: [
        { id: "cycle", type: "select", label: "במעבר על המסך", value: "bounce", options: [
          ["bounce", "מגיעה ואז נעלמת"],
          ["hold", "מגיעה ונשארת"]
        ] },
        { id: "curve", type: "select", label: "עקומה", value: "ease", options: [
          ["linear", "אחידה"], ["ease", "מרוככת"], ["late", "מאוחרת ומהירה"]
        ] },
        { id: "reach", type: "range", label: "על פני כמה מסך", value: 70, min: 25, max: 150, step: 5, unit: "%" }
      ]
    },
    {
      group: "ריבועים", owner: ["tiles"], fields: [
        { id: "cols", type: "range", label: "ריבועים לרוחב", value: 8, min: 2, max: 24, step: 1 },
        { id: "order", type: "select", label: "סדר", value: "scatter", options: [
          ["scatter", "מפוזר"], ["centre", "מהמרכז החוצה"],
          ["rows", "שורה אחר שורה"], ["cols", "עמודה אחר עמודה"],
          ["diagonal", "באלכסון"], ["edges", "מהקצוות פנימה"]
        ] },
        { id: "span", type: "range", label: "נמרח על פני הגלילה", value: 35, min: 5, max: 100, step: 5, unit: "%" },
        { id: "gap", type: "range", label: "קו שיער ביניהם", value: 0, min: 0, max: 6, step: 1, unit: "px" },
        { id: "tilesoft", type: "range", label: "רכות של ריבוע בודד", value: 100, min: 0, max: 100, step: 5, unit: "%" },
        { id: "grow", type: "toggle", label: "לגדול לתוך המקום", value: true },
        { id: "tint", type: "select", label: "צבע", value: "none", options: [
          ["none", "בלי צבע"],
          ["flash", "הבזק צבע ואז התמונה"],
          ["solid", "חלק מהריבועים נשארים צבע"],
          ["blocks", "הכל צבע, בלי תמונה"]
        ] },
        { id: "palette", type: "select", label: "פלטה", value: "pop", options: [
          ["pop", "פופ"], ["site", "של האתר"], ["paper", "נייר"],
          ["mono", "שחור־לבן"], ["mine", "שלי"]
        ] },
        { id: "custom", type: "swatches", label: "הצבעים שלי",
          value: ["#ff3b30", "#ffd60a", "#0a84ff", "#32d74b", "#bf5af2", "#111111"] },
        { id: "customcount", type: "range", label: "כמה מהם בשימוש", value: 5, min: 2, max: 6, step: 1 },
        { id: "tintshare", type: "range", label: "כמה ריבועים צבועים", value: 35, min: 5, max: 100, step: 5, unit: "%" },
        { id: "flash", type: "range", label: "כמה הצבע מקדים את התמונה", value: 18, min: 0, max: 100, step: 2, unit: "%" },
        { id: "churn", type: "toggle", label: "בלי סוף: ריבועים מתחלפים כל הזמן", value: false },
        { id: "churnby", type: "select", label: "מה מניע את ההחלפה", value: "time", options: [
          ["time", "הזמן — גם כשלא נוגעים"],
          ["scroll", "הגלילה — רק כשגוללים"]
        ] },
        { id: "churnkeep", type: "range", label: "כמה מהתמונה גלוי בכל רגע", value: 45, min: 5, max: 95, step: 5, unit: "%" },
        { id: "churnrate", type: "range", label: "קצב", value: 50, min: 5, max: 100, step: 5, unit: "%" },
        { id: "churnsoft", type: "range", label: "רכות ההחלפה", value: 30, min: 0, max: 100, step: 10, unit: "%" }
      ]
    },
    {
      group: "החלפה במקום", owner: ["swap"], fields: [
        { id: "swapstyle", type: "select", label: "איך העבודה נבנית", value: "tiles", options: [
          ["tiles", "ריבועים"], ["pixels", "פיקסלים"], ["mask", "מסכה"],
          ["slits", "תריס"], ["window", "צוהר"], ["sharpen", "חידוד"],
          ["fade", "הצלבה רכה"]
        ] },
        { id: "swapcols", type: "range", label: "ריבועים לרוחב (או רצועות)", value: 10, min: 2, max: 24, step: 1 },
        { id: "swaptint", type: "toggle", label: "הבזק צבע לפני התמונה", value: false },
        { id: "swaporder", type: "select", label: "סדר", value: "scatter", options: [
          ["scatter", "מפוזר"], ["centre", "מהמרכז החוצה"],
          ["rows", "שורה אחר שורה"], ["cols", "עמודה אחר עמודה"],
          ["diagonal", "באלכסון"], ["edges", "מהקצוות פנימה"]
        ] },
        { id: "swapspan", type: "range", label: "נמרח על פני ההחלפה", value: 65, min: 5, max: 100, step: 5, unit: "%" },
        { id: "swapfade", type: "range", label: "רכות של ריבוע בודד", value: 0, min: 0, max: 100, step: 5, unit: "%" },
        { id: "swapgap", type: "toggle", label: "הישן נעלם לרקע לפני שהחדש מגיע", value: false },
        { id: "swaphold", type: "range", label: "כמה גלילה לכל עבודה", value: 110, min: 40, max: 300, step: 10, unit: "%" },
        { id: "swapshape", type: "select", label: "פרופורציית המסגרת", value: "3 / 4", options: [
          ["3 / 4", "לאורך"], ["1 / 1", "ריבוע"], ["4 / 3", "לרוחב"], ["16 / 9", "רחב"],
          ["auto", "לפי העבודה"]
        ] },
        { id: "swapfit", type: "select", label: "חיתוך", value: "cover", options: [
          ["cover", "ממלא את המסגרת וחותך"], ["contain", "התמונה כולה, בלי לחתוך"]
        ] },
        { id: "swapdrift", type: "range", label: "כל עבודה יושבת במקום אחר", value: 0, min: 0, max: 20, step: 1, unit: "vw" },
        { id: "swapmove", type: "select", label: "זזות במרחב תוך כדי הגלילה", value: "none", options: [
          ["none", "עומדות במקום"], ["side", "ימינה ושמאלה"],
          ["vertical", "למעלה ולמטה"], ["both", "באלכסון"]
        ] },
        { id: "swapmoveamt", type: "range", label: "כמה הן זזות", value: 12, min: 2, max: 40, step: 2, unit: "vw" },
        { id: "swaptext", type: "toggle", label: "הטקסט מתחלף יחד", value: true }
      ]
    },
    {
      group: "חשיפה", owner: ["dim"], fields: [
        { id: "rest", type: "range", label: "במנוחה", value: 50, min: 0, max: 100, step: 1, unit: "%" },
        { id: "hover", type: "range", label: "בריחוף / כשנכנסה כולה", value: 100, min: 0, max: 100, step: 1, unit: "%" },
        { id: "scrolllinked", type: "toggle", label: "לפי הגלילה, לא לפי העכבר", value: false }
      ]
    },
    {
      group: "מסכה", owner: ["mask"], fields: [
        { id: "direction", type: "select", label: "נמשך מ", value: "bottom", options: [
          ["bottom", "מלמטה למעלה"], ["top", "מלמעלה למטה"],
          ["left", "מהצד"], ["middle", "מהאמצע החוצה"],
          ["corner", "מהפינה התחתונה"]
        ] },
        { id: "feather", type: "range", label: "רכות הקצה", value: 24, min: 0, max: 80, step: 2, unit: "%" }
      ]
    },
    {
      group: "חידוד", owner: ["sharpen"], fields: [
        { id: "blur", type: "range", label: "טשטוש בכניסה", value: 18, min: 0, max: 60, step: 1, unit: "px" },
        { id: "grey", type: "range", label: "אפור בכניסה", value: 100, min: 0, max: 100, step: 5, unit: "%" },
        { id: "punch", type: "range", label: "ניגודיות נוספת", value: 0, min: 0, max: 60, step: 5, unit: "%" },
        { id: "pixels", type: "toggle", label: "פיקסלים במקום טשטוש", value: false },
        { id: "blocks", type: "range", label: "בלוקים לרוחב (במצב פיקסלים)", value: 22, min: 4, max: 80, step: 2 }
      ]
    },
    {
      group: "תריס", owner: ["slits"], fields: [
        { id: "slits", type: "range", label: "כמה רצועות", value: 9, min: 2, max: 40, step: 1 },
        { id: "slitdir", type: "select", label: "כיוון", value: "vertical", options: [
          ["vertical", "אנכי"], ["horizontal", "אופקי"]
        ] },
        { id: "slitorder", type: "select", label: "סדר", value: "rows", options: [
          ["rows", "אחת אחרי השנייה"], ["scatter", "מפוזר"],
          ["centre", "מהמרכז החוצה"], ["edges", "מהקצוות פנימה"]
        ] },
        { id: "slitspan", type: "range", label: "נמרח על פני הגלילה", value: 55, min: 5, max: 100, step: 5, unit: "%" }
      ]
    },
    {
      group: "צוהר", owner: ["window"], fields: [
        { id: "win", type: "range", label: "גודל הפתח", value: 55, min: 15, max: 140, step: 5, unit: "%" },
        { id: "winshape", type: "select", label: "צורה", value: "circle", options: [
          ["circle", "עגול"], ["square", "מרובע"], ["band", "רצועה לרוחב"]
        ] },
        { id: "wintravel", type: "select", label: "מסלול", value: "down", options: [
          ["down", "למטה לאורך התמונה"], ["diagonal", "מפינה לפינה"], ["still", "עומד במקום"]
        ] },
        { id: "winfeather", type: "range", label: "רכות הקצה", value: 35, min: 0, max: 90, step: 5, unit: "%" }
      ]
    }
  ];

  /* The live values, as one flat object: id -> value. */
  var V = {};
  SPEC.forEach(function (g) {
    g.fields.forEach(function (f) { V[f.id] = f.value; });
  });

  var STORE = "lab-controls-v1";
  try {
    var saved = JSON.parse(localStorage.getItem(STORE) || "null");
    if (saved) Object.keys(V).forEach(function (k) {
      if (saved[k] !== undefined) V[k] = saved[k];
    });
  } catch (e) { /* a bench with no memory is still a bench */ }

  function remember() {
    try { localStorage.setItem(STORE, JSON.stringify(V)); } catch (e) {}
  }

  /* -------------------------------------------------------------------
     The panel
     ----------------------------------------------------------------- */
  var panel = document.getElementById("panel");
  var body = document.getElementById("panel-body");
  var toggle = document.getElementById("panel-toggle");
  var groupEls = {};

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
    if (f.type === "swatches") {
      /* A row of colour wells: the browser's own picker, one per
         colour, and the row is as long as the palette is. Stored as an
         array on the same values object as everything else, so it is
         remembered with the rest. */
      var row = document.createElement("div");
      row.className = "lab-swatches";
      if (!Array.isArray(V[f.id])) V[f.id] = f.value.slice();
      f.value.forEach(function (_, idx) {
        var well = document.createElement("input");
        well.type = "color";
        well.value = V[f.id][idx] || f.value[idx];
        well.setAttribute("aria-label", f.label + " " + (idx + 1));
        well.addEventListener("input", function () {
          V[f.id][idx] = well.value;
          remember();
          apply();
        });
        row.appendChild(well);
      });
      wrap.appendChild(row);
      return wrap;
    }
    if (f.type === "select") {
      input = document.createElement("select");
      f.options.forEach(function (o) {
        var opt = document.createElement("option");
        opt.value = o[0];
        opt.textContent = o[1];
        input.appendChild(opt);
      });
      input.value = V[f.id];
    } else if (f.type === "toggle") {
      input = document.createElement("input");
      input.type = "checkbox";
      input.checked = !!V[f.id];
      label.insertBefore(input, text);
    } else {
      input = document.createElement("input");
      input.type = "range";
      input.min = f.min; input.max = f.max; input.step = f.step;
      input.value = V[f.id];
    }

    function show() {
      if (out) out.textContent = V[f.id] + (f.unit || "");
    }
    show();

    input.addEventListener("input", function () {
      V[f.id] = f.type === "toggle" ? input.checked
        : f.type === "range" ? +input.value : input.value;
      show();
      remember();
      apply();
    });

    if (f.type !== "toggle") wrap.appendChild(input);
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
    if (g.owner) g.owner.forEach(function (t) { groupEls[t] = set; });
  });

  /* -------------------------------------------------------------------
     Saved looks. A setting that earned its keep, written down, so it
     survives a reset and a new machine. Two kinds live in the same
     list: the ones written into this file, which are always there, and
     the ones saved here from whatever is on the bench, which live in
     the browser and can be thrown away again.
     ----------------------------------------------------------------- */
  var BUILT_IN = [
    {
      name: "ריבועים צבעוניים, 3 לרוחב",
      note: "הגלילה בונה את התמונה מריבועים גדולים שמתחלפים בלי סוף",
      values: {
        mode: "feed", treatment: "tiles",
        cycle: "bounce", curve: "linear", reach: 100,
        width: 62, sketch: false,
        cols: 3, span: 70, gap: 0, order: "diagonal", grow: false, tilesoft: 0,
        tint: "solid", palette: "mine",
        custom: ["#ac443e", "#918446", "#394d60", "#5d9265", "#bf5af2", "#f7fdfd"],
        customcount: 6, tintshare: 10, flash: 0,
        churn: true, churnby: "scroll", churnkeep: 45, churnrate: 100
      }
    },
    {
      name: "החלפה במקום, כל עבודה כמו שהיא",
      note: "כל עבודה בפרופורציה ובגודל שלה, בלי חיתוך, 40% מסך לכל אחת",
      values: {
        mode: "swap", width: 62,
        swapstyle: "tiles", swapcols: 9, swapshape: "auto", swapfit: "contain",
        swapspan: 65, swapfade: 0, swaporder: "scatter", swaphold: 40,
        swapgap: false, swaptext: true, swaptint: false,
        sizes: "random", sizespread: 30, swapdrift: 0
      }
    }
  ];

  var MINE = "lab-presets-v1";

  function myPresets() {
    try {
      var list = JSON.parse(localStorage.getItem(MINE) || "[]");
      return Object.prototype.toString.call(list) === "[object Array]" ? list : [];
    } catch (e) { return []; }
  }

  function keepPresets(list) {
    try { localStorage.setItem(MINE, JSON.stringify(list)); } catch (e) {}
  }

  var saved = document.createElement("fieldset");
  saved.className = "lab-group";
  var savedLegend = document.createElement("legend");
  savedLegend.textContent = "שמורות";
  saved.appendChild(savedLegend);
  var savedList = document.createElement("div");
  saved.appendChild(savedList);

  function load(values) {
    Object.keys(values).forEach(function (k) {
      if (V[k] !== undefined) V[k] = values[k];
    });
    remember();
    // Walking every control back to a stored value one by one is more
    // code than the bench costs to build again.
    window.location.reload();
  }

  function row(preset, mine, index) {
    var el = document.createElement("div");
    el.className = "lab-preset";
    var line = document.createElement("div");
    line.className = "lab-preset-line";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lab-preset-load";
    btn.textContent = preset.name;
    btn.addEventListener("click", function () { load(preset.values); });
    line.appendChild(btn);
    if (mine) {
      var drop = document.createElement("button");
      drop.type = "button";
      drop.className = "lab-preset-drop";
      drop.title = "למחוק את השמורה הזאת";
      drop.setAttribute("aria-label", "למחוק את " + preset.name);
      drop.textContent = "×";
      drop.addEventListener("click", function () {
        var list = myPresets();
        list.splice(index, 1);
        keepPresets(list);
        renderPresets();
      });
      line.appendChild(drop);
    }
    el.appendChild(line);
    if (preset.note) {
      var note = document.createElement("span");
      note.className = "lab-note";
      note.textContent = preset.note;
      el.appendChild(note);
    }
    return el;
  }

  function renderPresets() {
    savedList.textContent = "";
    BUILT_IN.forEach(function (preset) { savedList.appendChild(row(preset, false)); });
    myPresets().forEach(function (preset, i) {
      savedList.appendChild(row(preset, true, i));
    });
  }

  var keepBtn = document.createElement("button");
  keepBtn.type = "button";
  keepBtn.className = "lab-preset-keep";
  keepBtn.textContent = "לשמור את מה שעל השולחן";
  keepBtn.addEventListener("click", function () {
    var name = window.prompt("שם לשמורה:", "שמורה " + (myPresets().length + 1));
    if (!name) return;
    var values = {};
    // Everything, so a saved look is the whole bench and not a few
    // knobs that happen to matter in the mode it was saved in.
    Object.keys(V).forEach(function (k) {
      values[k] = Object.prototype.toString.call(V[k]) === "[object Array]"
        ? V[k].slice() : V[k];
    });
    var list = myPresets();
    list.push({ name: String(name).slice(0, 60), note: describeShort(), values: values });
    keepPresets(list);
    renderPresets();
    keepBtn.textContent = "נשמר";
    setTimeout(function () { keepBtn.textContent = "לשמור את מה שעל השולחן"; }, 1200);
  });
  saved.appendChild(keepBtn);
  renderPresets();
  body.insertBefore(saved, body.firstChild);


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
    var text = readout.textContent;
    var done = function () {
      copyBtn.textContent = "הועתק";
      setTimeout(function () { copyBtn.textContent = "העתק"; }, 1200);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done);
    else done();
  });

  resetBtn.addEventListener("click", function () {
    SPEC.forEach(function (g) {
      g.fields.forEach(function (f) { V[f.id] = f.value; });
    });
    remember();
    // Every control's own element would have to be walked back to its
    // default one by one; the bench is cheap to build, so it is rebuilt.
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
     Colour

     Four sets, and a tile takes one at random — but by a hash of where
     it is, not by Math.random, so a card keeps its colours when it is
     dressed again. The site's own accent leads its set; the pop set is
     there to be louder than anything else on the page, which is the
     whole request.
     ----------------------------------------------------------------- */
  var PALETTES = {
    pop: ["#ff3b30", "#ff9500", "#ffd60a", "#32d74b", "#0a84ff", "#bf5af2", "#ff2d55"],
    site: ["#d2561c", "#e8a33d", "#6b705c", "#a5a58d", "#2f3e46"],
    paper: ["#e7e2d6", "#d6cfc0", "#c2b9a6", "#a79e8b", "#8d8775"],
    mono: ["#111111", "#3d3d3d", "#6e6e6e", "#a8a8a8", "#efefef"]
  };

  /* The set in play, which may be the one the person mixed themselves.
     Read through a function rather than off PALETTES, so a swatch moved
     on the panel is in the next tile that comes up. */
  function paletteNow() {
    if (V.palette === "mine") {
      var mine = (V.custom || []).slice(0, Math.max(2, V.customcount));
      return mine.length ? mine : PALETTES.pop;
    }
    return PALETTES[V.palette] || PALETTES.pop;
  }

  /* A number between 0 and 1 that belongs to a string and never moves:
     a work keeps the size it was given across a reload, a rebuild and a
     change of any other knob. */
  // Which work a card is holding, for the numbers that belong to it.
  function workKey(card) {
    return (card.entry && card.entry.dataset.work) || "";
  }

  function hash01(seed) {
    var n = 0;
    var str = String(seed);
    for (var i = 0; i < str.length; i++) n = (n * 31 + str.charCodeAt(i)) % 100000;
    var x = Math.sin(n + 1) * 10000;
    return x - Math.floor(x);
  }

  function colourFor(col, row) {
    var set = paletteNow();
    var n = Math.sin((col + 1) * 45.233 + (row + 1) * 19.7) * 10403.77;
    n = n - Math.floor(n);
    return set[Math.floor(n * set.length) % set.length];
  }

  /* Whether this tile is one of the coloured ones, at the share asked
     for — again a hash, so the same tiles stay coloured. */
  function isSolid(col, row, share) {
    var n = Math.sin((col + 1) * 7.919 + (row + 1) * 33.1) * 7817.13;
    n = n - Math.floor(n);
    return n < share;
  }

  /* -------------------------------------------------------------------
     The specimens
     ----------------------------------------------------------------- */
  var feed = document.getElementById("feed");
  var cards = [];

  function workById(id) {
    for (var i = 0; i < WORKS.length; i++) if (WORKS[i].id === id) return WORKS[i];
    return WORKS[0];
  }

  function srcOf(work) {
    var src = (work.images && (work.images.medium || work.images.full)) || "";
    return src ? BASE + src : "";
  }

  function buildCard(work, treatment) {
    var t = TREATMENTS.filter(function (x) { return x[0] === treatment; })[0];

    var entry = document.createElement("article");
    entry.className = "lab-entry";
    entry.dataset.work = work.id;

    var caption = document.createElement("div");
    caption.className = "lab-caption";
    var kicker = document.createElement("span");
    kicker.className = "lab-kicker";
    kicker.textContent = t[1];
    var note = document.createElement("span");
    note.className = "lab-note";
    note.textContent = t[2];
    caption.appendChild(kicker);
    caption.appendChild(note);
    entry.appendChild(caption);

    var visual = document.createElement("div");
    visual.className = "lab-visual";
    visual.dataset.treatment = treatment;
    var w = (work.images && work.images.w) || 3;
    var h = (work.images && work.images.h) || 4;
    visual.style.setProperty("--ar", w + " / " + h);

    var img = document.createElement("img");
    img.src = srcOf(work);
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    visual.appendChild(img);

    // Tiles and slits are the same machine with a different grid, so one
    // layer serves both and the controls decide its shape.
    var tiles = null;
    if (treatment === "tiles" || treatment === "slits") {
      tiles = document.createElement("div");
      tiles.className = "lab-tiles";
      visual.appendChild(tiles);
      // The grid covers the photo, so the photo itself only shows
      // through the tiles.
      img.style.opacity = "0";
    }

    /* The pixel layer, built for every card and only shown by the
       sharpen treatment in pixels mode: a canvas is cheap while it is
       empty, and building it here keeps the drawing out of the frame
       loop. */
    var pixel = document.createElement("canvas");
    pixel.className = "lab-pixel";
    pixel.setAttribute("aria-hidden", "true");
    visual.appendChild(pixel);

    var pathEl = null;
    if (work.sketch) {
      var svgNS = "http://www.w3.org/2000/svg";
      var svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("class", "lab-sketch");
      svg.setAttribute("viewBox", work.sketch.viewBox);
      svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
      pathEl = document.createElementNS(svgNS, "path");
      pathEl.setAttribute("d", work.sketch.path);
      svg.appendChild(pathEl);
      visual.appendChild(svg);
    }

    var meta = document.createElement("div");
    meta.className = "lab-meta";
    var title = document.createElement("span");
    title.className = "lab-title";
    title.textContent = work.title;
    var tags = document.createElement("span");
    tags.textContent = (work.year || "") + (work.category ? " · " + work.category : "");
    meta.appendChild(title);
    meta.appendChild(tags);

    entry.appendChild(visual);
    entry.appendChild(meta);
    feed.appendChild(entry);

    var card = {
      entry: entry, visual: visual, img: img, tiles: tiles, pixel: pixel,
      path: pathEl, treatment: treatment, work: work, p: -1, blocks: 0
    };

    // The canvas is drawn from a source of its own rather than from the
    // <img> on the page. A lazily-loaded image that is still far down
    // the page reports itself loaded but has not been decoded, and
    // drawing one paints nothing at all — which is a blank canvas over
    // a photo, i.e. the treatment silently doing nothing.
    cards.push(card);
    return card;
  }

  /* The delay each cell of a grid waits for, 0..1, by the chosen order.
     Scatter is hashed off the cell's own position rather than random, so
     a card keeps the same scatter when the page is scrolled past twice.
   */
  function delayFor(order, col, row, cols, rows) {
    var cx = (cols - 1) / 2 || 1;
    var cy = (rows - 1) / 2 || 1;
    switch (order) {
      case "rows": return rows > 1 ? row / (rows - 1) : 0;
      case "cols": return cols > 1 ? col / (cols - 1) : 0;
      case "diagonal":
        return (col + row) / Math.max(1, (cols - 1) + (rows - 1));
      case "centre": {
        var d = Math.hypot((col - cx) / cx, (row - cy) / cy);
        return Math.min(1, d / Math.SQRT2);
      }
      case "edges": {
        var e = Math.hypot((col - cx) / cx, (row - cy) / cy);
        return 1 - Math.min(1, e / Math.SQRT2);
      }
      default: {
        // A cheap, stable hash of the cell.
        var n = Math.sin((col + 1) * 12.9898 + (row + 1) * 78.233) * 43758.5453;
        return n - Math.floor(n);
      }
    }
  }

  /* The photograph at a few dozen pixels across. Drawn `cover`, the
     same crop the full-size photo is given, so the blocks sit exactly
     where the picture under them does. */
  function drawPixels(card) {
    if (card.treatment !== "sharpen" || !V.pixels) return;
    var cw = Math.max(2, V.blocks);
    if (card.blocks === cw) return;

    var source = card.source;
    if (!source) {
      source = card.source = new Image();
      source.decoding = "async";
      source.addEventListener("load", function () {
        // Whatever the block count has become by the time it lands.
        card.blocks = 0;
        drawPixels(card);
      });
      source.src = srcOf(card.work);
    }
    if (!source.naturalWidth) return;

    var h = (card.work.images && card.work.images.h) || source.naturalHeight;
    var w = (card.work.images && card.work.images.w) || source.naturalWidth;
    var ch = Math.max(2, Math.round(cw * (h / w)));
    card.blocks = cw;
    card.pixel.width = cw;
    card.pixel.height = ch;
    var ctx = card.pixel.getContext("2d");
    if (!ctx) return;
    // Cover: fill on the tighter axis and let the other overflow, the
    // same crop `object-fit: cover` gives the photo underneath.
    // Whole, or filling the frame — the same choice the photographs
    // themselves are under, so the blocks land where the picture does.
    var scale = V.swapfit === "contain"
      ? Math.min(cw / source.naturalWidth, ch / source.naturalHeight)
      : Math.max(cw / source.naturalWidth, ch / source.naturalHeight);
    var dw = source.naturalWidth * scale;
    var dh = source.naturalHeight * scale;
    ctx.clearRect(0, 0, cw, ch);
    try {
      ctx.drawImage(source, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    } catch (e) { /* a photo that never arrived has nothing to draw */ }
  }

  function fillTiles(card) {
    var cols, rows, order, span;
    if (card.treatment === "slits") {
      var n = V.slits;
      var vertical = V.slitdir === "vertical";
      cols = vertical ? n : 1;
      rows = vertical ? 1 : n;
      order = V.slitorder === "rows" ? (vertical ? "cols" : "rows") : V.slitorder;
      span = V.slitspan / 100;
    } else {
      cols = V.cols;
      var w = (card.work.images && card.work.images.w) || 3;
      var h = (card.work.images && card.work.images.h) || 4;
      rows = Math.max(1, Math.round(cols * (h / w)));
      order = V.order;
      span = V.span / 100;
    }

    var el = card.tiles;
    var tint = card.treatment === "tiles" ? V.tint : "none";
    var share = V.tintshare / 100;
    /* The colours themselves, not the palette's name: a swatch moved by
       hand leaves the name 'mine' exactly where it was, and the grid
       would keep the colours it was built with. */
    var signature = [cols, rows, order, tint, paletteNow().join(","), share].join(":");
    el.style.setProperty("--cols", cols);
    el.style.setProperty("--rows", rows);
    el.style.setProperty("--span", span);
    /* A tile's own fade, apart from how far apart the tiles are spread.
       At 100% it is as long as the spread, which is how this started
       and still the default; at nothing a tile simply changes, which is
       what a block of colour wants — a colour that fades up over a
       third of a scroll never looks like a colour. */
    el.style.setProperty("--tsoft",
      Math.max(0.004, span * (V.tilesoft / 100)).toFixed(4));
    el.style.setProperty("--flash", (V.flash / 100).toFixed(3));
    var gap = card.treatment === "slits" ? 0 : V.gap;
    el.style.setProperty("--gap", gap + "px");
    // Tiles meet edge to edge only when no hairline is asked for.
    el.style.setProperty("--bleed", gap ? "0px" : "-.5px");
    card.visual.dataset.grow = card.treatment === "tiles" && V.grow ? "true" : "false";
    card.visual.dataset.tint = tint;

    var churning = card.treatment === "tiles" && V.churn;
    card.visual.dataset.churn = churning ? "true" : "false";
    el.style.setProperty("--churn-ease", (V.churnsoft / 100 * 0.8).toFixed(2) + "s");

    // Only rebuilt when the grid itself changed; a slider that moves the
    // spread or the hairline just writes a property.
    if (el.dataset.sig !== signature) {
      el.dataset.sig = signature;
      el.textContent = "";
      var src = srcOf(card.work);
      var frag = document.createDocumentFragment();
      for (var row = 0; row < rows; row++) {
        for (var col = 0; col < cols; col++) {
          var i = document.createElement("i");
          i.style.setProperty("--col", col);
          i.style.setProperty("--row", row);
          i.style.setProperty("--d", delayFor(order, col, row, cols, rows).toFixed(3));
          if (tint !== "none") {
            i.style.setProperty("--c", colourFor(col, row));
            if (tint === "solid" && isSolid(col, row, share)) i.dataset.solid = "true";
          }
          var img = document.createElement("img");
          img.alt = "";
          img.decoding = "async";
          img.src = src;
          i.appendChild(img);
          frag.appendChild(i);
        }
      }
      el.appendChild(frag);
      card.churnOn = null;
    }

    if (churning) startChurn(card);
    else stopChurn(card);
  }

  /* -------------------------------------------------------------------
     The churn.

     A few tiles change their minds every so often, for as long as the
     page is open, and the photograph is never whole. It is on a timer
     rather than the frame loop: the point is that it keeps going while
     nothing is happening, and a tick that touches six tiles is cheaper
     on its own clock than a frame that walks all three hundred.
     ----------------------------------------------------------------- */
  function stopChurn(card) {
    if (card.churnTimer) {
      clearInterval(card.churnTimer);
      card.churnTimer = null;
    }
    card.churn = null;
  }

  function startChurn(card) {
    stopChurn(card);
    var cells = card.tiles.children;
    var total = cells.length;
    if (!total) return;

    var on = [];
    for (var k = 0; k < total; k++) on.push(false);

    /* Every tile gets its turn.
       Picking at random each time meant a tile could go a whole scroll
       without ever being picked, while its neighbour flickered three
       times — which is what you see as squares that never show up at
       all. So the order is a shuffle that is walked through to the end
       before it is shuffled again: within one pass every tile has come
       up exactly once. */
    var queue = [];
    for (var q = 0; q < total; q++) queue.push(q);
    shuffle(queue);
    var at = 0;

    /* The order the person chose — diagonal, out of the middle, row by
       row — as a running order, so the card still builds the way they
       asked while the churn goes on over it. */
    var byOrder = [];
    for (var o = 0; o < total; o++) byOrder.push(o);
    byOrder.sort(function (a, b) {
      return (+cells[a].style.getPropertyValue("--d") || 0)
           - (+cells[b].style.getPropertyValue("--d") || 0);
    });
    var orderAt = 0;

    // The tiles that are up, oldest first: a tile that came up early is
    // the one that goes down next, so every tile stays up as long as
    // every other.
    var fifo = [];

    var set = (function () {
      var share = V.tintshare / 100;
      var sets = paletteNow();
      return function (idx, state) {
        if (on[idx] === state) return;
        on[idx] = state;
        var cell = cells[idx];
        cell.style.setProperty("--up", state ? 1 : 0);
        if (!state || V.tint === "none") return;
        /* A tile coming back brings a different colour with it, and
           decides afresh whether it is colour or photograph — which is
           what makes a coloured churn worth watching. */
        cell.style.setProperty("--c", sets[Math.floor(Math.random() * sets.length)]);
        var asColour = V.tint === "blocks" || Math.random() < share;
        if (asColour) cell.dataset.solid = "true";
        else delete cell.dataset.solid;
      };
    })();

    function up(idx) {
      if (on[idx]) return false;
      set(idx, true);
      fifo.push(idx);
      return true;
    }

    function down(idx) {
      if (!on[idx]) return false;
      set(idx, false);
      var where = fifo.indexOf(idx);
      if (where >= 0) fifo.splice(where, 1);
      return true;
    }

    // The next tile that has not had its turn this pass.
    function nextFromQueue() {
      for (var tries = 0; tries < total; tries++) {
        if (at >= queue.length) { shuffle(queue); at = 0; }
        var idx = queue[at++];
        if (!on[idx]) return idx;
      }
      return -1;
    }

    // The next tile in the order the person chose.
    function nextInOrder() {
      for (var tries = 0; tries < total; tries++) {
        if (orderAt >= byOrder.length) orderAt = 0;
        var idx = byOrder[orderAt++];
        if (!on[idx]) return idx;
      }
      return -1;
    }

    function oldest() {
      return fifo.length ? fifo[0] : -1;
    }

    /* How much of the card should be up just now: the share asked for,
       scaled by how far the card has come into the window. At the
       bottom of the screen it is empty and it builds as it arrives,
       rather than standing there finished before you have reached it.
     */
    function aim(target) {
      target = Math.max(0, Math.min(total, Math.round(target)));
      var guard = total + 4;
      while (fifo.length < target && guard-- > 0) {
        var inOrder = nextInOrder();
        if (inOrder < 0 || !up(inOrder)) break;
      }
      guard = total + 4;
      while (fifo.length > target && guard-- > 0) {
        var old = oldest();
        if (old < 0 || !down(old)) break;
      }
    }

    /* One turn of the churn: a tile goes down, another comes up, so
       what is up stays where the aim put it. */
    function turn(times) {
      for (var n = 0; n < times && fifo.length; n++) {
        var coming = nextFromQueue();
        if (coming < 0) return;
        down(oldest());
        up(coming);
      }
    }

    var each = Math.max(1, Math.round(total * 0.012 * (0.4 + V.churnrate / 100)));

    card.churn = {
      aim: aim,
      turn: turn,
      total: total,
      keep: V.churnkeep / 100,
      /* Driven by the scroll, the rate is counted in passes of the
         whole grid rather than in pixels: over one crossing of the
         window every tile comes up at least once, and at the top of the
         dial six times over. Counted in pixels it depended on how many
         tiles there were and how tall the card was — at fourteen across
         there was not enough scroll in a crossing for every tile to get
         its turn, and the ones left over never appeared at all. */
      rounds: 1 + (V.churnrate / 100) * 5,
      each: each,
      owed: 0
    };

    if (V.churnby === "time") {
      // A slow rate moves a couple of tiles every half second, a fast
      // one a dozen every sixty milliseconds.
      var rate = Math.round(520 - (V.churnrate / 100) * 460);
      card.churnTimer = setInterval(function () { turn(each); }, rate);
    }
  }

  /* Knuth's shuffle, so a pass over the tiles is in a different order
     each time round. */
  function shuffle(list) {
    for (var i = list.length - 1; i > 0; i--) {
      var k = Math.floor(Math.random() * (i + 1));
      var swap = list[i];
      list[i] = list[k];
      list[k] = swap;
    }
    return list;
  }

  /* The scroll's turn of the churn, for the cards set to be driven by
     it. Called once a frame with the distance the page has moved since
     the last one. */
  function churnByScroll(card, moved, travel) {
    var c = card.churn;
    if (!c) return;
    // How far the page moves for one tile to change: the card's whole
    // crossing, shared out over as many turns as the rounds ask for.
    var every = Math.max(1, travel / (c.rounds * c.total));
    c.owed += moved;
    var turns = Math.floor(c.owed / every);
    if (turns < 1) return;
    c.owed -= turns * every;
    // A flick that throws the page half a mile shouldn't run the whole
    // grid through in one frame.
    c.turn(Math.min(turns, Math.max(8, c.each * 3)));
  }

  /* The mask strings. Both of the masked treatments want a shape that
     moves with --p, and a mask is a string, so they are written here
     and handed to the CSS as one property. */
  function maskFor(treatment) {
    if (treatment === "mask") {
      var f = V.feather;
      var reach = 100 + f;
      var lead = "calc(var(--p) * " + reach + "% - " + f + "%)";
      var edge = "calc(var(--p) * " + reach + "%)";
      switch (V.direction) {
        case "top":
          return "linear-gradient(to bottom, #000 " + lead + ", transparent " + edge + ")";
        case "left":
          return "linear-gradient(to right, #000 " + lead + ", transparent " + edge + ")";
        case "corner":
          return "linear-gradient(to top right, #000 " + lead + ", transparent " + edge + ")";
        case "middle":
          return "linear-gradient(to bottom," +
            " transparent calc(50% - var(--p) * 50%)," +
            " #000 calc(50% - var(--p) * 50% + " + (f / 2) + "%)," +
            " #000 calc(50% + var(--p) * 50% - " + (f / 2) + "%)," +
            " transparent calc(50% + var(--p) * 50%))";
        default:
          return "linear-gradient(to top, #000 " + lead + ", transparent " + edge + ")";
      }
    }
    // The travelling window.
    var soft = Math.max(0, 100 - V.winfeather);
    if (V.winshape === "square") {
      return "linear-gradient(#000, #000)";
    }
    if (V.winshape === "band") {
      // Soft at both lips, solid between them, across the full width.
      var lip = (100 - soft) / 2;
      return "linear-gradient(to bottom, transparent 0, #000 " + lip +
        "%, #000 " + (100 - lip) + "%, transparent 100%)";
    }
    // closest-side keeps it a real circle inside its own tile; the
    // default (farthest-corner) leaves the sides solid where the tile
    // is not square, which reads as a rounded rectangle.
    return "radial-gradient(circle closest-side at 50% 50%, #000 " + soft + "%, transparent 100%)";
  }

  /* Everything the controls say, written onto one card. */
  function dress(card) {
    var t = card.treatment;
    var v = card.visual;

    if (card.tiles) fillTiles(card);

    if (t === "dim") {
      v.style.setProperty("--rest", V.rest / 100);
      v.style.setProperty("--hover", V.hover / 100);
      v.dataset.scrolllinked = V.scrolllinked ? "true" : "false";
    }

    if (t === "mask") {
      v.style.setProperty("--mask", maskFor("mask"));
    }

    if (t === "sharpen") {
      v.style.setProperty("--blur", V.blur);
      v.style.setProperty("--grey", V.grey);
      v.style.setProperty("--punch", V.punch);
      v.dataset.pixels = V.pixels ? "true" : "false";
      if (V.pixels) {
        // A new block count is a different canvas, not a redraw of the
        // same one.
        if (card.blocks !== Math.max(2, V.blocks)) card.blocks = 0;
        drawPixels(card);
      }
    }

    if (t === "window") {
      var band = V.winshape === "band";
      v.style.setProperty("--mask", maskFor("window"));
      // A band spans the photo and is only as deep as the aperture; a
      // circle or a square is the aperture both ways.
      v.style.setProperty("--win-w", band ? "100%" : V.win + "%");
      v.style.setProperty("--win-h", V.win + "%");
      var travel = V.wintravel;
      v.style.setProperty("--mask-x",
        travel === "diagonal" ? "calc(var(--p) * 100%)" : "50%");
      v.style.setProperty("--mask-y",
        travel === "still" ? "50%" : "calc(var(--p) * 100%)");
    }

    // The line, over whatever is underneath, when it is asked for.
    if (card.path) {
      var on = !!V.sketch;
      card.path.parentNode.style.display = on ? "" : "none";
      if (on && !card.path.dataset.len) {
        var len = 0;
        try { len = card.path.getTotalLength(); } catch (e) { len = 0; }
        card.path.dataset.len = len;
        v.style.setProperty("--len", len);
      }
    }

    v.style.setProperty("--p", reduceMotion ? 1 : 0);
  }

  function build() {
    cards.forEach(stopChurn);
    feed.textContent = "";
    cards = [];
    stage = null;
    /* The scroll bar is the one thing on screen that keeps saying the
       page is moving, and in this mode the whole idea is that it is
       not: the works stand still and change in place. The scroll still
       works — the bar is only hidden, and only here. */
    document.documentElement.dataset.swap = V.mode === "swap" ? "true" : "";
    if (V.mode === "swap") {
      buildStage();
      dressStage();
      frame();
      return;
    }
    if (V.mode === "compare") {
      var work = workById(V.work);
      TREATMENTS.forEach(function (t) { buildCard(work, t[0]); });
    } else {
      WORKS.forEach(function (w) { buildCard(w, V.treatment); });
    }
    cards.forEach(dress);
    measure();
    frame();
  }


  /* -------------------------------------------------------------------
     Swap in place.

     Not a feed at all: one card, pinned in the middle of the window,
     and the scroll walks through the works inside it. Each work is cut
     into the same grid of squares, and the next one is built square by
     square over the one standing there — so a work is replaced where it
     stands rather than scrolled past.

     Two grids, one over the other. The lower holds the work you are on,
     the upper the work coming, with each of its squares waiting for its
     own moment in the crossing. When the crossing is done the two trade
     places, which is a change of src on each square rather than a
     rebuild.

     A square is an <img> the size of the whole frame, shifted so that
     its own part shows. That way `object-fit: cover` does the cropping,
     and a photograph whose proportions differ from the frame's is
     cropped exactly as it would be anywhere else on the site.
     ----------------------------------------------------------------- */
  var stage = null;

  function buildStage() {
    var el = document.createElement("section");
    el.className = "lab-stage";

    var inner = document.createElement("div");
    inner.className = "lab-stage-inner";

    var card = document.createElement("div");
    card.className = "lab-stage-card";

    var visual = document.createElement("div");
    visual.className = "lab-visual lab-swap";

    /* Two ways to hold a work, and the style decides which is in use.
       A grid of squares, for the crossings that are made of squares;
       and plain images, for the ones that are made of a mask, a blur or
       a fade — those want one photograph they can act on, not three
       hundred. Both are built; only one is shown. */
    var under = document.createElement("div");
    under.className = "lab-tiles lab-under";
    var over = document.createElement("div");
    over.className = "lab-tiles lab-over";

    var plainUnder = document.createElement("img");
    plainUnder.className = "lab-plain lab-plain-under";
    plainUnder.alt = "";
    var pixel = document.createElement("canvas");
    pixel.className = "lab-plain lab-pixel-over";
    pixel.setAttribute("aria-hidden", "true");
    var plainOver = document.createElement("img");
    plainOver.className = "lab-plain lab-plain-over";
    plainOver.alt = "";

    visual.appendChild(under);
    visual.appendChild(plainUnder);
    visual.appendChild(over);
    visual.appendChild(pixel);
    visual.appendChild(plainOver);

    // Two meta lines in the same place, crossing over with the photo.
    var meta = document.createElement("div");
    meta.className = "lab-meta lab-swap-meta";
    function line(cls) {
      var row = document.createElement("div");
      row.className = "lab-swap-line " + cls;
      var title = document.createElement("span");
      title.className = "lab-title";
      var tags = document.createElement("span");
      row.appendChild(title);
      row.appendChild(tags);
      meta.appendChild(row);
      return { row: row, title: title, tags: tags };
    }
    var lineA = line("is-under");
    var lineB = line("is-over");

    var count = document.createElement("div");
    count.className = "lab-stage-count";

    card.appendChild(visual);
    card.appendChild(meta);
    card.appendChild(count);
    inner.appendChild(card);
    el.appendChild(inner);
    feed.appendChild(el);

    stage = {
      el: el, inner: inner, card: card, visual: visual,
      under: under, over: over,
      plainUnder: plainUnder, plainOver: plainOver, pixel: pixel,
      lineA: lineA, lineB: lineB,
      count: count, index: -1, t: -1, sig: "", blocks: 0, source: null
    };
  }

  /* One grid of squares, each an <img> shifted to show its own part. */
  function fillStageLayer(layer, cols, rows, order) {
    layer.textContent = "";
    var frag = document.createDocumentFragment();
    for (var row = 0; row < rows; row++) {
      for (var col = 0; col < cols; col++) {
        var cell = document.createElement("i");
        cell.style.setProperty("--col", col);
        cell.style.setProperty("--row", row);
        cell.style.setProperty("--d", delayFor(order, col, row, cols, rows).toFixed(3));
        if (V.swaptint) cell.style.setProperty("--c", colourFor(col, row));
        var img = document.createElement("img");
        img.alt = "";
        img.decoding = "async";
        cell.appendChild(img);
        frag.appendChild(cell);
      }
    }
    layer.appendChild(frag);
  }

  /* The proportion a work was photographed at. Read once from the
     picture itself and kept, since the frame can be asked to take each
     work's own shape rather than crop every one to the same box. */
  var ARS = {};

  function arOf(work) {
    if (!work) return 0;
    var id = work.id;
    if (ARS[id] !== undefined) return ARS[id];
    ARS[id] = 0;
    var im = new Image();
    im.decoding = "async";
    im.addEventListener("load", function () {
      ARS[id] = im.naturalWidth / im.naturalHeight || 0.75;
      // It arrived late; the frame it belongs to is on screen now.
      if (stage && stage.auto) { stage.index = -1; frameStage(); }
    });
    im.src = srcOf(work);
    return 0;
  }

  /* A number between 0 and 1 that is this work's own, and the same on
     every visit: the frame's size and where it sits are drawn from it,
     so a work keeps its place in the run rather than jumping about. */
  function hash01(id, salt) {
    var n = 0;
    var text = String(id) + "|" + salt;
    for (var i = 0; i < text.length; i++) n = (n * 31 + text.charCodeAt(i)) % 100000;
    var x = Math.sin(n) * 10000;
    return x - Math.floor(x);
  }

  /* How big this work's frame is, as a share of the width the panel
     asks for, and how far it sits from the middle of the window. */
  function metricsOf(work) {
    if (!work) return { size: 1, dx: 0, dy: 0 };
    /* The same control the feed uses, so one vocabulary covers both:
       at its widest a work's frame comes down to half the asked-for
       width, and every work keeps its own share of it. */
    var vary = V.sizes === "random" ? (V.sizespread / 100) * 0.5 : 0;
    var drift = V.swapdrift;
    return {
      size: 1 - vary * hash01(work.id, "size"),
      dx: (hash01(work.id, "x") * 2 - 1) * drift,
      // Less room above and below than across, so the drift is gentler.
      dy: (hash01(work.id, "y") * 2 - 1) * drift * 0.6
    };
  }

  function shapeAr(shape) {
    var p = String(shape).split("/");
    return (+p[0]) / (+p[1]) || 0.75;
  }

  // Square-ish cells: as many rows as fit the frame at the same size.
  // A blind is one row of tall strips, however the frame is shaped.
  function rowsFor(cols, ar, style) {
    return style === "slits" ? 1 : Math.max(1, Math.round(cols / ar));
  }

  function dressStage() {
    var style = V.swapstyle;
    // Squares, or one photograph the crossing acts on.
    var form = (style === "tiles" || style === "slits") ? "tiles" : "plain";
    stage.visual.dataset.style = style;
    stage.visual.dataset.form = form;
    stage.visual.dataset.tint = V.swaptint ? "flash" : "none";

    var cols = V.swapcols;
    /* The frame either holds one proportion for every work — which
       crops them all to it — or takes each work's own, and travels
       between the two shapes as one work gives way to the next. */
    var auto = V.swapshape === "auto";
    stage.auto = auto;
    var ar = auto ? (arOf(WORKS[0]) || 0.75) : shapeAr(V.swapshape);
    stage.ar = ar;
    var rows = rowsFor(cols, ar, style);
    var sig = [cols, auto ? "auto" : rows, V.swaporder, V.swaptint,
      paletteNow().join(",")].join(":");

    stage.visual.dataset.fit = V.swapfit;
    stage.visual.style.setProperty("--ar", auto ? ar.toFixed(4) : V.swapshape);
    stage.cols = cols;
    stage.rows = rows;

    [stage.under, stage.over].forEach(function (layer) {
      layer.style.setProperty("--cols", cols);
      layer.style.setProperty("--rows", rows);
    });

    var span = V.swapspan / 100;
    // A square's own crossing. At nothing it simply changes, which is
    // the whole point of the mode; a little softness blurs the moment.
    var soft = Math.max(0.004, (V.swapfade / 100) * span);
    /* How far into the crossing the last square waits. The spread is
       read as a share of the whole crossing — at 100% the last square
       lands as the crossing ends — so the wait has to leave that square
       its own moment to change in. Spreading over (1 - span) instead,
       the way the scrolled treatments do, finished the whole swap in
       the first third of the scroll and left the rest of it still. */
    var spread = Math.max(0, span - soft);
    stage.visual.style.setProperty("--spread", spread);
    stage.visual.style.setProperty("--soft", soft);
    stage.visual.style.setProperty("--lead", 0.1);
    stage.visual.dataset.gap = V.swapgap ? "true" : "false";
    // The asked-for width, times this work's own share of it.
    stage.card.style.width = "calc(" + V.width + "% * var(--size, 1))";
    stage.metrics = null;
    // The frame is also capped by the height of the window, so a tall
    // photograph doesn't push its own title off the bottom. The cap is
    // a width, worked out from the proportion, because capping the
    // height of a box that has an aspect ratio just distorts it.
    stage.card.style.setProperty("--arn", ar.toFixed(4));
    stage.el.style.setProperty("--hold", V.swaphold + "vh");
    stage.el.style.setProperty("--steps", Math.max(1, WORKS.length - 1));
    stage.visual.dataset.text = V.swaptext ? "true" : "false";

    /* The masks the two masked styles use are the same strings the
       scrolled treatments use, written against --p — so the card lends
       --t to --p (see the CSS) and the strings need no second version.
       Their knobs live in their own groups, which is where the bench
       lights up when one of these styles is chosen. */
    if (style === "mask") stage.visual.style.setProperty("--mask", maskFor("mask"));
    if (style === "window") {
      var band = V.winshape === "band";
      stage.visual.style.setProperty("--mask", maskFor("window"));
      stage.visual.style.setProperty("--win-w", band ? "100%" : V.win + "%");
      stage.visual.style.setProperty("--win-h", V.win + "%");
      stage.visual.style.setProperty("--mask-x",
        V.wintravel === "diagonal" ? "calc(var(--t) * 100%)" : "50%");
      stage.visual.style.setProperty("--mask-y",
        V.wintravel === "still" ? "50%" : "calc(var(--t) * 100%)");
    }
    if (style === "sharpen") {
      stage.visual.style.setProperty("--blur", V.blur);
      stage.visual.style.setProperty("--grey", V.grey);
    }

    if (stage.sig !== sig) {
      stage.sig = sig;
      fillStageLayer(stage.under, cols, rows, V.swaporder);
      fillStageLayer(stage.over, cols, rows, V.swaporder);
      stage.index = -1;
    }
    showPair(0, true);
  }

  /* Which two works the frame is holding. Called when the scroll crosses
     into another pair, not every frame. */
  function showPair(i, force) {
    if (!force && stage.index === i) return;
    stage.index = i;
    var cur = WORKS[i];
    var next = WORKS[i + 1] || null;

    /* With the frame on each work's own proportion, the grid is rebuilt
       when the number of rows that keeps the cells square changes —
       once at a crossing, not once a frame. */
    if (stage.auto) {
      var want = rowsFor(stage.cols, arOf(cur) || 0.75, V.swapstyle);
      if (want !== stage.rows) {
        stage.rows = want;
        [stage.under, stage.over].forEach(function (layer) {
          layer.style.setProperty("--rows", want);
        });
        fillStageLayer(stage.under, stage.cols, want, V.swaporder);
        fillStageLayer(stage.over, stage.cols, want, V.swaporder);
      }
    }

    function paint(layer, work) {
      var src = work ? srcOf(work) : "";
      var cells = layer.children;
      for (var k = 0; k < cells.length; k++) {
        var img = cells[k].firstChild;
        if (img.getAttribute("src") !== src) img.setAttribute("src", src);
      }
      layer.style.visibility = work ? "" : "hidden";
    }
    paint(stage.under, cur);
    paint(stage.over, next);

    function plain(img, work) {
      var src = work ? srcOf(work) : "";
      if (img.getAttribute("src") !== src) img.setAttribute("src", src);
      img.style.visibility = work ? "" : "hidden";
    }
    plain(stage.plainUnder, cur);
    plain(stage.plainOver, next);

    // The pixels are of the work coming, so they are redrawn for it.
    stage.source = null;
    stage.blocks = 0;
    stage.pixel.style.visibility = next ? "" : "hidden";
    if (next && V.swapstyle === "pixels") drawStagePixels(0);

    function say(line, work) {
      line.title.textContent = work ? work.title : "";
      line.tags.textContent = work
        ? (work.year || "") + (work.category ? " · " + work.category : "") : "";
    }
    say(stage.lineA, cur);
    say(stage.lineB, next);
    stage.count.textContent = (i + 1) + " / " + WORKS.length;
  }

  /* The work coming, drawn small and blown back up — and getting finer
     as the crossing goes on, so it resolves rather than appears. The
     canvas is a few dozen pixels across, so redrawing it as the count
     changes costs next to nothing; it is drawn from a source of its
     own, since a lazily-loaded image reports itself loaded long before
     it can be drawn. */
  function drawStagePixels(t) {
    var next = WORKS[stage.index + 1];
    if (!next) return;
    var coarse = Math.max(3, V.blocks);
    // Coarse at the start, fine by the end, in steps so the redraws are
    // countable rather than one a frame.
    var want = Math.round(coarse + (110 - coarse) * Math.pow(t, 2));
    want = Math.max(3, Math.round(want / 3) * 3);
    var ar = stage.auto ? (stage.ar || 0.75) : shapeAr(V.swapshape);
    if (want === stage.blocks && Math.abs((stage.pixAr || 0) - ar) < 0.01) return;

    if (!stage.source || stage.sourceFor !== next.id) {
      stage.sourceFor = next.id;
      stage.blocks = 0;
      var img = stage.source = new Image();
      img.decoding = "async";
      img.addEventListener("load", function () {
        stage.blocks = 0;
        drawStagePixels(stage.t > 0 ? stage.t : 0);
      });
      img.src = srcOf(next);
      return;
    }
    var source = stage.source;
    if (!source.naturalWidth) return;

    var cw = want;
    var ch = Math.max(2, Math.round(cw / ar));
    stage.blocks = want;
    stage.pixAr = ar;
    stage.pixel.width = cw;
    stage.pixel.height = ch;
    var ctx = stage.pixel.getContext("2d");
    if (!ctx) return;
    // Whole, or filling the frame — the same choice the photographs
    // themselves are under, so the blocks land where the picture does.
    var scale = V.swapfit === "contain"
      ? Math.min(cw / source.naturalWidth, ch / source.naturalHeight)
      : Math.max(cw / source.naturalWidth, ch / source.naturalHeight);
    var dw = source.naturalWidth * scale;
    var dh = source.naturalHeight * scale;
    ctx.clearRect(0, 0, cw, ch);
    try {
      ctx.drawImage(source, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    } catch (e) { /* nothing to draw yet */ }
  }

  /* The scroll, turned into a place in the run of works: which pair the
     frame is holding, and how far through their crossing it is. */
  function frameStage() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var r = stage.el.getBoundingClientRect();
    var steps = Math.max(1, WORKS.length - 1);
    var travel = r.height - vh;
    if (travel <= 0) return;

    var u = -r.top / travel;
    u = u < 0 ? 0 : u > 1 ? 1 : u;

    var x = u * steps;
    var i = Math.min(steps - 1, Math.floor(x));
    var t = x - i;
    // The last work has nothing coming after it, so it simply rests.
    if (u >= 1) { i = steps; t = 0; }

    showPair(i);
    if (stage.auto) {
      var a0 = arOf(WORKS[i]) || 0.75;
      var a1 = arOf(WORKS[i + 1]) || a0;
      var an = a0 + (a1 - a0) * t;
      if (Math.abs(an - (stage.ar || 0)) > 0.0008) {
        stage.ar = an;
        stage.visual.style.setProperty("--ar", an.toFixed(4));
        stage.card.style.setProperty("--arn", an.toFixed(4));
        if (V.swapstyle === "pixels") drawStagePixels(stage.t || 0);
      }
    }
    /* Size and place travel across the crossing the same way the
       proportion does, so the arriving work settles into its own. */
    var m0 = metricsOf(WORKS[i]);
    var m1 = WORKS[i + 1] ? metricsOf(WORKS[i + 1]) : m0;
    var size = m0.size + (m1.size - m0.size) * t;
    var dx = m0.dx + (m1.dx - m0.dx) * t;
    var dy = m0.dy + (m1.dy - m0.dy) * t;

    /* And the travel itself: through a crossing the frame slides across
       the window rather than standing still while its squares change.
       The direction turns over at every crossing, so where one ends is
       where the next begins and the run never jumps — right, then left,
       then right again. */
    if (V.swapmove !== "none") {
      var amt = V.swapmoveamt;
      var way = (i % 2 === 0) ? 1 : -1;
      var travelled = (t - 0.5) * amt * way;
      if (V.swapmove !== "vertical") dx += travelled;
      // Less room above and below than across, and the other way about,
      // so "both" reads as a diagonal rather than as one slide.
      if (V.swapmove !== "side") dy -= travelled * 0.45;
    }
    var had = stage.metrics;
    if (!had || Math.abs(had.size - size) > 0.002 ||
        Math.abs(had.dx - dx) > 0.02 || Math.abs(had.dy - dy) > 0.02) {
      stage.metrics = { size: size, dx: dx, dy: dy };
      stage.card.style.setProperty("--size", size.toFixed(3));
      stage.card.style.setProperty("--dx", dx.toFixed(2));
      stage.card.style.setProperty("--dy", dy.toFixed(2));
    }

    var q = Math.round(t * 1000) / 1000;
    if (q !== stage.t) {
      stage.t = q;
      // On the card, not the frame: the meta line below is the frame's
      // sibling, and a property set on the frame inherits downwards
      // only — the two lines would never see the crossing.
      stage.card.style.setProperty("--t", q);
      if (V.swapstyle === "pixels") drawStagePixels(q);
    }
  }

  /* -------------------------------------------------------------------
     Progress: one scroll listener, one frame, one number per card.
     ----------------------------------------------------------------- */
  var queued = false;

  function curve(x) {
    if (V.curve === "linear") return x;
    if (V.curve === "late") return x * x * x;
    return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  }

  var lastY = null;

  function frame() {
    queued = false;
    if (stage) { frameStage(); return; }
    if (reduceMotion) return;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var reach = (V.reach / 100) * vh;

    /* How far the page has moved since the last frame, for the churn
       that is driven by the scroll rather than by a clock. */
    var y = window.scrollY || window.pageYOffset || 0;
    var moved = lastY === null ? 0 : Math.abs(y - lastY);
    lastY = y;

    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var r = card.entry.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) {
        // Off screen, and so empty: a churning card that stayed full
        // out there would be finished before it was ever reached.
        if (card.churn) card.churn.aim(0);
        continue;
      }

      // Where the card's middle is on the way up the window: 0 as it
      // comes in at the bottom, 1 as it leaves at the top.
      var mid = r.top + r.height / 2;
      var t = 1 - (mid + reach / 2) / (vh + reach);
      t = t < 0 ? 0 : t > 1 ? 1 : t;

      var p;
      if (V.cycle === "bounce") {
        // Arrives on the way in and leaves again on the way out, with a
        // flat middle where the work is simply there to be looked at.
        var hold = .22;
        if (t < .5 - hold) p = t / (.5 - hold);
        else if (t > .5 + hold) p = (1 - t) / (.5 - hold);
        else p = 1;
      } else {
        p = Math.min(1, t / .55);
      }
      p = curve(Math.max(0, Math.min(1, p)));

      // Two decimals is finer than any eye on a 1000px card, and keeps
      // the style write off frames where nothing actually moved.
      var q = Math.round(p * 100) / 100;
      if (q !== card.p) {
        card.p = q;
        card.visual.style.setProperty("--p", q);
      }

      /* A card can also travel while it crosses the window: a drift of
         its own, up or down or to one side, in a direction that belongs
         to the work and at a pace set by the scroll. It is a transform,
         so nothing below it moves — the page's own layout is untouched
         and the drift costs one write a frame. */
      if (V.drift !== "none" && V.driftamt > 0) {
        var pass = (vh - mid) / vh;
        // Only the crossing itself; beyond the window the drift holds
        // at its end rather than running away with the scroll.
        var k = (pass - 0.5) * 2;
        k = k < -1 ? -1 : k > 1 ? 1 : k;
        var hx = hash01(workKey(card) + "~dx");
        var hy = hash01(workKey(card) + "~dy");
        var dx = 0, dy = 0;
        if (V.drift === "side" || V.drift === "both") {
          dx = (hx < 0.5 ? -1 : 1) * V.driftamt * k * (0.4 + hx * 0.6);
        }
        if (V.drift === "vertical" || V.drift === "both") {
          dy = (hy < 0.5 ? -1 : 1) * V.driftamt * k * (0.4 + hy * 0.6);
        }
        var tr = "translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0)";
        if (tr !== card.tr) { card.tr = tr; card.entry.style.transform = tr; }
      } else if (card.tr) {
        card.tr = "";
        card.entry.style.transform = "";
      }

      /* The churn, over the same arrival the other treatments use: how
         much of the card is up follows the card into the window, so it
         builds as it comes in rather than standing there finished. The
         tiles still change the whole time — the aim says how many are
         up, the churn says which. */
      if (card.churn) {
        card.churn.aim(card.churn.total * card.churn.keep * q);
        // The crossing this card makes: into the window at the bottom,
        // out of it at the top.
        if (moved && V.churnby === "scroll") {
          churnByScroll(card, moved, vh + r.height);
        }
      }
    }
  }

  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(frame);
  }

  function measure() {
    feed.querySelectorAll(".lab-entry").forEach(function (el, i) {
      var key = el.dataset.work || String(i);
      /* Either every card at the width the slider says, or each work at
         its own — the chosen width is the largest, and the spread says
         how far below it the smallest may fall. The number is the
         work's own, so the run of sizes is the same every time. */
      var f = 1;
      if (V.sizes === "random") {
        var low = 1 - (V.sizespread / 100) * 0.62;
        f = low + (1 - low) * hash01(key);
      }
      el.style.width = (V.width * f).toFixed(2) + "%";

      var side = V.align;
      if (side === "alternate") side = i % 2 ? "end" : "start";
      if (side === "random") side = hash01(key + "~side") < 0.5 ? "start" : "end";
      if (side === "scatter") {
        // Anywhere across the room the card doesn't fill, so the column
        // of works reads as placed rather than stacked.
        var free = Math.max(0, 100 - V.width * (V.sizes === "random"
          ? 1 - (V.sizespread / 100) * 0.62 + ((V.sizespread / 100) * 0.62) * hash01(key) : 1));
        el.style.marginInlineStart = (free * hash01(key + "~place")).toFixed(2) + "%";
        el.style.marginInlineEnd = "0";
      } else {
        el.style.marginInlineStart = (side === "end" || side === "centre") ? "auto" : "0";
        el.style.marginInlineEnd = (side === "start" || side === "centre") ? "auto" : "0";
      }
    });
    if (stage) stage.card.style.width = V.width + "%";
  }

  /* What the readout prints: the rules that would travel to style.css if
     this is the one. Only the treatment actually on screen, so it is
     something you could paste rather than a dump of the bench. */
  function describe() {
    var t = V.mode === "swap" ? "swap"
      : V.mode === "compare" ? null : V.treatment;
    var lines = [];
    function say(name, pairs) {
      lines.push("/* " + name + " */");
      pairs.forEach(function (p) { lines.push("  " + p[0] + ": " + p[1] + ";"); });
    }
    var all = {
      tiles: function () {
        var out = [["--cols", V.cols], ["--span", (V.span / 100).toFixed(2)],
          ["--gap", V.gap + "px"], ["order", V.order], ["grow", V.grow],
          ["--tsoft", Math.max(0.004, (V.span / 100) * (V.tilesoft / 100)).toFixed(3)],
          ["tint", V.tint]];
        if (V.tint !== "none") {
          out.push(["palette", V.palette + ": " + paletteNow().join(" ")]);
          out.push(["--flash", (V.flash / 100).toFixed(2)]);
          if (V.tint === "solid") out.push(["coloured-share", V.tintshare + "%"]);
        }
        if (V.churn) {
          out.push(["churn", "on, up to " + V.churnkeep + "% up, built on arrival, driven by " + V.churnby +
            (V.churnby === "scroll"
              ? " (" + (1 + (V.churnrate / 100) * 5).toFixed(1) + " passes of the grid per crossing)"
              : ", rate " + V.churnrate + "%")]);
        }
        return out;
      },
      dim: function () {
        return [["--preview-dim", (V.rest / 100).toFixed(2)],
          ["--preview-full", (V.hover / 100).toFixed(2)],
          ["driven-by", V.scrolllinked ? "scroll" : "pointer"]];
      },
      mask: function () {
        return [["mask-image", maskFor("mask")], ["from", V.direction]];
      },
      clean: function () { return [["nothing", "the photograph as it is"]]; }, // the readout prints CSS, so it stays English
      sharpen: function () {
        return [["blur", V.blur + "px"], ["grayscale", V.grey + "%"],
          ["contrast", "+" + V.punch + "%"], ["mode", V.pixels ? "pixelated" : "blur"]];
      },
      slits: function () {
        return [["count", V.slits], ["running", V.slitdir],
          ["order", V.slitorder], ["--span", (V.slitspan / 100).toFixed(2)]];
      },
      swap: function () {
        return [["style", V.swapstyle], ["--cols", V.swapcols],
          ["rows", "from " + (V.swapshape === "auto" ? "each work" : V.swapshape)],
          ["object-fit", V.swapfit],
          ["--span", (V.swapspan / 100).toFixed(2)],
          ["--soft", Math.max(0.004, (V.swapfade / 100) * (V.swapspan / 100)).toFixed(3)],
          ["order", V.swaporder], ["hold", V.swaphold + "vh a work"],
          ["gap-to-background", V.swapgap], ["text-swaps", V.swaptext],
          ["size-vary", V.sizes === "random" ? V.sizespread + "%" : "none"],
          ["place", V.swapdrift + "vw"],
          ["travel", V.swapmove === "none" ? "none" : V.swapmove + " " + V.swapmoveamt + "vw"]];
      },
      window: function () {
        return [["mask-image", maskFor("window")],
          ["mask-size", (V.winshape === "band" ? "100% " : V.win + "% ") + V.win + "%"],
          ["travel", V.wintravel]];
      }
    };
    if (V.mode === "swap") {
      // The scrolled treatments' clock doesn't run in this mode: the
      // scroll is walking through the works, not carrying one past.
      lines.push("החלפה במקום: " + WORKS.length + " עבודות, " + V.swaphold + "% מסך לכל אחת");
      lines.push("מסגרת: ברוחב " + V.width + "%, פרופורציה " +
        (V.swapshape === "auto" ? "לפי העבודה" : V.swapshape) +
        ", " + (V.swapfit === "contain" ? "בלי חיתוך" : "ממלא וחותך"));
    } else {
      lines.push("גלילה: " + V.cycle + ", " + V.curve + ", על פני " + V.reach + "% מהמסך");
      lines.push("כרטיס: ברוחב " + V.width + "%" +
        (V.sizes === "random"
          ? " (רנדומלי, הפרש עד " + Math.round(V.sizespread * 0.62) + "%)" : "") +
        ", " + V.align +
        (V.drift === "none" ? "" : ", drift " + V.drift + " " + V.driftamt + "px") +
        ", קו " + (V.sketch ? "דלוק" : "כבוי"));
    }
    lines.push("");
    if (t) say(t, all[t]());
    else Object.keys(all).forEach(function (k) { say(k, all[k]()); });
    readout.textContent = lines.join("\n");
  }

  /* Which groups of knobs are in play, so the rest can go quiet. A
     crossing made of a mask is steered from the mask's own group, so in
     that mode two groups are live at once. */
  function markGroups() {
    var live = null;
    if (V.mode === "swap") {
      live = { swap: true };
      if (V.swapstyle !== "tiles" && V.swapstyle !== "fade") {
        live[V.swapstyle === "slits" ? "slits" : V.swapstyle] = true;
      }
    } else if (V.mode !== "compare") {
      live = {};
      live[V.treatment] = true;
    }
    Object.keys(groupEls).forEach(function (t) {
      groupEls[t].dataset.idle = live && !live[t] ? "true" : "false";
    });
  }

  /* The line printed under a saved look: enough to tell two of them
     apart in the list without opening either. */
  function describeShort() {
    if (V.mode === "swap") {
      return "החלפה במקום · " + V.swapstyle + " · " + V.swapcols + " לרוחב · " +
        (V.swapshape === "auto" ? "פרופורציה לפי העבודה" : V.swapshape) +
        (V.swapfit === "contain" ? " · בלי חיתוך" : "");
    }
    return (V.mode === "feed" ? "כל העבודות" : "כל התצוגות") + " · " +
      V.treatment + (V.treatment === "tiles" ? " · " + V.cols + " לרוחב" : "") +
      (V.churn ? " · מתחלפים בלי סוף" : "");
  }

  var shape = "";
  function apply() {
    // A change of what is on the bench rebuilds it; a change of a knob
    // only re-dresses what is already there.
    var next = V.mode + "|" + V.work + "|" + V.treatment;
    if (next !== shape) {
      shape = next;
      build();
    } else if (stage) {
      dressStage();
      frame();
    } else {
      cards.forEach(dress);
      measure();
      frame();
    }
    markGroups();
    describe();
  }

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", function () { measure(); queue(); });

  apply();
})();

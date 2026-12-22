/* A log of the trip to a work and back, for reading on a phone.

   The feed is asked for this by hand — index.html?log=1 — and it is
   the only thing that loads this file. It touches nothing: it watches
   the page, writes what it sees into the tab's own store, which
   survives the trip, and prints it in a panel at the foot of the
   screen. Open the feed with ?log=1, scroll to the middle of a
   crossing, press the work arriving, come back, and send me the
   panel. */
(function () {
  "use strict";

  var KEY = "trip-log";
  var started = Date.now();

  function kept() {
    try { return window.sessionStorage.getItem(KEY) || ""; } catch (e) { return ""; }
  }

  function say(line) {
    var text = kept();
    text += (text ? "\n" : "") + line;
    try { window.sessionStorage.setItem(KEY, text); } catch (e) {}
    draw();
  }

  function at() {
    return String(Date.now() - started).padStart(4, " ") + "ms ";
  }

  function line() {
    var n = document.querySelector(".swap-line.is-under .swap-title");
    return n ? n.textContent.trim() : "(none)";
  }

  function y() {
    return Math.round(window.scrollY);
  }

  function leftFor() {
    try { return window.sessionStorage.getItem("feed-left-for") || "-"; } catch (e) { return "?"; }
  }

  function navType() {
    var nav = window.navigation;
    if (nav && nav.activation && nav.activation.navigationType) return nav.activation.navigationType;
    var entries = window.performance && window.performance.getEntriesByType
      ? window.performance.getEntriesByType("navigation") : null;
    if (entries && entries[0]) return entries[0].type;
    var legacy = window.performance && window.performance.navigation;
    return legacy ? "legacy:" + legacy.type : "?";
  }

  /* The panel. */
  var panel, body;

  function build() {
    panel = document.createElement("div");
    panel.setAttribute("style", [
      "position:fixed", "inset-inline:0", "bottom:0", "z-index:99999",
      "max-height:46vh", "overflow:auto", "background:rgba(12,12,12,.92)",
      "color:#f2f2f2", "font:10px/1.45 ui-monospace,monospace",
      "padding:8px 10px 10px", "white-space:pre-wrap", "direction:ltr",
      "text-align:left", "-webkit-user-select:text", "user-select:text"
    ].join(";"));
    var bar = document.createElement("div");
    bar.setAttribute("style", "display:flex;gap:8px;margin-bottom:6px;font-size:11px");
    ["clear", "hide"].forEach(function (name) {
      var b = document.createElement("button");
      b.textContent = name;
      b.setAttribute("style", "font:11px/1 ui-monospace,monospace;padding:4px 8px;border:1px solid #666;background:#222;color:#eee;border-radius:4px");
      b.addEventListener("click", function () {
        if (name === "clear") {
          try { window.sessionStorage.removeItem(KEY); } catch (e) {}
          draw();
        } else {
          panel.style.display = "none";
        }
      });
      bar.appendChild(b);
    });
    panel.appendChild(bar);
    body = document.createElement("div");
    panel.appendChild(body);
    document.body.appendChild(panel);
  }

  function draw() {
    if (!body) return;
    body.textContent = kept();
    panel.scrollTop = panel.scrollHeight;
  }

  function begin() {
    build();
    draw();
    say("---- feed opened ----");
    say(at() + "nav=" + navType()
      + " ref=" + (document.referrer || "-").replace(/^https?:\/\/[^/]+\//, "")
      + " hash=" + (window.location.hash || "-")
      + " left=" + leftFor()
      + " y=" + y()
      + " pagereveal=" + ("onpagereveal" in window ? "yes" : "no")
      + " vt=" + (typeof document.startViewTransition === "function" ? "yes" : "no"));

    [0, 150, 400, 800, 1500, 2500].forEach(function (ms) {
      window.setTimeout(function () {
        say(at() + "line=" + line() + " y=" + y());
      }, ms);
    });

    window.addEventListener("pagehide", function (e) {
      say(at() + "pagehide persisted=" + (e && e.persisted) + " y=" + y() + " line=" + line());
    });

    window.addEventListener("pageshow", function (e) {
      say(at() + "pageshow persisted=" + (e && e.persisted) + " y=" + y() + " line=" + line());
      if (e && e.persisted) {
        [60, 250, 600, 1200].forEach(function (ms) {
          window.setTimeout(function () {
            say(at() + "  after it: line=" + line() + " y=" + y());
          }, ms);
        });
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", begin);
  } else {
    begin();
  }
})();

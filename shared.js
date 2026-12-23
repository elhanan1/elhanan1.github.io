/**
 * Shared behaviour for every page: the collapsing nav, and whichever
 * page-specific module matches document.body.dataset.page ("home",
 * "project", "studies", "course", "about"). Reads all content from
 * window.SITE_DATA
 * (data/works.js), which must be loaded before this file.
 */
(function () {
  "use strict";

  var DATA = window.SITE_DATA;

  /* A work marked `draft: true` stays in the content file but is left
     out of the site: out of the home feed, out of whichever course
     holds it, and out of the Previous/Next run — so something can be
     written up over several sittings without showing half-finished.
     The studio's preview (?preview=1) keeps them in, so a draft can be
     seen in place before it is published.

     Which is to say it is a question about one work, answered while the
     runs of works are being resolved (see buildIndex) rather than by
     copying the whole content file first with the drafts taken out of
     it. That copy was a second structure to keep in step with the real
     one, and the only thing it did was drop some array entries. */
  var showDrafts = window.location.search.indexOf("preview=1") > -1;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* A real pointer, not a finger. `hover: hover` alone isn't enough:
     some phones and tablets answer it yes, which is the same trap the
     stylesheet has to dodge in its own hover rules. The whole site
     asks this one question in one place. */
  var finePointer =
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* The width of the smaller of the two files every photograph is made
     at — the same number as MEDIUM_WIDTH in scripts/generate-images.py
     and in the studio (admin.html), which are the two things that write
     the files. Here it is the one question asked of it: whether it
     already holds more pixels than the screen can show, in which case
     the large file is never fetched at all. Change one, change all
     three. (The large one's width is the generator's business; nothing
     here needs to know it.) */
  var MEDIUM_WIDTH = 600;

  /* The course a run of works is being shown inside, when there is one:
     set by a course's page, and by a work opened from one. Every link
     to a work carries it (see workHref), so the arrows in the margins,
     the swipe from one work to the next and the way back all stay
     inside the course instead of dropping you into the main feed.
     `backToLabel` is what a Back link on a work says — "selected
     works" out of the main feed, the course's own name out of a
     course. */
  var inCourse = null;
  var backToLabel = "works";

  /* Read before anything asks anything of it, and after the drafts have
     been taken out: what is indexed is what the site shows. */
  var index = buildIndex(DATA);


  /* The menu, the logo and the year in the footer are the same on every
     page, so they are written once here rather than copied into each
     one. Every page carries an empty <nav class="site-nav"> where it
     goes and a <span id="year"> in its footer; the rest is this.

     The links are the sections of the site and the one thing on the
     page that isn't content, which is why they are a list here rather
     than part of the content file: adding a section is a change to the
     site, not to what is in it. `data-nav` is what initNav marks the
     current one by. */
  var SECTIONS = [
    { href: "index.html#work", nav: "work", label: "works" },
    { href: "studies.html", nav: "studies", label: "Studies" },
    { href: "about.html", nav: "about", label: "About" }
  ];

  /* The mark: two discs, each with a chevron cut clean out of it and a
     gap down the middle where they meet. The cuts are holes rather
     than strokes of the background colour, so whatever the mark sits
     on shows through them; the ink is the page's own, so the mark
     turns over with the theme rather than staying black on a dark
     page. Drawn at 288.631 x 178.183 and scaled by the nav. */
  function logoSvg() {
    var left = "M26.077 26.077 C42.188 9.965 64.446 0 89.031 0"
      + " C105.145 0 120.259 4.281 133.298 11.767 L133.298 166.295"
      + " C120.259 173.782 105.145 178.063 89.031 178.063"
      + " C64.548 178.063 42.372 168.18 26.277 152.186 L89.031 89.431"
      + " L88.831 89.231 L89.031 89.031 Z"
      + " M0 89.031 C0 70.972 5.377 54.168 14.617 40.134"
      + " L63.715 89.231 L14.777 138.169 C5.439 124.087 0 107.194 0 89.031 Z";
    var right = "M152.018 13.888 C165.782 5.168 182.101 0.12 199.6 0.12"
      + " C224.185 0.12 246.443 10.086 262.554 26.197 L199.6 89.152"
      + " L199.8 89.352 L199.6 89.551 L262.354 152.306"
      + " C246.259 168.3 224.083 178.183 199.6 178.183"
      + " C182.101 178.183 165.782 173.135 152.018 164.415 Z"
      + " M224.917 89.352 L274.014 40.254 C283.254 54.289 288.631 71.092"
      + " 288.631 89.152 C288.631 107.315 283.192 124.207 273.855 138.29 Z";
    return '<svg viewBox="0 0 288.631 178.183" aria-hidden="true"'
      + ' focusable="false" fill="var(--fg)">'
      + '<path d="' + left + '"/>'
      + '<path d="' + right + '"/>'
      + '</svg>';
  }

  function buildNav(nav) {
    var name = (DATA && DATA.person && DATA.person.name) || "";
    var logo = document.createElement("a");
    logo.className = "menu-logo";
    logo.href = "index.html";
    logo.setAttribute("aria-label", name ? name + " — home" : "Home");
    logo.innerHTML = logoSvg();

    var controls = document.createElement("div");
    controls.className = "nav-controls";

    /* The ground the open menu reads against on a narrow screen, where a
       work's photo and its text run the full width and pass right under
       the words. It grows out of the dot, centred on the middle of the
       menu's own text, and runs off the corner. */
    var disc = document.createElement("span");
    disc.className = "menu-disc";
    disc.setAttribute("aria-hidden", "true");

    var row = document.createElement("div");
    row.className = "menu-row";
    SECTIONS.forEach(function (section) {
      var a = document.createElement("a");
      a.href = section.href;
      a.dataset.nav = section.nav;
      a.textContent = section.label;
      row.appendChild(a);
    });

    var dot = document.createElement("button");
    dot.className = "dot";
    dot.type = "button";
    dot.setAttribute("aria-label", "Open menu");

    controls.appendChild(disc);
    controls.appendChild(row);
    controls.appendChild(dot);
    nav.appendChild(logo);
    nav.appendChild(controls);
  }

  function start() {
    initNav();
    /* The footer's one line, which every page carries and none of them
       spells out: the name is in the content file, and the year is
       whatever year it is. No © in front of it — the work is the
       claim, and a reserved-rights mark on a student's portfolio is a
       small thing asserting itself. */
    var copyright = document.getElementById("copyright");
    if (copyright) {
      copyright.textContent = new Date().getFullYear()
        + (DATA && DATA.person ? " " + DATA.person.name : "");
    }
    // A page coming back from the back/forward cache carries whatever
    // state it was frozen with; an arming that never fired is part of
    // that, and would be spent on the wrong navigation.
    window.addEventListener("pageshow", disarmSkip);
    var page = document.body.dataset.page;
    /* On the root element, where the view-transition pseudo-elements
       live: the CSS needs to know which of a pair's two snapshots is the
       project page's (the bigger, sharper one) to keep on screen. What
       it names is the part a page plays in that pair — a feed of cards,
       or a work's own page — rather than which page it is, so a
       course, which is the same feed over a different run of works,
       answers to the same name as the home page here. */
    document.documentElement.dataset.page = page === "course" ? "home" : page;
    // Set by a sideways swipe just before it navigates, and consumed
    // here: this arrival slides in from the side instead of lifting.
    /* Read on every page so a direction left over from a move that
       never happened is cleared rather than kept, but acted on only
       where a sideways move can land: the feed wearing data-slide sent
       the whole page sliding out on its next navigation instead of
       lifting a card. */
    var slide = readSlide();
    if (slide && page === "project") {
      document.documentElement.dataset.slide = slide;
    }
    /* The logo asks for the site itself, and says so the same way: read
       on every page so a mark left by a tap that never travelled is
       cleared rather than kept, and acted on only where that tap can
       land, which is the feed. */
    var entering = readEnter();
    if (entering && page === "home") {
      document.documentElement.dataset.enter = entering;
      // Taken off once it has been spent, or the next move out of the
      // feed would read it as its own and send the page back up.
      afterArrival(function () {
        delete document.documentElement.dataset.enter;
      });
    }
    if (page === "home") initHome();
    if (page === "project") initProject();
    if (page === "studies") initStudies();
    if (page === "course") initCourse();
    if (page === "about") initAbout();

    /* Every link that navigates within the site, in one pass, after the
       page has built whatever it builds. It used to be five calls from
       five places, over selectors that overlapped on the nav and the
       footer and so ran over the same anchors two and three times; the
       only thing that kept the menu working was that initNav happens to
       run first and tapToOpen refuses a second handler. That order is
       now written down rather than relied upon: the nav wires its own
       anchors above, with the extra job they carry, and this picks up
       everything else — whichever of these any given page has. */
    tapLinks(".site-nav a, .site-footer a, .back-link,"
      + " .project-nav a, .course-links a");
  }

  /* -------------------------------------------------------------------
     One scroll, one frame.

     Four things on this site follow the scroll: the menu collapsing,
     the name's letters lifting away, every sketch drawing itself, and
     a work's floating way back. Each had grown its own scroll listener
     and its own requestAnimationFrame gate, which on the home page
     meant three separate frames' work — and each of them starts by
     measuring something, so the browser was asked to settle the layout
     three times over to answer three questions about the same scroll
     position.

     So they share one listener and one frame. Each job is handed the
     scroll position, already read, and they run back to back inside a
     single frame: the measurements fall together and the layout is
     settled once.
     ----------------------------------------------------------------- */
  var scrollJobs = [];
  var resizeJobs = [];
  var framePending = false;

  /* `run` is called with the current scroll position, on the frame
     after a scroll — and once now, so a page that opens part-way down
     is right from the start. */
  function eachScroll(run) {
    if (!scrollJobs.length) {
      window.addEventListener("scroll", queueFrame, { passive: true });
    }
    scrollJobs.push(run);
    run(window.scrollY || window.pageYOffset || 0);
  }

  /* Anything that has to be measured again when the window changes
     size. Card widths are responsive and almost every measurement here
     moves with them, so these run first and the scroll jobs follow in
     the same frame. */
  function eachResize(run) {
    if (!resizeJobs.length) {
      window.addEventListener("resize", queueFrame, { passive: true });
      window.addEventListener("orientationchange", queueFrame);
    }
    resizeJobs.push(run);
  }

  function queueFrame(e) {
    if (e && (e.type === "resize" || e.type === "orientationchange")) {
      measurePending = true;
    }
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(runFrame);
  }

  var measurePending = false;

  function runFrame() {
    framePending = false;
    if (measurePending) {
      measurePending = false;
      for (var m = 0; m < resizeJobs.length; m++) resizeJobs[m]();
    }
    var y = window.scrollY || window.pageYOffset || 0;
    for (var i = 0; i < scrollJobs.length; i++) scrollJobs[i](y);
  }

  /* -------------------------------------------------------------------
     Nav: collapses into a dot after a small scroll, expands on
     hover (desktop) or tap (mobile/touch).
     ----------------------------------------------------------------- */
  function initNav() {
    var nav = document.querySelector(".site-nav");
    if (!nav) return;
    // The page carries the empty element; what goes in it is written
    // here. A page that has its own nav markup is left as it is.
    if (!nav.children.length) buildNav(nav);
    var dot = nav.querySelector(".dot");
    var threshold = 72;
    // Where the page stood when the menu was tapped open, so scrolling
    // away can close it again. Null whenever the menu isn't open.
    var openedAt = null;
    /* Set while the menu is standing in the state the page before it
       was left in: the arrival isn't over, and the move to the state
       this page actually calls for is waiting for it. A scroll that
       lands in there moves nothing, which is what the rest of the page
       does under a transition as well. */
    var holding = false;
    var discBeat = null;
    var moveBeat = null;
    /* The disc on its way down. It shrinks to nothing at the dot's
       place, and the dot is held back by a beat so that it arrives
       after the disc has gone rather than inside it — the stylesheet
       keeps the length of the beat, this only says when it applies.
       Taken off the moment the dot has finished arriving, so a dot that
       comes back from a plain scroll is never late. */
    function holdTheDot() {
      nav.classList.add("disc-closing");
      window.clearTimeout(discBeat);
      /* A safety net and nothing more: the dot's own animation takes
         this off as it ends, and there are ways to close the menu that
         leave the dot no arrival to play at all. */
      discBeat = window.setTimeout(function () {
        nav.classList.remove("disc-closing");
      }, 1200);
    }

    /* Which way the menu is moving, worn by the nav for as long as the
       move takes. The stylesheet hangs the dot's beat on these rather
       than on the states themselves, so that a menu which is simply in a
       state — a page arriving in the one it was left in — has nothing
       to play. Taken off at the end, which changes nothing: the state
       underneath already holds the place the move ends on.

       The class is taken off and put back with a reflow between, so that
       a move interrupting another one starts rather than carries on from
       wherever the first had got to. */
    function moveNav(way) {
      nav.classList.remove("opening", "shutting");
      void nav.offsetWidth;
      nav.classList.add(way);
      window.clearTimeout(moveBeat);
      moveBeat = window.setTimeout(function () {
        nav.classList.remove("opening", "shutting");
      }, 1200);
    }

    function collapse() {
      var wasOpen = nav.classList.contains("expanded");
      openedAt = null;
      if (!wasOpen) return;
      holdTheDot();
      moveNav("shutting");
      nav.classList.remove("expanded");
    }

    function onScroll(y) {
      if (holding) return;
      if (y === undefined) y = window.scrollY || window.pageYOffset || 0;
      var collapsed = y > threshold;
      var was = nav.classList.contains("collapsed");
      var wasOpen = nav.classList.contains("expanded");
      if (!collapsed) {
        // Closing the menu first, so that the move this ends on is the
        // one you are actually watching: the row coming out, not the
        // disc going down behind it.
        collapse();
        nav.classList.remove("collapsed");
        /* Nothing is being handed to the dot at the top of the page:
           there is no dot there. Left on, it would make the next dot to
           come back from a scroll late for no reason. */
        nav.classList.remove("disc-closing");
        /* Only where there was a dot to go. Scrolling up out of an open
           menu, the dot is already away — calling that an opening would
           play it out of a size it never had, which is a dot flashing
           on at the top of the page for a quarter second. */
        if (was && !wasOpen) moveNav("opening");
        return;
      }
      if (!was) moveNav("shutting");
      nav.classList.add("collapsed");
      // Scrolling with the menu open closes it — on a touch screen it
      // otherwise sits over the work you're scrolling to, with no way
      // back but tapping exactly beside it. The few pixels of slack are
      // for the scroll a tap itself often nudges out of the page, which
      // would otherwise shut the menu the instant it opened.
      if (openedAt !== null && Math.abs(y - openedAt) > 8) {
        collapse();
      }
    }

    /* The arrival. The menu is the one thing on screen that doesn't
       belong to the page you are leaving, so it is named for the view
       transition and stays where it is while the page goes; the
       stylesheet drops the old picture of it outright, and what is on
       screen for the length of the trip is this menu, live.

       So it is born in the state the page before it was left in, and
       moves from there to the state this page calls for — at once,
       while the page is still coming in, because that is when you are
       looking at it. When the two are the same, which is the usual
       case, there is nothing to move and nothing happens: the menu was
       never the thing you navigated. */
    var leftAs = readNavState();
    var standing = window.scrollY > threshold ? "dot" : "row";
    nav.classList.add("instant");
    nav.classList.toggle("collapsed", (leftAs || standing) !== "row");
    nav.classList.toggle("expanded", leftAs === "open");
    /* Held for the two frames below and no longer. It is not the
       transition being waited for — it is the page's own scroll coming
       back, which lands in here as a scroll like any other and would
       otherwise put the menu in its new state before there was anything
       to move it from. */
    holding = true;
    nextFrame(release);

    /* Registered here rather than above, because joining the shared
       frame runs the job once straight away: with the hold on, that
       first call does nothing, and the menu's real starting state is
       settled by release() below. */
    eachScroll(onScroll);

    function release() {
      nav.classList.remove("instant");
      /* A frame with the hold still on, so the rule that takes the
         transitions off is gone before the classes that do the moving
         change. Both in one recalculation is asking the browser to find
         a state to move from in the same breath as the move. */
      nextFrame(function () {
        holding = false;
        /* A menu that was open when the page was left is closed here,
           the same way tapping beside it closes one: it isn't open on a
           page you have only just arrived at. Only where the page has
           come back scrolled, though — at the top of one, closing it is
           the scroll's own job below, which knows that a menu coming out
           of open has no dot to play away. */
        if (window.scrollY > threshold) collapse();
        onScroll();
      });
    }

    /* Two frames — or a beat, if the page was opened in a tab nobody
       is looking at yet. A background tab is given no frames at all, and
       the menu would sit there with its animations switched off until
       the tab was looked at, which is the one state this must never be
       left in. */
    function nextFrame(run) {
      var spent = false;
      function once() {
        if (spent) return;
        spent = true;
        run();
      }
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(once);
      });
      window.setTimeout(once, 400);
    }

    window.addEventListener("pagehide", function () {
      writeNavState(navState());
    });

    /* What the menu looks like as the page leaves, which is all the next
       page needs: the row, the row standing on its disc, or the dot. A
       pointer resting on the nav holds the row open without a class of
       its own, so it is asked directly — but only where a pointer is
       really a pointer, since a touch screen can leave :hover on long
       after the tap. */
    function navState() {
      if (!nav.classList.contains("collapsed")) return "row";
      if (nav.classList.contains("expanded")) return "open";
      if (finePointer && nav.matches(":hover")) return "row";
      return "dot";
    }

    /* One handler for every way out through the menu, doing both jobs.
       The logo had kept a second one of its own for the mark, which is
       the arrangement that leaves a tap half done: one listener writes
       the mark while the other decides the finger moved, and the link
       goes nowhere.

       The jobs: a work's page names five of its pieces when it loads
       and the stylesheet names three more, and those names stay on
       until something takes them off — so any way out through the menu
       would otherwise carry them into a transition with nothing to pair
       them with. And the logo asks for the site itself rather than a
       card, which is the arrival the feed comes down for. */
    nav.querySelectorAll("a").forEach(function (a) {
      var isLogo = a.classList.contains("menu-logo");
      tapToOpen(a, function () {
        if (isLogo) writeEnter("push");
        unnameEverything();
      });
    });

    if (dot) {
      onTap(dot, function () {
        var open = nav.classList.toggle("expanded");
        openedAt = open ? window.scrollY : null;
        moveNav(open ? "opening" : "shutting");
        if (!open) holdTheDot();
      });

      // The disc's hand-off is over the moment the dot is all the way
      // in, whatever closed the menu.
      dot.addEventListener("animationend", function (e) {
        if (e.animationName === "dot-pop-in") {
          nav.classList.remove("disc-closing");
        }
      });
    }

    /* The pointer is the other way the menu opens and closes, and the
       one the stylesheet does by itself off :hover — so these two say
       out loud what is happening, which is what the dot's beat and the
       disc's hand-off are hung on. */
    if (finePointer) {
      nav.addEventListener("mouseenter", function () {
        if (nav.classList.contains("collapsed") &&
            !nav.classList.contains("expanded")) {
          moveNav("opening");
        }
      });
      nav.addEventListener("mouseleave", function () {
        if (nav.classList.contains("collapsed") &&
            !nav.classList.contains("expanded")) {
          moveNav("shutting");
          holdTheDot();
        }
      });
    }

    document.addEventListener("click", function (e) {
      if (nav.classList.contains("expanded") && !nav.contains(e.target)) {
        collapse();
      }
    });

    /* The feed is the works page: "home" and "work" are two names for
       the same place, one the body's and one the link's, so the mark
       has to be told they match. */
    var current = document.body.dataset.page;
    if (current === "home") current = "work";
    /* A course is one page of the studies section, so it is Studies
       that is underlined while you are inside one — the section you
       are in, the same way the feed underlines Work. */
    if (current === "course") current = "studies";
    nav.querySelectorAll("a[data-nav]").forEach(function (a) {
      // A work's own page is not the works page: marking Work as the
      // current one drew it the same underline hovering does, so every
      // project looked like the link was being held down.
      if (a.dataset.nav === current) {
        a.setAttribute("aria-current", "page");
      }
    });
  }

  /* -------------------------------------------------------------------
     Home page: builds the works feed, and animates each sketch as it
     scrolls into view.
     ----------------------------------------------------------------- */
  function initHome() {
    var feed = document.getElementById("work");
    if (!feed || !DATA) return;

    var nameEl = document.querySelector(".hero .name");
    if (nameEl) {
      // The full stop is the hero's own, not part of the name the
      // page titles are built from.
      writeAsWave(nameEl, DATA.person.name + ".");
      waveOnScroll(nameEl);
    }
    var tagEl = document.querySelector(".hero .tagline");
    if (tagEl) tagEl.textContent = DATA.person.tagline;

    buildFeed(feed, index.feed);
  }

  /* -------------------------------------------------------------------
     The feed of cards, over whichever run of works it is given: the
     home page's works, or one course's. Everything a card does — the
     sketch drawn on scroll, the photo behind it, the lift into the
     work's own page and back — is the same either way.
     ----------------------------------------------------------------- */
  /* How a run of works is shown. One frame, held in the middle of the
     window, in which every work is built out of squares cut from its
     own photograph as the scroll carries the one before it away — on
     the home page and on a course's page alike. A reader who has asked
     for less movement gets the feed of cards instead, which is what
     this was and is still the whole of below. */
  /* Settled on the bench at tools/preview-lab.html, which is where to
     go to argue with any of them. Out here rather than inside the feed
     because a work opened in the middle of a crossing carries its
     half-built squares onto its own page and finishes them there, and
     the two have to be building the same grid. */
  var LOOK = {
    cols: 2,        // squares across
    span: 0.65,     // how much of a crossing the squares are spread over
    soft: 0.004,    // a single square's own crossing
    hold: 40,       // vh of scroll a work holds
    vary: 0.425,    // how much of a work's size is its own
    place: 8        // vw a work sits from the middle, its own each time
  };

  /* The grid a work arrives in. The feed builds one for the work coming
     up the page; a work opened in the middle of a crossing builds the
     same grid over its own photograph and finishes it there, so the two
     have to lay out their squares identically. */
  function squaresInto(box, cols, rows, src) {
    box.textContent = "";
    var frag = document.createDocumentFragment();
    for (var row = 0; row < rows; row++) {
      for (var col = 0; col < cols; col++) {
        var cell = document.createElement("i");
        cell.style.setProperty("--col", col);
        cell.style.setProperty("--row", row);
        cell.style.setProperty("--d", delayFor(col, row).toFixed(4));
        var img = document.createElement("img");
        img.alt = "";
        img.decoding = "async";
        if (src) img.src = src;
        cell.appendChild(img);
        frag.appendChild(cell);
      }
    }
    box.appendChild(frag);
  }

  /* How far through its arrival a work was when it was opened, left
     where the work's own page can pick it up. Alongside feed-left-geom
     and feed-left-for, and read once, like those. */
  var LEFT_PART = "feed-left-part";

  function rememberPart(id, part) {
    try {
      if (!part) { window.sessionStorage.removeItem(LEFT_PART); return; }
      window.sessionStorage.setItem(LEFT_PART, JSON.stringify({
        id: id, at: Date.now(), part: part
      }));
    } catch (e) {}
  }

  function takePart(id) {
    var saved = null;
    try {
      var raw = window.sessionStorage.getItem(LEFT_PART);
      window.sessionStorage.removeItem(LEFT_PART);
      saved = raw ? JSON.parse(raw) : null;
    } catch (e) {}
    if (!saved || saved.id !== id) return null;
    if (!(Date.now() - saved.at < 5 * 60 * 1000)) return null;
    return saved.part;
  }

  // Which square goes first: scattered, but the same scatter each time.
  function delayFor(col, row) {
    var x = Math.sin((col + 1) * 12.9898 + (row + 1) * 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function buildFeed(feed, works) {
    if (reduceMotion || !works || works.length < 1) return buildScrollFeed(feed, works);
    var photos = works.filter(function (w) {
      return w.images && (w.images.medium || w.images.full);
    });
    // Squares are cut from a photograph; a run without one has nothing
    // to build with and is better off as the feed of drawn cards.
    if (photos.length !== works.length) return buildScrollFeed(feed, works);
    return buildSwapFeed(feed, works);
  }

  /* -------------------------------------------------------------------
     One frame, and the works built in it.

     The scroll is the only thing that moves: it is turned into a place
     in the run of works — which two the frame is holding, and how far
     through their crossing it is — and that single number, --t, is
     written on the card. Everything the frame does is read off it in
     CSS, so a frame of scroll writes one property and no more.

     The work standing there is a photograph. The work arriving is the
     same photograph cut into squares, each of which waits its turn and
     is then simply there. When the last square lands the two change
     places and the next work starts arriving.
     ----------------------------------------------------------------- */
  function buildSwapFeed(feed, works) {
    var steps = Math.max(0, works.length - 1);

    function arOf(work) {
      var im = work && work.images;
      return im && im.w && im.h ? im.w / im.h : 0.75;
    }

    function srcOf(work) {
      var im = work && work.images;
      return (im && (im.medium || im.full)) || "";
    }

    /* A number between 0 and 1 that is this work's own and the same on
       every visit, so a work keeps its size and its place in the run
       rather than being dealt a new one each time the page loads. */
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
        // Less room above and below than across, so the title stays put.
        dy: (hash01(work.id, "y") * 2 - 1) * LOOK.place * 0.6
      };
    }

    var stage = document.createElement("div");
    stage.className = "swap-stage";
    stage.style.setProperty("--steps", steps);
    stage.style.setProperty("--hold", LOOK.hold + "vh");

    /* One marker per work, standing at the scroll position where that
       work is finished and at rest. They are what "#w-<id>" means on
       this page: a project's Back link lands on its own work rather
       than at the top of the run. */
    works.forEach(function (work, i) {
      var mark = document.createElement("div");
      mark.className = "swap-anchor";
      mark.id = "w-" + work.id;
      mark.style.setProperty("--at", i);
      stage.appendChild(mark);
    });

    var inner = document.createElement("div");
    inner.className = "swap-inner";
    var card = document.createElement("a");
    card.className = "swap-card";
    var visual = document.createElement("div");
    visual.className = "swap-visual";

    // The work standing there: the photograph itself, whole.
    var plain = document.createElement("img");
    plain.className = "swap-plain";
    plain.alt = "";
    visual.appendChild(plain);

    // The work arriving: the same photograph, in squares.
    var tiles = document.createElement("div");
    tiles.className = "swap-tiles";
    visual.appendChild(tiles);

    /* The frame is a link and has nothing around it that says so, the
       same as a card: the arrow reaches into the corner of whatever
       work is standing in it. Which of its two colours it wears is
       read off the corner of the photograph itself, and the frame
       shows every work in the run through one <img>, so that reading
       is taken again each time a work arrives. At full strength here,
       unlike a card's photo, which rests dimmed. */
    var cue = cueEl();
    visual.appendChild(cue);
    var readCue = tintCue(plain, cue, 1);

    card.appendChild(visual);

    var meta = document.createElement("div");
    meta.className = "swap-meta";
    function metaLine(cls) {
      var line = document.createElement("div");
      line.className = "swap-line " + cls;
      var title = textEl("span", "swap-title", "");
      var tags = textEl("span", "swap-tags", "");
      line.appendChild(title);
      line.appendChild(tags);
      meta.appendChild(line);
      return { title: title, tags: tags };
    }
    var lineA = metaLine("is-under");
    var lineB = metaLine("is-over");
    card.appendChild(meta);

    inner.appendChild(card);
    stage.appendChild(inner);
    feed.appendChild(stage);

    visual.style.setProperty("--cols", LOOK.cols);
    visual.style.setProperty("--spread", Math.max(0, LOOK.span - LOOK.soft));
    visual.style.setProperty("--soft", LOOK.soft);

    /* The squares. As many rows as keep them square in the frame the
       work is in, so the grid is rebuilt when a work of another
       proportion arrives — once at a crossing, not once a frame. */
    var rows = 0;
    function setRows(count) {
      if (count === rows) return;
      rows = count;
      visual.style.setProperty("--rows", count);
      squaresInto(tiles, LOOK.cols, count, "");
    }

    /* A return from a work places itself, so the browser is told at
       once — while the page is still being parsed, which is the only
       moment early enough — not to put its own remembered scroll back.
       Where there is no view transition to hide it, as on an iPhone,
       the restore landed the feed in the middle of a crossing a
       moment after the work had been placed: the right photograph
       with the line of the work before it under it, for half a
       second, and then a jump. */
    if (workIdFromUrl(cameFrom())) {
      try { window.history.scrollRestoration = "manual"; } catch (e) {}
    }

    var index = -1;
    function showPair(i) {
      if (index === i) return;
      index = i;
      var cur = works[i];
      var next = works[i + 1] || null;

      setRows(Math.max(1, Math.round(LOOK.cols / arOf(next || cur))));

      plain.alt = cur ? cur.title : "";
      paintThenSharpen(plain, cur && cur.images, true);
      readCue();

      var src = next ? srcOf(next) : "";
      var cells = tiles.children;
      for (var k = 0; k < cells.length; k++) {
        var img = cells[k].firstChild;
        if (img.getAttribute("src") !== src) img.setAttribute("src", src);
      }
      tiles.style.visibility = next ? "" : "hidden";

      function say(line, work) {
        line.title.textContent = work ? work.title : "";
        line.tags.textContent = work
          ? work.year + " · " + work.category : "";
      }
      say(lineA, cur);
      say(lineB, next);
    }

    /* The frame is a link, and halfway through a crossing it stops
       leading to the work leaving and starts leading to the one
       arriving — the same moment the title changes over. */
    var showing = null;
    function leadTo(work) {
      if (!work || work === showing) return;
      showing = work;
      card.href = workHref(work);
      card.setAttribute("aria-label", work.title + ", " + work.year);
    }

    /* Mid-crossing the frame holds two works at once, and a square of
       the one arriving sits over the one leaving. A press lands on
       whichever of them is actually under it: the square if it is
       there to be seen, the photograph behind it otherwise. Read where
       the press lands rather than from --t, because that is what the
       eye went for.

       A square with nothing shown in it still takes the press — it is
       an element either way — so what counts is whether it is visible,
       not whether it was hit. */
    function pressedOn(e) {
      var cell = e.target && e.target.closest && e.target.closest(".swap-tiles > i");
      if (!cell) return null;
      if (!(+getComputedStyle(cell).opacity > 0.5)) return null;
      var next = works[index + 1];
      // A square shows the whole photograph rather than a crop of it,
      // so where the work arriving is a different shape from the frame
      // it is arriving in, a lit square can be carrying nothing at the
      // point that was pressed — and what is seen there is the work
      // behind. Press what you see: the square counts only inside the
      // picture it is actually showing.
      return next && inPicture(e, next) ? next : null;
    }

    /* Where a work's photograph really lands inside the frame: the
       frame's box, and the largest box of the work's own proportion
       that fits in the middle of it. */
    function inPicture(e, work) {
      var box = visual.getBoundingClientRect();
      if (!box.width || !box.height) return false;
      var ar = arOf(work);
      var w = Math.min(box.width, box.height * ar);
      var h = w / ar;
      var x = box.left + (box.width - w) / 2;
      var y = box.top + (box.height - h) / 2;
      return e.clientX >= x && e.clientX <= x + w
        && e.clientY >= y && e.clientY <= y + h;
    }

    card.addEventListener("pointerdown", function (e) {
      var wanted = pressedOn(e) || works[index];
      if (wanted) leadTo(wanted);
    });

    /* Which work this feed was last left for, kept where it survives
       the trip and the browser's own cache of the page. A phone keeps
       the page alive while you are inside a work and hands it back
       whole on Back, so nothing here runs again and there is no
       referrer to read: this is the only thing left that knows where
       the reader has just been. */
    var LEFT_FOR = "feed-left-for";

    var leftFor = null;
    try { leftFor = window.sessionStorage.getItem(LEFT_FOR) || null; } catch (e) {}

    function remember(work) {
      if (!work) return;
      leftFor = work.id;
      try { window.sessionStorage.setItem(LEFT_FOR, work.id); } catch (e) {}
    }

    /* Used once. Otherwise a reader who comes back to the feed from
       somewhere else entirely — About, say, by the same Back — would
       be put at the last work they opened rather than where they
       left off. */
    function forgetLeftFor() {
      leftFor = null;
      try { window.sessionStorage.removeItem(LEFT_FOR); } catch (e) {}
    }

    tapToOpen(card, function () {
      document.documentElement.dataset.settling = "";
      remember(showing);
    });

    card.addEventListener("click", function () { remember(showing); });

    var at = { t: -1, size: 0, dx: 0, dy: 0, ar: 0,
               fx: -1, fy: -1, gx: -1, gy: -1 };

    function frame() {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var r = stage.getBoundingClientRect();
      var travel = r.height - vh;
      var i = 0;
      var t = 0;
      if (travel > 0) {
        var u = -r.top / travel;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        var x = u * steps;
        /* A scroll that is a fraction of a pixel short of a work's
           own place reads as the very last thousandth of the crossing
           before it: the work is whole in the frame, but the half of
           the frame holding it is the arriving one, and the standing
           half — the photograph and the line that travel — is still
           the work before. A page cannot always be scrolled to a
           fraction of a pixel, so anything inside one pixel of a
           work's place is that work's place. */
        var near = Math.round(x);
        if (Math.abs(x - near) * (travel / steps) < 1) x = near;
        i = Math.min(steps - 1, Math.floor(x));
        t = x - i;
        if (u >= 1) { i = steps; t = 0; }
      }

      showPair(i);
      leadTo(t > 0.5 ? (works[i + 1] || works[i]) : works[i]);

      /* Proportion, size and place all travel across the crossing, so
         the work arriving settles into its own rather than snapping to
         it when the last square lands. */
      var a0 = arOf(works[i]);
      var a1 = works[i + 1] ? arOf(works[i + 1]) : a0;
      var ar = a0 + (a1 - a0) * t;
      var m0 = metricsOf(works[i]);
      var m1 = works[i + 1] ? metricsOf(works[i + 1]) : m0;
      var size = m0.size + (m1.size - m0.size) * t;
      var dx = m0.dx + (m1.dx - m0.dx) * t;
      var dy = m0.dy + (m1.dy - m0.dy) * t;

      if (Math.abs(ar - at.ar) > 0.0008) {
        at.ar = ar;
        visual.style.setProperty("--ar", ar.toFixed(4));
        card.style.setProperty("--arn", ar.toFixed(4));
      }

      /* Where the standing photograph really lands inside the frame.
         The frame's shape travels across a crossing — it leaves one
         work's proportion and arrives at the next — while the
         photograph in it keeps its own and is shown whole, never
         cropped. So for most of a crossing there is a band of bare
         page down two sides of the picture, and the arrow, which
         belongs to the picture, was resting out on that band beside
         it rather than in the corner it is reaching into. The band is
         measured as a share of the frame, which is all the arrow
         needs to come in off it. */
      var fx = ar > a0 ? (1 - a0 / ar) / 2 : 0;
      var fy = ar < a0 ? (1 - ar / a0) / 2 : 0;
      if (Math.abs(fx - at.fx) > 0.0008 || Math.abs(fy - at.fy) > 0.0008) {
        at.fx = fx; at.fy = fy;
        visual.style.setProperty("--pic-x", (fx * 100).toFixed(2) + "%");
        visual.style.setProperty("--pic-y", (fy * 100).toFixed(2) + "%");
      }

      /* And the same band for the work arriving, which has its own
         proportion and so its own band, on the other two sides as
         often as not. The squares sit inside it rather than across the
         whole frame.

         Two things follow from that, and both are why it is measured.
         The squares become square: the grid is as many rows as keep
         them so in the arriving work's shape, and now that is the
         shape they are laid over, rather than the frame's, which is
         somewhere between two works for most of a crossing. And the
         grid's box becomes the picture's box, which is what lets a
         work opened mid-crossing carry its half-built squares to its
         own page: a box padded out around a picture cannot scale into
         a box that is the picture. */
      var gx = ar > a1 ? (1 - a1 / ar) / 2 : 0;
      var gy = ar < a1 ? (1 - ar / a1) / 2 : 0;
      if (Math.abs(gx - at.gx) > 0.0008 || Math.abs(gy - at.gy) > 0.0008) {
        at.gx = gx; at.gy = gy;
        visual.style.setProperty("--tile-x", (gx * 100).toFixed(2) + "%");
        visual.style.setProperty("--tile-y", (gy * 100).toFixed(2) + "%");
      }
      if (Math.abs(size - at.size) > 0.002
          || Math.abs(dx - at.dx) > 0.02 || Math.abs(dy - at.dy) > 0.02) {
        at.size = size; at.dx = dx; at.dy = dy;
        card.style.setProperty("--size", size.toFixed(3));
        card.style.setProperty("--dx", dx.toFixed(2));
        card.style.setProperty("--dy", dy.toFixed(2));
      }
      var q = Math.round(t * 1000) / 1000;
      if (q !== at.t) {
        at.t = q;
        card.style.setProperty("--t", q);
      }
    }

    /* The frame of works stands in the middle of a window as tall as
       the screen, so at rest there is half a window of nothing between
       the name and the first work on top of the gap itself. That half
       window is measured and taken off the gap, so what you see under
       the name is the gap and nothing else — the same distance that
       stands above the name. The work is not whole on the first
       screen, and is not meant to be: a little scroll centres it.

       Measured rather than worked out, because how tall the frame
       stands depends on the work's own proportion and size and on the
       screen it is on.

       Measured against the window the frame is standing in rather than
       against the run of scroll behind it, so the answer is the same
       wherever the reader happens to be: the two boxes move together,
       and the distance between them is the one the layout gives. It
       used to be read off the top of the stage, which is only on
       screen while the first work is — so a visit that landed
       somewhere else, which is every return from a work, never got to
       take the measurement at all and the whole frame sat a couple of
       hundred pixels low for the rest of the visit.

       And it is the first work's distance: the frame is as tall as
       whichever work is standing in it, so the card is lent that
       work's proportion and size for the length of the measurement. */
    function setLead() {
      var ar = arOf(works[0]);
      var m = metricsOf(works[0]);
      var wasCard = card.getAttribute("style") || "";
      var wasVisual = visual.getAttribute("style") || "";
      // How wide the card is allowed to be, and how tall the frame
      // inside it stands: the height is the one that matters here and
      // it is the shape of the photograph that sets it.
      card.style.setProperty("--arn", ar.toFixed(4));
      card.style.setProperty("--size", m.size.toFixed(3));
      card.style.setProperty("--dx", m.dx.toFixed(2));
      card.style.setProperty("--dy", m.dy.toFixed(2));
      visual.style.setProperty("--ar", ar.toFixed(4));
      /* How far down its window the first work actually stands: the
         box on screen, drift and all, measured against the window
         rather than against the run of scroll behind it. */
      var drop = card.getBoundingClientRect().top
        - inner.getBoundingClientRect().top;
      card.setAttribute("style", wasCard);
      visual.setAttribute("style", wasVisual);
      if (drop <= 0) return;
      feed.style.setProperty("--lead", -Math.round(drop) + "px");
    }

    var queued = false;
    function queue() {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(function () { queued = false; frame(); });
    }

    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", function () { queue(); setLead(); });
    frame();
    setLead();
    // Again once the first photograph has settled, in case it is what
    // the frame's height ends up being measured against.
    window.requestAnimationFrame(setLead);

    /* -----------------------------------------------------------------
       The lift. Only one work is ever on screen here, so only one work
       can travel to its page and back: the photograph, the title and
       the line under it are named when the frame is holding the work
       being opened, and nameless the rest of the time.
       --------------------------------------------------------------- */
    function liftCurrent(id) {
      /* The frame holds two works at once: a standing half, which is
         the whole photograph and the first of the two lines, and an
         arriving half, which is the squares and the second line. The
         three pieces named here are the standing half's — so they are
         this work's only while this work is the one standing. Named
         off the other half, the trip is built out of the work before:
         its heading travelled down to the feed and the right one
         appeared in its place at the end, with the photograph
         blinking as the frame was uncovered. */
      var on = showing && showing.id === id && index === indexOf(id);
      plain.style.viewTransitionName = on ? "lift-visual" : "";
      lineA.title.style.viewTransitionName = on ? "lift-title" : "";
      lineA.tags.style.viewTransitionName = on ? "lift-meta" : "";
      return on;
    }

    window.addEventListener("pageswap", function (e) {
      var going = e.activation && e.activation.entry && e.activation.entry.url;
      var id = workIdFromUrl(going);
      if (!id) return;
      if (liftPart(id)) return;
      rememberPart(id, null);
      settleOut(id);
      liftCurrent(id);
    });

    var askedFor = window.location.hash;

    /* While the photograph is on its way back from a work's page, the
       frame it is landing in holds nothing: the frame draws its work
       the moment the page is there, so without this the picture is
       already sitting where the one in flight is heading, and what you
       watch is a second copy coming down on top of it. It is shown
       again the instant the travelling one is down — the transition
       itself says when that is. */
    function clearOnArrival(vt) {
      var root = document.documentElement;
      root.dataset.landing = "";
      function done() {
        // Last word before the frame is uncovered: the work you came
        // back to is the one standing in it.
        place(landingOn);
        landingOn = null;
        delete root.dataset.landing;
      }
      if (vt && vt.finished && vt.finished.then) vt.finished.then(done, done);
      else window.setTimeout(done, 1000);
    }

    function indexOf(id) {
      for (var i = 0; i < works.length; i++) {
        if (works[i].id === id) return i;
      }
      return -1;
    }

    /* Where the scroll has to stand for a work to be the one in the
       frame, finished and at the start of its own hold.

       Worked out from the very numbers the frame reads, rather than
       from the work's marker in the page. The two are the same thing
       on paper: the run of scroll is one window plus a stretch for
       each work after the first, and a work's marker stands at its
       own stretch. On a phone they are not. The stretch is written in
       svh — the window as it is with the address bar showing — and
       the frame divides by the window as it actually is, which is
       taller the moment the bar has gone. A marker put at the top of
       the window then leaves the frame reading a position that is not
       quite the work's, and the one it is nearest can be the crossing
       before it — the work whole in the frame, and the line and the
       photograph underneath still belonging to the work before.

       That is what the trip back was being built out of: the pieces
       named for it were the previous work's, so the previous work's
       heading made the journey down and the right one appeared in its
       place at the end, with the photograph blinking as the frame was
       uncovered. */
    function restingScroll(i) {
      var scrolled = window.scrollY || window.pageYOffset || 0;
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var r = stage.getBoundingClientRect();
      var top = r.top + scrolled;
      var travel = r.height - vh;
      if (!(travel > 0) || !steps) return top;
      return top + travel * (i / steps);
    }

    /* The feed is already showing this work, whole and at the start of
       its own hold: there is nothing to put right, and moving the page
       would only take what is above the frame — a course's own title,
       on a course page — off the screen.

       Only there. A frame resting at the other end of a crossing is
       showing the same work just as finished, but it is the arriving
       half that is showing it: the photograph is the one built out of
       squares and the line is the second of the two. Those are not the
       pieces that travel, so the handful of pixels to the near side of
       the crossing is worth taking. */
    function restsOn(id) {
      return index === indexOf(id) && at.t < 0.02;
    }

    /* On the way out, the same, from wherever the crossing stands.

       A work is most often opened the moment its last square lands,
       and that was the only case this settled: a frame caught in the
       middle of a crossing was left where the reader had stopped it,
       and the work opened from there left without a lift at all. But
       the middle of a crossing is a perfectly ordinary place to open
       a work from — half the squares of the one arriving are down,
       you can see what it is, and you press it. The three pieces that
       travel are the standing half's, and mid-crossing the standing
       half is the work you are leaving, not the one you asked for, so
       nothing was named and nothing was carried.

       So: whichever work the press asked for, the frame goes and
       stands on it before its picture is taken. Nobody sees the page
       this happens on. The move and the browser's picture of it both
       fall inside the last instant before the page goes, so the first
       thing the reader sees is the work whole, at its own place in
       the frame, already on its way up to the top of its own page.

       The photograph is told to decode there and then. Everywhere
       else the frame's picture is unpacked at the browser's leisure,
       which is right for scrolling and wrong here: this is the one
       frame the whole trip is drawn from, and an undecoded photograph
       at this instant is a lift that starts from an empty box. */
    function settleOut(id) {
      if (restsOn(id)) return;
      var was = plain.decoding;
      plain.decoding = "sync";
      place(id);
      plain.decoding = was;
    }

    /* Put the work in the frame, finished, and let the frame catch
       up. */
    function place(id) {
      if (!id) return;
      var i = indexOf(id);
      if (i < 0 || restsOn(id)) return;
      var want = Math.round(restingScroll(i));
      if (Math.abs((window.scrollY || window.pageYOffset || 0) - want) < 1) return;
      window.scrollTo(0, want);
      frame();
    }

    var landingOn = null;

    /* Some browsers put their remembered scroll back a moment after
       the page is handed over, whatever they have been told, so the
       work is put back under the frame on every frame for a short
       while — and let go of the moment the reader touches the page,
       which is their scroll, not the browser's. */
    function hold(id) {
      /* For as long as the trip itself lasts, and a moment past it.
         It used to let go after six tenths of a second, which is half
         of a trip on a phone: a browser that put its own remembered
         scroll back after that had the rest of the trip to itself,
         and the frame was uncovered somewhere other than where the
         photograph had just landed. */
      var root = getComputedStyle(document.documentElement);
      var trip = parseFloat(root.getPropertyValue("--dur-lift")) * 1000;
      if (!(trip > 0)) trip = 1200;
      var until = (window.performance && performance.now ? performance.now() : Date.now())
        + trip + 250;
      var done = false;
      function stop() { done = true; }
      var events = ["wheel", "touchstart", "keydown", "pointerdown"];
      events.forEach(function (name) {
        window.addEventListener(name, stop, { passive: true, once: true });
      });
      (function again() {
        if (done) return;
        place(id);
        var now = window.performance && performance.now ? performance.now() : Date.now();
        if (now < until) { window.requestAnimationFrame(again); return; }
        try { window.history.scrollRestoration = "auto"; } catch (e) {}
        events.forEach(function (name) { window.removeEventListener(name, stop); });
      })();
    }

    /* Back and forward, by whichever name this browser knows them. */
    function wentBack() {
      var nav = window.navigation;
      if (nav && nav.activation
        && nav.activation.navigationType === "traverse") return true;
      var entries = window.performance && window.performance.getEntriesByType
        ? window.performance.getEntriesByType("navigation") : null;
      if (entries && entries[0] && entries[0].type === "back_forward") return true;
      // The oldest of them, still the only one some browsers answer.
      var legacy = window.performance && window.performance.navigation;
      return !!(legacy && legacy.type === 2);
    }

    function restoreFromWork(e) {
      var traversal = wentBack();
      // On the way back the work is named in the link; coming back by
      // Back there is no name to read, and the one the feed was left
      // for is the work being returned to.
      var id = workIdFromUrl(cameFrom()) || (traversal ? leftFor : null);
      if (!id) return;
      var asked = askedFor === "#w-" + id;
      if (!asked && !traversal) return;
      forgetLeftFor();

      /* Back to the work you came from means back to the scroll
         position where it stands finished, which is where its marker
         is. Done before the lift is named, so the frame is holding
         that work by the time the browser takes its snapshot. */
      var standing = indexOf(id) !== -1;
      if (standing) {
        if (asked) {
          try {
            window.history.replaceState(window.history.state, "",
              window.location.pathname + window.location.search);
          } catch (e) {}
        }
        /* Back and forward put the scroll back where it was when the
           work was opened — and a work is often opened from the middle
           of a crossing, where the frame stands on the work before it.
           The photograph coming back was then the right one and the
           line under it the wrong one. So the feed goes to the work's
           own marker on every return, however it was asked for, and
           the browser is told not to put the old position back. Told
           here, while the arrival is still being set up, and let go of
           again on the next turn, so an ordinary visit keeps the
           scroll the browser remembers for it. */
        try { window.history.scrollRestoration = "manual"; } catch (e) {}
        place(id);
        hold(id);
        landingOn = id;
      }
      /* Whether this is the moment to decide how the work arrives. A
         browser that raises pagereveal runs this twice — once as the
         feed is built, and again with the transition in hand — and
         only the second of those knows whether there is one. */
      var deciding = !!e || !("onpagereveal" in window);

      if (!liftCurrent(id)) {
        if (deciding) flyBack(id);
        return;
      }
      if (!(e && e.viewTransition)) {
        /* Named, but with no transition around the names: nothing is
           being carried, so the frame plays the trip itself. */
        if (deciding) {
          unnameTheFrame();
          flyBack(id);
        }
        return;
      }
      document.documentElement.dataset.lift = "pair";
      // The photograph rests at full strength here, unlike a card's,
      // so the lift has nothing to fade to on the way in.
      document.documentElement.style.setProperty("--lift-photo-end", "1");
      clearOnArrival(e.viewTransition);
    }

    function unnameTheFrame() {
      plain.style.viewTransitionName = "";
      tiles.style.viewTransitionName = "";
      lineA.title.style.viewTransitionName = "";
      lineA.tags.style.viewTransitionName = "";
      lineB.title.style.viewTransitionName = "";
      lineB.tags.style.viewTransitionName = "";
    }

    /* A work opened while it is still arriving — some of its squares
       down, the rest of it not there yet.

       Until now the frame went and stood on that work first, so what
       lifted was the whole photograph, and the half-built thing the
       reader had actually pressed was thrown away a moment before it
       was carried. What travels now is what was on screen: the squares
       that had landed, and the arriving half's own line of text. The
       work's page picks the grid up where this left it and lands the
       rest there — the picture finishes building after it arrives,
       which is the one place it can finish without the reader having
       to watch it happen twice.

       Only from inside a crossing. At either end there is nothing
       half-built to carry and the whole photograph is the honest
       thing to lift, which is what settleOut is for. */
    function liftPart(id) {
      if (reduceMotion) return false;
      var next = works[index + 1];
      if (!next || next.id !== id) return false;
      if (!(at.t > 0.02 && at.t < 0.98)) return false;
      if (!rows) return false;
      rememberPart(id, { t: at.t, cols: LOOK.cols, rows: rows });
      tiles.style.viewTransitionName = "lift-visual";
      lineB.title.style.viewTransitionName = "lift-title";
      lineB.tags.style.viewTransitionName = "lift-meta";
      return true;
    }

    /* The same trip the browser would have made, made by hand: the
       photograph, the heading and the line under it go back to where
       the work's own page was holding them and come home from there.
       Once the frame is standing on the work and the page has been
       laid out, so what each piece is landing on is where it really
       is. */
    function flyBack(id) {
      if (reduceMotion) return;
      var from = takeLeaving(id);
      if (!from) return;
      window.requestAnimationFrame(function () {
        var root = getComputedStyle(document.documentElement);
        var dur = parseFloat(root.getPropertyValue("--dur-lift")) * 1000;
        if (!(dur > 0)) dur = 1200;
        flipFrom(plain, from.visual);
        flipFrom(lineA.title, from.title);
        // The year and the category come up at the end of the trip,
        // the same as under a transition, and for the same reason:
        // their place is on the other side of the photograph.
        flipFrom(lineA.tags, from.meta, Math.round(dur * 0.58));
      });
    }

    restoreFromWork();
    window.addEventListener("pagereveal", restoreFromWork);

    /* A phone freezes this page as it stands and hands that back. By
       then it is too late to put the work under the frame: what the
       reader sees first is the frozen picture, and only after it the
       correction. So the feed is put on the work it is being left
       for on the way OUT, while nothing of it is on screen — the
       frame that gets frozen is already the right one, and coming
       back there is nothing to correct.

       Only where there is no cross-document transition to disturb,
       which is the same place the freezing happens. */
    function snapToOpened() {
      if (leftFor) place(leftFor);
    }

    window.addEventListener("pagehide", function (e) {
      if (e && e.persisted) { snapToOpened(); return; }
      if (!("onpagereveal" in window)) snapToOpened();
    });

    /* A page handed back from the browser's cache is the page as it
       was left: standing in the middle of the crossing the work was
       opened from, with that crossing's line under it. Nothing above
       runs for it — the page was never built again — so the work is
       put back under the frame here, before the reader sees it. */
    window.addEventListener("pageshow", function (e) {
      if (!e || !e.persisted) return;
      var id = leftFor;
      if (!id || indexOf(id) === -1) return;
      forgetLeftFor();
      delete document.documentElement.dataset.landing;
      try { window.history.scrollRestoration = "manual"; } catch (err) {}
      place(id);
      hold(id);
      // Handed back whole, with nothing captured at either end: this
      // is the return that has to make the trip itself.
      unnameTheFrame();
      flyBack(id);
    });
  }

  function buildScrollFeed(feed, works) {
    /* Only the load that has a photo on its way in: arriving from a
       work. A visit that starts at the feed has nothing to wait for. */
    if (workIdFromUrl(cameFrom())) holdTheLines();
    window.addEventListener("pageshow", function (e) {
      if (e.persisted) showTheLines();
    });

    var sizes = ["large", "medium", "small"];
    var sizePercent = { large: 72, medium: 58, small: 46 };
    // How far each work sits from the left edge, as a fraction of the
    // space left over after its own width — using close to the full
    // 0..1 range so works actually spread from edge to edge, but in a
    // deliberately uneven order (not a simple left/right/left/right
    // alternation), so the amount of drift varies from one work to the
    // next instead of ping-ponging between two fixed positions.
    var indentPattern = [0.04, 0.88, 0.30, 0.96, 0.54, 0.74, 0.14, 0.62, 0.40, 0.84];
    var entries = [];
    var lifts = {};
    var approaching = [];

    works.forEach(function (work, i) {
      var size = work.size || sizes[i % sizes.length];

      var article = document.createElement("article");
      article.className = "work-entry";
      article.dataset.size = size;
      var indentFrac = indentPattern[i % indentPattern.length];
      var indentPct = (100 - (sizePercent[size] || 58)) * indentFrac;
      article.style.setProperty("--indent", indentPct.toFixed(1) + "%");

      var card = document.createElement("div");
      card.className = "work-card";

      var link = document.createElement("a");
      link.className = "work-link";
      link.href = workHref(work);
      link.setAttribute("aria-label", work.title + ", " + work.year);

      var visual = document.createElement("div");
      visual.className = "work-visual";

      /* A work doesn't have to have been drawn yet. Course work turns
         up as photographs long before there is a line for it, and a
         card with nothing to draw shows its photograph instead — at
         full strength, since the photo is normally a hint behind the
         line and here it is the whole of the card. The line takes over
         the moment one is written. */
      var svgNS = "http://www.w3.org/2000/svg";
      var svg = null;
      var path = null;
      if (work.sketch) {
        svg = document.createElementNS(svgNS, "svg");
        svg.setAttribute("class", "sketch-svg");
        svg.setAttribute("viewBox", work.sketch.viewBox);
        svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
        /* The box the sketch gets is the shape of the sketch itself.
           A sketch is drawn over its photo at the photo's proportions,
           so this is also the photo's box: the line lands on the page
           exactly where it was drawn, including along the top and
           bottom edges. Without it every sketch was fitted into one
           fixed 1 / 1.08 box, which letterboxed a tall drawing and left
           it narrower than the photo under it. */
        var vb = String(work.sketch.viewBox).trim().split(/[\s,]+/);
        if (vb.length === 4 && +vb[2] > 0 && +vb[3] > 0) {
          svg.style.aspectRatio = vb[2] + " / " + vb[3];
        }
        path = document.createElementNS(svgNS, "path");
        path.setAttribute("d", work.sketch.path);
        svg.appendChild(path);
      } else {
        visual.classList.add("photo-only");
      }

      var previewSrc = (work.images && (work.images.preview || work.images.medium)) || "";
      var previewImg = null;

      // The work's own image, fading in behind the sketch so the drawn
      // line sits on top of the photo. It goes inside the same box, so
      // nothing below it on the page moves when it appears.
      if (previewSrc) {
        var preview = document.createElement("div");
        preview.className = "work-preview";
        previewImg = document.createElement("img");
        previewImg.alt = "";
        /* The first screenful is fetched outright, and everything below
           it is left to the browser, which starts a lazy image well
           before it is scrolled to. The whole feed used to be eager —
           on the front page, with two works, that is the same thing; on
           a course page it was every photograph in the course at once,
           on a connection that had a first screen to paint.

           Either way at the back of the queue: a card is a photograph
           behind a drawn line, and the line is the thing being read. */
        previewImg.loading = i < 2 ? "eager" : "lazy";
        previewImg.fetchPriority = "low";
        // If the image 404s (missing/not-yet-uploaded), drop the preview
        // rather than revealing a broken-image icon.
        previewImg.addEventListener("error", function () {
          preview.remove();
          if (lifts[work.id]) lifts[work.id].visual = visual;
        });
        reserveShape(previewImg, work.images);
        paintThenSharpen(previewImg, work.images, true);
        preview.appendChild(previewImg);
        visual.appendChild(preview);
      }

      /* The photo is a link, and a card with no chrome around it has
         nothing that says so. An arrow rests in its bottom corner:
         under a mouse it comes in with the photo, and on a touch
         screen, where there is no hover to find anything with, it is
         simply always there. */
      var cue = cueEl();
      visual.appendChild(cue);
      if (previewImg) {
        tintCue(previewImg, cue);
        /* The arrow rests in the corner of the photograph, and the box
           it is drawn in is not the photograph's: the sketch shares it
           and is the taller of the two, so the corner of the box can
           be a long way under the bottom edge of the picture. The
           difference is measured and handed to the arrow, which comes
           in off it — the same thing the one-frame feed does with the
           bare band down the sides of a travelling frame. */
        (function (visual, img) {
          function sitOnPicture() {
            var box = visual.getBoundingClientRect();
            var pic = img.getBoundingClientRect();
            if (!box.height || !pic.height) return;
            visual.style.setProperty("--pic-y",
              Math.max(0, Math.round(box.bottom - pic.bottom)) + "px");
            visual.style.setProperty("--pic-x",
              Math.max(0, Math.round(pic.left - box.left)) + "px");
          }
          if (img.complete && img.naturalWidth) sitOnPicture();
          img.addEventListener("load", sitOnPicture);
          eachResize(sitOnPicture);
        })(visual, previewImg);
      }

      if (svg) visual.appendChild(svg);

      var meta = document.createElement("div");
      meta.className = "work-meta";
      var titleEl = textEl("span", "work-title", work.title);
      // Same wording and separator as the project page's meta line: the
      // two ends of the lift have to be the same text, set the same way.
      var tagsEl = textEl("span", "work-tags", work.year + " · " + work.category);
      meta.appendChild(titleEl);
      meta.appendChild(tagsEl);

      var caption = document.createElement("div");
      caption.className = "work-caption";
      var descEl = textEl("div", "work-blurb", work.blurb);
      caption.appendChild(descEl);

      // The four pieces that travel to (and back from) the project page.
      // They are named only while that work is the one being opened or
      // returned to — see liftCard below.
      lifts[work.id] = {
        entry: article,
        // The <img> itself, not the box it sits in: a box is padded out
        // to the card's shape, and a photo letterboxed inside one can't
        // scale cleanly into a photo letterboxed inside another. The
        // image's own edges are the same shape at both ends, whatever
        // shape the photo is.
        visual: previewImg || visual,
        title: titleEl,
        meta: tagsEl,
        blurb: descEl
      };

      // Anchor for coming back to this exact card rather than the top of
      // the feed, used by the project page's back links.
      article.id = "w-" + work.id;

      /* Out on the tap that navigates, so the photo lifts away from a
         card that is already bare rather than leaving its drawing
         standing there. One handler, not two: see tapToOpen. */
      tapToOpen(link, function () {
        document.documentElement.dataset.settling = "";
      });
      link.appendChild(visual);
      card.appendChild(link);
      card.appendChild(meta);
      card.appendChild(caption);
      article.appendChild(card);
      feed.appendChild(article);

      if (path) entries.push({ el: visual, path: path, progress: 0, drawn: false });
      approaching.push({ el: article, work: work });
    });

    setupSketchDraw(entries);
    warmOnApproach(approaching);

    /* Hands the four travelling names to one work's card and takes them
       off every other one. The names are fixed rather than built from
       the work's id (which is what they were at first) so that the CSS
       can address each one by name — a rule per work can't be written
       ahead of time, and without rules of their own the text pairs got
       the browser's default crossfade, which blew the card's small grey
       title up to the size of the project page's heading and faded that
       ghost across the whole trip. */
    function liftCard(id) {
      Object.keys(lifts).forEach(function (key) {
        var card = lifts[key];
        ["visual", "title", "meta", "blurb"].forEach(function (part) {
          card[part].style.viewTransitionName = key === id ? "lift-" + part : "";
        });
      });
      return !!lifts[id];
    }

    /* Leaving for a work: name that card's pieces, so the browser has
       something to carry from here to the project page. */
    window.addEventListener("pageswap", function (e) {
      var going = e.activation && e.activation.entry && e.activation.entry.url;
      var id = workIdFromUrl(going);
      if (id) liftCard(id);
    });


    /* Arriving from a work — by its Back link, or by the phone's own
       back gesture, which is a history traversal. Name the same pieces
       again so the project page's text and photo land back on the card
       they came from, and make sure that card is on screen, since the
       transition animates to wherever it actually is.

       Done twice over, because the two ways in arrive differently: a
       fresh load may have rendered (and so been snapshotted) before
       `pagereveal` could reach a listener added down here, while a
       restore from the back/forward cache doesn't run this script again
       at all and has nothing but that event. Naming a card that is
       already named costs nothing. */
    /* The anchor this page was asked for, read once and kept: the hash
       is taken off the URL as soon as it has been acted on (see
       bringIntoView), so a second look at location.hash would say the
       feed had been asked for nothing in particular. */
    var askedFor = window.location.hash;

    function restoreFromWork() {
      var id = workIdFromUrl(cameFrom());
      if (!id) return;

      /* Only a way back that actually asks for the work returns you to
         its card: its Back link and the drag back both carry the card's
         own anchor, and the browser's back restores where you were. The
         logo asks for the site, so it lands at the top of the feed like
         any other visit. */
      var asked = askedFor === "#w-" + id;
      var nav = window.navigation;
      var traversal = !!(nav && nav.activation
        && nav.activation.navigationType === "traverse");
      if (!asked && !traversal) return;

      if (!liftCard(id)) return;
      // Both ends exist: the project page's text and photo have a card
      // to come back to, and the CSS can carry one snapshot across
      // rather than cross-fading two.
      document.documentElement.dataset.lift = "pair";

      /* How dim the photo should be by the time it lands. The single
         snapshot that travels is the project page's, at full strength,
         while the card's own photo rests at --preview-dim on a touch
         screen and at nothing at all under a pointer that isn't
         hovering it — so the photo used to arrive bright and drop to
         its resting state in one frame, at the end. Reading it off the
         card this trip is actually going back to is the only way to
         know which of the two it is; the CSS fades to it along the way.
         */
      var photo = lifts[id].visual;
      var preview = photo && photo.closest && photo.closest(".work-preview");
      if (preview) {
        document.documentElement.style.setProperty(
          "--lift-photo-end", getComputedStyle(preview).opacity);
      }

      bringIntoView(lifts[id].entry, asked && !traversal);
    }

    restoreFromWork();
    window.addEventListener("pagereveal", restoreFromWork);


  }

  /* The name, letter by letter, each one told how far it stands from
     the middle. The CSS turns that distance into a delay, so the middle
     drops first and draws the rest down after it. */
  function writeAsWave(el, text) {
    el.textContent = "";

    // Word by word, because a letter in a box of its own is something
    // the line can be broken after, and a name that wraps in the middle
    // of itself is worse than one that doesn't move at all.
    text.split(" ").forEach(function (word, w, words) {
      var wordEl = document.createElement("span");
      wordEl.className = "wave-word";

      word.split("").forEach(function (letter) {
        var span = document.createElement("span");
        span.className = "wave-letter";
        span.textContent = letter;
        wordEl.appendChild(span);
      });

      el.appendChild(wordEl);
      if (w < words.length - 1) {
        el.appendChild(textEl("span", "wave-space", "\u00a0"));
      }
    });
  }

  /* The wave, driven by the scroll rather than played once on arrival:
     as the name goes up off the screen its letters lift away in turn,
     the outermost leaving first and the middle last — the order the
     wave would run in backwards — and scrolling back up lays them down
     again the same way. Nothing moves until the page does. */
  function waveOnScroll(nameEl) {
    var words = [].slice.call(nameEl.querySelectorAll(".wave-word"));
    var letters = [].slice.call(nameEl.querySelectorAll(".wave-letter"));
    if (!letters.length || reduceMotion) return;

    /* How far each letter stands from a middle — which is what decides
       the order they leave in, outermost first. There are two answers
       and the layout picks between them: on one line the middle is the
       middle of the whole name, so the wave runs in from both ends of
       the line. Once it has broken into a word above a word that reading
       is wrong — the first letter of the top word and the last of the
       bottom one are diagonally opposite corners, not two ends of
       anything — so each word is measured from its own middle and both
       of its ends lift together. */
    var fromNameMiddle = [];
    var fromWordMiddle = [];
    var nameMiddle = (letters.length - 1) / 2;
    letters.forEach(function (letter, i) {
      fromNameMiddle.push(Math.abs(i - nameMiddle));
    });
    words.forEach(function (word) {
      var own = word.querySelectorAll(".wave-letter");
      var wordMiddle = (own.length - 1) / 2;
      own.forEach(function (letter, i) {
        fromWordMiddle.push(Math.abs(i - wordMiddle));
      });
    });

    var spread = fromNameMiddle;
    var furthest = 0;
    var travel = 1;

    /* Everything here that is a measurement rather than a scroll
       position. The name does not move in the document — only the
       window moves past it — so where it sits and how far the gesture
       has to run are read when the layout changes and not on every
       frame. The whole job then costs nothing but arithmetic. */
    function measure() {
      var broken = words.length > 1 &&
        words[words.length - 1].getBoundingClientRect().top >
          words[0].getBoundingClientRect().top + 1;
      spread = broken && fromWordMiddle.length === letters.length
        ? fromWordMiddle
        : fromNameMiddle;
      furthest = spread.reduce(function (most, one) {
        return Math.max(most, one);
      }, 0);

      /* The gesture is spent by the time the name reaches the top of
         the screen, and it starts with the first pixel of scroll — it
         used to begin only once the name had already gone past the top,
         which is to say where nobody could see any of it. The distance
         to the top of the screen is the name's own, so this follows the
         hero whatever height it has. */
      var rect = nameEl.getBoundingClientRect();
      var scrolled = window.scrollY || window.pageYOffset || 0;
      travel = Math.max(window.innerHeight * .25, rect.top + scrolled);
    }
    measure();

    // How much of the whole gesture each letter waits through before it
    // starts, and how long it then takes: together they stay inside 1,
    // so the last letter is away by the time the name is gone.
    var LEAD = .5;
    var TAKES = .5;
    // The last position written, so a scroll that goes on past the end
    // of the gesture stops writing to forty letters a frame.
    var was = -1;

    function update(scrolled) {
      var gone = Math.min(1, Math.max(0, scrolled / travel));
      if (gone === was) return;
      was = gone;

      letters.forEach(function (letter, i) {
        var waits = furthest ? (furthest - spread[i]) / furthest * LEAD : 0;
        var p = Math.min(1, Math.max(0, (gone - waits) / TAKES));
        letter.style.transform = "translateY(" + (p * -.55).toFixed(3) + "em)";
        letter.style.opacity = (1 - p).toFixed(3);
      });
    }

    eachResize(function () {
      measure();
      was = -1;
    });
    eachScroll(update);
  }

  /* -------------------------------------------------------------------
     The trip back, where the browser will not make it for us.

     A work's page hands its heading, its year-and-category line and
     its photograph down to the frame on the feed, and on the way back
     the browser carries those pieces itself: it holds a picture of
     each at both ends and moves one into the other. Not every way
     back gets that. A phone freezes the feed as it stands and hands
     the frozen page straight back, and nothing is captured at either
     end — the work simply appears, which is the one return that never
     looked like a return at all.

     So the work's page writes down where its three pieces were
     standing as it leaves, and the feed, when it finds it has arrived
     with no transition around it, plays the same move itself: each
     piece is put back where it came from and let go.
     ----------------------------------------------------------------- */
  var LEFT_GEOM = "feed-left-geom";

  function boxOf(el) {
    if (!el || el.hidden) return null;
    var r = el.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: Math.round(r.left), y: Math.round(r.top),
      w: Math.round(r.width), h: Math.round(r.height) };
  }

  function rememberLeaving(id, pieces) {
    if (!id) return;
    try {
      window.sessionStorage.setItem(LEFT_GEOM, JSON.stringify({
        id: id, at: Date.now(), pieces: pieces
      }));
    } catch (e) {}
  }

  /* Used once, and only by the work it was written for: a reader who
     comes back to the feed from somewhere else should not be shown a
     piece flying out of a page they were not on. */
  function takeLeaving(id) {
    var raw = null;
    try { raw = window.sessionStorage.getItem(LEFT_GEOM); } catch (e) {}
    if (!raw) return null;
    try { window.sessionStorage.removeItem(LEFT_GEOM); } catch (e) {}
    var saved;
    try { saved = JSON.parse(raw); } catch (e) { return null; }
    if (!saved || saved.id !== id) return null;
    // Stale enough that the window may well be a different size now.
    if (!(Date.now() - saved.at < 5 * 60 * 1000)) return null;
    return saved.pieces || null;
  }

  /* Put a piece back where it came from and let it go. The scale is
     one number rather than two: these are the same words at both
     ends, so the box grows and shrinks evenly, and scaling the two
     axes apart would stretch the letters on the way. */
  function flipFrom(el, box, delay) {
    if (!el || !box || !el.animate) return;
    var to = el.getBoundingClientRect();
    if (!to.width || !to.height) return;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    // A piece that was not on screen when the page was left has
    // nowhere to come from; it arrives where it stands instead.
    var seen = box.y + box.h > 0 && box.y < vh;
    var root = getComputedStyle(document.documentElement);
    var ease = root.getPropertyValue("--ease-lift").trim() || "ease";
    var dur = parseFloat(root.getPropertyValue("--dur-lift")) * 1000;
    if (!(dur > 0)) dur = 1200;
    var scale = seen ? box.w / to.width : 1;
    var dx = seen ? box.x - to.left : 0;
    var dy = seen ? box.y - to.top : Math.round(vh * 0.04);
    var was = el.style.transformOrigin;
    el.style.transformOrigin = "0 0";
    var run = el.animate([
      { transform: "translate(" + dx + "px, " + dy + "px) scale(" + scale + ")",
        opacity: seen ? 1 : 0 },
      { transform: "none", opacity: 1 }
    ], {
      duration: Math.max(0, dur - (delay || 0)),
      delay: delay || 0,
      easing: ease,
      fill: "backwards"
    });
    function done() { el.style.transformOrigin = was; }
    if (run.finished && run.finished.then) run.finished.then(done, done);
    else run.addEventListener("finish", done);
  }

  /* The arrow that rests in the bottom corner of a work's photograph.
     A photograph with no chrome around it has nothing that says it is
     a link, so this points the way in: diagonally down and into the
     corner it is reaching for. Drawn rather than set from a glyph — a
     glyph is as long as the face makes it, and this one wants a long
     reach — on the same stroke as the sketches. Under a pointer it
     travels in with the photo; on a touch screen, where there is no
     hover to find anything with, it has a beat of its own. Both are
     in the stylesheet. */
  function cueEl() {
    var cue = document.createElement("span");
    cue.className = "work-cue";
    cue.setAttribute("aria-hidden", "true");
    cue.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true">' +
      '<path d="M26 6 L6 26 M6 13 L6 26 L19 26"/></svg>';
    return cue;
  }

  function textEl(tag, className, text) {
    var el = document.createElement(tag);
    el.className = className;
    el.textContent = text;
    return el;
  }

  /* Whether a URL is a feed of cards — the home page's, or a
     course's, which is the same feed over a different run of works and
     the same other end of a work's lift. */
  function isFeedUrl(url) {
    if (!url) return false;
    try {
      var path = new URL(url, window.location.href).pathname;
      return path === "/" || path.indexOf("index.html") !== -1
        || path.indexOf("course.html") !== -1;
    } catch (e) {
      return false;
    }
  }

  /* Whether this page was arrived at from the works feed. */
  function cameFromFeed() {
    return isFeedUrl(cameFrom());
  }

  /* Where a work's own page is, carrying the course it is being opened
     from when there is one. */
  function workHref(work) {
    var href = "project.html?id=" + encodeURIComponent(work.id);
    if (inCourse) href += "&course=" + encodeURIComponent(inCourse);
    return href;
  }

  function courseUrl(id) {
    return "course.html?id=" + encodeURIComponent(id);
  }

  /* -------------------------------------------------------------------
     The content, read once.

     A run of works — the front page's, or a course's — holds either
     whole works or the id of one written somewhere else, so the same
     work can be shown in two places and written out once. Every
     question a page asks about that ("which works does this course
     show", "where is this work written", "which run does it belong
     to") used to walk the whole tree from the top, every time it was
     asked: opening a work walked it for the feed, then once per course
     to find which one held it, then again for the course it settled
     on. At nine works nobody could tell. It is the shape of the thing
     that is wrong, not the size — so the tree is walked exactly once
     (at the top of this file, before any page is built) and what the
     pages ask for is read off the result.
     ----------------------------------------------------------------- */
  function buildIndex(data) {
    /* Bare objects, not {}: an id comes off a URL, and a lookup for
       "__proto__" or "constructor" on an ordinary object answers with
       something that is not a work. */
    var byId = Object.create(null);          // work id -> the work, as written
    var courses = [];                        // every course, in order
    var courseById = Object.create(null);    // course id -> { year, course, works }
    var courseOfWork = Object.create(null);  // work id -> first course showing it

    var years = (data && data.studies && data.studies.years) || [];

    /* Pass one: every work written out in full, wherever it is written.
       Only whole works, never the ids pointing at one, so resolving
       cannot chase its own tail. */
    function note(list) {
      (list || []).forEach(function (entry) {
        if (entry && typeof entry === "object" && !entry.ref && entry.id) {
          byId[entry.id] = entry;
        }
      });
    }
    note(data && data.works);
    years.forEach(function (year) {
      (year.courses || []).forEach(function (course) {
        courses.push({ year: year, course: course });
        note(course.works);
      });
    });

    /* A run of works as the pages want it: whole works, in order, with
       the drafts gone. An entry that points at a work by id is looked
       up here, so a draft is left out whichever of the two places it is
       named from. */
    function resolve(list) {
      return (list || []).map(function (entry) {
        if (typeof entry === "string") return byId[entry];
        if (entry && entry.ref) return byId[entry.ref];
        return entry;
      }).filter(function (work) {
        return work && work.id && (showDrafts || !work.draft);
      });
    }

    // Pass two: every run of works resolved, and each work told which
    // course shows it.
    var feed = resolve(data && data.works);
    courses.forEach(function (held) {
      held.works = resolve(held.course.works);
      courseById[held.course.id] = held;
      held.works.forEach(function (work) {
        if (!courseOfWork[work.id]) courseOfWork[work.id] = held;
      });
    });

    var inFeed = Object.create(null);
    feed.forEach(function (work) { inFeed[work.id] = true; });

    return {
      feed: feed,
      years: years,
      courses: courses,
      byId: byId,
      courseById: courseById,
      courseOfWork: courseOfWork,
      inFeed: inFeed
    };
  }

  /* Where a work's own page is, carrying the course it is being opened
     from when there is one. */
  function workHref(work) {
    var href = "project.html?id=" + encodeURIComponent(work.id);
    if (inCourse) href += "&course=" + encodeURIComponent(inCourse);
    return href;
  }

  function courseUrl(id) {
    return "course.html?id=" + encodeURIComponent(id);
  }

  /* Which run of works a work's page belongs to: the course it was
     opened from, if it was opened from one, and the main feed
     otherwise. A work that is only written inside a course belongs to
     that course however you arrived at it — by a bookmark, say — so
     Previous/Next still move along the course and Back still leads to
     it rather than to a feed the work isn't in. */
  function collectionFor(id, courseId) {
    var held = index.courseById[courseId];
    if (!held && !index.inFeed[id]) held = index.courseOfWork[id];
    if (held) {
      return {
        works: held.works,
        course: held.course,
        url: courseUrl(held.course.id),
        label: held.course.short || held.course.title
      };
    }
    return {
      works: index.feed,
      course: null,
      url: "index.html",
      label: "works"
    };
  }

  /* Which course a course.html URL points at, or null for anything
     else, and whether a URL is the studies index. */
  function courseIdFromUrl(url) {
    if (!url) return null;
    try {
      var parsed = new URL(url, window.location.href);
      if (parsed.pathname.indexOf("course.html") === -1) return null;
      return parsed.searchParams.get("id");
    } catch (e) {
      return null;
    }
  }

  function isStudiesUrl(url) {
    if (!url) return false;
    try {
      return new URL(url, window.location.href)
        .pathname.indexOf("studies.html") !== -1;
    } catch (e) {
      return false;
    }
  }

  /* Which work a project.html URL points at, or null for anything else. */
  function workIdFromUrl(url) {
    if (!url) return null;
    try {
      var parsed = new URL(url, window.location.href);
      if (parsed.pathname.indexOf("project.html") === -1) return null;
      return parsed.searchParams.get("id");
    } catch (e) {
      return null;
    }
  }

  /* Where this page was arrived from. The Navigation API knows it for
     traversals too, which document.referrer doesn't, so it's preferred
     where it exists. */
  function cameFrom() {
    var nav = window.navigation;
    if (nav && nav.activation && nav.activation.from) return nav.activation.from.url;
    return document.referrer || null;
  }

  /* `ours` is a return that came in on the card's own anchor — its Back
     link, or the drag back. There the browser has a scroll of its own
     to do, to the top of that anchor, and it does it in its own time:
     after the page has been handed over for the transition. So the trip
     was captured with the feed still at the top and the card only
     arrived once the transition was over and the pseudo-elements had
     gone, which is the page appearing to jump into place with nothing
     having travelled. On a tall window it was the only scroll that
     happened at all, because a card near the top of the feed counts as
     already in view and the check below left it alone.

     Taking the hash off the URL the moment it has been read leaves the
     scrolling here, where it happens before anything is captured. The
     entry is rewritten rather than added to, so Back still goes back to
     the work.

     Everything else — a traversal, which restores the reader's own
     position, or an arrival with no anchor at all — is only nudged if
     the card isn't on screen, as before. */
  function bringIntoView(el, ours) {
    if (ours) {
      try {
        window.history.replaceState(window.history.state, "",
          window.location.pathname + window.location.search);
      } catch (e) {}
      /* Not the middle of the screen but the top of it, where the
         sketch is long since finished: the work you came back to is
         the whole drawing, rather than a line caught partway with the
         rest of it waiting on a scroll you haven't made yet. */
      var visual = el.querySelector(".work-visual");
      if (visual) window.scrollTo(0, restingScrollTop(visual));
      else el.scrollIntoView({ block: "center" });
      return;
    }
    var rect = el.getBoundingClientRect();
    var margin = Math.min(80, window.innerHeight * 0.1);
    var inView = rect.top >= -margin && rect.bottom <= window.innerHeight + margin;
    if (!inView) el.scrollIntoView({ block: "center" });
  }

  /* On a touch screen the first tap kept being swallowed — the link
     showed a press and nothing else, and it took a second tap to go
     anywhere. Rather than keep guessing which hover heuristic eats it,
     a tap that lands and lifts in the same spot follows the link
     outright. Mouse pointers are left alone: the link's own click still
     handles those. Every link that navigates within the site goes
     through this, not just the cards — Back to work and the
     Previous/Next pair at the foot of a project had it too. Called once,
     from start(); the cards wire their own links as they are built,
     because they carry an extra job with them. */
  function tapLinks(selector) {
    // Not forEach(tapToOpen): forEach would hand it the index as its
    // second argument, and the second argument is a function to run.
    document.querySelectorAll(selector).forEach(function (a) {
      tapToOpen(a);
    });
  }

  /* The touch half of this: a tap that lands and lifts in one spot runs
     the action straight from the pointer events, without waiting for a
     click that may never come. A click is withheld whenever the browser
     decides the touch meant something else — settling a hover state, or
     stopping the page's momentum, which is why this bit anything tapped
     just after a scroll: a card, the menu dot, Back to work, the
     Previous/Next pair. The click listener still serves mouse and
     keyboard, and ignores the click the browser may send after a tap
     this already handled. */
  function onTap(el, run) {
    var start = null;
    var ranAt = 0;

    el.addEventListener("pointerdown", function (e) {
      start = e.pointerType === "mouse" ? null : { x: e.clientX, y: e.clientY };
    });
    // The browser took the gesture over to scroll with it: not a tap.
    el.addEventListener("pointercancel", function () { start = null; });

    el.addEventListener("pointerup", function (e) {
      if (!start) return;
      var slid = Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10;
      start = null;
      if (slid) return;
      ranAt = Date.now();
      run(e);
    });

    el.addEventListener("click", function (e) {
      if (Date.now() - ranAt < 700) {
        e.preventDefault();
        return;
      }
      run(e);
    });
  }

  /* Every photograph on the site, in two steps.

     Step one is the small file — a few tens of kilobytes, and the same
     one a card is already showing, so on the way in from the feed it is
     in the browser and paints with the next page's first frame. Step
     two is the full one, put on only once it has arrived and decoded:
     two copies of the same picture, both in memory by then, so the swap
     itself has nothing to see.

     This is the whole reason there are two files per photograph, and
     for a while it was reaching none of them. `srcset` on the element
     makes the browser pick, and pick once: a card 480px wide on a
     retina screen asks for 960 real pixels, the 600px file is short of
     that, so it fetched the 1600px one and painted nothing at all until
     it landed — three quarters of a megabyte, on a card showing a
     photograph behind a drawn line. The small file was never used on
     any retina screen, which is most of them. The choice is made here
     now, after the small one is on the page rather than instead of it.

     `defer` waits for the small file to land before reaching for the
     large one. That is right for a card or a gallery photo: both are
     lazy, so the wait is also what keeps a photograph far down the page
     from being fetched at full size before it is anywhere near being
     looked at. The hero asks for both at once — it is the picture the
     page is judged on, and waiting would cost it a round trip. */
  function paintThenSharpen(img, images, defer) {
    if (!images) return;
    var light = images.preview || images.medium || images.full;
    /* Which picture this call is about. One <img> can be asked to show
       one work and then another before the first one's large file has
       arrived — the frame on the home page is a single element that
       every work in the run passes through — and the large file landing
       late used to overwrite whatever was standing there by then: the
       work you had just come back to, wearing the photograph of the
       work before it. Every late hand-off below checks that the element
       is still showing the picture this call put there. */
    var mine = light || images.full;
    function stillMine() { return img.getAttribute("src") === mine; }
    if (light) {
      /* Decoded before the frame it belongs to is shown, rather than
         whenever the browser gets round to it: a cached photo is a
         moment to unpack, and the frame it misses is the one the lift
         starts from. Only where something is waiting on that frame;
         a lazy photo further down the page is the browser's own
         business, and forcing its decode only holds up the scroll. */
      if (!defer) img.decoding = "sync";
      img.src = light;
    }
    if (!images.full || images.full === light) return;

    function sharpen() {
      if (!stillMine()) return;
      /* No second file at all where the first one already holds more
         pixels than the screen can show of it — a narrow window would
         otherwise spend the better part of a megabyte sharpening a
         picture it was already downscaling. */
      var shown = img.getBoundingClientRect().width
        * (window.devicePixelRatio || 1);
      if (shown && shown <= MEDIUM_WIDTH) return;

      var sharp = new Image();
      // Behind everything the page still needs: by now there is a
      // photograph in place, and this only makes it sharper.
      sharp.fetchPriority = defer ? "low" : "high";
      sharp.addEventListener("load", function () {
        function wear() {
          if (!stillMine()) return;
          img.src = images.full;
          mine = images.full;
        }
        // Decoded first: the swap is then a frame the browser already
        // holds, rather than one it has to stop and make.
        if (sharp.decode) sharp.decode().then(wear, wear);
        else wear();
      });
      sharp.src = images.full;
    }

    if (!defer) {
      sharpen();
    } else if (img.complete && img.naturalWidth) {
      sharpen();
    } else {
      // Once: the swap below fires this same event a second time.
      img.addEventListener("load", sharpen, { once: true });
    }
  }

  /* What opening a work needs that this page hasn't got: its page.
     The words need nothing — data/works.js carries every work's text
     and is already here, as are the stylesheet and this script — and
     the photograph the work's page paints first is the one the card is
     showing, which the card has already fetched.

     It used to fetch that photograph too, with an Image of its own. It
     is the same URL, so the browser answered out of its cache and
     nothing was downloaded twice; it was simply a line of work left
     over from when the card showed only a drawing and the photo
     appeared on hover. The card is the photo now. */
  var warmed = Object.create(null);

  function warmWork(work) {
    if (!work || warmed[work.id]) return;
    warmed[work.id] = true;

    var page = document.createElement("link");
    page.rel = "prefetch";
    page.as = "document";
    page.href = "project.html?id=" + encodeURIComponent(work.id);
    document.head.appendChild(page);
  }

  /* Warmed a little before the card is reached rather than as it is
     passed, so a work scrolled to and tapped straight away has had its
     head start too. Each card is warmed once and then let go of. */
  function warmOnApproach(cards) {
    if (!("IntersectionObserver" in window)) {
      cards.forEach(function (card) { warmWork(card.work); });
      return;
    }

    var watch = new IntersectionObserver(function (seen) {
      seen.forEach(function (card) {
        if (!card.isIntersecting) return;
        watch.unobserve(card.target);
        cards.forEach(function (one) {
          if (one.el === card.target) warmWork(one.work);
        });
      });
    }, { rootMargin: "50% 0px" });

    cards.forEach(function (card) { watch.observe(card.el); });
  }

  /* The shape of a photo that hasn't arrived yet. Without it a card is
     laid out at the sketch's proportions and then resized the moment the
     photo loads, which moves everything below it — and a return to the
     feed that has already scrolled to a card lands beside it instead of
     on it. w and h are the photo's own pixel size, from data/works.js;
     the image script prints them for each file it makes. */
  /* Black or white, whichever the corner it lands in is not. A line of
     one fixed colour is legible over about half the photos a feed like
     this will ever hold, and invisible over the rest; the honest answer
     is to look.

     What it looks at is not the photo but what the photo actually
     paints: these sit at --preview-dim over the page's own background,
     so a pale picture on the dark theme is not pale by the time it
     reaches the screen. The corner is read once, the background is
     mixed in at the same strength the card shows it, and the arrow
     takes the opposite. Re-read when the theme flips, since that moves
     the half it is mixed with.

     A photo the canvas will not hand back — none here, but a drawing
     this far from its source should not throw — leaves the arrow at the
     page's own ink, which is the sane default either way. */
  function tintCue(img, cue, strength) {
    var ink = null;
    var cover = null;

    function sample() {
      if (ink !== null) return true;
      var w = img.naturalWidth;
      var h = img.naturalHeight;
      if (!w || !h) return false;
      try {
        var box = 8;
        var canvas = document.createElement("canvas");
        canvas.width = box;
        canvas.height = box;
        var ctx = canvas.getContext("2d");
        // The bottom left of the photo, where the arrow sits.
        var sw = Math.max(1, Math.round(w * .3));
        var sh = Math.max(1, Math.round(h * .25));
        ctx.drawImage(img, 0, h - sh, sw, sh, 0, 0, box, box);
        var px = ctx.getImageData(0, 0, box, box).data;
        var lit = 0;
        var alpha = 0;
        for (var i = 0; i < px.length; i += 4) {
          /* Carrying the alpha, because one of these is a cut-out: its
             corner is not black, it is nothing at all, and what shows
             there is the page. Counting it as black would paint a white
             arrow onto white. */
          var a = px[i + 3] / 255;
          lit += luminance(px[i], px[i + 1], px[i + 2]) * a;
          alpha += a;
        }
        var n = px.length / 4;
        ink = lit / n;
        cover = alpha / n;
      } catch (e) {
        ink = null;
      }
      return ink !== null;
    }

    function decide() {
      if (!sample()) return;
      var root = getComputedStyle(document.documentElement);
      var dim = strength === undefined
        ? parseFloat(root.getPropertyValue("--preview-dim")) : strength;
      if (!(dim >= 0 && dim <= 1)) dim = 1;
      var behind = rgbLuminance(getComputedStyle(document.body).backgroundColor);
      if (behind === null) behind = 0;
      // What that corner actually ends up being: the photo at the
      // strength the card shows it, over however much of the page is
      // still visible through it.
      var shown = ink * dim + behind * (1 - cover * dim);
      cue.classList.toggle("on-light", shown > 140);
      cue.classList.toggle("on-dark", shown <= 140);
    }

    function look() {
      if (img.complete && img.naturalWidth) decide();
      else img.addEventListener("load", decide, { once: true });
    }

    look();

    var dark = window.matchMedia("(prefers-color-scheme: dark)");
    if (dark.addEventListener) dark.addEventListener("change", decide);
    else if (dark.addListener) dark.addListener(decide);

    /* The one-frame feed shows every work through a single <img>, so
       the corner it reads has to be read again each time a new work
       stands in it. A card's own photograph never changes and never
       calls this. */
    return function again() {
      ink = null;
      cover = null;
      look();
    };
  }

  function luminance(r, g, b) {
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function rgbLuminance(colour) {
    var parts = /rgba?\(([^)]+)\)/.exec(colour || "");
    if (!parts) return null;
    var n = parts[1].split(",").map(parseFloat);
    if (n.length < 3 || n.some(isNaN)) return null;
    return luminance(n[0], n[1], n[2]);
  }

  function reserveShape(img, source) {
    if (source && source.w && source.h) {
      img.width = source.w;
      img.height = source.h;
    }
  }

  /* The photograph's proportion — its width over its height — written
     on the box that holds it, as a plain number the stylesheet can do
     arithmetic with. It is what lets a photo be capped by the height
     of the window rather than by width alone: see --photo-vcap. A
     cropped item is the shape of its crop, not of its file, since the
     crop is what is on the page. Nothing is written when the shape is
     unknown, and the stylesheet's own default then caps nothing. */
  function shapeBox(box, item) {
    if (!box || !item) return;
    var ratio = item.crop && item.crop.ratio > 0
      ? item.crop.ratio
      : (item.w && item.h ? item.w / item.h : 0);
    if (ratio > 0) box.style.setProperty("--ar", ratio.toFixed(4));
  }

  /* A crop is a shape and a place to look, never a second file:
     `crop: { ratio, x, y }` on a gallery item, where ratio is width
     over height and x/y say which part of the photo survives when the
     shape is narrower or shorter than the photo is. The file on disk is
     untouched, so a crop can be changed or dropped at any time — and
     two photos given the same ratio stand the same height side by side,
     which is the whole reason to crop one here. */
  function applyCrop(img, crop) {
    if (!crop || !(crop.ratio > 0)) return;
    img.style.aspectRatio = String(crop.ratio);
    img.style.objectFit = "cover";
    img.style.objectPosition =
      (crop.x == null ? 50 : crop.x) + "% " + (crop.y == null ? 50 : crop.y) + "%";
  }

  /* `before` runs on the tap that navigates, in the same handler, so
     whatever it does is done by the time the page leaves.

     One handler per link, ever. Two of these on the same anchor each
     keep their own idea of whether the gesture was a tap, and a second
     one that decides it wasn't leaves the first having already done its
     half — the sketch gone, the page still there. A tap that goes
     nowhere is the worst of both. */
  function tapToOpen(link, before) {
    if (link.dataset.tapWired) return;
    // New-tab links and mailto:/tel: are the browser's business.
    if (link.target && link.target !== "_self") return;
    if (link.protocol !== "http:" && link.protocol !== "https:") return;
    link.dataset.tapWired = "1";
    onTap(link, function (e) {
      e.preventDefault();
      if (before) before();
      window.location.href = link.href;
    });
  }

  /* How long a path's stroke actually is on screen. These lines are
     drawn with vector-effect: non-scaling-stroke, which builds the
     stroke — dashes and all — in screen pixels, while getTotalLength()
     reports the path in its own viewBox units (400 wide here). The two
     only agree when the sketch happens to render at exactly 1:1. A large
     card is 640px wide, i.e. 1.6x its viewBox, so its stroke is 1.6x
     longer than the dash we were handing it: the single gap that is
     meant to sit past the end of the line landed inside the sketch
     instead, splitting it into two pieces that were never both drawn.
     Measuring in the stroke's own space keeps it one dash and one gap at
     any card width. */
  function strokeLength(path) {
    var len = path.getTotalLength();
    var ctm = path.getScreenCTM();
    if (!ctm) return len;
    var scale = Math.sqrt(Math.abs(ctm.a * ctm.d - ctm.b * ctm.c));
    return scale ? len * scale : len;
  }

  /* The highest a work's own box can ever get: whatever its top edge
     reads once the page is scrolled all the way down. The last work is
     the one this is about — the page stops scrolling while it is still
     some way down the screen, so it never reaches the two positions
     below and anything aimed at them would be aiming past the end of
     the page. */
  function reachableTop(rect, maxScroll, scrolled) {
    return rect.top + scrolled - maxScroll;
  }

  /* Where a sketch's own box has to sit for its line to be finished:
     a tenth of the way down the window, or the work centred — whichever
     of the two is higher up the screen. Which one that is comes down to
     the work's own height: up to four fifths of the window the tenth is
     the higher, and past that a work can't clear it anyway, so centred
     takes over. Centred is the most of a work that can ever be shown at
     once, which is why it is the one the tall ones end on.

     It used to be the top edge at the top of the viewport, which is the
     last moment a line could possibly be finished at — the work was
     already on its way off the screen while the end of its drawing was
     still arriving. The number comes off tools/draw-lab.html, whose
     finish dial reads 10% of the window. */
  function drawnTop(rect, vh, maxScroll, scrolled) {
    return Math.max(reachableTop(rect, maxScroll, scrolled),
                    Math.min(vh * 0.1, (vh - rect.height) / 2));
  }

  /* Where a return to the feed puts the work you came back from: its
     top edge at the top of the window while it fits in one, the work
     centred once it is taller than that.

     This is further on than the position above, not the same one — the
     line is finished at the centre and stays finished for the rest of
     the way up, so the work still has its whole drawing here. The two
     were one function while they happened to agree. They are apart
     because the draw now ends halfway up the screen and a return has no
     reason to follow it there: coming back to a work means reading it,
     and a card sitting in the middle of the window with the next one
     below the fold is a worse place to read it from than the top. */
  function restingTop(rect, vh, maxScroll, scrolled) {
    return Math.max(reachableTop(rect, maxScroll, scrolled),
                    Math.min(0, (vh - rect.height) / 2));
  }

  /* The scroll position that leaves a work at rest, its sketch whole. */
  function restingScrollTop(visual) {
    var vh = window.innerHeight;
    var scrolled = window.scrollY || window.pageYOffset || 0;
    var maxScroll = Math.max(
      0, document.documentElement.scrollHeight - vh);
    var rect = visual.getBoundingClientRect();
    var top = restingTop(rect, vh, maxScroll, scrolled);
    return Math.max(0, Math.min(maxScroll, scrolled + rect.top - top));
  }

  /* The line and the arrow keep off a photo that is still travelling,
     and come back the instant it has landed — not a moment after it,
     which is what a fade here would be. The transition's own promise
     says when that instant is. It is not worth trusting on its own
     though: a transition the browser drops can leave `finished` sitting
     there unresolved, and a line that never comes back is worse than
     one that comes back early, so the trip's own length caps it. */
  function holdTheLines() {
    var root = document.documentElement;
    var done = false;
    root.dataset.settling = "";

    function settled() {
      if (done) return;
      done = true;
      delete root.dataset.settling;
    }

    window.addEventListener("pagereveal", function (e) {
      if (e.viewTransition) e.viewTransition.finished.then(settled, settled);
      else settled();
    });

    // Just past the trip itself (--dur-lift, 1.15s at its longest).
    window.setTimeout(settled, 1300);
  }

  /* A document frozen on its way out comes back from the back/forward
     cache still wearing the hold, and nothing re-runs on a restore. */
  function showTheLines() {
    delete document.documentElement.dataset.settling;
  }

  function setupSketchDraw(entries) {
    // Re-measured whenever the layout can have changed (resize), since
    // card widths are responsive and the scale above moves with them.
    function measure() {
      entries.forEach(function (entry) {
        entry.length = strokeLength(entry.path);
        entry.path.style.strokeDasharray = entry.length;
        entry.path.style.strokeDashoffset = reduceMotion
          ? 0
          : entry.length * (1 - entry.progress);
      });
    }
    measure();

    if (reduceMotion) {
      entries.forEach(function (e) { e.drawn = true; });
      return;
    }

    /* Which sketches are close enough to the screen for the scroll to
       be moving them. A feed measures each of its works to place its
       line, and measuring is the expensive half — at nine works it does
       not matter, at fifty it is fifty forced layouts a frame for the
       sake of two lines that are actually being drawn.

       So only what is near the window is measured. "Near" is a whole
       viewport of slack either side, and a sketch that far off is
       certainly at one end of its draw or the other: it is given one
       last update as it goes, which lands on exactly 0 or 1, and then
       left alone until it comes back. */
    var live = entries;
    if ("IntersectionObserver" in window) {
      live = [];
      var watch = new IntersectionObserver(function (seen) {
        seen.forEach(function (sighting) {
          var entry = sighting.target.__sketch;
          if (!entry) return;
          var at = live.indexOf(entry);
          if (sighting.isIntersecting) {
            if (at === -1) live.push(entry);
            /* Drawn as it arrives, rather than left wherever it was
               until the next scroll. A page restored part-way down —
               coming back to the feed from a work — scrolls itself
               into place before these sightings land, so the scroll
               that should have drawn these lines happened while the
               set was still empty, and the card you came back to sat
               there blank until you nudged the page. */
            draw(entry, window.innerHeight, maxScroll(), scrollNow());
          } else if (at > -1) {
            live.splice(at, 1);
            // The parting shot, so it rests drawn or undrawn rather
            // than wherever it happened to be on its last frame.
            draw(entry, window.innerHeight, maxScroll(), scrollNow());
          }
        });
      }, { rootMargin: "100% 0px" });
      entries.forEach(function (entry) {
        entry.el.__sketch = entry;
        watch.observe(entry.el);
      });
    }

    function scrollNow() {
      return window.scrollY || window.pageYOffset || 0;
    }

    function maxScroll() {
      return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    }

    // Progress 0 is the moment a quarter of the work has come over the
    // bottom edge of the window, and progress 1 is drawnTop above — a
    // tenth of the way down it. The line is under way while the work
    // is still arriving, and whole while it is still being looked at.
    //
    // Both ends were much further on. The line waited for the whole
    // work to be on screen and then finished only as its top edge hit
    // the top of the window, so it set off after the work had arrived
    // and was still arriving itself as the work began to leave. The
    // numbers here were read off tools/draw-lab.html, which puts both
    // ends on dials over the site's own cards.
    //
    // The stretch between the two is floored at a fraction of the
    // viewport height, for the works too tall to leave room for it:
    // on a short window it tightens rather than collapsing to nothing,
    // and a line with no stretch to be drawn across appears all at
    // once, which is the one thing this is not.
    //
    // The last work has one more constraint: the page stops scrolling
    // while it is still some way down the screen (there is only its own
    // bottom margin, the feed's padding and the footer underneath it),
    // so it never gets that high and a draw aimed there would stop
    // partway — on a tall window it froze around three quarters drawn,
    // with no scroll left to finish it. So the end position is also
    // clamped to the highest the work can actually get: whatever its
    // top edge reads once the page is scrolled all the way down. Works
    // that aren't last can still reach their own end long before that,
    // and are unaffected.
    function draw(entry, vh, max, scrolled) {
      var rect = entry.el.getBoundingClientRect();
      var end = drawnTop(rect, vh, max, scrolled);
      var start = Math.max(vh - rect.height * 0.25, end + vh * 0.15);
      /* A work high enough on the page to be on screen before a single
         scroll has happened would open partway drawn: a course page
         came up with half of its first line already there, and no
         scroll behind it to have drawn it. So a start that sits above
         where the work actually is with the page at rest is pulled
         down to meet it. The work opens undrawn, and its line is drawn
         across what is left of the run, which is quicker — the only
         honest answer, since the run itself is shorter. Floored so
         there is always some of it to draw across. */
      var atRest = rect.top + scrolled;
      if (atRest < start) start = Math.max(atRest, end + vh * 0.05);
      // An inch of scroll is an inch of line, anywhere in the stretch.
      var progress = (start - rect.top) / (start - end);
      progress = Math.max(0, Math.min(1, progress));
      entry.progress = progress;
      entry.path.style.strokeDashoffset = entry.length * (1 - progress);
      if (progress >= 0.985) entry.drawn = true;
    }

    function update(scrolled) {
      var vh = window.innerHeight;
      // Read once for the whole feed rather than once per sketch: the
      // page's own height is the same answer every time it is asked.
      var max = maxScroll();
      for (var i = 0; i < live.length; i++) draw(live[i], vh, max, scrolled);
    }

    eachResize(measure);
    eachScroll(update);
  }

  /* -------------------------------------------------------------------
     Project page
     ----------------------------------------------------------------- */
  function initProject() {
    if (!DATA) return;
    var params = new URLSearchParams(window.location.search);
    var id = params.get("id");
    /* The run of works this page belongs to, and with it where Back
       leads and what it says. A card in a course's feed links here with
       the course on the URL; see collectionFor for a work reached any
       other way. */
    var collection = collectionFor(id, params.get("course"));
    var works = collection.works;
    inCourse = collection.course ? collection.course.id : null;
    backToLabel = collection.label;
    // Not `index`: that is the content index, and a work's place in its
    // own run is a different thing entirely.
    var at = works.findIndex(function (w) { return w.id === id; });

    if (at === -1) {
      document.getElementById("project-root").innerHTML =
        '<div class="not-found">' +
        '<p>This project could not be found.</p>' +
        '<p><a href="index.html#work">Back to works</a></p>' +
        "</div>";
      document.title = "Not found — " + DATA.person.name;
      return;
    }

    var work = works[at];
    describePage(work.title + " \u2014 " + DATA.person.name, work.blurb);

    /* A work does not have to have a photograph yet. One written in the
       studio has none until one is dropped on it, and the studio's own
       preview shows drafts — so this page is asked to build itself
       around a missing cover more often than around a present one. The
       hero goes rather than standing as an empty frame. */
    var heroVisual = document.querySelector(".project-hero-visual");
    var heroImg = heroVisual && heroVisual.querySelector("img");
    if (!work.images) {
      if (heroVisual) heroVisual.remove();
      heroImg = null;
    } else if (heroVisual && work.images.cutout) {
      heroVisual.classList.add("is-cutout");
    }
    if (heroImg) {
      heroImg.alt = work.title;
      // Eager, and first in the queue: it's the top of the page, and
      // lazily fetching it left a gap where the photo had been during
      // the transition in.
      heroImg.loading = "eager";
      heroImg.fetchPriority = "high";
      reserveShape(heroImg, work.images);
      shapeBox(heroVisual, work.images);
      paintThenSharpen(heroImg, work.images);
    }

    setText("p-title", work.title);
    setText("p-year", work.year);
    setText("p-category", work.category);
    setText("p-blurb", work.blurb);
    fillOrDrop("p-intro", work.intro);
    fillOrDrop("p-process", work.process);

    /* The other end of the lift. The same four names as on the card, so
       each piece travels between the two — in both directions, since
       these are set whenever this page is shown, including when it is
       the page being left behind on the way back. The intro gets a name
       purely so it can have an entrance of its own (it has no twin on
       the card; see the CSS). */
    /* A work opened in the middle of its own arrival brings its
       half-built squares with it and finishes them here.

       The feed leaves behind how far through the crossing it was and
       the shape of the grid it was using; this lays that same grid
       over this page's photograph, at that same point, and hides the
       whole photograph underneath it — otherwise the squares that have
       not landed yet would have the finished picture showing through
       them and there would be nothing to build. The grid is what makes
       the trip, in the photograph's place, so what the reader watches
       growing is the thing they pressed. The rest lands once the trip
       is over: see landTheRest. */
    var squares = null;
    var carried = false;

    /* The grid put away and the photograph underneath given back. */
    function dropSquares() {
      if (!squares) return;
      heroVisual.classList.remove("is-building");
      if (squares.grid.parentNode) {
        squares.grid.parentNode.removeChild(squares.grid);
      }
      squares = null;
    }

    function pickUpSquares() {
      if (!heroImg || !heroVisual) return null;
      var part = takePart(work.id);
      if (!part || !(part.cols > 0) || !(part.rows > 0)) return null;
      if (!(part.t >= 0) || part.t >= 1) return null;
      var grid = document.createElement("div");
      grid.className = "hero-tiles";
      grid.setAttribute("aria-hidden", "true");
      grid.style.setProperty("--cols", part.cols);
      grid.style.setProperty("--rows", part.rows);
      grid.style.setProperty("--spread", Math.max(0, LOOK.span - LOOK.soft));
      grid.style.setProperty("--soft", LOOK.soft);
      grid.style.setProperty("--t", part.t);
      squaresInto(grid, part.cols, part.rows,
        heroImg.currentSrc || heroImg.getAttribute("src") || "");
      heroVisual.appendChild(grid);
      heroVisual.classList.add("is-building");
      return { grid: grid, from: part.t };
    }

    /* The squares that were still to come. Driven by hand rather than
       by a transition because --t is a plain custom property and a
       plain custom property does not interpolate: the browser would
       jump it from where the feed left it to one.

       It runs to LOOK.span, not to one. A square lands when --t passes
       its own place in the run, and the places are spread over span —
       so the last of them is down well before --t reaches one, and
       running the whole way there spent the better part of the time
       on an interval where nothing was left to happen. Half a second
       of building and then a third of a second of a finished picture
       sitting still, which is why it went by too fast to watch: the
       part you could see was only ever the first stretch of it.

       And it takes as long as it has left to go. A work pressed with
       two squares down has most of itself to build and is given the
       time to; one pressed with the last square landing has nothing
       to do and should not dawdle over it. Eased at both ends rather
       than run at a flat rate, so it starts out of the arrival it
       follows instead of beginning at full speed. */
    function landTheRest() {
      if (!squares) return;
      var grid = squares.grid;
      var from = squares.from;
      var to = LOOK.span;
      if (!(to > from)) { dropSquares(); heroImg.style.viewTransitionName = "lift-visual"; return; }
      var root = getComputedStyle(document.documentElement);
      var full = parseFloat(root.getPropertyValue("--dur-build")) * 1000;
      if (!(full > 0)) full = 3200;
      var dur = Math.max(500, full * ((to - from) / to));
      var began = 0;
      function step(now) {
        if (!began) began = now;
        var u = Math.min(1, (now - began) / dur);
        var e = u * u * (3 - 2 * u);
        grid.style.setProperty("--t", (from + (to - from) * e).toFixed(4));
        if (u < 1) { window.requestAnimationFrame(step); return; }
        /* The photograph underneath comes back and the grid goes: from
           here on this is an ordinary page with an ordinary picture on
           it, and leaving it lifts that picture as usual. */
        dropSquares();
        heroImg.style.viewTransitionName = "lift-visual";
      }
      window.requestAnimationFrame(step);
    }

    function nameTheTravellers() {
      nameForTransition("p-title", "lift-title");
      nameForTransition("p-meta", "lift-meta");
      nameForTransition("p-blurb", "lift-blurb");
      if (!document.getElementById("p-intro").hidden) {
        nameForTransition("p-intro", "project-intro");
      }
      /* The grid makes one trip, the one that brought it here. This
         runs again when the page is left for the feed, and again if
         the page comes back out of the browser's cache; by then the
         picture has normally been whole for a while. If it has not —
         the reader turned straight round, inside the second it takes
         to land the rest — the rest lands at once rather than being
         carried back out half-built. */
      if (!carried) {
        carried = true;
        squares = pickUpSquares();
        if (squares) {
          squares.grid.style.viewTransitionName = "lift-visual";
          if (heroImg) heroImg.style.viewTransitionName = "";
          afterArrival(landTheRest);
          return;
        }
      }
      dropSquares();
      if (heroImg) heroImg.style.viewTransitionName = "lift-visual";
    }

    /* Nothing is named while a sideways move is arriving: a flick
       between works carries the whole page in one piece, and a title
       morphing into the next work's title — or the intro climbing up
       from below — inside a page that is itself sliding is two moves at
       once. Once it has arrived, the names go back on, so that leaving
       for the feed lifts them as usual. */
    if (document.documentElement.dataset.slide) {
      afterArrival(function () {
        delete document.documentElement.dataset.slide;
        nameTheTravellers();
      });
    } else {
      nameTheTravellers();
      /* Only when there is a card on the other side of this arrival —
         that is, when it came from the feed — does a pair of snapshots
         exist to carry one of across. Arriving from anywhere else (the
         About page, a bookmark, a reload) leaves the project page's
         text and photo with no twin, and telling the browser to hold
         one of them on screen for the whole transition would mean
         holding something that has nowhere to go: the work's words sat
         over the page you were heading to until the clock ran out. */
      if (cameFromFeed()) document.documentElement.dataset.lift = "pair";
    }

    /* Named for the way out as well. A move between works leaves them
       unnamed until that arrival is over (above), and a Back to work
       inside that window left for the feed with nothing to carry: the
       card there is told to hold its own text and photo back for the
       whole trip, so with no travelling pair to show in their place it
       sat empty and then snapped in. pageswap runs before the snapshot
       is taken, so naming here is in time; a move to another work is
       left unnamed, as it was. */
    window.addEventListener("pageswap", function (e) {
      var to = e.activation && e.activation.entry && e.activation.entry.url;
      /* Only when the feed is being asked for this card. A named element
         is lifted out of the page's own snapshot into a layer of its
         own, painted above it — so on a move that is not a lift they
         are not pieces travelling anywhere, just this page's words left
         hovering over whatever is arriving and dissolving on their own
         clock. That is what showed through the card coming down from
         the logo, and why the about page, which names nothing, was
         fine. The anchor is the same thing the feed checks before it
         sets a lift up at the other end. */
      if (isFeedUrl(to) && to.indexOf("#w-") !== -1) nameTheTravellers();
    });

    /* Where the three pieces were standing as this page was left, for
       the feed to fly them back from when it arrives with no
       transition around it to do the carrying. Written on pagehide,
       which is the one event every way out of a page raises — the
       back gesture that freezes this document included, and that is
       exactly the way out that has no transition at the other end. */
    function noteWhereTheyStood() {
      rememberLeaving(work.id, {
        title: boxOf(document.getElementById("p-title")),
        meta: boxOf(document.getElementById("p-meta")),
        visual: boxOf(heroImg)
      });
    }

    window.addEventListener("pagehide", noteWhereTheyStood);

    /* Back out of the browser's own back/forward cache, this document is
       restored exactly as it was frozen — and it was frozen on its way
       out, with every name taken off it (see goToWork) and a slide
       direction possibly still on the root. Nothing re-runs by itself,
       so both are put right by hand. */
    window.addEventListener("pageshow", function (e) {
      if (!e.persisted) return;
      delete document.documentElement.dataset.slide;
      nameTheTravellers();
    });

    /* Back to this work's own card in the feed rather than the top of
       the page — both because that's where the reader was, and because
       the text has to have somewhere on screen to fly back to. Opened
       from a course, that card is in the course's feed, and the link
       both leads there and says so: Back to work out of the main feed,
       Back to Drawing out of the drawing course. */
    var backHref = collection.url + "#w-" + work.id;
    document.querySelectorAll('a[href="index.html#work"]').forEach(function (a) {
      /* The menu's Work is the site's own and not this work's way back:
         it means the works feed from wherever you are, and it is called
         Work on every page. Opened from a course it is left alone
         altogether — a course's feed is not the works feed, and the
         menu shouldn't say it is. Out of the main feed it still takes
         the card's anchor, so leaving through the menu lifts the same
         way the page's own Back does. */
      if (a.closest(".site-nav")) {
        if (!collection.course) a.href = backHref;
        return;
      }
      a.href = backHref;
      // The arrow belongs to the one in the header, not to the footer's.
      a.textContent = (a.classList.contains("back-link") ? "\u2190 " : "")
        + "Back to " + backToLabel;
    });

    var materialsList = document.getElementById("p-materials");
    if (materialsList) {
      materialsList.innerHTML = "";
      (work.materials || []).forEach(function (m) {
        var li = document.createElement("li");
        li.textContent = m;
        materialsList.appendChild(li);
      });
      dropIfEmpty(materialsList, materialsList.children.length);
    }

    var gallery = document.getElementById("p-gallery");
    if (gallery) {
      gallery.innerHTML = "";
      (work.gallery || []).forEach(function (item) {
        var fig = document.createElement("figure");
        fig.className = "gallery-item" + (item.wide ? " wide" : "")
          + (item.cutout ? " is-cutout" : "");
        // Optional manual placement: pos: [row, col] (1-based, matches the
        // grid's own numbering) puts an image exactly where you want it
        // instead of letting it fall wherever it lands in the array —
        // e.g. [1,1] and [1,2] for two images side by side on row 1.
        if (item.pos) {
          fig.style.gridRow = item.pos[0];
          fig.style.gridColumn = item.pos[1];
        }
        if (item.type === "video") {
          var video = document.createElement("video");
          video.src = item.src;
          video.controls = true;
          video.muted = true;
          video.loop = true;
          video.playsInline = true;
          video.preload = "none";
          fig.appendChild(video);
        } else {
          var img = document.createElement("img");
          reserveShape(img, item);
          img.alt = item.caption || work.title;
          img.loading = "lazy";
          /* The small file first, the large one behind it — and for a
             GIF, which is one file at one size, the small file is the
             whole of the answer. */
          img.fetchPriority = "low";
          paintThenSharpen(img, item, true);
          applyCrop(img, item.crop);
          fig.appendChild(img);
        }
        shapeBox(fig, item);
        if (item.caption) {
          var cap = document.createElement("figcaption");
          cap.textContent = item.caption;
          fig.appendChild(cap);
        }
        gallery.appendChild(fig);
      });
      // A work with nothing but its cover leaves no empty grid behind.
      dropIfEmpty(gallery, gallery.children.length);
    }

    // No wrapping around: the first work has nothing before it and the
    // last has nothing after it, and an arrow that only brings you back
    // to where you started says the collection is a loop when it isn't.
    var prevWork = at > 0 ? works[at - 1] : null;
    var nextWork = at < works.length - 1 ? works[at + 1] : null;
    linkProjectNav("nav-prev", prevWork);
    linkProjectNav("nav-next", nextWork);

    floatingWayBack(backHref);
    /* Two ways to the work next door, and a page only ever has one of
       them: a flick on a touch screen, a chevron in the margin under a
       pointer. The stylesheet has always shown the right one and hidden
       the other — but both were being built, and the swipe builds the
       work either side of this one in full, photograph included. So a
       desktop visit fetched two more photographs than it would ever
       show, on every work, for a gesture a mouse cannot make. */
    if (finePointer) {
      addSideArrows(prevWork, nextWork);
    } else {
      slideDeck(prevWork, nextWork);
      edgeSwipeBack(backHref);
    }
  }

  /* What the swipe is on a phone, a mouse gets as a chevron resting in
     the margin on either side. */
  function addSideArrows(prevWork, nextWork) {
    [["prev", prevWork, "Previous work"], ["next", nextWork, "Next work"]]
      .forEach(function (side) {
        var where = side[0];
        var work = side[1];
        if (!work) return;

        var arrow = document.createElement("a");
        arrow.className = "work-arrow " + where;
        arrow.href = workHref(work);
        arrow.setAttribute("aria-label", side[2] + ": " + work.title);
        arrow.innerHTML = where === "prev"
          ? '<svg viewBox="0 0 20 44" aria-hidden="true"><path d="M15 4 L5 22 L15 40"/></svg>'
          : '<svg viewBox="0 0 20 44" aria-hidden="true"><path d="M5 4 L15 22 L5 40"/></svg>';

        onTap(arrow, function (e) {
          e.preventDefault();
          goToWork(work, where === "prev" ? "prev" : "next");
        });

        document.body.appendChild(arrow);
      });
  }

  /* Deep in a work the way back is far above you, so it comes to meet
     you the moment you start heading back up, and goes again when you
     turn round and carry on down. It sits under the logo and the menu
     rather than beside them: the row above belongs to the site, this
     belongs to the work you are in. */
  function floatingWayBack(href) {
    var button = document.createElement("a");
    button.className = "back-float";
    button.href = href;
    button.textContent = "\u2190 Back to " + backToLabel;
    document.body.appendChild(button);
    // A lift like the Back link above it — it asks for the card's own
    // anchor — so the travelling names stay on.
    tapToOpen(button);

    var lastY = window.scrollY;
    var real = document.querySelector(".project-header .back-link");
    var spent = 0;

    /* How far down the page the page's own Back link stops being
       reachable. Measured against that link rather than against a
       screenful: a screenful meant the button only turned up once you
       were down among the photos, and scrolling up anywhere above that
       got you nothing. This is the whole of the rule — the floating one
       stands in for the real one exactly while the real one is gone.

       Measured when the layout changes, not on every frame: the link is
       at the top of the page and stays where it is. */
    function measure() {
      spent = real
        ? real.getBoundingClientRect().bottom + (window.scrollY || 0)
        : 0;
    }
    measure();

    function update(y) {
      var rising = y < lastY - 4;
      var falling = y > lastY + 4;
      var past = y > spent;
      if (rising && past) button.classList.add("is-shown");
      if (falling || !past) button.classList.remove("is-shown");
      if (rising || falling) lastY = y;
    }

    eachResize(measure);
    eachScroll(update);
  }

  /* On a phone, dragging in from the left edge is how you go back, and
     the browser answers it itself — on an iPhone (in any browser there,
     since they all run WebKit) with a plain system swap that no page
     transition can take part in. Where the browser will let the page
     have that gesture instead — by preventing a touchmove it hasn't
     claimed yet — we take it and leave the same way the Back link does,
     so the work's text and photo travel back to its card. Where it
     won't, nothing is prevented and the browser's own back works as it
     always did.

     It only ever takes over once the drag is clearly sideways, so a
     scroll that happens to start at the edge still scrolls. */
  function edgeSwipeBack(href) {
    var SIDEWAYS = 12;
    var TRAVEL = 64;
    var from = null;
    var mine = false;

    /* Its own strip down the left edge rather than the whole document:
       the listener below has to be able to prevent the browser's own
       gesture, and a listener that might do that, bound to everything,
       makes every scroll on the page wait for it first. A touch is
       delivered to the element it began on for the whole of its life,
       so the drag is still followed once the finger leaves the strip. */
    var strip = document.createElement("div");
    strip.className = "edge-back";
    strip.setAttribute("aria-hidden", "true");
    document.body.appendChild(strip);

    strip.addEventListener("touchstart", function (e) {
      var touch = e.touches[0];
      from = touch ? { x: touch.clientX, y: touch.clientY } : null;
      mine = false;
    }, { passive: true });

    strip.addEventListener("touchmove", function (e) {
      if (!from) return;
      var touch = e.touches[0];
      if (!touch) return;
      var dx = touch.clientX - from.x;
      var dy = touch.clientY - from.y;
      if (!mine && dx > SIDEWAYS && Math.abs(dx) > Math.abs(dy)) mine = true;
      if (mine && e.cancelable) e.preventDefault();
    }, { passive: false });

    strip.addEventListener("touchend", function (e) {
      var took = mine;
      var touch = e.changedTouches && e.changedTouches[0];
      var dx = from && touch ? touch.clientX - from.x : 0;
      from = null;
      mine = false;
      if (took && dx > TRAVEL) window.location.href = href;
    });
  }

  /* Flicking sideways moves to the next or previous work, the way a
     gallery does: left for the next one, right for the one before. The
     page doesn't follow the finger — it's a flick, not a drag — but it
     does leave in the direction of the flick (see data-slide). */
  /* Sliding between works, as a deck of slides rather than a gesture
     with a hidden threshold: the work either side is built and parked
     just off screen, and a sideways drag brings it in with the finger.
     Let go halfway and both fall back into place; carry it far enough
     and the move finishes on its own. Before, nothing moved but the
     page you were on, so there was no telling how far was far enough —
     and then the next work simply appeared. */
  function slideDeck(prevWork, nextWork) {
    var surface = document.getElementById("project-root");
    var backLink = document.querySelector(".project-header .back-link");
    var peeks = { prev: buildPeek(prevWork, "prev"), next: buildPeek(nextWork, "next") };
    var from = null;
    var last = null;
    var sideways = false;
    var leaving = false;
    // The edges belong to the system's gestures and to the drag back
    // to the feed.
    var EDGE = 28;

    function travelNeeded() {
      return Math.max(50, window.innerWidth * 0.22);
    }

    function place(el, value, animate) {
      if (!el) return;
      el.style.transition = animate
        ? "transform var(--dur-swipe) var(--ease)"
        : "none";
      el.style.transform = value;
    }

    /* The work moves; Back to work doesn't. It sits inside the page, so
       holding it still means moving it back by exactly as much as the
       page goes forward. */
    function moveSurface(offset, animate) {
      place(surface, offset ? "translateX(" + offset + ")" : "", animate);
      place(backLink, offset ? "translateX(calc(-1 * " + offset + "))" : "", animate);
    }

    /* The work coming in, and the Back link inside it held still in
       exactly the same way — because by the end of a move the peek
       covers the whole screen, and the page's own held link is behind
       it. Lifting that one over the peek is not open to us: the
       surface carries a transform, which makes it a stacking context
       its children cannot climb out of. So the peek brings its own,
       pinned to the same spot, and its box clips it until the peek has
       reached that corner of the screen — which is the same instant
       the other one goes behind. The hand-over happens where the two
       are the same words in the same place, so there is nothing to
       see. In vw rather than %: a percentage on the link would be read
       against the link's own width, not the screen's. */
    function placePeek(side, offset, animate) {
      var peek = peeks[side];
      if (!peek) return;
      place(peek, offset ? "translateX(" + offset + ")" : "", animate);
      place(peek.querySelector(".back-link"),
        offset ? "translateX(calc(-1 * (" + offset + ")))" : "", animate);
    }

    function show(side, dx) {
      ["prev", "next"].forEach(function (other) {
        if (peeks[other]) peeks[other].classList.toggle("is-showing", other === side);
      });
      if (!peeks[side]) return;
      var parked = side === "next" ? "100vw" : "-100vw";
      placePeek(side, "calc(" + parked + " + " + Math.round(dx) + "px)", false);
    }

    function rest(animate) {
      moveSurface("", animate);
      ["prev", "next"].forEach(function (side) {
        var peek = peeks[side];
        if (!peek) return;
        placePeek(side, "", animate);
        window.setTimeout(function () { peek.classList.remove("is-showing"); }, 700);
      });
    }

    document.addEventListener("touchstart", function (e) {
      if (leaving) return;
      var touch = e.touches.length === 1 && e.touches[0];
      sideways = false;
      if (!touch || touch.clientX < EDGE || touch.clientX > window.innerWidth - EDGE) {
        from = null;
        return;
      }
      from = { x: touch.clientX, y: touch.clientY };
      last = { x: touch.clientX, y: touch.clientY };
    }, { passive: true });

    document.addEventListener("touchmove", function (e) {
      if (!from || leaving) return;
      if (e.touches.length > 1) {
        from = null;
        if (sideways) rest(true);
        sideways = false;
        return;
      }
      var touch = e.touches[0];
      if (!touch) return;
      last = { x: touch.clientX, y: touch.clientY };
      var dx = last.x - from.x;
      var dy = last.y - from.y;
      if (!sideways && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) sideways = true;
      if (!sideways) return;
      // Nothing to pull in from that side: the page itself gives a
      // little and springs back, rather than pretending.
      var side = dx < 0 ? "next" : "prev";
      var pull = peeks[side] ? dx : dx * 0.25;
      moveSurface(Math.round(pull) + "px", false);
      show(side, pull);
    }, { passive: true });

    document.addEventListener("touchcancel", function () {
      if (sideways) rest(true);
      from = null;
      sideways = false;
    });

    document.addEventListener("touchend", function (e) {
      if (!from || leaving) return;
      var touch = e.changedTouches && e.changedTouches[0];
      if (touch) last = { x: touch.clientX, y: touch.clientY };
      var dx = last.x - from.x;
      var dy = last.y - from.y;
      var wasSideways = sideways;
      from = null;
      sideways = false;
      if (!wasSideways) return;

      var side = dx < 0 ? "next" : "prev";
      var going = side === "next" ? nextWork : prevWork;
      if (!going || Math.abs(dx) < travelNeeded() || Math.abs(dx) < Math.abs(dy) * 1.5) {
        rest(true);
        return;
      }

      // Carry both the rest of the way, then step across to the real
      // page underneath what is already on screen.
      leaving = true;
      /* And the floating way back bows out as the carry starts. It
         stands in for the header's Back link while that one is
         scrolled away, and the work arriving has its own, on screen
         from this moment — two of them at once is the thing this
         whole arrangement is built to avoid. */
      var pill = document.querySelector(".back-float");
      if (pill) pill.classList.remove("is-shown");
      moveSurface(side === "next" ? "-100vw" : "100vw", true);
      placePeek(side, "0px", true);
      window.setTimeout(function () { goToWork(going, side, true); }, 320);
    });
  }

  /* The next or previous work, built just far enough to be the thing
     you see coming: its header and its photo, in the same markup as the
     real page, so that when the real one takes over there is nothing to
     notice. */
  function buildPeek(work, side) {
    if (!work) return null;

    var peek = document.createElement("div");
    peek.className = "work-peek " + side;
    peek.setAttribute("aria-hidden", "true");

    var header = document.createElement("header");
    header.className = "project-header";
    header.appendChild(textEl("span", "back-link", "\u2190 Back to " + backToLabel));
    header.appendChild(textEl("h1", "p-title", work.title));

    var meta = document.createElement("div");
    meta.className = "p-meta";
    meta.appendChild(textEl("span", "", String(work.year)));
    meta.appendChild(textEl("span", "", work.category));
    header.appendChild(meta);

    header.appendChild(textEl("p", "p-blurb", work.blurb));
    header.appendChild(textEl("p", "p-intro", work.intro));
    peek.appendChild(header);

    var visual = document.createElement("div");
    visual.className = "project-hero-visual"
      + (work.images && work.images.cutout ? " is-cutout" : "");
    var img = document.createElement("img");
    img.alt = "";
    // The same file the real page's hero paints first, fetched quietly
    // in the background: when the real page takes over it is already
    // cached and paints at once, instead of the photo blinking out and
    // back.
    img.fetchPriority = "low";
    reserveShape(img, work.images);
    img.src = (work.images && (work.images.medium || work.images.full)) || "";
    visual.appendChild(img);
    peek.appendChild(visual);

    document.body.appendChild(peek);
    return peek;
  }



  function goToWork(work, direction, alreadyMoved) {
    if (!work) return;
    writeSlide(direction);
    // The drag has already carried both pages across, so the browser's
    // own transition would only play the same move a second time.
    if (alreadyMoved) skipNextTransition();
    // And nothing is named on the way out either, for the same reason.
    unnameTheTravellers();
    window.location.href = workHref(work);
  }

  /* Armed for exactly one navigation. It used to be armed for good: the
     listener stayed on the document, and a document that is restored
     from the back/forward cache comes back with it still on — so every
     later move out of that page had its transition thrown away too,
     which is why the animations stopped after a few trips back and
     forth. `once` takes it off the moment it has done its job, and a
     restore clears an arming that never fired. */
  function skipNextTransition() {
    window.addEventListener("pageswap", skipOnce, { once: true });
  }

  function disarmSkip(e) {
    if (!e || e.persisted) window.removeEventListener("pageswap", skipOnce);
  }

  function skipOnce(e) {
    if (!e.viewTransition) return;
    // Skipping rejects the transition's own promises. Nothing is
    // waiting on them, but an unhandled rejection still lands in the
    // console as an error that looks like a fault.
    ["ready", "finished", "updateCallbackDone"].forEach(function (name) {
      var promise = e.viewTransition[name];
      if (promise && promise.catch) promise.catch(function () {});
    });
    e.viewTransition.skipTransition();
  }

  /* Runs once this page's arrival is over and the stage is clear. The
     transition's own promise says so exactly, but pagereveal can fire
     before a script at the end of the body is reached, so a timer backs
     it up — whichever comes first. */
  function afterArrival(run) {
    var done = false;
    function once() {
      if (done) return;
      done = true;
      run();
    }
    window.addEventListener("pagereveal", function (e) {
      if (e.viewTransition) e.viewTransition.finished.then(once, once);
      else once();
    });
    window.setTimeout(once, 2200);
  }



  /* Which way the next page should come in from. It has to survive the
     navigation, and the incoming document reads it before it paints. */
  function writeSlide(direction) {
    try { sessionStorage.setItem("slide", direction); } catch (e) {}
  }

  function readSlide() {
    try {
      var value = sessionStorage.getItem("slide");
      if (value) sessionStorage.removeItem("slide");
      return value;
    } catch (e) {
      return null;
    }
  }

  /* The state the menu was in as a page left, read by the page that
     arrives: the same hand-off as the slide above. Kept rather than
     spent on reading, since it is written again every time a page
     leaves, and a tab that has never left a page has no menu to match.
     "row" is the menu open, "open" is the menu open on its disc, "dot"
     is the menu closed. */
  function writeNavState(state) {
    try { sessionStorage.setItem("nav", state); } catch (e) {}
  }

  function readNavState() {
    try {
      return sessionStorage.getItem("nav");
    } catch (e) {
      return null;
    }
  }

  /* The same hand-off as the slide above, for the one navigation that
     isn't a work: whichever page the logo was tapped on, the feed is
     what arrives. */
  function writeEnter(kind) {
    try { sessionStorage.setItem("enter", kind); } catch (e) {}
  }

  function readEnter() {
    try {
      var value = sessionStorage.getItem("enter");
      if (value) sessionStorage.removeItem("enter");
      return value;
    } catch (e) {
      return null;
    }
  }

  function linkProjectNav(elId, work) {
    var el = document.getElementById(elId);
    if (!el) return;
    if (!work) {
      el.remove();
      return;
    }
    el.href = workHref(work);
    var titleEl = el.querySelector(".nav-title");
    if (titleEl) titleEl.textContent = work.title;
  }

  /* The page's own title and the line a search result or a shared link
     shows under it. Both are written from the content file, for the
     same reason: a work's page is a template until it knows which work
     it is. The markup carries a general description so that something
     sensible is there before this runs. */
  function describePage(title, description) {
    document.title = title;
    var meta = document.querySelector('meta[name="description"]');
    if (meta && description) meta.setAttribute("content", description);
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  /* The page keeps a Process and a Materials standing whether a work
     has anything to put in them or not, and a heading over nothing
     reads as something missing rather than as something short. A work
     can be a drawing with one line under its title: each section goes
     when its own text does, and the intro with it. */
  function fillOrDrop(id, text) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = text || "";
    dropIfEmpty(el, !!text);
  }

  function dropIfEmpty(el, keep) {
    var section = el.closest(".project-section") || el;
    section.hidden = !keep;
  }

  /* Takes the travelling names off a work's pieces, so the page leaves
     as one picture of itself rather than as a page plus five layers
     above it. Safe anywhere: the feed and the about page have none of
     these to begin with. */
  function unnameTheTravellers() {
    ["p-title", "p-meta", "p-blurb", "p-intro"].forEach(function (id) {
      nameForTransition(id, "");
    });
    var hero = document.querySelector(".project-hero-visual img");
    if (hero) hero.style.viewTransitionName = "";
  }

  /* Leaving a work for somewhere that is neither another work nor its
     own card in the feed. Then nothing on this page is travelling, so
     nothing on it keeps a name — not the pieces above, and not the
     furniture a work carries that the feed has no answer for: its Back
     to work and the two arrows in the margins, which are named in the
     stylesheet and so have to be told "none" rather than emptied.

     A name with nothing to pair it is still a layer of its own, lifted
     out of the page and painted above it on its own clock. That is what
     the words were doing over the card coming down from the logo, and
     these three are the rest of the same list: they are the reason a
     work behaves differently from the about page, which has none. */
  function unnameEverything() {
    unnameTheTravellers();
    document.querySelectorAll(".project-header .back-link, .work-arrow")
      .forEach(function (el) { el.style.viewTransitionName = "none"; });
  }

  function nameForTransition(id, name) {
    var el = document.getElementById(id);
    if (el) el.style.viewTransitionName = name;
  }

  /* -------------------------------------------------------------------
     Studies: the degree, year by year. The page is an index — each
     course is a page of its own, and that page is the works feed over
     the course's own works.
     ----------------------------------------------------------------- */
  function initStudies() {
    if (!DATA) return;

    var intro = document.getElementById("studies-intro");
    if (intro) {
      // No line written: the paragraph goes rather than standing empty.
      if (DATA.studies && DATA.studies.intro) intro.textContent = DATA.studies.intro;
      else intro.remove();
    }

    var root = document.getElementById("study-years");
    if (!root) return;

    // Each course's name on this page, by course id: the near end of the
    // trip into that course (see below).
    var names = {};
    var rows = {};

    index.years.forEach(function (year) {
      var section = document.createElement("section");
      section.className = "study-year";
      // So a year can be linked to directly: studies.html#y-year-1.
      section.id = "y-" + year.id;
      section.appendChild(textEl("h2", "year-title", year.title));
      if (year.blurb) section.appendChild(textEl("p", "year-blurb", year.blurb));

      var list = document.createElement("div");
      list.className = "course-links";
      (year.courses || []).forEach(function (course) {
        var link = document.createElement("a");
        link.href = courseUrl(course.id);

        var main = document.createElement("span");
        main.className = "course-main";
        var nameEl = textEl("span", "course-name", course.title);
        names[course.id] = nameEl;
        rows[course.id] = link;
        main.appendChild(nameEl);
        /* How much is in there, which is the one thing the index can say
           about a course that its name doesn't. A course with nothing in
           it yet says nothing rather than "0 works". */
        var held = index.courseById[course.id];
        var count = held ? held.works.length : 0;
        if (count) {
          main.appendChild(textEl("span", "course-count",
            count + (count === 1 ? " work" : " works")));
        }

        link.appendChild(main);
        link.appendChild(textEl("span", "arrow", "\u2192"));
        list.appendChild(link);
      });

      section.appendChild(list);
      root.appendChild(section);
    });


    /* Opening a course is the same move as opening a work: the thing
       you touched goes with you. The row's name and the course page's
       heading are the same words at two sizes, and they share one
       travelling name, so what crosses is a line of text growing into
       a heading rather than a page swapping for another.

       Named only for the navigation that actually goes there — a name
       with nothing to pair it is a layer lifted out of the page and
       left hovering over whatever arrives, which is what the work's
       pages had to learn too. */
    function liftRow(id) {
      Object.keys(names).forEach(function (key) {
        names[key].style.viewTransitionName = key === id ? "lift-course" : "";
      });
      return !!names[id];
    }

    window.addEventListener("pageswap", function (e) {
      var going = e.activation && e.activation.entry && e.activation.entry.url;
      liftRow(courseIdFromUrl(going));
    });

    /* And the way back: the heading comes down into the row it came
       out of, so the row has to be named again and has to be on screen,
       since the trip ends wherever it actually is. */
    function restoreFromCourse() {
      var id = courseIdFromUrl(cameFrom());
      if (!id || !liftRow(id)) return;
      document.documentElement.dataset.courseLift = "index";
      bringIntoView(rows[id], false);
    }

    restoreFromCourse();
    window.addEventListener("pagereveal", restoreFromCourse);
  }

  /* -------------------------------------------------------------------
     A course: its own works, in the same feed the home page uses.
     ----------------------------------------------------------------- */
  function initCourse() {
    if (!DATA) return;
    var params = new URLSearchParams(window.location.search);
    var found = index.courseById[params.get("id")];

    if (!found) {
      var root = document.getElementById("course-root");
      if (root) {
        root.innerHTML = '<div class="not-found">' +
          "<p>This course could not be found.</p>" +
          '<p><a href="studies.html">Back to studies</a></p>' +
          "</div>";
      }
      document.title = "Not found — " + DATA.person.name;
      return;
    }

    var course = found.course;
    describePage(course.title + " \u2014 " + DATA.person.name,
      course.blurb || (found.year.title + " \u2014 " + course.title));
    setText("c-year", found.year.title);
    setText("c-title", course.title);

    /* The far end of the trip from the index: the heading wears the
       travelling name from the first frame, so that it pairs with the
       row it is growing out of.

       Only when the index is on the other side, though, in either
       direction. A name with nothing to pair it is still a layer of its
       own, lifted out of the page and painted above it on its own
       clock — so arriving here from a work, where the card's own four
       pieces are the ones travelling, this heading would be a fifth
       thing fading in over them. */
    if (isStudiesUrl(cameFrom())) {
      nameForTransition("c-title", "lift-course");
      document.documentElement.dataset.courseLift = "page";
    }

    window.addEventListener("pageswap", function (e) {
      var to = e.activation && e.activation.entry && e.activation.entry.url;
      nameForTransition("c-title", isStudiesUrl(to) ? "lift-course" : "");
    });
    var blurb = document.getElementById("c-blurb");
    if (blurb) {
      if (course.blurb) blurb.textContent = course.blurb;
      else blurb.remove();
    }

    /* Set before the cards are built, so every one of them links to its
       work with the course on the URL and the work's page knows which
       run of works it is in. */
    inCourse = course.id;
    backToLabel = course.short || course.title;

    var feed = document.getElementById("work");
    if (!feed) return;
    var works = found.works;
    if (!works.length) {
      feed.appendChild(textEl("p", "feed-empty",
        "Nothing from this course is up yet."));
      return;
    }
    buildFeed(feed, works);
  }

  /* -------------------------------------------------------------------
     About page
     ----------------------------------------------------------------- */
  function initAbout() {
    if (!DATA) return;
    var about = DATA.about;
    setText("about-bio", about.bio);

    setLink("link-email", "mailto:" + about.email, about.email);
    setLink("link-instagram", about.instagram, "Instagram");

    var cv = document.getElementById("cv-button");
    if (cv) cv.href = about.cv;

    // On click, the icon+label absorb into the arrow instead of just
    // sitting there while the mail client / new tab opens. Nothing
    // reloads this page afterwards (mailto doesn't navigate away at
    // all, Instagram opens in a new tab), so revert it back on a timer
    // instead of leaving the label gone for good.
    document.querySelectorAll(".absorb-link").forEach(function (a) {
      a.addEventListener("click", function () {
        a.classList.add("clicked");
        window.setTimeout(function () {
          a.classList.remove("clicked");
        }, 1600);
      });
    });
  }

  function setLink(id, href, label) {
    var el = document.getElementById(id);
    if (!el) return;
    el.href = href;
    var labelEl = el.querySelector(".link-label");
    if (labelEl) labelEl.textContent = label;
  }

  /* -------------------------------------------------------------------
     Go.

     As early as possible rather than on DOMContentLoaded: a page can get
     its first render — and with it the view transition's snapshot of
     this document — before the parser reaches the end of the body, and a
     feed that doesn't exist yet has nothing to hand the incoming text
     back to. The script tag sits after the feed's container, so the
     markup it needs is already there.

     And last in this file rather than in the middle of it, which is
     where it was. Functions can be called before the line that declares
     them; the `var`s they read cannot be read before the line that
     fills them. A call in the middle sees everything below it as
     undefined, so every piece of state this file keeps had to be
     declared above the call or quietly break — and the ones that did
     broke at the first scroll rather than at load. Running last, there
     is nothing to get wrong.
     ----------------------------------------------------------------- */
  if (document.body) {
    start();
  } else {
    document.addEventListener("DOMContentLoaded", start);
  }
})();

# elhanan itzkovich — portfolio (demo)

A minimalist portfolio site with scroll-drawn single-line sketches in an
asymmetric scrolling work feed. 

## Run it locally

No build step. Either:

- Double-click `index.html` to open it directly in a browser, or
- Serve the folder so paths behave exactly like they will on a host:

  ```bash
  python3 -m http.server 8000
  ```

  then open `http://localhost:8000`.

## Deploy it

Drag the whole folder onto [Netlify Drop](https://app.netlify.com/drop),
or push it to a GitHub repo and enable **GitHub Pages** (Settings → Pages
→ deploy from the root of your branch). No configuration needed — it's
static HTML/CSS/JS.

## File structure

```
index.html           Home page — name, tagline, and the works: one frame,
                     held in the middle of the window, in which each work
                     is built out of squares cut from its own photograph
                     as the scroll carries the one before it away. The
                     course pages show their works the same way. A reader
                     who has asked for less movement gets the feed of
                     drawn cards instead.
project.html         Project template, loads a work by ?id= in the URL
studies.html         The degree, year by year, each course a link
course.html          One course's works, in the same feed as the home page
about.html           About / contact page
admin.html           The studio: edit the site and publish, from the browser
style.css            All styles (design tokens at the top)
shared.js            Everything the pages do, and everything they share
data/works.js        ALL content: your name, bio, links, and every work
docs/CONTENT.md      What every field means, and how the studio works
assets/originals/    Your source photos (one per work, plus -2/-3 variants)
assets/img/          Generated medium (600px) + full (1600px) images, webp
scripts/
  generate-images.py Builds the medium/full images from your originals
tools/
  sketch-editor.html Click-to-draw tool for making your own sketch paths
  menu-lab.html      Bench for the menu's closing move, six versions side by side
  cue-lab.html       Bench for the beat of the arrow in a card's corner
  back-float-lab.html Bench for the back link's float on a project page
  draw-lab.html      Bench for where a sketch's line starts and ends as you scroll
  (Every page links style.css, shared.js and data/works.js with a ?v=
  stamp. Bump it in all five pages when you change one of them, or a
  browser that has been here before keeps serving its old copy.)

  space-lab.html     Bench for how far the frame of works sits below the
                     logo: the real home page runs in a frame inside it and
                     the knobs write --hero-top / --hero-min / --hero-gap /
                     --stage-rise straight into it
  space-lab.css      Its stage (the panel's styles are preview-lab.css's)
  space-lab.js       Its knobs and the :root block they come to
  name-lab.html      Bench for the name in the hero: eighteen faces, case,
                     weight, size, tracking, line breaks — and the CSS it
                     comes to, ready to copy into style.css
  name-lab.css       Its stage (the panel's styles are preview-lab.css's)
  name-lab.js        Its faces, its knobs and the readout
  preview-lab.html   Bench for how a card shows its work: seven treatments, live
                     (its css and js carry a ?v= stamp — bump it when they change,
                      or a browser that has been here keeps the old pair)
  preview-lab.css    Its styles — every treatment, driven by one number
  preview-lab.js     Its controls, its specimens and the scroll that drives them
drafts/
  about-copy.md      Working text for the About page
  bg-lab.html        Bench for how a photo meets the page
```

The five pages are nearly empty files. Each one carries its `<head>`, an
empty `<nav class="site-nav">`, the containers its own content goes in,
and a footer; **shared.js fills in the rest** — the logo, the menu, the
footer line, and everything on the page — reading it all from
`data/works.js`. So the menu is written in one place, not five, and the
name is written in one place, not six.

Everything in `drafts/` and `tools/` is served by GitHub Pages along
with the rest, so treat it as public.

## Replacing content

Everything — your name, bio, social links, and every work's text — lives
in **`data/works.js`**: plain JavaScript setting `window.SITE_DATA`.

There are two ways to edit it, and they can be used interchangeably.

### The studio

Open **`admin.html`** — on the live site,
<https://elhanan1.github.io/admin.html>. It is a page in this repository
that gives every field of `data/works.js` a form, resizes dropped photos
into the two sizes the site uses, previews the real pages with the edits
in them, and commits the result back in one commit. GitHub Pages
rebuilds from it in about a minute.

It asks once for a GitHub fine-grained token with **Contents: read and
write** on this repository, and keeps it in that browser only. A project
can be marked **draft**, which keeps it in the file and off the site.

`docs/CONTENT.md` has the whole of it: signing in, the photo naming, the
preview, and a reference for every field.

### By hand

The rest of this section. `data/works.js` can be edited in a text editor
or straight on GitHub, exactly as before — the studio reads whatever is
in it. The one thing not to do is edit by hand while the studio has
unpublished edits open; publish those first.

### Adding or editing a work

1. Copy one of the objects in the `works` array, give it a unique `id`
   (used in the project URL, e.g. `project.html?id=lamp`).
2. Fill in `title`, `year`, `category`, `blurb` (the line under the
   title on its card, which travels to the top of its own page),
   `intro` (project page intro), `process`, and `materials`.
3. Set `size` to `"large"`, `"medium"` or `"small"` to control how wide
   that work's card is in the home-page feed.

### Reordering works

Just reorder the objects in the `works` array — that controls both the
home page scroll order and the Previous/Next links on the project page.

### Replacing images

1. Drop your photos into `assets/originals/`, named to match the work's
   `id`: `lamp.jpg` (main/cover image), `lamp-2.jpg`, `lamp-3.jpg`, etc.
   for extra gallery images. Any of `.jpg`, `.jpeg`, `.png`, `.webp` works.
2. Install Pillow once: `pip3 install Pillow`
3. Run the generator:

   ```bash
   python3 scripts/generate-images.py
   ```

   This creates, for every image in `assets/originals/`:
   - `assets/img/<name>-medium.webp` — 600px wide, used in project galleries
     and the home-page hover preview
   - `assets/img/<name>-full.webp` — 1600px wide, used on the project page
     (`.jpg` instead where JPEG happened to come out smaller, which on
     a photograph it does not)
4. The script prints the `images` block for every file it makes —
   paths, and the medium's pixel size — ready to paste into
   `data/works.js`. The size matters: the page holds that shape open
   while the photo loads, so nothing below it jumps when it arrives.

The two widths are written in `scripts/generate-images.py` and in
`admin.html`, which are the two things that make the files; change one
and change the other. `shared.js` carries the smaller of the two as
`MEDIUM_WIDTH`, where it answers one question — whether the small file
already holds more pixels than the screen can show, in which case the
large one is never fetched.

Each card is its work's photograph with the drawn line over it.
`images.preview` overrides which photo that is (any path, it doesn't
have to be generated — useful for picking a different shot than the
cover); leave it out and the card shows `images.medium`.

Every gallery image shows in full, at its own real proportions (no
cropping) — a 2-column grid by default, each image as wide as its column
and however tall it naturally is. Two ways to control where things land:

- `wide: true` on a gallery item makes it span both columns, full width.
- `pos: [row, col]` (1-based) puts an item in an exact cell — e.g. `[1, 1]`
  and `[1, 2]` for two images side by side on the first row, `[2, 1]` for
  the next one below the first. Leave it off and the item just falls next
  in the grid's normal flow.

### Replacing a sketch

A work can have no sketch at all: leave `sketch` out and its card stands
on its photograph instead, at full strength rather than the hint of a
photo that normally sits behind a drawing. That is what course work
looks like before it has been drawn — write the `sketch` in whenever
there is one and the line takes over.

Otherwise, each work has a `sketch` object, and it is two fields:

```js
sketch: {
  viewBox: "0 0 400 533",
  path: "M150,40 L..."
}
```

`path` is a single continuous SVG path, drawn progressively as the work
scrolls into view. `viewBox` is the box it was drawn in, and the card
takes that shape — so draw over the photo at the photo's proportions
and the line lands exactly where you put it. There's no need to start
at the top edge or end at the bottom edge, or add any padding — just
draw the thing.

(Sketches used to carry an `entry` and an `exit` as well, for a thread
tying one work to the next that was never built. They are the first and
last point of `path`, so they were the same numbers written twice, and
they are gone. The sketch editor still marks both ends on its canvas,
where they are worth seeing while you draw.)

#### The easy way: the built-in sketch editor

Open **`tools/sketch-editor.html`** directly in a browser (no server
needed). Click to place points — they connect in order with corners
rounded automatically, and the line starts/ends exactly at your first
and last click (nothing added before or after). Drag a point to move it,
double-click to delete it. You can also draw freehand (click and drag),
or load a photo of your own sketch as a semi-transparent reference layer
and trace over it. Copy the generated `sketch: {...}` block straight
into a work in `data/works.js`.

#### Drawing it by hand instead

Trace your sketch as one continuous stroke in Illustrator/Figma/Inkscape,
export as SVG, and copy the single `<path d="...">` value in here
(scale/position it to roughly fill the 400×400 box). If your tool
outputs multiple `<path>` elements, either combine them into one
continuous path, or just keep the first one and treat the rest as
optional detail.

### The studies section

**Studies** is the degree laid out by year, and every course in it gets a
page of its own that is the home page's feed over that course's works —
same cards, same sketches, same project pages behind them.

It all lives in `data/works.js` under `studies`:

```js
studies: {
  intro: "Course work from my industrial design degree, year by year.",
  years: [
    {
      id: "year-1",
      title: "Year one",
      blurb: "",                       // optional line under the heading
      courses: [
        { id: "drawing", title: "Drawing", blurb: "", works: [] }
      ]
    }
  ]
}
```

A course's `works` list takes either of two things, side by side:

- **the id of a work from the `works` array** — `"looker-chair"`. The
  same work, shown in both places, written out once.
- **a whole work of its own** — the same object as any work in `works`
  (id, title, year, category, size, blurb, intro, process, materials,
  sketch, images, gallery). A work written here only shows in its
  course, not in the main feed.

The rest of it follows: a course's page is `course.html?id=<course id>`,
a work opened from a course keeps the course on its URL
(`project.html?id=<work>&course=<course>`), and inside one the
Previous/Next pair, the arrows in the margins, the swipe between works
and every way back all stay within that course. `short` on a course is
what a work's Back link says when the full title is too long for one.
Add a year by copying the whole year object and changing its `id`,
`title` and `courses`; the order they are written in is the order they
appear.

A course with nothing in it yet says so on its page and shows no count
on the index, so the section can go up before the works do.

### About / Contact page

Edit `data/works.js` → `about`: `bio`, `email`, `instagram`, `behance`,
`linkedin`, and `cv` (path to your CV file — replace
`assets/cv-placeholder.pdf` with your real CV, keeping the same filename,
or update the `cv` path).

### Fonts

One face for the whole site, set as a CSS variable at the top of
`style.css`:

```css
--font: 'Spline Sans Mono', ui-monospace, 'SF Mono', Menlo, monospace;
```

The file itself is asked for in each page's `<head>`, not in the
stylesheet:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Spline+Sans+Mono:wght@300..700&display=swap" />
```

That is the one thing worth duplicating across the five pages. An
`@import` inside `style.css` — which is where it used to be — makes the
browser download the stylesheet, parse it, discover the font's
stylesheet, download *that*, and only then discover the font file:
three round trips in a row with the text waiting through all of them.
From the `<head>` the first two happen alongside `style.css`, and the
preconnects open the connections before anything has asked for
anything.

To change the face, change the variable and the `<link>` in all five
pages. (The next step, if the fonts ever feel slow on a phone: download
the `.woff2` into `assets/fonts/`, write an `@font-face` in
`style.css`, and drop the `<link>`s altogether. Then the face comes
from your own host and there is no third party in the path at all.)

## Notes on behaviour

- **Dark mode** follows the device/OS setting automatically (no toggle).
- **Reduced motion**: if the visitor has "reduce motion" enabled, sketches
  appear fully drawn immediately and the menu animations are effectively
  instant.
- **Touch and pointer get different furniture, and only their own.**
  Under a pointer the photo behind a sketch comes up on hover and a
  chevron rests in each margin for the work next door; on a touch
  screen the photo is simply there, the arrow in the card's corner
  beats to say the photo is a link, and the work either side is dragged
  in with a finger. The page builds whichever of the two it is on — the
  swipe builds the neighbouring works in full, photographs included, so
  a desktop visit that built it was fetching two photographs it could
  never show.
- The **Selected works · Studies · About** menu collapses into a small
  dot after a short scroll, and expands again on hover (desktop) or tap
  (mobile). The item for the section you are in is underlined:
  **Selected works** on the feed, **Studies** on the studies index *and
  on every course page*, **About** on the about page. A work's own page
  marks neither, whichever feed it was opened from.
- **The menu has two moves, and only two.** Opening: the dot beats once
  past its own size and is gone inside a quarter second, and the row comes
  out of where it was. Closing: the row goes back into the same place and
  the dot arrives with a beat in it. Every way in and out uses them — a
  tap, the pointer, a scroll, and a page you navigate to.
- **Below 720px the open menu stands on a dark disc**, because that is
  where a work's photo and its lines of text run the full width of the
  screen and pass under the words. It is centred on the menu's own text,
  it runs off the corner of the screen, and it opens out of the dot and
  shuts back down into it. Above that width the card never reaches the
  menu's corner and there is no disc. Shutting, the dot is held back by
  the length of the disc's trip down, and held at nothing rather than at
  its own size while it waits — otherwise it stands in the corner at full
  size through the whole trip and then snaps away to play its arrival,
  which reads as the menu shutting, opening and shutting again.
- **Arriving at a page doesn't animate the menu.** It is born in the state
  the page before it was left in, and when that is the state the new page
  calls for — the usual case — nothing moves at all. When it isn't (you
  were scrolled down and land at the top of a work, say), the real open or
  close plays straight away, while the page is still coming in. The state
  travels in `sessionStorage` under `nav`, and the nav's old picture is
  dropped from the view transition so the live menu is what you watch.
- **Opening a course** is the same move with one piece instead of four:
  the row's name on the studies index and the course page's heading are
  the same words at two sizes, and they share a travelling name
  (`lift-course`), so what crosses is a line of text growing into a
  heading. It goes the other way too, back down into the row it came
  out of. The name is only on when the index is on the other side of
  the trip — arriving from a work, the card's own pieces are the ones
  travelling and the heading has no twin.
- **Opening a work** is meant to feel like one continuous move: the
  card's photo and words travel to the project page rather than being
  replaced by it. So a work's page is prefetched while its card is
  coming up the screen, and the page then paints the 600px
  `-medium.webp` copy first — the very file the card is already
  showing, so it is in the browser already and there from the first
  frame — and swaps in the 1600px `-full` one once that has arrived and
  decoded. On a window too narrow to show more than the small copy
  holds, the large one is never asked for at all.
- **Every photograph loads that way**, not only the hero: a card and a
  gallery photo paint the small file and then sharpen. They used to
  hand the browser a `srcset` of both files instead, and a `srcset` is
  picked from once: a card 480px wide on a retina screen asks for 960
  real pixels, the 600px file is short of that, so the browser fetched
  the 1600px one and painted nothing until it landed. The small file
  was never used on a retina screen, which is most of them. A card and
  a gallery photo are both lazy, so they also wait for the small file
  to land before reaching for the large one — a photograph far down a
  course page is not fetched at full size before it is anywhere near
  being looked at.
- **What the feed fetches.** The first two cards' photographs are
  fetched outright and the rest are left to the browser's own lazy
  loading, which starts them well before they are scrolled to. That
  matters on a course page rather than on the front page: the whole
  feed used to be eager, which on a course of twenty works was twenty
  photographs at once while the first screen was still painting.

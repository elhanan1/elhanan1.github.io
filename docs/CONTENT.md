# The site's content

Everything the site shows — the name, the About copy, every project and
the degree year by year — lives in one file: `data/works.js`. It sets
`window.SITE_DATA`, and `shared.js` builds every page from it.

There are two ways to edit it.

## 1. The studio (`admin.html`)

The easy way, and the one meant for everyday use: open
<https://elhanan1.github.io/admin.html>, edit, press **Publish**.

It runs entirely in the browser. It reads `data/works.js` out of the
repository through the GitHub API, gives every field a form, resizes
photos as they are dropped in, and commits the result back in one
commit. GitHub Pages rebuilds from that commit, usually inside a
minute.

### Signing in, once

The studio needs a GitHub token to write to the repository:

1. Open [fine-grained tokens](https://github.com/settings/personal-access-tokens/new).
2. **Repository access** → *Only select repositories* → `elhanan1.github.io`.
3. **Permissions → Repository permissions** → **Contents: Read and write**.
   Nothing else is needed.
4. Generate it, copy it, paste it into the studio.

The token is kept in that browser's `localStorage` and sent to
`api.github.com` and nowhere else. The page itself is public, but
without a token it can do nothing. On a shared computer, press **Sign
out** when finished. If the token expires, the studio says so and asks
for a new one.

### What it does

- **Selected works** — the front page: add, delete, duplicate and
  reorder; the order in the list is the order of the page. Every field
  of a work has a form, and photos are dropped straight in. *Show a
  work from Studies…* picks one of the course works onto the page, in
  which case it is written once and appears in both.
- **Studies** — years, courses, and the work inside each course. A
  course can either hold a work of its own or show one from Selected
  works, in which case it is written once and appears in both.
- **About** — the name, tagline, bio, links, and the CV file.
- **Draft** — a project marked *draft* stays in the file but is left off
  the site: out of the feed, out of its course, out of Previous/Next.
  Its own URL answers "project could not be found". The preview shows
  drafts, so something unfinished can be looked at in place.
- **Preview** — the real pages, with the unpublished edits in them, in
  an iframe at phone or desktop width. It works by leaving the edited
  content in `sessionStorage`; the pages read it when the URL carries
  `?preview=1`. That is the only thing the wrapper at the bottom of
  `data/works.js` is for.
- **Publish** — one commit, listing exactly which files it writes. Every
  publish is ordinary git history, so anything can be undone.

Unpublished edits are kept in the browser, so a closed tab loses
nothing — except photos, which are too large to keep and need dropping
in again.

### Photos

The studio makes the same two sizes `scripts/generate-images.py` makes,
with the same names, so the two can be used side by side:

| file | width | used by |
| --- | --- | --- |
| `assets/img/<name>-medium.webp` | 600px | the feed cards and galleries |
| `assets/img/<name>-full.webp` | 1600px | the project page |
| `assets/originals/<name>.<ext>` | untouched | the record of what it was made from |

Those two widths are written in `scripts/generate-images.py` and in
`admin.html`, which make the files; change one and change the other.
`shared.js` carries the smaller of the two as `MEDIUM_WIDTH`, and asks
one question of it: whether the small file already holds more pixels
than the screen can show of a photograph, in which case the large one
is never fetched.

Every photograph on the site paints the small file first and swaps in
the large one once it has arrived and decoded — a card, a gallery
photo and the hero alike. That is what the two sizes are for.

- The large copy is written both as WebP and as JPEG and the smaller
  file kept. On a photograph WebP wins every time and by a lot: the
  site's own photographs went from 8.6MB of JPEG to 3.2MB, same pixels.
  A `.jpg` in the content file is simply one where JPEG happened to
  win.
- A cut-out photo — a PNG or WebP with transparency — keeps its alpha:
  it has no JPEG rival at all, since a JPEG cannot hold transparency,
  and the item is marked `cutout: true` so the page puts its own
  surface behind it.
- The extension a file gets is whatever the browser actually encoded,
  not whatever was asked for. A browser that cannot write WebP answers
  a request for one with PNG and says so only in passing; the studio
  used to take it at its word and write three-quarters of a megabyte
  of PNG into a file called `-medium.webp`. Now the name follows the
  bytes, and where there is no transparency to keep it tries JPEG as
  well and keeps whichever came out smaller.
- An animated file is committed exactly as it is, animation intact: a
  GIF, or a WebP that holds more than one frame. A GIF is animation's
  format and is taken at its word; a WebP is both formats at once, so
  the file itself is asked — the studio reads the first 64 bytes for
  the `ANIM` chunk a RIFF/WEBP header carries, and the script counts
  the frames Pillow finds. Resizing one would keep its first frame and
  throw the rest away. An animated WebP is the better of the two for a
  photographic sequence: a GIF holds 256 colours, and on a picture with
  one strong colour in it the greys of a shadow are what gets pushed
  out.
- An MP4 or WebM becomes a `type: "video"` gallery item.
- Names follow the project's id: `<id>`, then `<id>-2`, `<id>-3`, and so
  on. Renaming a project later does not rename its photos; they keep
  working, they are simply named after the old id.
- Photos from an iPhone: Safari can read HEIC, desktop Chrome cannot. If
  a HEIC file is refused, share it as JPEG.

## 2. By hand

`data/works.js` is ordinary JavaScript, and the studio reads whatever is
in it, so editing it by hand is still fine — in a text editor, or
straight on GitHub. Run `python3 scripts/generate-images.py` after
dropping photos into `assets/originals/`, then point the fields below at
what it made.

If the studio is open at the time, publish from it before editing by
hand: it warns when the file has changed underneath it, but the warning
is easier to avoid than to answer.

## The fields

### `person`

| field | what it is |
| --- | --- |
| `name` | the name in the hero and in every page title |
| `tagline` | the line under it |

### `about`

`bio`, `email`, `instagram`, `behance`, `linkedin`, `cv` — the About
page's copy and links. `cv` is a path inside the repository.

### A project

`works` is the front page — Selected works — in the order it is
written. An entry is either a whole work or the **id of a work written
inside a course**, which shows that work on the front page as well as
in its course. It is the mirror of a course's own list, below.

| field | what it is |
| --- | --- |
| `id` | its address: `project.html?id=…`, and the base of its photos' names. Unique across the whole file. |
| `title`, `year`, `category` | the heading and the line under it |
| `size` | `small`, `medium` or `large` — how large the card sits in the feed |
| `draft` | `true` keeps it in the file and off the site |
| `blurb` | the one line under the title in the feed |
| `intro` | the opening paragraph of its own page |
| `process` | how it was made; leave empty to leave the section out |
| `materials` | a list of strings |
| `images` | the cover: `{ medium, full, w, h }`, where `w`/`h` are the medium's pixel size — the page holds that shape open so nothing jumps while the photo loads. `cutout: true` for a photo with transparency, which gets the page's own surface behind it. Leave `images` out entirely and the work's page simply has no hero |
| `gallery` | the photos on its own page, below |
| `sketch` | the line drawn as the card scrolls into view, below |

### A gallery item

```js
{ type: "image", medium: "…-medium.webp", full: "…-full.webp",
  w: 600, h: 800, caption: "", pos: [1, 1] }
```

- `pos: [row, column]` places an item in the gallery's two-column grid.
  The studio numbers these itself: items pair up left and right unless
  one is marked `wide`.
- `wide: true` spans both columns.
- `cutout: true` puts the page's own surface behind a cut-out photo.
- `crop: { ratio, x, y }` shows the photo at a shape of your choosing
  without touching the file: `ratio` is width over height, and `x`/`y`
  are percentages saying which part survives when the shape is narrower
  or shorter than the photo. The studio writes it from the Crop button
  on the photo, and a photo without it is shown whole. Two photos side
  by side given the same `ratio` stand the same height, which is what a
  row with one short photo in it needs.
- `caption` is optional; when it is there it is also the image's
  alternative text.
- `{ type: "video", src: "assets/img/….mp4", wide: true }` for a video,
  which is shown with controls, muted and looping.

### A sketch

```js
sketch: {
  viewBox: "0 0 400 533",
  path: "M200,0 …"
}
```

One continuous SVG path, drawn progressively as the work scrolls into
view, and the box it was drawn in. The card takes the shape of that
box, so a line drawn over a photograph at the photograph's proportions
lands exactly where it was put. Draw one in
`tools/sketch-editor.html`, copy its output, and paste it into the
studio's **Sketch** box (or into this file).

There used to be an `entry` and an `exit` in here as well, recording
where the line started and ended, for a thread between one work and
the next. The thread was never built and nothing ever read them — and
they are the first and last point of `path` either way, so they were
the same numbers written twice. They are gone, and the studio no
longer insists on them. The editor still marks both ends on its
canvas, where they are worth seeing while you draw.

The editor's **Reference** menu lists everything on the site in the
order the site puts it in — Selected works first, then one group per
course, labelled with its year — and under each work, the other
photographs in its gallery, which are often easier to draw over than
the one the card happens to show. A work that already has a sketch is
ticked, so the menu doubles as a list of what is left to draw.

A project without a sketch simply shows its photo, at full strength:
there is no line to read, so the photograph is the whole of the card.
That is also why the photographs' backgrounds disagree with each other
on a page of them — each was shot on its own backdrop, and nothing is
dimming them toward the page. Giving a work a line is what puts the
photograph back behind it.

### `studies`

```js
studies: {
  intro: "…",                    // the line under the Studies heading
  years: [{
    id: "year-1",
    title: "Year one",
    blurb: "",                   // the line under the year; leave out for none
    courses: [{
      id: "structure-function-form",   // its address: course.html?id=…
      title: "Studio: Structure. Function. Form.",
      short: "Structure. Function. Form.",  // what a Back link says
      blurb: "",
      works: [ "looker-chair", { id: "box", title: "Box", … } ]
    }]
  }]
}
```

A course's `works` holds either the **id of a work** from `works` —
the same project shown in both places, written once — or a **whole
project** of its own, in exactly the shape above. Both can sit side by
side in the same list.

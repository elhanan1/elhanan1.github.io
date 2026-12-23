# Working on this site

## Publishing

The site is served by GitHub Pages from `main`, so `main` is the live
site: nothing can be reviewed until it is there.

**Merge to `main` when a change is finished and checked.** Elhanan asked
for this on 23 Dec 2026, after a round of "it works for you and not for
me" that turned out to be the branch never having been merged — he was
testing the old code on elhanan1.github.io the whole time. Work on the
session's own branch, then fast-forward `main` onto it and push. No pull
request is wanted.

Pages takes a minute or two to rebuild. Check the live file before
saying it is live:

```bash
curl -s "https://elhanan1.github.io/index.html?cb=$RANDOM" | grep -o 'v=2026[0-9a-z]*'
```

## The cache stamp

Every page links `style.css`, `shared.js` and `data/works.js` with a
`?v=` stamp. Bump it in all of them whenever one of those three changes,
or a browser that has been here before keeps serving its old copy —
Safari on a phone especially.

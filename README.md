# NexaDock

The home page of [nexadock.in](https://nexadock.in/). GitHub Pages publishes it from `main`.

This repo holds the custom domain for every project site on the account, so each one opens at
`nexadock.in/<repo name>/`. Leave the custom domain empty in the other repos.

## The page

Plain HTML, CSS and JavaScript, with no build step. Each project is one `<section class="slide">`, and
picking it in the dock changes the whole landscape to match. Without JavaScript the same sections show as
a normal scrolling page.

To add a project, use the same id in all four places:

1. `index.html`: a `<section class="slide" id="…" data-world="…">`.
2. `index.html`: a link in the dock, in the same order as the sections, with an icon in `assets/icons/`.
3. `styles.css`: its colours, under `[data-world="…"]`.
4. `script.js`: its hills and sun position, in `WORLDS`, in the same order as the sections.

To see it locally, run `python3 -m http.server` here and open <http://localhost:8000>.

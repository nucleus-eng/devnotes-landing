# Nucleus Developer Notes: landing site

The landing pages of [Nucleus Developer Notes](https://devnotes.nucleus.engineering/): the
home page, the collection listings, the contribute page and the DevNotes network. The
DevNotes themselves are submitted to the `bnext-devnotes` venue from their own repositories;
these pages list them.

On every push to `main`, [`landing.yml`](.github/workflows/landing.yml) builds the
[DevNotes network widget](widgets/devnotes-network/README.md), pushes this project to
Curvenote as a Work (`project.id` in `curvenote.yml`) and sets it as the site's landing
content. Run it by hand to refresh the notes cached into the widget.

## Working on it

```bash
(cd widgets/devnotes-network && bun install && bun run build)
curvenote start
```

The pages are listed in the `toc` of `curvenote.yml`, which is also the left bar. The bar shows on
pages that set `layout: app` directly under `site:` in their front matter; under `options:` it has
no effect. To keep a page's address but leave it out of the bar, add it to `NOT_IN_LEFT_BAR` in
`nucleus-devnotes-filter-renderer.mjs`. Don't use `hidden: true` for that: Curvenote doesn't serve
hidden pages, so their addresses give a 404.

A DevNote is in one collection, which says what kind of note it is, and can have several tags,
which say where, or in which program, it was made. Both are set on the note's submission in
Curvenote, not in this repository. The `nucleus-devnotes-filter` directive lists the notes in
one collection (`:collection: rfc`) or with one tag (`:tag: chicago-node`). Its
License and Year menus read each note's own metadata, so they need no tags.

## Contact

If you have problems, questions, ideas, or suggestions, please contact us at build@bnext.bio.

# Jeff McGough — personal website

Plain HTML, CSS and JavaScript. There's no build step. GitHub Pages serves it from the `main` branch.

## Updating content

Each kind of content lives in its own small file in `data/`. Edit that file, then commit and push.

| File | What it holds |
|---|---|
| `data/profile.json` | Name, title, contact links (GitHub, CV), research interests, bio |
| `data/news.json` | News feed. Each item has a `type`: `paper`, `grant`, `student`, `award` or `talk` |
| `data/projects.json` | One entry per funded project. Projects marked `"current": true` are listed first |
| `data/publications.json` | Publications. Fill in `doi`, `pdf` and `code` where you have them |
| `data/people.json` | Current members, graduate students advised (the `alumni` list) and the note to prospective students |
| `data/teaching.json` | Courses taught and curriculum development |

Leave a field as `null` and the page leaves it out. Fill it in, for example a project's `outcomes` or a paper's `pdf`, and it appears.

## Layout

- `assets/theme.css` holds the Monograph style.
- `assets/site.js` renders each page from the data files.
- Images go in `assets/img/`.
- `assets/McGough_CV.pdf` is a copy of `vitas/cv/out/McGough_CV.pdf`. After you rebuild the CV, copy it here again so the site doesn't serve an old version.

## Previewing locally

The pages load their data with `fetch`, so opening the HTML files directly from disk won't work. Run a local web server from this folder instead:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

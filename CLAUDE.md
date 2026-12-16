# Jeff McGough's website — notes for Claude

Plain HTML/CSS/JS on GitHub Pages (main branch, no build step). Live at
https://sdm-jeffmcgough.github.io. README.md explains the data files.

## Where content comes from

Most data files are generated from Jeff's CV repo (SDM-JeffMcGough/cv) by its
`export_site.py`. When he pushes a CV change, a GitHub Action opens a pull request here
named "Update site from CV". Don't hand-edit CV-owned content here; change the CV instead.

| File | Owned by |
|---|---|
| `data/profile.json` | CV for title, contact, interests, bio; this repo for name, photo, links |
| `data/publications.json` | CV, except `pdf` and `code` links (and `doi`/`url` when the CV has none) |
| `data/projects.json` | CV, except `outcomes` and `current` |
| `data/teaching.json` | CV |
| `data/people.json` | CV for `alumni`; this repo for `current` and `prospective` |
| `data/news.json` | this repo |
| `assets/McGough_CV.pdf` | CV build (copied by the export) |

## Rules

- Style is "Monograph": concrete grey, black hairlines, one yellow highlight. Keep it.
- Make a change, show Jeff what changed, and push **only after he approves**.
- A field left `null` stays hidden on the page; don't fill gaps with invented content.
- Deferred content is tracked in `professional/web/TODO.md` on Jeff's Mac.
- Preview locally with `python3 -m http.server 8000` (pages load data with fetch).

# BLUE test (Best Linear Unbiased Evaluation)

A fun type test for statisticians. Static site: no build step, just upload the files.

## Files

| File | What's in it |
|---|---|
| `index.html` | Page structure: hero, about, dimensions, type grid, leaderboard, footer, quiz, result and type pages |
| `css/style.css` | All styles (colours, layout, cards, quiz, leaderboard) |
| `js/config.js` | Settings: Supabase URL and publishable key for the leaderboard (leave empty to hide it) |
| `js/data.js` | Content: the 10 dimensions, 32 types, descriptions and all 31 questions |
| `js/app.js` | Logic: quiz flow, scoring and matching, result card, type pages, saving the PNG, leaderboard |
| `supabase-setup.sql` | Run once in Supabase to create the leaderboard database |

Scripts must load in this order: `config.js`, `data.js`, `app.js` (already set in `index.html`).

## Common edits

- Change a question or answer: `js/data.js`, in `QS` (answer values: 1 = first side, 2 = middle, 3 = second side).
- Change a type's name, tagline or quote: `js/data.js`, in `TYPES`. Its long description is in `DESC`.
- Change the H0 cutoff: `CUT` in `js/data.js`.
- Turn on the leaderboard: fill in `js/config.js`.

## Publish on GitHub Pages

Upload everything (keeping the `css` and `js` folders) to a repo, then Settings > Pages > Deploy from a branch > `main` / root.

Made by Minh Nguyen during the NUMBAT hackathon 2026.
# blue-test

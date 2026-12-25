# Cocktail Spinner

Weighted, nested spinners that lead to cocktail cards. Plain HTML, CSS and JavaScript with no libraries or build step.

- `index.html`, `style.css`, `app.js`: the whole app, served by GitHub Pages.
- `.github/workflows/keep-awake.yml`: small scheduled reads so the free Supabase database isn't paused.

The owner signs in with Google; everyone else uses a 4-digit PIN that the owner sets in the app. Drinks, photos and the PIN live in Supabase, not here. The address and publishable key in `app.js` are meant to be public; the database's own rules decide who can read or change anything.

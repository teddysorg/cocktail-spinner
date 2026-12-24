# Cocktail Spinner

Weighted, nested spinners that lead to cocktail cards. Plain HTML, CSS and JavaScript with no libraries or build step.

- `index.html`, `style.css`, `app.js`: the whole app, served by GitHub Pages.
- `.github/workflows/keep-awake.yml`: small scheduled reads so the free Supabase database isn't paused.

Drinks, photos and the invited list live in Supabase, not here. The address and publishable key in `app.js` are meant to be public; the database's own rules decide who can read or change anything.

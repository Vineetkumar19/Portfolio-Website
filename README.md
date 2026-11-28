# Vineet Das — Portfolio

Vanilla HTML/CSS/JS build of the approved design (dark cinematic theme, orange
accent, hero parallax, physics-driven project carousel, hover-expand
experience cards). No framework, no build step — every file is served as-is.

## Structure

```
index.html        public site
admin.html         content editor (see Admin below)
css/style.css       public site styles
css/admin.css        admin panel styles
js/data.js          shared content (projects / experience / skills) + storage helpers
js/main.js           public site rendering + all animation/interaction logic
js/admin.js           admin panel logic
assets/*.webp          real project & portrait images used by the design
```

## Running locally

Any static file server works, e.g.:

```
npx serve .
```

or just open `index.html` directly in a browser (some browsers block
`fetch`-free static sites less strictly than others, but this project makes
no `fetch` calls at all, so opening the file directly also works).

## Deploying

This is a static site — no build command, no environment variables. On
Vercel: Framework Preset = "Other", no build command, output directory = `.`
On GitHub Pages / Netlify / any static host: point it at the repo root.

## Admin panel

Go to `/admin.html` on the deployed site (it is not linked from the public
site or search-indexed — `noindex` is set, but the URL itself is not secret,
so don't publicize it).

**Admin password:** none is stored in the code. The first password you type on `/admin` (8+ characters) becomes the admin password for that browser; change it later in the admin settings.

Change it immediately after your first login, from the *Settings* tab.

### How content storage works — read this

There is no database and no backend. Every edit you make in `/admin.html` is
saved to **`localStorage` in the browser you're using**. That means:

- Edits you make are visible on that same browser/device when you reload the
  public site.
- Edits do **not** sync across browsers or devices — if you edit content on
  your laptop, someone opening the site on their phone will not see your
  change, because their browser has its own separate localStorage.
- Clearing your browser's site data for this domain will erase your edits and
  fall back to the original content baked into `js/data.js`.

This matches what you asked for — a simple, hardcoded-password admin with no
extra infrastructure — but it's worth knowing the limitation up front. If you
later want edits to show for every visitor from every device, that requires
a small backend/database and is a bigger change than what's built here.

**Practical tip:** do your editing from the same browser/device you normally
use, and treat `js/data.js` as the "source of truth" you can hand-edit and
commit to git if you want a change to apply for everyone regardless of
browser.

### What's editable

- **Projects** — add, edit, delete. Fields: name, image path/URL, code
  link, live link, short stack, full stack, overview, problem, architecture,
  features, what you owned, and the small note under the buttons.
- **Experience** — add, edit, delete. Fields: role, organization, meta
  (e.g. "Full-time" or a date range), image note, bullet points.
- **Skills** — fixed at 5 slots (matches the hero layout), edit title/
  description only.

New projects you add through the admin panel need an image — either point
`Image path or URL` at a full external URL, or add a file into `/assets` in
your GitHub repo and reference it as `assets/your-file.webp (or .png/.jpg)`.

## Content that needs your confirmation

- The **HCLTech — Senior Software Engineer** entry is included as given in
  the design spec; if the title, dates or bullet points need adjusting,
  edit it from `/admin.html` → Experience.
- **MovieLab**'s detail-view description was rewritten from the original
  design's placeholder text, based on the real project description
  established earlier (JWT auth, role-based access control, protected
  endpoints). Adjust it in the admin panel if you want different wording.

# ClassHub — CS Year 2 Class Dashboard (source folder)

Diploma in Computer Science · Year 2, Westview Technical Training Institute.
Plain HTML + CSS + JavaScript — no build step, no dependencies.

## Open in VS Code

1. Download / unzip this folder and open it in VS Code (`File → Open Folder…`).
2. Open `index.html` in a browser (double-click, or use the **Live Server** extension: right-click `index.html` → *Open with Live Server* — recommended, auto-reloads on save).
3. Log in with the invite code `CS2-2026`, or use the demo buttons (Student / Class Rep / Admin).

## Folder structure

```
classhub-website/
├── index.html              Page skeleton: login screen, sidebar, topbar, main area, bottom nav
├── css/
│   └── styles.css          All styling: navy/gold theme (light + dark), card grid,
│                           compact mode for 768px laptops, phone layout with bottom nav
└── js/                     Loaded in this order — keep it when you add files:
    ├── data.js             ★ START HERE — CONFIG (class name, college, invite code,
    │                       upload limits) + every piece of sample data (units,
    │                       timetable, announcements, assignments, resources, members,
    │                       fund transactions, discussions, gallery, suggestions)
    ├── app.js              Core: login/auth, theme toggle, sidebar + navigation,
    │                       modal system, dropdowns, global search, countdown ticker
    └── pages/
        ├── home.js         render() router + Home dashboard, Timetable, Announcements,
        │                   Assignments & CATs
        ├── academics.js    Resources (+ upload/approval), Units & Lecturers, Calendar,
        │                   Class Members (+ privacy settings)
        └── community.js    Discussions, Polls & suggestions, Class Fund, Gallery,
                            Admin, and the init() boot code
```

## Common edits

| I want to… | Edit |
|---|---|
| Rename the class / college / colours / invite code | `js/data.js` → `CONFIG` block, and the `:root` colours in `css/styles.css` |
| Change the timetable or units | `js/data.js` → `TT_BASE` and `UNITS` |
| Add a section to the sidebar | add an entry to `SECTIONS` in `js/app.js`, write `renderXxx(m)` in a pages file, and map it in the `R` router object in `js/pages/home.js` |
| Change upload limits | `js/data.js` → `UPLOAD_MAX_MB` / `UPLOAD_TYPES` |

## How it works

- `render()` (top of `js/pages/home.js`) is the router: it swaps the current section's render function into `#main`.
- Everything is driven by plain JS objects; user state (login, done-checkboxes, votes, privacy, theme) persists in `localStorage` under `cs2.*` keys. To reset the demo data, run `localStorage.clear()` in the browser console (DevTools → Application → Local Storage → right-click → Clear).
- Page never scrolls (`html,body{overflow:hidden}`); long lists paginate or open in modal panels; on phones (≤720px) the sidebar becomes a drawer and a bottom nav appears.

Full production upgrade path (React + TypeScript + Tailwind + Supabase, RLS, PWA, deployment) is in the companion `README.md` next to the single-file `index.html` in the parent download folder.

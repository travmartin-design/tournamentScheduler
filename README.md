# Maverick Volleyball Tournament Scheduler

A web app for running Maverick Volleyball RTC tournaments and season games: schedules, live scores, standings, playoff seeding, and a public page for families and players.

## Features

**Public tournament page** (`tournament.html?id=…`)

- Schedule with live score updates
- Overall and pool standings, ranked by each event's own rules
- Feedback form
- Phone-friendly card layout on small screens

**Admin** (`admin.html`)

- Seasons, locations, teams and tournaments
- Tournaments or seasons, with best-of-3 or best-of-5 matches

**Manage** (`manage.html?id=…`)

- Registrations, pools and matches
- Score entry
- Ranking rules: choose and order tiebreakers (sets won, head-to-head, set ratio, point ratio, match points, point differential)
- Playoff brackets and matchups generated from the standings

**Convenors** (`convenor.html`)

- Convenors see only the tournaments assigned to them, and can add and edit matches and enter scores

## Tech

- Plain HTML, CSS and JavaScript (ES modules), with no build step or framework
- [Supabase](https://supabase.com) for the database, authentication and realtime updates
- Hosted on GitHub Pages from the `main` branch

## Project structure

| File                   | Purpose                                                                                                                                                                     |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`           | Redirects to the login page                                                                                                                                                 |
| `login.html`           | Login; sends each user to their home page by role                                                                                                                           |
| `admin.html`           | Admin home                                                                                                                                                                  |
| `convenor.html`        | Convenor home: their assigned tournaments                                                                                                                                   |
| `manage.html`          | Manage one tournament                                                                                                                                                       |
| `tournament.html`      | Public tournament page                                                                                                                                                      |
| `account.html`         | My account: change password                                                                                                                                                 |
| `css/style.css`        | All styles                                                                                                                                                                  |
| `js/<page>.js`         | The script for the page with the same name                                                                                                                                  |
| `js/supabaseClient.js` | The shared Supabase connection                                                                                                                                              |
| `js/auth.js`           | `getMyRole()`: the logged-in user's role                                                                                                                                    |
| `js/standings.js`      | Computing and rendering standings                                                                                                                                           |
| `js/playoffs.js`       | Playoff brackets and matchups                                                                                                                                               |
| `js/cards.js`          | Card layouts for phones                                                                                                                                                     |
| `js/format.js`         | Date and time formatting                                                                                                                                                    |
| `js/errors.js`         | Friendly database error messages                                                                                                                                            |
| `database/schema.sql`  | Database structure export (tables, functions, RLS policies, grants; no data). Regenerate with `pg_dump --schema-only --schema=public --no-owner` after any database change. |

## Security

- The Supabase key in `js/supabaseClient.js` is the **publishable** key, which is designed to be public. The secret key is never stored in this repository.
- All data is protected by Postgres **row level security (RLS)** policies:
    - **Visitors** can read tournament data and send feedback.
    - **Convenors** can add and edit matches and scores, only in tournaments assigned to them.
    - **Admins** can do everything.
- Roles live in the `user_roles` table and assignments in `tournament_convenors`. The policies use the `is_admin()`, `can_convene()` and `can_convene_match()` database functions.
- Public sign-ups are disabled; accounts are created by an admin.

## Running locally

1. Clone the repository and open the folder in VS Code.
2. Start the **Live Server** extension and open `login.html`.

## Conventions

- Code is formatted with Prettier (`.prettierrc`).
- Page scripts are organised into the same sections (where applicable): 1. Imports, 2. Page elements, 3. Functions, 4. What runs when the page loads, 5. Listeners.
- Work happens on feature branches, which are merged into `main` to deploy.

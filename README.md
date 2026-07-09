# TOUCH'D — Live KPI Dashboard (Full Stack)

A self-contained full-stack app implementing the TOUCH'D Performance & KPI Framework:
- **Node.js + Express** backend with a **SQLite** database (file-based, no separate DB server needed)
- Plain **HTML/CSS/JS** frontend (no build step — just open it through the server)
- **Admin login** (single shared password) to manage staff and enter monthly scores
- **Staff login** by name + personal PIN, so each person only sees their own KPI record

## What's included

```
touchd-kpi-app/
  server/
    server.js        — Express API + serves the frontend
    db.js             — SQLite setup (creates touchd.db automatically)
    roles.js           — All role/pillar/weight configuration from the KPI framework
    package.json
    .env.example
  client/
    index.html
    app.js
README.md (this file)
```

## 1. Install & run locally

You need [Node.js](https://nodejs.org) version 18 or later installed.

```bash
cd touchd-kpi-app/server
npm install
cp .env.example .env
```

Open `.env` and set:
- `ADMIN_PASSWORD` — the password you (the admin) will use to log in and enter scores
- `JWT_SECRET` — any long random string (used to sign login sessions)

Then start the server:

```bash
npm start
```

Visit **http://localhost:4000** in your browser. That's it — one server serves both the API and the dashboard.

## 2. How it works

- The database (`touchd.db`) is created automatically the first time you run the server. It lives in the `server` folder.
- **Admin tab**: log in with `ADMIN_PASSWORD`. Add staff (name, role, a PIN they'll use to log in), then click "Enter Scores" / "Edit Scores" on any staff member to set their pillar scores (0–5) for the current month, mark bonus disqualification, and leave a manager comment.
- **Staff tab**: each person selects their name and enters their PIN to see their own live KPI card — score, rating, pillar breakdown, bonus, and any manager comment. They cannot see anyone else's data.
- Scores are stored per staff member per calendar month, so history naturally builds up month over month (the API already supports pulling any past month's record via `/api/staff/:id/scores/:month`).

## 3. Deploying it so your team can access it remotely

Since this is one Node server (it serves the frontend itself), you can deploy it to almost any Node host:

- **Render / Railway**: connect this repo, set the start command to `npm start` (root: `server`), add the `ADMIN_PASSWORD` and `JWT_SECRET` environment variables in their dashboard, deploy. You'll get a public URL.
- **A VPS** (DigitalOcean, Linode, etc.): install Node, copy this folder up, run `npm install && npm start` (consider using `pm2` to keep it running, and a reverse proxy like Nginx with HTTPS).
- **Note on SQLite**: it's a single file (`touchd.db`). Most hosts with persistent disks work fine; if your host wipes the filesystem on every deploy (some serverless platforms do), you'll want to either enable a persistent volume or swap in a hosted Postgres database later — ask if you'd like that version.

## 4. Security notes before going live

- Change `ADMIN_PASSWORD` and `JWT_SECRET` from the example values.
- Staff PINs are stored hashed (bcrypt), never in plain text.
- Always serve over HTTPS once deployed publicly (your host typically handles this automatically).
- Consider giving each staff member a unique, non-obvious PIN rather than something like `1234`.

## 5. Customizing the KPI framework

All roles, pillars, weights, targets, and bonus rules live in `server/roles.js`. If TOUCH'D's framework changes (new role, adjusted weighting, new bonus tiers), update that one file — both the admin entry form and every staff member's dashboard update automatically.

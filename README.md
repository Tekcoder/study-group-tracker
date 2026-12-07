# Study Group Tracker

A lightweight Next.js (App Router) app for students to organize study sessions.
Data is stored in JSON files under `data/` — no database needed.
## Who it's for

Volunteers and students at our local tech non-profit use this app to plan study
sessions for topics such as Linux, Bash, and SQL.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Production: `npm run build && npm start`. Session cookies are marked `Secure` in production,
so serve over HTTPS — or set `INSECURE_COOKIES=true` if you're testing `npm start` over plain http.

## Features

- Register / log in / log out. Passwords are hashed with Node's built-in **scrypt**
  (random salt per user, constant-time comparison). No extra dependencies.
- Sessions use a random token in an httpOnly cookie; only a SHA-256 hash of the token is stored.
- Home screen: create a study group, edit a study session, calendar view, edit profile.
- Study group fields: group name, invited students, topic, meeting date, time.
- Invite list = the sample students in `data/students.json` plus anyone who has registered.
  If a registered user's email matches an invite, the session shows up for them too.
- Only the organizer can edit or delete a session; invitees can view it.

## Data files

| File | Contents |
| --- | --- |
| `data/students.json` | Sample students for invites (edit freely) |
| `data/users.json` | Registered accounts (`passwordHash`, never plain text) |
| `data/groups.json` | Study sessions |
| `data/sessions.json` | Login sessions (hashed tokens) |

Missing files are created automatically. Writes are serialized per file and done atomically
(temp file + rename).

## Limits of JSON storage

Fine for one server process. It won't work on serverless hosts with read-only or ephemeral
filesystems (e.g. Vercel) and isn't safe across multiple server instances. When you outgrow it,
swap `lib/db.js` for a real database — the rest of the app only calls `readJson` / `updateJson`.

## Adding topics

Edit `TOPICS` and `TOPIC_COLORS` in `lib/constants.js`.
## Contributors

- Roheem Olayemi (tekcoder)
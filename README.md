# Samvidha Portal API

A Node.js API integrating with the Samvidha student portal through Playwright, with student-profile and CGPA retrieval and Supabase synchronization.

## Features

- Portal authentication through a browser automation layer.
- Student profile and CGPA retrieval.
- Per-student synchronization and scheduled workflow modules.
- Supabase persistence integration.

## Stack

Node.js 22, Express 5, Playwright, Supabase JavaScript client, dotenv, and node-cron.

## Configure and run

Install Node.js 22 and npm. Use your own Supabase development project and only accounts you are authorized to access.

```bash
npm ci
npx playwright install chromium
npm start
```

Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in an untracked local `.env` or hosting environment. Review `server.js` for `PORT` and startup behavior, and `browser.js`/`playwright.js` for browser-runtime settings. A Dockerfile is included for container deployment.

## API surface

| Method | Route | Purpose |
|---|---|---|
| GET | `/` | Service status |
| POST | `/login` | Portal login |
| POST | `/profile` | Retrieve profile |
| POST | `/cgpa` | Retrieve CGPA |
| POST | `/sync-student` | Synchronize student information |

The POST handlers expect `samvidhaId` and `password`. Do not use real credentials in screenshots, committed examples, or logs. The source also includes a `/test-db` diagnostic route; review access controls before exposing a deployment.

## Source layout

- `server.js`: HTTP routes and server lifecycle.
- `browser.js` and `playwright.js`: browser automation.
- `profile.js`, `cgpa.js`: portal retrieval.
- `syncStudent.js`, `syncAllStudents.js`, `cron.js`: synchronization modules.
- `supabase.js`: database client configuration.

## Verification and deployment limits

There is no automated test suite configured; the current `npm test` script intentionally exits with an error. Test manually with an authorized test account and a separate database. Portal changes, browser dependencies, and account restrictions can affect automation.

Environment and session artifacts have been removed from the current branch, but historical commits may still contain them.

Treat portal session state and service-role credentials as secrets. The ignore rules prevent new local environment/session artifacts from being added, but do not erase files already committed or remove Git history. Review and rotate previously exposed credentials and invalidate any exposed sessions before public use. Add appropriate authentication, rate limits, restricted CORS, and protected diagnostics before exposing this API to untrusted clients.

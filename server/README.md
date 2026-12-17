# NextENT API

Node and Express API for the NextENT website. It keeps data in memory for now, seeded
with the sample roles and events in `src/data/catalog.js`, which the website also uses.
Anything sent through the forms is lost when the server restarts.

## Run it

```
cd server
npm install
npm run dev     # http://localhost:4000
npm test
```

## Settings

| Variable | What it does |
| --- | --- |
| `PORT` | Port to listen on. Render sets it. |
| `CORS_ORIGINS` | Comma separated sites allowed to call the API. Defaults to the live site. Vercel previews and localhost are always allowed. |
| `ADMIN_KEY` | Turns on `GET /api/admin/submissions`. Send it in the `x-admin-key` header. Without it the route answers 404. |

## Routes

| Method and path | What it does |
| --- | --- |
| `GET /api/health` | Health check |
| `GET /api/roles?category=&mode=&q=` | Roles, with optional filters |
| `GET /api/roles/:id` | One role |
| `GET /api/events?type=` | Events, with an optional type |
| `GET /api/events/:id` | One event |
| `POST /api/applications` | Role or program application, with an optional resume as `{ name, type, size, data }` (base64, PDF or Word, up to 5 MB) |
| `POST /api/events/:id/registrations` | Event registration, answers with a pass reference |
| `POST /api/signups` | Student sign up |
| `POST /api/enquiries/college` | College partnership enquiry |
| `POST /api/enquiries/startup` | Startup enquiry |
| `POST /api/messages` | Contact form |
| `GET /api/admin/submissions?kind=` | Everything sent, newest first (needs `x-admin-key`) |

A saved form answers `201 { ok, id, reference }`. A form with problems answers
`400 { error: "invalid", fields: { name: "message" } }`. Unknown ids answer `404`.
Each visitor can send 20 forms every 10 minutes.

## Moving to MongoDB

Every route talks to a store object, created in `src/app.js`. Write a store with the
same async methods as `src/store/memory.js` (`listRoles`, `getRole`, `listEvents`,
`getEvent`, `addSubmission`, `listSubmissions`), backed by MongoDB, and pass it to
`createApp({ store })` in `src/index.js` when `MONGODB_URI` is set. The routes and tests
stay the same.

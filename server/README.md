# NextENT API

Node and Express API for the NextENT website. It keeps data in memory for now, seeded
with the sample roles and events in `src/data/catalog.js`, which the website also uses.
Anything sent through the forms, new accounts, and anything added from the dashboard
is lost when the server restarts.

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
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | The admin account, created each time the server starts. Set them only in the host's environment settings, never in this repo. Without them there is no admin. |
| `AUTH_SECRET` | Signs log in tokens. Set a long random value so people stay logged in across restarts. Without it each start makes a new one. |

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
| `GET /api/photos/:id` | A picture uploaded from the dashboard |
| `POST /api/auth/register` | Create a member account `{ name, email, password }` (8 characters or more) |
| `POST /api/auth/login` | Log in `{ email, password }`, answers `{ token, user }`. 10 wrong tries per 15 minutes |
| `GET /api/auth/me` | The signed in user |

Send the token as `Authorization: Bearer <token>`. These need an admin:

| Method and path | What it does |
| --- | --- |
| `GET /api/admin/stats` | Counts for the dashboard |
| `POST /api/admin/roles`, `PUT` and `DELETE /api/admin/roles/:id` | Add, edit and remove roles |
| `POST /api/admin/events`, `PUT` and `DELETE /api/admin/events/:id` | Add, edit and remove events |
| `GET` and `POST /api/admin/photos`, `DELETE /api/admin/photos/:id` | Photo library: JPG, PNG or WebP, up to 3 MB, 60 at most |
| `GET /api/admin/submissions?kind=`, `DELETE /api/admin/submissions/:id` | Everything sent, newest first |
| `GET /api/admin/users`, `PUT /api/admin/users/:id/role` | Accounts, and making someone a member or admin |

A saved form answers `201 { ok, id, reference }`. A form with problems answers
`400 { error: "invalid", fields: { name: "message" } }`. Unknown ids answer `404`.
Each visitor can send 20 forms every 10 minutes.

## Moving to MongoDB

Every route talks to a store object, created in `src/app.js`. Write a store with the
same async methods as `src/store/memory.js` (`listRoles`, `getRole`, `listEvents`,
`getEvent`, `addSubmission`, the user and photo methods and so on), backed by MongoDB, and pass it to
`createApp({ store })` in `src/index.js` when `MONGODB_URI` is set. The routes and tests
stay the same.

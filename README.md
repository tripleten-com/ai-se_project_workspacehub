# WorkspaceHub

WorkspaceHub is a full-stack, multi-tenant workspace app. Each organization has users with owner, admin, and member roles. Members collaborate on projects, tasks, comments, and bookings, and each organization controls which features are enabled through feature flags.

**Live app:** <YOUR_VERCEL_FRONTEND_URL>

## Features

- Registration and login with JWT authentication and role-based permissions
- Projects, with a task count on each project
- Tasks, with a comment count on each task
- Comments on tasks: create, edit, and delete, with rules for who may change each comment
- Bookings, with live form validation
- A dashboard with a members preview
- Per-organization feature flags
- Rate limiting on login and registration
- Request logging (Morgan) and application logging (Winston)
- Postman tests for the comment API's permission rules and edge cases

## Tech stack

- **Client:** React, TypeScript, Vite, Tailwind CSS, React Router, Context API
- **Server:** Node.js, Express 5, TypeScript, Mongoose, JWT, Morgan, Winston, express-rate-limit
- **Database:** MongoDB
- **Deployment:** Vercel
- **Tooling:** ESLint, Prettier, Vitest, GitHub Actions CI

## Project structure

```text
ai-se_project_workspacehub/
  client/   React frontend
  server/   Express API
  postman/  API test collections
```

## Getting started

**Prerequisites:** Node.js 20 or newer, and MongoDB running locally or a MongoDB Atlas connection string.

1. Clone the repository and install dependencies for each app:

```bash
cd server && npm install
cd ../client && npm install
```

2. Create the server environment file from its template, and fill in the values:

```bash
cp server/.env.example server/.env
```

Local values:

```env
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/workspacehub
JWT_SECRET=<a long random string>
CLIENT_ORIGIN=http://localhost:5173
```

3. Seed the demo data:

```bash
npm run seed --workspace server
```

4. Start the server and the client in two terminals:

```bash
cd server && npm run dev
cd client && npm run dev
```

The app runs at http://localhost:5173, and the API at http://localhost:5001.

## Demo users

The seed script creates one organization with these accounts. All use the password `Password123!`:

- `owner@workspacehub.dev` (owner)
- `admin@workspacehub.dev` (admin)
- `member@workspacehub.dev` (member)

## Scripts

- `npm run seed --workspace server`: resets and reseeds the database
- `npm run dev` (in `server/` or `client/`): starts that app in development mode
- `npm run lint`: runs ESLint on the client and server
- `npm run format:check`: checks Prettier formatting
- `npm run typecheck`: runs the TypeScript checks for both apps
- `npm run test --workspace client`: runs the client unit tests

## API responses

Every endpoint responds with the same JSON envelope:

```json
{
  "success": true,
  "data": {},
  "error": null
}
```

Errors use the same shape, with `success` set to `false`, `data` set to `null`, and a message in `error`.

## Design notes

- Booking overlap rules live in the booking service.
- Feature-flag checks are in reusable middleware and service code.
- Permission logic is centralized in the permission helpers on both the server and the client.
- Comment counts are computed when tasks are listed, not stored on the task, so they can't drift out of sync.
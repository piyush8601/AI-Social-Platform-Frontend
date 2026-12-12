# AI Social Platform Frontend

React and TypeScript dashboard for managing business profiles, social posts, approvals, simulated publishing, and AI-assisted draft content.

## Requirements

- Node.js 20 LTS or newer
- npm
- The NestJS API running locally or at a configured API URL

## Local setup

From this directory:

```bash
npm ci
cp .env.example .env
npm run dev
```

Vite serves the app at `http://localhost:5173` by default. The backend must allow this origin through its `FRONTEND_URL` setting.

## Configuration

Set the API base URL in `.env`:

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

The frontend defaults to this URL when `VITE_API_BASE_URL` is not set. Restart the Vite server after changing environment variables.

## GitHub Pages deployment

The GitHub Actions workflow in `.github/workflows/deploy.yml` builds and deploys this app to GitHub Pages. It uses hash-based routing, so nested app routes work on Pages without server-side rewrites. The Actions build uses the Vite base path `/AI-Social-Platform-Frontend/`.

Set the repository Actions variable `VITE_API_BASE_URL` to the deployed backend URL, including `/api/v1` (for example, `https://api.example.com/api/v1`). In repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. The checked-in `.env.production` URL is a placeholder and must be replaced with the real backend URL for API features to work.

## Features

- **Dashboard:** Statistics, recent posts, and approval/publishing activity from `GET /dashboard/overview`.
- **Businesses:** Create, view, update, and delete business profiles.
- **Posts:** Create and edit drafts, filter posts, preview content, and submit eligible drafts for approval.
- **Approval Center:** Review pending posts, approve them, request changes with a reason, and inspect approval history.
- **Publishing:** Publish or schedule approved posts, inspect job history and platform results, and retry failed queue-enqueue requests.
- **AI Content Studio:** Generate, edit, validate, and regenerate content using the backend AI endpoints.

Publishing currently uses a mock backend provider. It is simulated and does not deliver posts to Facebook or Instagram. The frontend does not implement authentication because the backend does not currently expose authentication flows.

## Commands

```bash
npm run dev      # Start Vite development server
npm run build    # Type-check and create a production build in dist/
npm run preview  # Preview the production build locally
```

## Project structure

- `src/components/` shared UI and dashboard components
- `src/features/` feature pages, hooks, and API services
- `src/layouts/` application shell and layouts
- `src/routes/` route definitions
- `src/services/` shared Axios and TanStack Query clients
- `src/types/` API data types

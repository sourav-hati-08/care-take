# BookEase production deployment

This guide deploys the existing monorepo as a Vite static site on Vercel, an Express service on Render, and MongoDB Atlas. OpenAI requests stay on the backend. Nothing in this guide deploys or provisions a service automatically.

## Before deployment

1. Push the repository to GitHub. It contains both `frontend/touch/` and `backend/`.
2. Create a MongoDB Atlas cluster and database user. Add the Render outbound network access according to the Atlas network access policy you choose. Use the database user's URI as `MONGODB_URI`; never commit it.
3. Use a supported Node.js 20.19+ runtime (Node 22 LTS is a suitable choice). The frontend uses Vite 8, which requires a recent Node runtime.

## Deploy the backend to Render

1. In Render, create a **Web Service** connected to this GitHub repository.
2. Set **Root Directory** to `backend`.
3. Set **Build Command** to `npm ci` and **Start Command** to `npm start`.
4. Use a Node runtime compatible with the repository (20.19+; Node 22 LTS recommended). Render provides `PORT`; do not hardcode or override it.
5. Add these environment variables in the Render service's Environment settings:

   | Variable | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `MONGODB_URI` | Atlas connection URI for the production database |
   | `JWT_SECRET` | A newly generated, long, random secret |
   | `JWT_EXPIRES_IN` | `1d` (optional; this is the application default) |
   | `FRONTEND_URL` | Exact Vercel origin, such as `https://your-project.vercel.app`, with no path or trailing slash |
   | `OPENAI_API_KEY` | Your OpenAI API key, entered directly in Render |
   | `OPENAI_MODEL` | A supported model ID, entered directly in Render |
   | `PORT` | Leave unset; Render supplies it |

   `FRONTEND_URL` accepts comma-separated exact origins if you have more than one stable production domain. The backend uses it for CORS and state-changing request origin checks. Avoid broad or wildcard origins.

6. Deploy the service. Its public URL should be `https://bookease-api.onrender.com` if that service name is available. The checked-in Vercel proxy currently targets that exact hostname. If Render assigns a different hostname, update the API rewrite destination in `frontend/touch/vercel.json` before deploying the frontend.
7. Confirm `https://<render-host>/api/health` returns HTTP 200 and JSON with `status: "ok"` and `database: "connected"`.

### Seed production data and create the first admin

The application creates required MongoDB indexes during server startup. Run the optional seed only if the six example services and the next seven days of 10:00–18:00 IST slots are appropriate production data. It is idempotent and does not delete or overwrite existing entries:

```sh
cd backend
npm ci
# Set MONGODB_URI in this shell to the production Atlas URI without printing it.
npm run seed
```

Create the first admin using a separate email. Set `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (and optionally `ADMIN_PHONE`) in a protected environment for this one-off command, then run:

```sh
npm run create-admin
```

The command refuses to promote an existing customer. Remove the temporary `ADMIN_*` values after it completes. Do not put the admin password in Git or in this conversation. `npm run seed` is optional; do not run it if you want to create the catalogue and slots manually in the admin dashboard.

## Deploy the frontend to Vercel

1. Import the same GitHub repository as a Vercel project.
2. Set **Root Directory** to `frontend/touch`.
3. Use the Vite defaults or set **Build Command** to `npm run build` and **Output Directory** to `dist`. Vercel runs the install from the project root; `npm ci` is appropriate.
4. Set the Production environment variable `VITE_API_URL` to `/api`. This value is compiled into the static frontend at build time.
5. Verify `frontend/touch/vercel.json` points to the actual Render host. Its `/api/:path*` rewrite comes before the SPA fallback so API calls reach Express and React Router deep links load `index.html`.
6. Deploy. Copy the final production Vercel origin into Render's `FRONTEND_URL` and redeploy/restart the backend after changing it.

The same-origin proxy lets the browser use a host-only HTTP-only cookie on the Vercel domain. In production the backend sets `Secure` and `HttpOnly`, with `SameSite=Lax`. Do not change the API client to call the Render URL directly unless the cookie and CSRF/CORS design is intentionally changed too.

## Production verification

1. Open the Vercel homepage and hard-refresh nested routes such as `/services`, `/advisor`, and `/admin` while logged out. They should render the SPA rather than Vercel's 404 page.
2. Request `https://<vercel-host>/api/health`. It should proxy to Render and report `database: "connected"`.
3. Register a customer and sign in. In browser developer tools, confirm the session cookie is HTTP-only, Secure, and associated with the Vercel origin; do not copy its value.
4. Sign out and sign in again; reload and confirm the session restores. Verify customer pages and admin routes enforce roles.
5. Sign in as admin, create or activate a service, generate slots, and verify a customer can book one. Confirm cancellation and admin completion work as expected.
6. Try the AI Advisor with valid input. If AI configuration is missing or unavailable, ordinary service browsing and booking should still work and the advisor should show an API error.
7. Check Render logs for successful MongoDB connection and absence of startup errors. Never include environment values or cookies in screenshots or support logs.

## Troubleshooting

- **Vercel `/api` returns a Vercel 404 or SPA HTML:** check that the API rewrite is first and that its destination is the exact Render hostname with `/api/:path*` preserved.
- **Render deploy fails or reports no open port:** check `npm ci`, `npm start`, Node version, and Render logs. The app listens on Render's `PORT` at `0.0.0.0`.
- **Health says the database is disconnected or Render exits during startup:** verify the Atlas URI, database user permissions, Atlas network access, and Render environment variable names. The backend intentionally waits for MongoDB and indexes before listening.
- **Login works but later requests return 401:** confirm the frontend uses `/api`, the Vercel proxy is same-origin, and the browser accepts the Secure cookie. Do not test the Render URL directly from the browser.
- **State-changing requests return 403:** set `FRONTEND_URL` to the exact browser origin (scheme and host, no path), then redeploy the backend. Add any stable custom production domain as another comma-separated origin.
- **Login/register gives a server error:** confirm `JWT_SECRET` is non-empty and `NODE_ENV=production`; never print the secret while troubleshooting.
- **AI Advisor returns configuration/unavailable errors:** verify `OPENAI_API_KEY` and `OPENAI_MODEL` in Render and redeploy. Normal booking does not depend on OpenAI configuration.
- **Service catalogue or slots are empty:** optionally run the idempotent seed command, or add services and generate slots in the admin dashboard.

## Remaining deployment limitations

- The Render hostname is not known until the service is created. The checked-in proxy assumes `bookease-api.onrender.com`; update it if Render assigns another hostname.
- Vercel preview deployments have different origins. The backend permits only the exact origins in `FRONTEND_URL`, so preview authentication needs each preview origin explicitly allowed; production should use the stable production domain.
- The optional AI endpoint rate limits are process-local. They are not shared between multiple Render instances, so a multi-instance deployment would need a shared rate-limit store.
- This repository does not provision Atlas, configure Atlas network access, create secrets, or establish external monitoring/backups. Configure and verify those in the provider dashboards.

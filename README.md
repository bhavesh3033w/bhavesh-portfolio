# Bhavesh Malviya — Portfolio (React + Express + MongoDB)
Node ≥ 20.12. One service serves the built frontend and the API on the **same origin** (required for the SameSite=Strict cookie and CSRF origin check).

## Local development
1. `npm install`
2. `cp .env.example .env`; set `JWT_SECRET`. Leave `MONGODB_URI` empty to use a local JSON file, or set your Atlas URI.
3. `npm run create-admin -- you@example.com 'a-password-of-12+chars'`
4. Terminal A `npm run server` · Terminal B `npm run dev` → http://localhost:5173 (Vite proxies /api). Admin: `/admin`.
5. `npm test` (server unit tests: file sniffing, repository, seeding, mailer). `npm run build` type-checks and builds.

## MongoDB Atlas
Create a free cluster → Database Access: add a user → Network Access: allow your host's IPs (or 0.0.0.0/0 if the host has no fixed IP) → Connect → Drivers: copy the URI into `MONGODB_URI`. Collections/indexes are created automatically; the first start seeds Nexora, ShareBite, skills and the journey (once).

## Deploy (Render, `render.yaml` included)
New → Blueprint → select the repo. Set `MONGODB_URI`, `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`. After the first deploy open the service Shell and run `ADMIN_PASSWORD='…' node server/create-admin.js you@example.com`. Health check: `/api/health`. Do not deploy the Express API to Vercel serverless as-is (the old vercel.json was removed because it rewrote /api to the SPA).

## Email
Resend over HTTPS. `CONTACT_FROM` must be an address on a domain verified in Resend. Messages are always saved first; the API reports `emailed:false` truthfully when delivery is not configured or fails.

## Uploads
Images (PNG/JPEG/WebP ≤ 2 MB, resized client-side to ≤1600px WebP) and the resume PDF (≤ 5 MB) are validated by magic bytes and stored in MongoDB. SVG/HTML uploads are rejected. `/api/resume` serves the uploaded PDF, else `public/resume/Bhavesh-Malviya-Resume.pdf` if you add it.

## Concept art
`public/images/*-concept.svg` are hand-coded vector concept illustrations (not AI-generated, not screenshots) and are captioned as such. Replace them from Admin → Projects with real screenshots.

## Security notes
httpOnly + SameSite=Strict cookie (`__Host-` prefix in production), HS256 JWT bound to the password hash (changing the password logs everyone out), bcrypt cost 12, login/contact/track rate limits, mandatory same-origin `Origin` on all mutations, zod validation on every write, helmet CSP, no secrets in the bundle. Rotate `JWT_SECRET` to invalidate all sessions.

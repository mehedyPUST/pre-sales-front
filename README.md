# Pre-Sales Project Management System – Frontend

Next.js 14 (App Router) + Tailwind + Recharts. **Vercel ready**.

## Local setup

```bash
cd pspms-frontend
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm install
npm run dev
```

Open http://localhost:3000 → login.

## Vercel deploy

1. Import this folder as a Vercel project.
2. Env: `NEXT_PUBLIC_API_URL` = `https://your-backend.vercel.app/api`
3. Deploy (Framework: Next.js).

## Roles

| Role | Routes |
|------|--------|
| Boss | `/boss/dashboard` |
| Project Manager | `/manager/dashboard`, `/manager/projects`, `/manager/projects/new`, `/manager/projects/[id]` |
| Engineer | `/engineer/dashboard`, `/engineer/projects/[id]` |

## Extra logical features

- Search + status/system filters
- Engineer dropdown on project create
- Auto status transitions (In Progress / Submitted)
- Review history, win/loss actions
- Cookie + Bearer auth for split Vercel deploy
- Responsive sidebar layout

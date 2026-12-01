# Doctor Consultation

| Folder | What | Stack |
|---|---|---|
| `backend/` | Shared API | NestJS, TypeORM, PostgreSQL |
| `web/` | Public site (`/`), admin (`/admin`), doctor (`/doctor`) and patient (`/patient`) portals, each separable: [web/src/README.md](web/src/README.md) | Next.js |
| `doctor/` | Doctor and doctor-staff app | Flutter |
| `patient/` | Patient app | Flutter |
| `docs/` | Phase tracker and phase notes | Markdown |

Progress: [docs/PHASE_TRACKER.md](docs/PHASE_TRACKER.md).

## Backend
```
cd backend
cp .env.example .env     # set DB_* and JWT_SECRET
npm install
npm run migration:run    # create tables
npm run seed             # divisions, districts, specialities, first admin
npm run start:dev        # API on :3001, Swagger on /api/docs
```
Schema changes use migrations only (`npm run migration:generate -- src/database/migrations/Name`).

Tests: `npm test` (unit) and `npm run test:flows` (portal flows over HTTP, on a throwaway database that it creates and drops).

## Web
```
cd web
cp .env.example .env.local   # BACKEND_URL
npm install
npm run dev                  # http://localhost:3000, admin portal at /admin
```

# Web source layout

One Next.js app serves four portals. Each one can be moved to its own repository.

| Portal  | URL        | Routes          | Code            |
| ------- | ---------- | --------------- | --------------- |
| Company | `/company` | `app/company/`  | `apps/company/` |
| Admin   | `/admin`   | `app/admin/`    | `apps/admin/`   |
| Doctor  | `/doctor`  | `app/doctor/`   | `apps/doctor/`  |
| Patient | `/patient` | `app/patient/`  | `apps/patient/` |

Some files at the top of `app/` serve the whole app and belong to the company
website: `not-found.tsx`, `sitemap.ts`, `robots.ts`, `share.png/` and the icons.
A portal moved out needs its own not-found page and icons.

`shared/` holds what portals have in common: UI kit, form fields, API client,
session handling and formatting. It knows nothing about any portal.

## Rules

- A portal imports only its own code and `@/shared` (ESLint fails otherwise).
- Imports use `@/`, never `../` (ESLint).
- Route files stay thin: they pick up a view from the portal's `apps/` folder.
- A portal with sign-in has its own session (`createSession` in
  `shared/server/session.ts`): its own cookies, limited to its URL prefix, and
  its own `/<portal>/api` routes. `apps/admin/server/session.ts` is the example.
- `proxy.ts` only passes a request to the gate of its portal. Next allows one
  proxy per project.

Patient has no sign-in yet, so its page is a placeholder and is not protected.

## Moving a portal out

Copy these into a new Next.js project:

1. its routes under `app/`, with `app/layout.tsx`, `app/globals.css` and the icons
2. its folder under `apps/`
3. `shared/`
4. its lines in `proxy.ts`, if it has sign-in
5. the config files of `web/` (`package.json`, `next.config.ts`, `tsconfig.json` and the others)

URLs keep their prefix, so nothing inside the portal changes. Links between
portals (on the company home page) become full addresses. `shared/` is then a
copy in each repository, or a package if the copies should stay in step.

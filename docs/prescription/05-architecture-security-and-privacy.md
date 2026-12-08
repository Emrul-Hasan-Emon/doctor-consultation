# Prescription: architecture, security and privacy

How the pieces fit, and how patient information is protected.

## The pieces

```mermaid
flowchart LR
    subgraph Browser
      DP[Doctor portal]
      AP[Admin portal]
      R[Shared renderer]
    end
    N[Next.js server: cookie session and proxy]
    API[NestJS API]
    DB[(PostgreSQL)]
    F[(File storage: local disk or S3)]
    DP --> R
    AP --> R
    DP --> N
    AP --> N
    N --> API
    API --> DB
    API --> F
```

- The browser never holds the login token: the Next.js server keeps it in a protected cookie and forwards requests.
- Doctor and admin sessions are separate. One does not work for the other.
- The **same** renderer draws the editor preview, the printed page and the design screen.

| Area | Where in the code |
|---|---|
| Prescription API | `backend/src/modules/diagnosis/` |
| Medicine API | `backend/src/modules/medicine/` |
| Design API | `backend/src/modules/prescription-template/` |
| Built-in design | `backend/src/modules/prescription-template/utils/default-layout.ts` |
| Writing screens | `web/src/apps/doctor/features/prescriptions/` |
| Design screen | `web/src/apps/admin/features/prescription-template/` |
| Renderer | `web/src/shared/prescription/` |
| PDF | `backend/src/modules/shared/pdf/`, `web/src/app/print/` |

## Flow: writing and completing

```mermaid
sequenceDiagram
    participant D as Doctor
    participant W as Web
    participant A as API
    participant DB as Database
    D->>W: Write prescription
    W->>A: POST appointment/:id
    A->>DB: create draft if none
    A-->>W: prescription + current design
    loop while typing
      W->>A: PUT :id (whole draft)
      A->>DB: replace lines and medicines
    end
    D->>W: Complete, then confirm
    W->>A: PUT :id (last save)
    W->>A: POST :id/complete
    A->>DB: one transaction: visit completed, design stored, locked
    A-->>W: completed prescription
```

## Flow: how the page is drawn

1. Take the design (`template.layout`).
2. Turn the prescription into words (names, lines, medicines).
3. Build the blocks of each column and measure their height in the browser.
4. Split them into pages: a block is never cut; one that does not fit starts the next page.
5. Place the fields; repeat those marked "every page".
6. Put the pad image behind, and the "Draft, not valid" mark on drafts.

Because heights are measured in the browser, the stored PDF is drawn by a browser too, so its pages break the same way.

## Flow: the stored PDF

1. After completion (or on the first request) the API starts the server's own Chrome or Edge.
2. It opens the web page `/print/prescription`, which holds no data of its own.
3. It hands that page the prescription, waits for the fonts and pictures, and prints it.
4. The file is stored privately and its key saved on the prescription.

No patient data goes to an outside service or into an address. One PDF is made at a time on each server. A Linux server also needs Bangla fonts installed, or Bangla text will not show.

## Access control

| Protection | How |
|---|---|
| Sign-in required | Every route has a guard. A route without one would be public. |
| Role | Doctor routes accept doctor and staff; completion accepts the doctor only; admin routes accept admins. |
| Own data only | The doctor id comes from the account; every query filters on it. |
| Hidden existence | Others' records answer 404. |
| Ended access | Deactivation, password reset or removal ends sessions. Staff are re-checked on every request. |
| Strict input | Unknown fields refused; sizes limited. |
| Locked records | A completed prescription cannot be changed by any route. |
| Concurrency | The draft row is locked during changes; opening twice gives one record. |

## Files and privacy

- Signatures, pad images and prescription PDFs are private, read through links that expire after 10 minutes.
- Uploads accept only real JPG, PNG or WebP content, up to 2 MB.
- Template images are never deleted, so completed prescriptions stay complete.
- Anyone who has a link can open it until it expires. Treat copied links as sensitive.

## Audit trail

| Recorded | Where |
|---|---|
| Who created and last changed each row | the audit columns |
| Prescription completed | `audit_log` |
| Design saved or removed | `audit_log` |
| Medicine catalog changes | `audit_log` |
| Visit status changes | `appointment_status_log` |

**Not recorded:** each edit of a draft, or who **viewed** a prescription.

## Medical record behaviour to know

| Point | Effect |
|---|---|
| Completed prescriptions cannot be amended | Correct with a new visit. |
| Doctor header is read live | A later change of degree or name shows on old prescriptions. |
| Design is locked at completion | The look stays. |
| Built-in design is not versioned | If developers change it, prescriptions completed with it change too. |
| Medicine names are copied | Catalog edits do not rewrite history. |

## Before real patients use it

These are recommendations; none is done yet.

1. Serve everything over HTTPS, behind a reverse proxy.
2. Use S3 or similar for files, with only the public folders in `upload-folders.ts` open to the public.
3. Encrypted, tested database backups.
4. Decide how long records are kept, and check the applicable health-data law.
5. Consider logging who views a prescription.
6. A security review by a second person.

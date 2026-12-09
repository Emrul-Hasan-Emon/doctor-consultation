# Company website: plan

The website a visitor sees at your company's domain: who you are, what you offer and how to reach you.

State on 1 December 2026: phases **W1** to **W9** are built. The doctor app is paused at phase A1 of its [roadmap](../doctor-app/roadmap.md).

**Content and layout (9 December 2026):** FalahCare name and contact details set, AlgoTent shown as technology partner, a sans-serif type system (Inter), a split home hero, online visits added as a service and FAQ, and the About, How to book, What to bring and Pricing texts written. Privacy and Terms details are still placeholders.

**Redesign (9 December 2026):** a premium look (dark aurora heroes, glass cards, product windows, scroll-in motion, gold accents), same words and same honest claims. All routes moved under `/company`, code under `web/src/apps/company/`.

Privacy and Terms are drafts that nobody qualified has read; they say so on the page. Company details are placeholders, kept in `web/src/apps/company/content/company.ts`; all other words are in `content/` beside it: `en.ts` and `en-legal.ts`, with `bn.ts` and `bn-legal.ts` for Bangla. Change both languages together.

The website lives under `/company` (the app's own `/` redirects there): English at `/company`, Bangla under `/company/bn`, and the header switches between the same page in each. The Bangla was written by Claude and **no Bangla speaker has read it yet**. The whole document is still declared English to the browser; the website's part of each Bangla page is marked as Bangla. When the system starts keeping or sending something new, update Privacy.

The pictures on For doctors are in `web/src/apps/company/images/for-doctors/`, taken from a made-up "Dr. Sample Doctor" in the local database. Take them again after the portal's look changes.

**Search and sharing:** every page has its own title and description, names its other language and shows one preview picture (in English). There is a site map at `/sitemap.xml` and a new browser icon. Until the server has `SITE_URL` (the website's address, set **both when building and when running**), `/robots.txt` tells search engines to read nothing. Set it only at go-live, once no placeholder is left. A preview in a real chat app can be tried only after the site is online.

**Quality (W9),** checked in headless Chrome on every page in both languages: text contrast, link and button names, heading order, tap sizes, keyboard order and visible focus, links, widths from 320px up. On an emulated slow phone connection the main content showed in under 1.7 s with no layout jumps. **Not tried:** a real phone, Safari, Firefox, or a screen reader.

## Where we started

Before W1 the home page was one screen: a title, one sentence and two cards, "For patients" and "For doctors". There was no about, services or contact page, and nothing prepared for search engines.

The "For patients" card said patients can find a doctor and book. **They cannot yet.** W1 removed that claim; the site must not promise it until it is built.

## Goal

A visitor can, within a minute, understand what you do, trust that you are a real company, and contact you.

| Visitor | Wants to know | We want them to |
|---|---|---|
| Doctor or clinic | What the system does for their practice | Ask for a demo |
| Patient | How to see a doctor through you | Call or visit |
| Partner, hospital | Who you are | Contact you |

## What we can honestly say today

| Service | Can the site offer it now? |
|---|---|
| Chamber, hospital and online appointment schedules | Yes |
| Booking and rescheduling by your team or the doctor's staff | Yes |
| Patient records for each doctor | Yes |
| Digital prescriptions on the doctor's own design, with PDF | Yes |
| Assistant accounts for doctors | Yes |
| English and Bangla | Partly: the portals are mostly English |
| Patients booking online themselves | **No.** Not built |
| Audio and video calls for online appointments, with a call log | Yes (built 9 December 2026; shown on the site, not yet tried end to end on real devices) |
| SMS reminders, online payment | **No** |
| Mobile apps | **No.** In progress |

Unbuilt things may appear as "coming soon" only if you want that. I recommend leaving them out.

## Pages

| Page | Contents |
|---|---|
| Home (`/`) | What you do in one line, the two audiences, main services, how it works, why trust you, contact button |
| For doctors (`/for-doctors`) | Each feature with a real screenshot using made-up data; "Request a demo" |
| For patients (`/for-patients`) | How to get an appointment today: phone, visit, what to bring |
| Services (`/services`) | Every service, plainly described |
| About (`/about`) | Company, mission, people |
| Contact (`/contact`) | Phone, email, address, map link, hours |
| Questions (`/faq`) | Common questions from doctors and patients |
| Privacy, Terms | Required before you collect anything |
| Not found | A helpful page for wrong addresses |

Sign-in for doctors stays a small link at the top. The admin sign-in is **not** linked from the public site.

## How it will be built

- In the existing web app, under `src/apps/company/` and `app/company/`, following [the web layout rules](../../web/src/README.md).
- The same teal colours and fonts as the portals, so it feels like one product.
- All words kept in one place per language, so you can change them without touching layout.
- Pages built ahead of time (static), so they load fast and work even if the server is down.
- No new packages are expected. If one is needed, I ask first.
- Only your own photos, or ones you have the right to use. No invented doctors, patient counts, reviews or partner logos.

## Phases

Each phase is small and you check it before the next.

| Phase | Build | You check | Done when |
|---|---|---|---|
| **W1** ✅ | Frame of the site: header, menu (also on phones), footer, colours, shared sections | Open on phone and computer | Every page can use it |
| **W2** ✅ | Home page, with placeholder words clearly marked | Read it as a stranger would | The message is clear in a minute |
| **W3** ✅ | For doctors, with screenshots from made-up data | Compare each claim with the product | No claim is untrue |
| **W4** ✅ | For patients and Services | Same check | Nothing unbuilt is promised |
| **W5** ✅ | About, Contact, Questions | Your details are right | Call and email links work |
| **W6** ✅ | Privacy, Terms, Not found | Someone qualified reads the legal text | Linked from every page |
| **W7** ✅ | Bangla version with a language switch | A Bangla speaker reads it | Both languages complete |
| **W8** ✅ | Search and sharing: titles, descriptions, preview image, site map, icon | Share a link in a chat | It shows a proper preview |
| **W9** ✅ | Quality: phone sizes, keyboard use, contrast, speed, broken links | A walk through every page | No faults left |
| **W10** | Go live: hosting, your domain, HTTPS | Open your domain from a phone | The site is public and secure |

### Later, only if you want them

| Phase | Build | Needs first |
|---|---|---|
| **W11** | A "Request a demo" form that you receive | A place to send it, spam protection, privacy text |
| **W12** | Public list of doctors and their chambers | Each doctor's agreement; new public server routes that show nothing private |
| **W13** | Patients book online | Patient sign-in by SMS code (phase 9 work) |

Until W11, "Request a demo" is a phone and email link: nothing to store, nothing to secure.

## Going live

1. **Buy the domain** in your company's name, with your own email, and turn on two-step sign-in. I cannot buy it or enter payment details.
2. **Choose hosting.** Two ways:
   - *Website first (recommended):* put only the public pages online. The portals and patient data stay private until the server is ready for real use.
   - *Everything together:* website, portals, server and database. This needs backups, security review and monitoring first (phase 10).
3. **Point the domain** to the host and turn on HTTPS.
4. Later, a good shape is `yourdomain.com` for the website and `app.yourdomain.com` for the portals.

With "website first", the portal addresses must be switched off or hidden on the public server. This is part of W10.

## What I need from you

| Needed | For |
|---|---|
| Company name, as it should appear | W1 |
| Logo, if you have one (otherwise the current icon and the name) | W1 |
| The services you really want to sell, and to whom | W2 |
| One or two sentences about the company | W2, W5 |
| Phone, email, address, opening hours, social pages | W5 |
| Photos you own | W2 to W5 |
| Legal review of Privacy and Terms | W6 |
| Domain name and who will pay for hosting | W10 |

W1 can start with only the company name. Missing words are shown as clearly marked placeholders, and the site must not go live while any remain.

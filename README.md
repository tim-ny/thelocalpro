# TheLocalPro

**Find verified local pros. Get clear quotes. Book with confidence.**

TheLocalPro is a local-services marketplace SaaS. Homeowners can create customer accounts, log in, verify contact details + access a responsive customer dashboard. Landing, public, legal, help + marketplace discovery pages are in place. Reference product features in [`reference.md`](./reference.md) are being built incrementally.

> **Phase:** Apple-style responsive PWA + customer auth + verification + scalable dashboard foundation.  
> **Not yet live:** service-provider registration, social OAuth, payments, real matching + job execution, actual message threads + reviews, saved pros persistence. Pricing + testimonials on landing are clearly marked illustrative.

## Tech stack

- **Nuxt 4** + **Vue 3** + **Nitro** + **TypeScript**
- **Nuxt UI v4** + **Tailwind CSS v4**
- `@nuxt/image`, `@nuxt/fonts`, `@nuxt/eslint`, `@iconify-json/lucide`, `@iconify-json/simple-icons`
- **nuxt-auth-utils:** sealed + encrypted session cookies, `httpOnly`, `sameSite`, `secure`, session regeneration, **scrypt password hashing + verification**, transparent rehash
- **Drizzle ORM** + **PostgreSQL** + `postgres`; `drizzle-kit` generated migrations
- **Zod** server + form validation
- **`@vite-pwa/nuxt` / Workbox:** installable PWA, standalone manifest, app icons, iOS + PWA splash, shortcuts, auto-update, responsive + safe-area layout, offline fallback, offline-ready + update UI, public caches + image caches
- **Vitest** unit tests; **ESLint**; **Playwright + axe** checks

## Run locally

### Requirements
- Node.js **≥22.12** (tested Node 26)
- PostgreSQL
- npm

### Setup
```bash
npm install

# create .env only if it doesn't already exist
test -f .env || cp .env.example .env

createdb localpro
# Edit DATABASE_URL + NUXT_APP_SECRET + NUXT_PUBLIC_SITE_URL in .env
# Generate NUXT_APP_SECRET with: openssl rand -base64 32

npm run db:migrate
npm run dev
```

Open `http://localhost:3000`. Register at `/register`; log in at `/login`; dashboard at `/active-jobs`.

### Environment

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection URL |
| `NUXT_APP_SECRET` | Production | Secret for sealed sessions + verification hashing; random 32+ bytes |
| `NUXT_PUBLIC_SITE_URL` | No | Canonical site + verification links + trusted origin; default `http://localhost:3000` |
| `NUXT_DATABASE_URL` | No | Nuxt runtime override for `DATABASE_URL` |
| `DATABASE_POOL_MAX` | No | Pool maximum, default `10` |
| `MAIL_PROVIDER` | No | `console` local / `resend`; production defaults `resend` |
| `RESEND_API_KEY`, `MAIL_FROM` | For Resend | Email verification delivery |
| `SMS_PROVIDER` | No | `console` local / `twilio`; production defaults `twilio` |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER` | For Twilio | SMS verification delivery |
| `TRUSTED_ORIGINS` | No | Additional comma-separated allowed POST origins |

Local `MAIL_PROVIDER=console` + `SMS_PROVIDER=console` can print verification material in **development only**; verification isn’t delivered externally. Production verification requires a configured mail + SMS provider. Secrets stay server-side.

## Customer registration + login

### Registration `POST /api/auth/register`
Customer only. Server-validated fields:
- First name + last name
- Email (trimmed + lowercased + unique + verified required before `emailVerifiedAt`)
- Password: 8–128 characters + confirmation match; scrypt `passwordHash`, never returned
- **Phone: required + verification challenge**; `phoneVerifiedAt` set only after OTP verification
- Optional location
- Required Terms + Privacy acceptance timestamp
- Optional marketing preference

Email verification:
1. Cryptographically random one-time token; only SHA-256 hash stored; 24-hour expiry; old unconsumed tokens invalidated.
2. Verification link `/verify-email?token=…`.
3. `POST /api/auth/verify-email` atomically consumes token + sets `emailVerifiedAt`.
4. `POST /api/auth/email/resend` sends a new verification link.

Phone verification:
1. Six-digit cryptographic OTP; HMAC-SHA-256 hash; 10-minute expiry; max 5 incorrect attempts; old unconsumed challenges invalidated.
2. `POST /api/auth/phone/send-code`
3. `POST /api/auth/phone/verify` `{ code }`, atomically consumes matching challenge + sets `phoneVerifiedAt`.

### Login `POST /api/auth/login`
- Customers + existing service-provider accounts share `/login`.
- Email normalization + validation; generic invalid-credentials response; dummy verification work for unknown users; no account-role requirement in current customer phase.
- `remember` chooses session duration; `accountType` is collected in UI but service-provider app permissions aren’t implemented.
- `replaceUserSession` regenerates session + clears previous data.
- Failed attempts aren’t revealed; per-identity + IP attempts are rate-limited in shared PostgreSQL.
- Logout `DELETE /api/_auth/session`; UI logout + route protection.
- `middleware/auth` protects `/active-jobs`, `/quoted-jobs`, `/in-progress-jobs`, `/inbox`, `/settings`, `/saved`, + redirects to login with safe local `redirectTo`; login only allows same-origin relative redirects.

### Registration + login pages
Reusable `AuthShell`, `PasswordInput`, `SocialAuthButtons`; social buttons are **not connected**. No password reset page yet. Phone + email verification panels are on dashboard/profile. Service-provider registration is separate future work.

## Customer workspace

**Standalone routes** (no `/dashboard`):
- `/active-jobs`
- `/quoted-jobs`
- `/in-progress-jobs`
- `/inbox`
- `/settings`

**Every settings submenu has its own URL** under `/settings/<section>`:
- `/settings/profile`
- `/settings/contact`
- `/settings/notifications`
- `/settings/security`
- `/settings/appearance`
- `/settings/job-preferences`
- `/settings/privacy`
- `/settings/help`
- `/settings/support`
- `/settings/accessibility`

**Shared responsive shell:** slim profile `UCard`; customer name + details + **Post a job** left; **customer profile picture right**; subtle dot + wave SVG patterns in right-side background. No separate generated texture.  
**Horizontal tabs:** Active jobs · Quoted jobs · In progress · **Inbox** · Settings. **Inbox** opens `/inbox`.  
**Mobile + tablet + desktop:** scrollable horizontal tabs + responsive content + safe areas + comfortable touch targets. No separate mobile bottom navbar.

**Inbox:** on opening, **left chat list + right conversation**; verified pros who’ve quoted + latest previews + unread numeric badges + replies + read tracking. Mobile shows list/thread + back.  
**Settings:** vertical grouped navigation + section content, grouped **Personal · Jobs · Account · Notifications · Support**.  
- Personal: Profile · Contact details · Appearance
- Jobs: Job preferences
- Account: Security · Privacy
- Notifications: Notifications
- Support: Help · Support · Accessibility

**Contact verification** appears only in `/post-job`, shown when a customer wants to post + contacts aren’t verified; it isn’t permanently shown on dashboard.  
**Not built:** preference persistence + editing + PWA install shortcut + account deletion + password reset.

### `GET /api/dashboard`
Authenticated customer response:
```ts
{
  profile, activeJobs, quotedJobs, inProgressJobs, recentMessages,
  stats: { active, quoted, inProgress, unreadMessages }
}
```
**Query strategy:**
- Drizzle typed queries; no string interpolation; explicit selected columns
- Concurrent independent `Promise.all`
- Relevant statuses filtered in SQL + `ORDER BY updated_at DESC`
- Result caps (50 jobs / 10 recent messages) + unread count
- No full-table scans in application code

**Job + message scaling foundation** (schema + indexes; full execution pending):
- `jobs(customer_id,status,created_at)`, `jobs(customer_id,updated_at)`, `jobs(status,created_at)`, `jobs(category_slug,status)`
- `messages(recipient_id,read_at,created_at)`, `messages(recipient_id,created_at)`, `messages(sender_id,created_at)`, `messages(job_id,created_at)`
- `quotes(job_id,pro_id)` unique; `quotes(job_id,status,created_at)`; `quotes(pro_id,created_at)`
- `users(role,created_at)`, verified timestamps + FKs + `onDelete` rules + `withTimezone` + `$onUpdate`

## Security + scalability

- **Passwords:** scrypt, not plaintext; no `passwordHash` returned; `passwordNeedsReHash`.
- **Tokens:** random, hashed, expiry, one-time consumption; OTP HMAC; no verification secrets in client bundles.
- **Sessions:** secure sealed cookies; session cookie `httpOnly` + `sameSite=lax` + `secure`; no sensitive session data in PWA cache.
- **Input:** server revalidation; max lengths; SQL injection protection; safe server error responses + server-only diagnostics.
- **Rate limiting:** shared PostgreSQL `auth_rate_limits`, atomic `INSERT … ON CONFLICT`, keyed by SHA-256 + scope, expiring windows. Registration, login, email, phone + verification attempts. Use appropriate shared infrastructure + edge protection in production.
- **CSRF + headers:** `Origin` checks for POST `/api/auth/*`, trusted origins, `SameSite`, `no-store`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`.
- **Privacy:** private workspace + auth + API responses aren’t cached; no verification + session data logged in app; keep sensitive fields out of URLs except one-time verification token + analytics scrubbing in production.
- **Operations:** pool reuse + connection limits + graceful shutdown; `/api/health`, `/api/health/db`; migration checks; backups + retention + observability still required for production.

## PWA

- `TheLocalPro`, `TheLocalPro`, standalone + responsive, `any` orientation
- App icons + maskable + `apple-touch-icon`; dark/light + responsive viewport + `viewport-fit=cover`
- `apple-mobile-web-app-*`; iOS launch image + generated PWA splash; in-app splash
- `start_url=/active-jobs`; shortcuts; offline `/offline.html`; auto-update + install + refresh + offline-ready UI
- Precache app shell + versioned JS/CSS + public assets + icons + splash
- Cache `/_ipx`, Unsplash + brand images; **`CacheFirst` with expiry + entry limits**
- Cache public page navigation `NetworkFirst`; **exclude `/api`, `/active-jobs`, `/inbox`, `/saved`, auth + verification**; no private account data cached
- `routeRules` disable `/api/auth`, `/api/dashboard`, `/active-jobs`; **explicitly don’t cache** payments + messages when added

## Public pages + content

**Pages:** `/`, `/find-pros`, `/post-job`, `/categories`, `/categories/[slug]`, `/for-pros`, `/saved`, `/support`, `/help`, `/contact`, `/about`, `/blog`, `/careers`, `/community`, `/inspiration`, `/press`, `/privacy`, `/terms`, `/cookies`, `/accessibility`, `/insurance-disclosures`, `/login`, `/register`, `/verify-email`, `/active-jobs`.  
Unknown `/categories/[slug]` returns 404. Content-bearing placeholders clearly identify sample + in-development status; no invented traction, testimonials + legal claims. Unsplash stock images are labeled. Final legal copy needs qualified review; contact/domain/social + provider details need replacement.

## Scripts

```bash
npm run dev
npm run build
npm run preview
npm run lint
npm run lint:fix
npm run typecheck
npm test
npm run test:watch
npm run test:a11y
npm run db:generate
npm run db:migrate
npm run db:check
npm run db:push     # development only
npm run db:studio
```

A11y requires running server + Chromium (`npx playwright install chromium`):
```bash
TARGET=http://localhost:3000 npm run test:a11y
PAGES=/,/login,/active-jobs npm run test:a11y   # dashboard needs a session
```

## Project structure

```text
app/
  app.vue
  app.config.ts
  assets/css/main.css
  components/{auth,dashboard,landing}/
  components/AppHeader.vue / AppFooter.vue / AppSplash.vue / PwaInstallButton.vue
  components/ContentPage.vue / LegalPage.vue
  data/landing.ts
  layouts/{default,auth,dashboard}.vue
  middleware/auth.ts
  pages/...
  utils/unsplash.ts
server/
  api/auth/{register,login,verify-email}.post.ts
  api/auth/email/resend.post.ts
  api/auth/phone/{send-code,verify}.post.ts
  api/auth/... + api/dashboard.get.ts + api/health/
  db/schema.ts + db/index.ts + db/migrations/
  middleware/auth-origin.ts + security-headers.ts
  plugins/db.ts
  utils/{mail,sms,verification,rate-limit}.ts
shared/schemas/auth.ts + shared/types/
tests/unit/
scripts/check-landing-a11y.mjs
public/icons/ + public/splash/ + public/offline.html
drizzle.config.ts
nuxt.config.ts
```

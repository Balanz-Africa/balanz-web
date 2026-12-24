# Balanz landing page — PRD

Mode: site (marketing landing page at `/`). Built with the `frontend-unslop` skill.

## Idea

Balanz shows all your money in one app. Link your Nigerian bank accounts (read-only,
through Mono) and see every balance and transaction together, with one total. On top
of that, a Balanz wallet you fund from your bank, send to other Balanz users, spend on
data and airtime for any network, set aside in savings goals, and withdraw back to
your bank. Insights (where your money goes) is coming soon. The first pilot is
students.

Message order everywhere: 1) see all your money in one place, 2) move and use it with
the Balanz wallet, 3) everyday extras (data/airtime, savings), 4) Insights, marked
"coming soon".

## Audience

- Nigerian university students and young workers, mostly on Android phones, often on
  mobile data.
- Their money is spread across more than one bank app, a wallet app and USSD codes,
  so they rarely know their real total. They top up data several times a month and
  keep "savings" in the same account they spend from.
- They are wary of new money apps. Trust comes from plain facts (PIN, lockout, bank
  withdrawal), not from big claims.

## Must-haves

- Lead with "all your money in one app": linked bank accounts, one total, synced
  transactions. Then the wallet (fund, send to Balanz users, withdraw to a Nigerian
  bank), data and airtime (MTN, Airtel, Glo, 9mobile) and savings goals.
- Insights appears only with a "Coming soon" label until it ships.
- Linked banks are read-only; say so (Balanz can't move money out of them).
- Two ways in: download the app (`/download`) and use it on the web (`/signin`).
- Security facts the app actually has: transaction PIN on every payment, PIN locks
  for 30 minutes after too many wrong attempts, fingerprint/face unlock, email-verified
  accounts.
- Fees: 3 free bank withdrawals a day, then ₦10 each; everything else free (`copy/fees.md`).
- FAQ answering what it does, which banks can be linked, whether Balanz can move money
  from linked banks, how the wallet is protected, how to get money out, how to delete
  an account.
- Footer links to Privacy, Terms and Delete your account (Play Store requirement).
- Header anchors that still work from `/privacy`, `/terms`, `/delete-account`,
  `/download` (root-relative `/#section` links).

## Nice-to-haves

- Real testimonials or partner logos after the pilot (no trust section until then).
- Referral mention once the ₦200 referrer credit is seeded and live.

## Functional requirements

- Hero primary button → `/download`; secondary → `/signin` (web app).
- CTA band button → `/download`.
- FAQ is native `<details>`: keyboard accessible, first item open.
- Mobile menu toggles open/closed and closes when a link is used.
- `/design-system` route shows the tokens and components the page is built from.

## Non-functional requirements

- No invented stats, ratings, user counts, testimonials or logos.
- Body text contrast ≥ 4.5:1, large text ≥ 3:1 (checked, see `design.md`).
- Visible keyboard focus on every interactive element.
- `prefers-reduced-motion` turns off the reveal/pulse animations.
- No new runtime dependencies; icons are local SVG.
- `npm run build` (tsc + vite) passes.

## Colour suggestions

Reuse the existing Balanz sky scale from `src/index.css` (mirrors the mobile app):

| Role | Hex |
|---|---|
| Brand (fills, accents, illustration) | `#0EA5E9` |
| Brand strong (primary button, links) | `#0369A1` |
| Brand soft (tints, grid lines) | `#E0F2FE` / `#BAE6FD` |
| Foreground | `#0F172A` |
| Muted foreground | `#64748B` |
| Background / muted surface | `#FFFFFF` / `#F6FAFD` |
| Border | `#E2E8F0` |

## Design direction

- Tone: calm, plain-spoken, a little warm. Talks like a friend who is good with money,
  not a bank.
- Corners: fully rounded (pill buttons and chips, large-radius panels). Icons use round
  caps and joins to match.
- Three adjectives: **calm, honest, light**.
- Light page with one soft sky glow, a faint grid, and the phone as the one loud object.

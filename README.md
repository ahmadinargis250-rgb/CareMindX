# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
# CareMindX

## Local development

Install dependencies and make sure MongoDB is running locally on `127.0.0.1:27017`.
Copy `.env.example` to `.env` if you do not already have a `.env` file. Keep `.env`
private; it contains local configuration and must not be committed.

Create the first administrator in a terminal. Password input is masked with asterisks;
the password itself is never displayed:

```powershell
npm run auth:create-admin -- admin@example.com
```

Run the app with one command. It starts the AI API, authentication API, and Vite
together:

```powershell
npm run dev
```

If Vite is already running in another terminal, do not start a second Vite
process; run `npm run auth` in a separate terminal instead.

The authentication API listens on port `4000` and stores accounts and sessions in
the MongoDB database configured by `MONGODB_URI`. The AI API listens on port
`4310` and requires a valid `ANTHROPIC_API_KEY` in `.env` to generate replies.
Password recovery, email verification, and psychologist applications require
`SMTP_URL`, `SMTP_FROM`, and `APP_URL` to be configured in `.env`. Use a private
SMTP URL with credentials only in `.env`; do not commit it. The mail server sends
one-hour reset and verification links to the configured `APP_URL`. `SMTP_URL`
uses Nodemailer’s SMTP URL format (for example, `smtps://user:password@smtp.example.com:465`).
The frontend uses `VITE_AI_API_BASE` (default `/api/ai`) for the AI API endpoint;
this is a public URL path, never a secret or API key. The Vite development server
proxies API requests to these services. Do not run
`npm run auth` or `npm run server` separately while `npm run dev` is running.
Use the local setup command to bootstrap the first administrator. Authenticated
administrators can create additional patient/admin accounts in the dashboard.
Public patient registration is enabled; psychologist applications are submitted
through the professional registration page and require email verification and
admin review before the account can sign in.

## Admin dashboard

Sign in with an administrator account and open `/admin/dashboard`. The admin
console currently reads live user and psychologist-application data from MongoDB,
with registration trends, searchable/paginated user management, account
activation and role controls, psychologist review, and administrator activity
logs. New psychologist applications are stored with an inactive account and are
enabled only after approval.

The authentication service creates the `auditLogs` collection indexes on
startup; no SQL migration is used by this MongoDB project. Appointments,
payments, persisted AI conversations, reviews, notifications, and editable CMS
content do not yet have database/API support. Their admin sections are marked as
requiring backend integration rather than displaying fabricated statistics.

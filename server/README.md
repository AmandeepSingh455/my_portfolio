# Portfolio backend — contact form email

Express + Nodemailer. Sends every contact form message to `deepamann455@gmail.com`
via Gmail SMTP, with the visitor's address as Reply-To.

## 1. Create a Gmail App Password

App Passwords require 2-Step Verification on the Google account.

1. Go to https://myaccount.google.com/security and turn on **2-Step Verification**.
2. Go to https://myaccount.google.com/apppasswords
3. Enter a name like `Portfolio Contact Form` and click **Create**.
4. Copy the 16-character password Google shows (spaces are fine). You only see it once.

Use this App Password — never your normal Gmail password.

## 2. Configure environment variables

```bash
cp .env.example .env      # Windows: copy .env.example .env
```

Fill in `server/.env`:

| Variable | Required | Value |
| --- | --- | --- |
| `SMTP_USER` | yes | Gmail address that sends the emails |
| `SMTP_PASS` | yes | The 16-character Google App Password |
| `CONTACT_EMAIL` | yes | Destination inbox Gmail address where messages are delivered |
| `PORT` | no | `5000` (default) |
| `CLIENT_ORIGIN` | production | Frontend URL(s), comma-separated, e.g. `https://amandeep.dev` |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` | no | `smtp.gmail.com` / `465` / `true` (defaults) |
| `SERVE_CLIENT` | no | `true` to serve the built frontend from this server |
| `TRUST_PROXY` | hosting | `1` on Render, Railway, Nginx etc. so rate limiting sees real IPs |

`server/.env` is git-ignored. Never commit it or put these values in frontend code.

## 3. Run

From the project root:

```bash
npm install            # frontend
npm run server:install # backend
```

Then two terminals:

```bash
npm run server   # API on http://localhost:5000
npm run dev      # site on http://localhost:5173 (proxies /api to the server)
```

On start the server logs `[mail] SMTP login OK` if your credentials work.

## 4. Test

```bash
cd server && npm test                       # validation + email template tests
curl http://localhost:5000/api/health       # → {"ok":true}
```

Then submit the form on the site and check your inbox (and Spam, the first time).

## Protection built in

- Server-side validation and sanitizing (length limits, email format, control characters removed, HTML escaped in the email)
- Rate limit: 5 messages per 15 minutes per IP
- Honeypot field + minimum fill time to catch bots
- 10 KB request size limit
- CORS limited to `CLIENT_ORIGIN`
- SMTP errors logged on the server only, never sent to the browser

<<<<<<< HEAD
# Jack — 3D Creator Portfolio

React + Vite (JavaScript/JSX), Tailwind CSS, Framer Motion.

## Run

```bash
npm install
npm run dev
```

Build for production: `npm run build` (output in `dist/`).

## Contact form (backend)

The Contact form sends real emails through the Express + Nodemailer backend in `server/`.
Setup (Gmail App Password, environment variables, running both together): see **server/README.md**.

Quick start:

```bash
npm install && npm run server:install
cp server/.env.example server/.env   # then fill in SMTP_PASS
npm run server   # terminal 1 — API on :5000
npm run dev      # terminal 2 — site on :5173
```

## Using it as the client of a MERN app

Drop this folder in as `client/`. In development, proxy API calls to your Express server by adding to `vite.config.js`:

```js
server: { proxy: { '/api': 'http://localhost:5000' } }
```

In production, have Express serve `client/dist` as static files.

## Your details

- **Name, resume path, social links:** `src/data/profile.js` (GitHub/LinkedIn/WhatsApp links are placeholders — fill them in)
- **Hero video:** add `public/videos/hero-background.mp4` (optional `hero-poster.jpg`)
- **Resume:** replace `public/resume/Amandeep_Singh_Resume.pdf` with your real one

## Structure

```
src/
  components/  Navbar, FadeIn, Magnet, AnimatedText, ContactButton, LiveProjectButton
  data/        profile.js (details + nav), skills.js (tech stack), about.js, experience.js (internships, hackathons, certificates)
  hooks/       useActiveSection
  utils/       scroll helpers
  sections/    Hero, Skills, About (+ Education), Services, Projects, Experience, Contact
  App.jsx      section order
  index.css    global reset, Kanit font, .hero-heading gradient
```
=======
# my_portfolio
Personal portfolio website built with React, Vite and Tailwind CSS, showcasing my skills, experience, projects and services.
>>>>>>> 4608afa34332a454a03aecc978ca7bf396c890af

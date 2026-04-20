# Freelancer Toolkit

A web app bundling 5 AI-powered tools for freelancers behind Firebase Auth with a shared profile.

## Tools

1. **Proposal Writer** — paste a job post, get a personalized Upwork/Freelance proposal.
2. **Cold Email Personalizer** — describe a prospect, get a sendable cold email (via EmailJS).
3. **CV vs Job Matcher** — match % + highlights + gaps + interview tips.
4. **n8n Workflow Generator** — describe an automation, get importable n8n JSON.
5. **Meeting Notes Summarizer** — summary + action items + follow-up email.

## Stack

React (Vite) • Tailwind CSS • React Router v6 • Firebase Auth + Firestore • Netlify Functions (OpenRouter proxy) • EmailJS • Cloudinary (unsigned uploads) • `pdfjs-dist` for CV extraction.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in values.
   - Client Firebase config is public-safe.
   - `OPENROUTER_API_KEY` is server-only — loaded by `netlify dev` for the function.
   - Create an **unsigned** Cloudinary upload preset, paste the name in `VITE_CLOUDINARY_UPLOAD_PRESET`.
   - Create EmailJS service + two templates (`cold`, `followup`) with variables `to_email`, `subject`, `message`, `from_name`; paste IDs.
3. Deploy Firestore rules: `firebase deploy --only firestore:rules` (or paste from `firestore.rules` into the Firebase console).
4. `npm run netlify:dev` — runs Vite + the AI function at `http://localhost:8888`.

## Deploy (Netlify)

```
netlify init
netlify env:import .env.local     # or add each var in the Netlify UI
netlify deploy --prod
```

`OPENROUTER_API_KEY` and `FIREBASE_ADMIN_SDK` must be set as Netlify env vars (site settings → environment), NOT shipped in the client.

## Folder structure

- `src/` — React app
  - `pages/` — routes (Login, Signup, Dashboard, Profile, `tools/`)
  - `components/` — layout + shared UI (`ToolShell`, `CopyButton`, `Spinner`)
  - `services/` — `ai.js` (proxy client), `email.js`, `profile.js`, `cloudinary.js`, `pdf.js`
  - `context/AuthContext.jsx` — user + profile
- `netlify/functions/ai.js` — single OpenRouter proxy, dispatches on `tool` to prompt templates in `prompts/`
- `firestore.rules` — users can only read/write their own doc

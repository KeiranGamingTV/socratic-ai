# Maieutic

A Socratic AI tutor that won't hand out answers. Students paste an assignment, show their own first attempt, and then the tutor asks guiding questions, points out missing counterarguments and gaps, and lets them work out the next step themselves.

## Features

- **Effort gate:** the tutor unlocks only after a real attempt (thesis + draft, work + guess, hypothesis + reasoning, or claim + evidence, depending on the subject). Word minimums are checked in the browser and on the server, and Claude checks that the attempt is genuine.
- **Socratic tutor:** streams replies, never gives final answers, uses a hint ladder, redirects gently and then firmly when pushed for answers, and confirms when the student gets it.
- **Rubrics:** a separate rubric for each subject and task type.
- **Progress:** checkpoints, hint level, a "you figured it out" moment, and an end-of-session summary.
- **Paste flagging:** pasted drafts and messages are flagged and the tutor asks for an explanation in the student's own words.
- Light/dark mode, phone and desktop layouts, and session history stored in the browser.

## Stack

Next.js (App Router) for the website and backend, Claude (`claude-sonnet-5-5`) through the Anthropic SDK for the AI chatbot, and Upstash Redis for rate limiting (falls back to an in-memory limit).

## Run locally

```bash
npm install
cp .env.example .env.local   # add your ANTHROPIC_API_KEY
npm run dev
```

## Deploy on Vercel

1. Import the repository in Vercel.
2. Add `ANTHROPIC_API_KEY` under Project Settings → Environment Variables.
3. Optional but recommended: add Upstash Redis from the Vercel Marketplace (Storage tab). Its `KV_REST_API_URL` / `KV_REST_API_TOKEN` variables are picked up automatically. `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` also work.
4. Deploy.

The rate limit is 30 requests per 10 minutes per IP address.
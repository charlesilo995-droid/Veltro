# Veltro — AI Phone Brain

Mobile-first installable web app and Cloudflare Pages Functions backend.

## Features
- Responsive mobile dashboard and navigation
- AI chat endpoint compatible with OpenAI-style chat completions
- Browser speech-to-text where supported
- Local-first notes and daily planner
- Android-friendly dialer, SMS, email, maps and calendar shortcuts
- PWA manifest and offline shell caching
- Privacy and device-permission explanations

## Cloudflare Pages deployment
Connect this GitHub repository to Cloudflare Pages. Choose the **None** framework preset, leave the build command empty, and set the build output directory to the repository root (/). The functions folder is deployed as Pages Functions.

## Enable live AI
In Cloudflare Pages project settings, add these variables:
- AI_API_KEY (secret): provider API key
- AI_API_URL (optional): OpenAI-compatible chat completions endpoint
- AI_MODEL (optional): model name; defaults to gpt-4o-mini

Never place provider keys in frontend code or commit them to GitHub. Without a key, the planner, notes and supported phone shortcuts still work.

## Device-control boundary
A PWA cannot silently inspect notifications, change protected Android settings, or control arbitrary apps. Deeper device integrations require a native Android app and explicit user permissions.

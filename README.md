# STUDIO AI — creative studio (v4)

A mobile-first Arabic/English web app/PWA with prompt building, social-design canvas, local photo filters, storyboard planning and a local library.

## Current capabilities
- Prompt builder and copy/save prompt tools.
- Social post and thumbnail canvas with PNG export.
- Local photo filters and edited-photo export.
- Storyboard planner and device-local library.
- Installable PWA shell with offline caching for the app interface.
- Server-side Gemini image route, gated OFF by default.
- Server-side Gemini Omni video route using the Interactions API response shape, gated OFF by default.

## Important: AI features and costs
AI generation is disabled by default. The public AI routes are not suitable for paid public traffic until you add real user authentication, per-user quotas and spend controls; IP rate limits alone are not enough. The Gemini 3.1 Flash Image pricing page lists no free tier for standard image generation. Video generation is also a paid/limited provider capability and model access may vary by project. A responsible account owner must check the current provider prices, region, quotas and model access before enabling either feature. Do not enable billing or add a payment method without that owner's approval.

The video implementation uses the official Gemini Omni Flash 1.1 EAP REST format. EAP availability is not guaranteed for every project. If your project cannot access the model, keep the video feature disabled; do not assume Veo 3.1 is available in the Gemini Developer API.

## Run locally
Requires Node.js 20+.

```bash
npm ci
cp .env.example .env
npm start
```

Open `http://localhost:3000`. Health check: `http://localhost:3000/api/health`.

## Optional AI setup (adult account owner only)
1. Check current provider pricing, model access, terms, regional availability and quotas.
2. Store the API key only as a server-side environment secret. Never put it in `index.html`, the Android package or a public ZIP.
3. Set `ENABLE_PAID_AI=true` to enable the image route.
4. Set `ENABLE_AI_VIDEO=true` only if the configured video model is available and the owner accepts its costs.
5. Set `GEMINI_IMAGE_MODEL` and `GEMINI_VIDEO_MODEL` only to model IDs confirmed for the project.
6. Test with a small request and set provider-side spend limits before public traffic.

## Deployment
A starter Render blueprint is included in `render.yaml`. An account owner must create/connect the hosting account, review the plan and deploy manually. Add the secret `GEMINI_API_KEY` only in the host's secret/environment settings. The blueprint leaves paid AI disabled.

## Android packaging
`capacitor.config.json` is a starting point, not a native Android project. Android Studio, a compatible Capacitor toolchain, Android SDK 36, a release signing key and a physical-device test are still required to produce a signed AAB. The release checklist explains the remaining steps. Never commit the signing key or passwords.

## Legal and store preparation
`privacy.html` and `terms.html` are templates, not final legal advice. Replace every placeholder, publish the privacy policy on a stable HTTPS URL, and complete the store's age/content/data-safety declarations based on the exact final build. The publisher must be an eligible account holder.

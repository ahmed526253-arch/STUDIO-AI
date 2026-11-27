# STUDIO AI — creative studio

A mobile-first Arabic/English creative studio with a prompt builder, AI image generation, social-design canvas, local photo filters, storyboard planner and a device-local library.

## Features
- Arabic/English interface.
- Prompt builder and copy/save prompt tools.
- AI image generation through Cloudflare Workers AI using `@cf/black-forest-labs/flux-1-schnell`.
- Social post and thumbnail canvas with PNG export.
- Local photo filters and edited-photo export.
- Storyboard planner and local library.
- Installable PWA shell with offline caching for the app interface.

## Free usage and billing safety
Cloudflare documents a free allocation of 10,000 Workers AI Neurons per day on the Workers Free plan. Usage above the allocation fails on the Free plan; do not upgrade to a paid plan or add a payment method if you want to keep this project free. The allowance is shared according to Cloudflare account usage and can change under provider terms. Image output and capacity are not guaranteed. See the official [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) and [FLUX.1 schnell model documentation](https://developers.cloudflare.com/workers-ai/models/flux-1-schnell/).

The app includes a best-effort per-isolate request limit. It is not a complete public-abuse prevention system. Before inviting large public traffic, an adult account owner should configure Cloudflare's platform-level rate limiting and monitor usage. Do not switch the Cloudflare account to a paid plan for this project.

## Cloudflare deployment
This project is configured as a Cloudflare Worker with static assets and a Workers AI binding.

1. Keep the Worker name as `studio-ai` in `wrangler.jsonc` if that is the existing Worker name.
2. In the Cloudflare dashboard, open the `studio-ai` Worker and its Settings / Bindings section.
3. Add a Workers AI binding named `AI` if it is not already created. The config also declares this binding for Wrangler deployments.
4. Deploy this repository using `npx wrangler deploy` (the existing Cloudflare build command can remain).
5. Test `/api/health`, then try one image generation. If the free daily allowance is exhausted, wait for the reset; do not upgrade or add billing.

`worker.js` handles `/api/*`; all other requests are served from the static assets in this repository. The legacy `server.js` and Render blueprint are retained for reference but are not used by this Cloudflare deployment.

## Video generation
Actual AI video generation is intentionally disabled. The storyboard planner works locally and remains free. Video-generation APIs generally have separate availability and cost conditions; no paid provider is enabled.

## Local preview
The static interface can be opened directly, but the Cloudflare AI endpoint requires a deployed Worker with the `AI` binding. `npm start` runs the legacy Express server and does not provide the Cloudflare Workers AI binding.

## Privacy and publishing
The library is stored in the visitor's browser using local storage; it does not sync between devices. Review `privacy.html` and `terms.html`, replace publisher/support placeholders, and publish accurate policy pages before public distribution. Do not claim the project is a finished Android app: a signed Android App Bundle still requires the Android toolchain, signing, device testing and store review.

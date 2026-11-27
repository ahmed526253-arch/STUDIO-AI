# STUDIO AI — deployment checklist

## Included
- [x] Mobile-first Arabic/English PWA interface.
- [x] Prompt builder, local design canvas, photo filters and storyboard planner.
- [x] Cloudflare Worker API for AI image generation with Workers AI FLUX.1 schnell.
- [x] Static assets served by the same Worker.
- [x] AI video generation kept disabled to avoid paid usage.

## Before deploying
- [ ] Confirm the Cloudflare account remains on the Workers Free plan. Do not add a payment method or upgrade for this project.
- [ ] Confirm Workers AI is available for the account and add the `AI` binding to the `studio-ai` Worker if the dashboard asks for it.
- [ ] Deploy with `npx wrangler deploy` from the repository root.
- [ ] Open `/api/health` and verify `imageConfigured: true`.
- [ ] Test one image request. The documented free allocation is 10,000 Neurons per day; requests stop if the Free-plan daily allowance is used.
- [ ] Monitor daily usage in Cloudflare. Do not enable paid overages or a paid Workers plan.
- [ ] Test the PWA on Android and confirm offline shell behavior.

## Before public release
- [ ] Replace publisher/support placeholders in `privacy.html` and `terms.html`.
- [ ] Publish the privacy policy at a stable public HTTPS URL.
- [ ] Review data collection and storage disclosures; the current library is device/browser-local.
- [ ] Configure platform-level rate limiting and abuse reporting before inviting public traffic. The in-worker limit is best-effort only.
- [ ] Test on real Android devices, low-memory devices and slow networks.
- [ ] Build a native Android project with a compatible Capacitor/Android toolchain, target API level required by the store, app icon, version and signing configuration.
- [ ] Build and test a signed Android App Bundle (AAB) on a computer with Android Studio and the Android SDK.
- [ ] Complete store listing, content rating, target-audience and data-safety declarations.
- [ ] An eligible adult account holder must handle store publishing and any required account verification.

## Limitations
- This ZIP is source code, not a published app, deployed website, APK or signed AAB.
- The Workers AI free allocation and model availability are provider-controlled and can change. On the Workers Free plan, requests beyond the daily free allocation fail; paid upgrades are not required and should not be enabled for this project.
- Image generation may be unavailable during capacity or service interruptions.
- AI video generation is not implemented/enabled; the storyboard planner is available locally.
- The local library is device/browser-local. There are no user accounts or cloud sync.

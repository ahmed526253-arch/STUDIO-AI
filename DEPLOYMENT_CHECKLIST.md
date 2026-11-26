# STUDIO AI — release checklist (v4)

## Included in this package
- Mobile-first bilingual PWA and local creative tools.
- Server-side Gemini image route; disabled unless `ENABLE_PAID_AI=true` and a server secret is configured.
- Server-side Gemini Omni video route; disabled unless both paid-AI switches are enabled and the configured model is accessible to the project.
- Privacy-policy and terms templates (publisher placeholders must be replaced).
- Render deployment blueprint; it does not create an account or deploy automatically.

## Required before any public release
- [ ] An adult publisher/account owner reviews provider costs, hosting terms and store requirements.
- [ ] Replace all publisher/support placeholders in `privacy.html` and `terms.html`.
- [ ] Publish the privacy policy at a stable public HTTPS URL and use the same URL in the store listing.
- [ ] Complete a data-safety inventory based on the final production build and every enabled SDK/provider.
- [ ] Keep paid AI features OFF for public release until real user authentication, per-user quotas, abuse controls and provider spend limits are implemented and tested. They are OFF by default.
- [ ] If enabling image/video, the account owner must check model access, region, quotas, provider terms and live prices, then set server-side secrets and switches.
- [ ] Configure a production HTTPS host and custom domain if desired.
- [ ] Add monitoring, abuse reporting, cost limits and a process to disable compromised credentials.
- [ ] Test the deployed site on real Android devices, low-memory devices and slow networks.
- [ ] Create a native Android project with the current compatible Capacitor/Android toolchain, set target API 36, app icon, version and signing configuration.
- [ ] Build and test a signed Android App Bundle (AAB) on a computer with Android Studio and Android SDK 36.
- [ ] Complete store listing, screenshots, content rating, target-audience, ads declaration, data safety and account verification.
- [ ] Have the eligible adult account holder submit the app and respond to review feedback.

## Important limitations
- This ZIP is not a published app, deployed website, APK or signed AAB.
- The Android SDK and signing credentials are not included. This environment cannot sign or submit the app to Google Play.
- AI generation is not free by default. The image and video providers may require paid access. Never enable billing without the account owner's approval.
- The video route targets `gemini-omni-1.1-flash` through the Gemini Interactions API and requests a 6-second clip. Confirm model access and pricing before enabling it.
- The local library is device/browser-local; there are no user accounts, cloud sync, subscription or payment features.

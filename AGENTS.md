# Vercel component maintenance

- Match the README contract, host routes, localization keys, SDK and fixtures. Keep schema 1, host v1 and Aides 0.8.3 or newer. Use the same reviewed full SHA for both workflows. Require compatible host and client capabilities.
- This package is read-only. Only the host can register an authorized OAuth provider and authorize scoped reads. No end-user tokens, custom endpoints, scripts, environment variables, raw logs or deployment actions. Never use production data or enable a test adapter in the app.
- Keep synthetic fixtures outside component/. Run the README checks, inspect a clean archive, and test with a disposable host. Check second-account and second-Area isolation, denial and revocation, interruptions, bounded pagination and leakage into receipts and model inputs.
- Update the changelog and version before releasing changed behavior. Preserve previous installations on failure. Obtain independent approval for provider access, publication and any production changes. Do not publish unsigned packages into the official catalog.

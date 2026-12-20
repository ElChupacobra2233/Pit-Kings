# Known issues and release risks

- The prototype is single-player. Steam integration, cloud conflicts, platform achievements, Deck verification and a signed Windows installer are outside the current build.
- File-based browser storage depends on the host and origin. Moving an HTML file can make progress appear absent. Keep the old file and profile.
- The native UI uses a fixed landscape design. Inspect text and hit targets on small displays and test with real controllers before release.
- Profile writes in 0.5.0 were unprotected against damaged data. Prioritize a validated previous save and visible errors.
- The factory background is identified as AI-generated in the original credits. Audit all asset sources before shipping.

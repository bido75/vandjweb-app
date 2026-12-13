# Accessibility Release Report

## Target and scope

- Target: WCAG 2.2 Level AA engineering practices for the V and J public website and its customer-facing forms.
- Scope of this release gate: the marketing subscribe/preferences flows, the optional mailing-list dialog, and the CI checks that protect them.
- This report records engineering evidence; it is not a legal compliance claim or certification.

## Automated evidence

- Playwright and axe checks cover serious/critical violations on the subscribe and preferences pages.
- The tests exercise keyboard operation, unchecked consent defaults, and 320 CSS-pixel reflow.
- The mailing-list dialog uses the native dialog modality, supports Escape dismissal, restores normal page access after dismissal, and keeps consent unchecked by default.
- The website type check and production build are required in CI before deployment.
- The automated gate runs with `cd vandj-site && npm run test:a11y`.

## Known limitations

- Automated tools detect only a subset of accessibility barriers.
- The automated gate is focused on the new marketing-consent journeys, not every state of every page.
- Third-party content and browser extensions can alter the rendered experience outside the application's control.

## Required human verification before production release

- Keyboard-only review of all primary journeys, including visible focus and logical focus order.
- NVDA or JAWS with Chrome/Edge on Windows.
- VoiceOver with Safari on macOS and iOS.
- TalkBack with Chrome on Android.
- Screen-reader review of form labels, validation errors, status messages, and consent explanations.
- Manual verification at 200% and 400% zoom, high contrast/forced colors, reduced motion, and text spacing overrides.
- Editorial review of image alternatives, link purpose, headings, and plain-language instructions.

## Release status

Automated checks are enforced by GitHub Actions. Human assistive-technology testing remains a release requirement and must be recorded by the release owner before claiming the experience is ready for broad production use.

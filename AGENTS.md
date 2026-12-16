# Editing a motion project

- Read BRANDING.md, VOICE.md and STORYBOARD.md before changing a campaign. Preserve the product identity across releases unless asked to change it.
- Keep one active composition. Keep the project vertical at 1080 × 1920. Use 30 fps for drafts and 60 fps for final exports.
- Keep the brief, the HTML timing and the storyboard aligned. Derive animation from timeline time. Avoid wall-clock time, unseeded randomness and live network requests in a frame.
- Keep reusable assets in assets/brand/ and campaign assets in assets/project/. Respect media permissions. Keep generated files and renders out of commits.
- Run npm run check and npm run draft after changes. Review the pictures at each beat and check legibility on the closing frame. Use npm run render for export changes.
- Keep GitHub Actions on Linux. Never push release tags or publish a video unless the user requests publication.

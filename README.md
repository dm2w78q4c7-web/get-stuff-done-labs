# Get Stuff Done Labs website

The public marketing, help and privacy website for Get Stuff Done Labs. Hosted as static GitHub Pages content at https://getstuffdonelabs.com.

## Maintain the site

- Edit `content/apps.json` to change an app's name, description, features, platform or release details.
- Edit `scripts/build.mjs` for shared navigation, homepage, About, FAQ, Support, Privacy and product templates.
- Edit `style.css` for the shared appearance.
- The existing TiltLab support and privacy article text is preserved in `content/tiltlab-support.html` and `content/tiltlab-privacy.html`. Verify product behavior before modifying these.
- The six app icons are web-optimized copies of the actual app icon artwork from the app repositories.

Run `node scripts/build.mjs` from the repository root to regenerate HTML and the sitemap; commit the generated pages too. GitHub Pages serves the static files, so no server, runtime framework or third-party scripts are needed. Preview by serving this directory with any local static HTTP server (for example `python3 -m http.server 8000`).

## App release checklist

1. Verify features, platform compatibility and privacy details against the released build.
2. Publish the app and obtain its exact official App Store product URL. Do not predict the URL or enable a fake download button.
3. Create a QR code for that exact URL; scan it on a phone to verify the destination. Put the QR image in `assets/qr/`.
4. Update the relevant app's `appStoreUrl` (official https://apps.apple.com/… link) and `qrCode` (repository-relative image path) together in `content/apps.json`. The generator requires both. Until then, the page displays **Coming soon**.
5. Add or finalize the app's support and privacy pages, then set `support` and `privacy` to those repository-relative paths.
6. Run the build, review mobile and desktop layouts and check every link; submit the update for review before merging.

Keep the existing custom domain (`CNAME`), `.nojekyll` file, and the App Store-facing TiltLab support and privacy URLs intact.

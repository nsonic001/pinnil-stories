# Nilesh & Pinnal · Wedding invitation

A static, mobile-first invitation. No build step, framework, API keys, forms or database. All invitation content and links work without JavaScript. Only the map uses a third-party embed.

## Run locally

From this directory, run `python3 -m http.server 8000` and open `http://localhost:8000/`. For a phone on the same trusted Wi-Fi network, use your computer's LAN address and port 8000.

## Publish on GitHub Pages

1. Commit the site files, `assets/`, and `.github/workflows/pages.yml` to your GitHub repository. Publishing makes the invitation, contact number and media publicly accessible.
2. In **Settings → Pages → Build and deployment**, choose **GitHub Actions**.
3. Merge or push to `main` (adjust the branch in the workflow if needed), or choose **Actions → Publish wedding invitation → Run workflow** on the intended branch.
4. Open the deployment URL reported by the workflow. All local asset paths are relative, so the repository subpath is supported. No secrets or runtime server are required.

## Artwork and film

The five 941 × 1672 WebPs were encoded from the individual full-size PNGs. They are shown at their original aspect ratio; event details are HTML, directly above each scene on small screens. Wider layouts use only the quiet upper margin of each composition, never the figures. The original PNGs and storyboard are untouched.

`assets/opening.mp4` contains only the first 17 seconds of `Nilesh-and-Pinnal-Wedding-Invitation.mp4`. The film attempts to autoplay with sound. If audible autoplay is blocked, the film retries muted. If all autoplay is blocked, tapping the speaker icon starts playback with sound. The same control mutes or unmutes during playback; tapping a muted film also enables sound. The poster is an actual frame at 8 seconds. The original peacock-door, Ganesha and invitation-card sequence is unaltered, including lettering already in the video. Reduced motion keeps the cover static. Scrolling away, skipping or following navigation stops playback; the rest of the page never depends on media loading.

Edit text and destinations in `index.html`, presentation in `style.css`, and playback in `invitation.js`. The confirmed wedding dates are 9–10 February 2027.

## Link preview

The static social metadata in `index.html` points to `assets/wedding-invitation-share-v8.jpg`, a 4:3 sharing cover with its heading, names and date inside the landscape crop area. Its absolute URLs use the public custom domain `https://pinnil-stories.in/`. Update them if you move the site to another domain or repository.

## Alternate celebrations timeline

Branch: `celebrations-timeline`. Start this checkout with `python3 -m http.server 8138 --bind 127.0.0.1` and visit `http://127.0.0.1:8138/#celebrations`. The original preview uses port 8137. This version uses the same five uncropped images, with a continuous centered line and the event details on the right.

All five events share one `#celebrations` section titled **Wedding Functions**, with no per-event URLs. The scroll arrow groups Carnival with Sangeet, then Baarat with Varmala & Phera, followed by Reception and the venue.

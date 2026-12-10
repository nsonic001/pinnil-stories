# Nilesh & Pinnal — separate invitation preview

Run `./preview-local.sh` in this worktree and open `http://127.0.0.1:8139/`. Tap the painted doors, scroll to **The Date**, and drag across the gold foil. The music control pauses and resumes the bundled recording. Stop the server with Ctrl+C. No install or build is needed.

`preview/` is a snapshot of the public invitation at `https://i.saath.studio/chinkesh-weds-dishali`, not a copy of Saath Studio’s private backend. HTML, player, paintings, uploaded media, fonts, and music are served from the local machine. Outbound data submissions are disabled; external map/directions links require internet. The existing GitHub Pages workflow does not package `preview/`. This branch is for local evaluation; confirm reuse rights for the studio assets, recording and personal photos before redistributing them.

## Isolated GitHub Pages hosting

Use a separate repository without a custom domain, for example `nsonic001/pinnil-stories-preview`. Publish the contents of `preview/` at the root of its `gh-pages` branch and set Pages to deploy from that branch. Do not change the Pages configuration or the main branch of `nsonic001/pinnil-stories`. Assets and calendar links are relative so the preview works under a repository subpath.

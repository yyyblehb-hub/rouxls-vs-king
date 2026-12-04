# Audio

Menu, lobby and draft screens loop `themes/menu.mp3`. A match loops the voted theme. A knockout stops the fight music, plays a short win jingle, then 5 seconds of the winner's theme; leaving the victory screen early no longer pauses whatever plays next. A knockout during the K round encounter clears the silence flag, so music returns on the menu.

## Every track lives in the pocket dimension

No music ships in the site bundle. `souls.js` holds `AUDIO_HOSTS`, an ordered list of hosts that serve the repo's `assets/` paths:

1. `https://rouxls-vs-king.onrender.com` (primary)
2. `https://raw.githubusercontent.com/yyyblehb-hub/rouxls-vs-king/main` (fallback)

Playback starts on the first host and falls through to the next one if a file is missing. When a host fills up, add the new one to the bottom of `AUDIO_HOSTS` and upload the same paths there; nothing else changes.

To add a track: put the file in the repo under `assets/` (the `pocket-audio` workflow shows the fetch-and-commit pattern), confirm it answers on both hosts, then reference its repo path in `souls.js`. Only tiny one-shot sound effects (`vanish.mp3`, the `intro.mp3` versus sting) stay inside the bundle: the intro's slide is read off that file's own clock, so it must already be decoded when the match begins.

## Bitrate and deploy budget

All themes are encoded at **128 kbps, 44.1 kHz stereo**. Since the music moved out of the bundle, the deploy is about 4.0 MB of the 10 MiB Cloudflare cap, most of it the shop video and art.

Budget rule for new characters: keep art small and put every new track in the pocket dimension rather than the bundle.

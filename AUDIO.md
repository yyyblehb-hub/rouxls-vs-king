# Audio

Menu, lobby and draft screens loop `themes/menu.mp3`. A match loops the voted theme. A knockout stops the fight music, plays a short win jingle, then 5 seconds of the winner's theme; leaving the victory screen early no longer pauses whatever plays next. A knockout during the K round encounter clears the silence flag, so music returns on the menu.

## Bitrate and deploy budget

All three themes are encoded at **128 kbps, 44.1 kHz stereo** (they were 192 kbps). Same tracks, same lengths, about 2.4 MB lighter, so the deploy sits at roughly 6.0 MB of the 10 MiB Cloudflare cap instead of 9.2 MB.

| file | length | size at 128 kbps |
| --- | --- | --- |
| `themes/menu.mp3` | 1:19 | 1.24 MB |
| `themes/rouxls.mp3` | 1:01 | 0.99 MB |
| `themes/king.mp3` | 2:52 | 2.69 MB |

The 192 kbps originals are kept out of the deploy in `raw/themes-192k/`.

Budget rule for new characters: encode every new theme at 128 kbps and keep it to about 2 minutes (1.9 MB) or less. Art costs about 75 KB per character (portrait plus sprites). The deploy currently has about 4.4 MB of headroom, which is roughly two more characters. Past that, host the themes outside the deploy and load them by URL rather than raising the bitrate back up.

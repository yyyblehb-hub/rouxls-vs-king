# Rouxls vs King

A Deltarune/Undertale-style local two-player party game: Rouxls Kaard vs King, with turn-based attack minigames. Plain HTML/CSS/JS, no build step and no dependencies.

**Play:** https://rouxls-vs-king-hs4cmw.freebuff.site

## Flow

boot → main menu → lobby → character select → match ready (theme vote) → fight.

## Characters

| Character | Attacks |
| --- | --- |
| Rouxls Kaard | dukes of puzzle (1 tp), double duke (10 tp), duke's duck (15 tp), laser pointer (20 tp), k round (25 tp) |
| King | mechanic (1 tp), chainmail (15 tp), chainmail ii (20 tp), chainmail: royal execution (25 tp) |

Both start at 20 HP and 5/100 TP. Attacks are soul-dodging or box-dragging minigames, watched live by the other player.

## Theme vote

Before a match both players vote for the soundtrack: Rouxls' theme, King's theme, or *both* (played one after the other). A split vote is settled by a randomiser.

## Controls

- Menu / lobby / select: mouse, or arrows + Enter
- Soul minigames: drag the heart, or WASD / arrow keys
- Dukes of puzzle: drag the box
- Chainmail: drag the heart, King drags the box

## End of a match

At 0 HP the music stops, a win jingle plays, the winner's portrait slides in, and a 5 second clip of their theme plays.

## Files

- `index.html` — all screens
- `styles.css` — layout, screens, minigame styling
- `app.js` — menu, lobby, character select, theme vote
- `souls.js` — soul battle box, Rouxls' duck / laser / k round, audio
- `fight.js` — HP/TP, attack table, challenge shell, King's attacks
- `assets/` — scene art, portraits, K.Round and prop sprites, themes, Determination Mono

## Run locally

```sh
python3 -m http.server 3000
```

Then open http://localhost:3000.

## Font

Self-hosted Determination Mono (`assets/fonts/determination-mono.ttf`).

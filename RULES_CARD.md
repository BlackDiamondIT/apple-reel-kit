# RULES_CARD.md: the rule book on one page

Paste this into any prompt or brief for an Apple-style reel. Detail and the component for each rule are in `SKILL.md`.

## The four rules
1. **One hero at a time.** One subject per beat. Retire the old hero (scale to .85 and fade over 6 frames, or fly it into the HUD) before the next one lands. Nothing spawns from nowhere.
2. **A change about every 0.7 s.** The hero changes about every 0.7 s and holds 1.2 s at most. Small beats inside it come about every 0.4 s. The first 5 s carry at least 8 beats, and the hook's hero is on frame 0, big, settling in 4 frames.
3. **Nothing sits still: land dead, then drift.** Entrances snap (`pop`: peak at frame 3, +8%) and stop dead. Then landed cards and parts drift 1.5-3 px and 0.3° (`<AppleScope float={0} drift={1}>`), and something moves inside the hero: a caret, a counter, typing, a pulse. Never 9 frames with almost nothing changing, and the last frame is still moving.
4. **One light → dark turn, right before the payoff.** A light act, then one `RadialTurn` into the dark act for the payoff and CTA, scaled up about 2x. It is never used as a chapter transition.

## Pace
- **Pulses** land on a landing or a focus word: kick, punch, ring, glow, or burst (burst only with a payoff kick). Aim for at least 4 in the first 5 s, about 7 per 10 s after, and never 1.5 s without one.
- **Chapter transitions** (`tiles` / `whip` / `zoom` / `sweep`) come every 2.5-4 s on a sentence boundary. Never use the same kind twice running, and use at least 3 kinds.
- **3D:** at least 3 flips or tilts per reel. Fast moves get a Ghost trail.
- **Camera:** the wallpaper holds still. Camera motion comes only from kicks, short nudges and push-ins.

## Layout (1080x1920, Instagram Reels safe zones)
- Text and UI stay inside x 96-984. Nothing readable in y 0-108 or y 176-250.
- **Chapter chip:** ink at y 112-166.
- **Caption:** x 96, y 256, w 888, two lines at most.
- Below y 960, no text right of x 888. No text below y 1680.

## Type
- Inter only. Every piece of text is at least 28 px on screen after every scale.
- Caption groups are 3-6 words and stay up 1-1.4 s. 18-30% of words are emphasised, with one focus word per group.
- Tiers: plain, accent, punch (highlight / underline / count), and slam (2-3 per reel, the first within 2 s).

## Glass
- Never put opacity, filter, clip-path or mask on a parent of a `Glass`. Pass `opacity` to the Glass itself.
- Glass belongs on the floating layer only, and there is one tinted primary action per frame.

## No marks
- No SF Pro or other Apple fonts, no Apple logo or apple shapes, and no SF Symbols.
- Use made-up apps only. Real brands appear only as plain text wordmarks, never logos.
- Don't imply Apple made or endorses the video.
- No placeholders: every screen shows believable made-up content, and something in it moves.

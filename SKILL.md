---
name: apple-style-reels
description: Makes vertical 1080x1920 Remotion reels in an iOS 26 / Liquid Glass style with the Apple-style kit (glass notifications, widgets, alerts, sheets, charts, maps, Dynamic Island, phone frame, tiered captions, chapter transitions, glossy 3D parts), SwiftUI-accurate springs and a pacing rule book. Use when the user asks for an "Apple-style", "iOS-style", "Liquid Glass" or "looks like Apple made it" video, reel, short or animation in Remotion, or asks to use "the kit".
---

# Apple-style reels

## Your kit folder

KIT_DIR: `src/kit`   <- change this if you put the kit somewhere else

Import everything from the kit's index (`import { Glass, TierCaption, ... } from "./kit"`). Read `KIT_DIR/*.tsx` for exact props before using a component you have not used yet in this session. `Showcase.tsx` shows every piece in use: copy its patterns. Never edit the kit for one video: build scene components next to it.

## The look in one paragraph

iOS 26 / Liquid Glass UI over a soft gradient wallpaper, one hero at a time, a change about every 0.7 s, nothing ever fully still. Structure: a light act, then **one** radial turn into a dark act for the payoff and the call to action. Glossy 3D objects (transparent PNG parts) are separate layers, and objects cut into pieces (`PartRig`) move each piece on its own.

## Setting up a composition

```tsx
<Composition id="MyReel" component={MyReel} fps={30} width={1080} height={1920} durationInFrames={...} />

export const MyReel = () => {
  const t = useSec();                                   // seconds since the composition (or Sequence) started
  return (
    <AbsoluteFill className="ap-root">
      <AppleFonts />                                    {/* loads Inter, holds rendering until it is ready */}
      <AppleScope mode="light" float={0} drift={1}>     {/* land dead, then drift */}
        <AppleStage variant="light" t={t} />            {/* the wallpaper holds still: outside the camera */}
        <StageCamera t={t} kicks={KICKS} nudges={NUDGES}>
          <ChapterLayer t={t} transitions={TRANSITIONS}>
            {/* the current scene: one hero */}
          </ChapterLayer>
        </StageCamera>
        <ChapterChip t={t} chips={STEPS} mode="light" accent={sys("blue")} />
        <TierCaption t={t} words={GROUP} x={96} y={256} w={888} size={88} capTopMin={266} mode="light" accent={sys("blue")} />
      </AppleScope>
    </AbsoluteFill>
  );
};
```

Wrap the whole light act and the whole dark act in `<RadialTurn at cx cy light={...} dark={...}>` (see rule 7).

- **Time:** every animated component takes `t` (seconds; most default to the enclosing Sequence clock) plus trigger times in the same clock (`at`, `outAt`, `pressAt`, `switchAt`, `sendAt`...). Everything is a pure function of `t`. Never use `Math.random()` or `Date`; pass a `seed`.
- **Scale:** values are in iOS points. `useApple().p(n)` turns n pt into px. Default 2.75 px/pt (a full-width phone in a 1080 frame). `<AppleScope pt={2.4}>` changes it for a subtree. Inside `<Phone>` the scale and frame follow the phone screen automatically.
- **Theme:** `<AppleScope mode="dark">` or a per-component `mode`. Colours: `sys(name, mode)`, `COLORS[mode].label` etc.

## Components and when to use each

| Need | Use | Notes |
|---|---|---|
| A headline | `TierCaption` (or the simpler `Caption`) | Per-word tiers 0-3 with styles (rule 8). `Caption` = plain + `*accent*` only. |
| Chapter label | `ChapterChip` | Step counter + label capsule in the eyebrow band; changes at each chapter cover. |
| Background | `AppleStage` | `light` for act one, `dusk` (or `dark`) after the turn, `vivid` for glass demos. Glass needs colour behind it. |
| A phone | `Phone` | Rim, bezel, status bar, island, home bar. Children lay out in phone points. Pass `<DynamicIsland>` as `island`. |
| Something arrives | `NotificationBanner`, `NotificationStack` | "list" pushes older banners down, "stack" tucks them behind. |
| A live number | `DynamicIsland` (+ `Counter`) | idle -> compact -> expanded on the bouncy spring. Great as a HUD that survives scenes. |
| A metric | `Widget` (`stat` / `chart` / `list`), `ChartCard` (`bars` / `line`), `ProgressRing`, `Counter` | Counters roll digit by digit; charts grow in a cascade. |
| A place | `MapCard` | A drawn map, pins drop, user dot pulses. |
| Writing / sending | `MailCard`, `SearchField` | Types with a caret; `sendAt` presses send and flies off. |
| A decision | `Alert` | Approve / Cancel; `pressAt` + `doneLabel` swaps to a check. |
| Settings / options | `Sheet`, `InsetList`, `ListCell`, `Toggle` | Sheet slides up on the 400 ms sheet spring. |
| Buttons, tags | `Pill`, `Chip` | One tinted primary action per frame. |
| Apps | `AppIcon` + `APPS` | Made-up apps only (Pipeline, Relay, Northstar, Beacon, Atlas, Ledgerly, Slate, Spark AI, Shipyard, Pulse). Make more with an `AppSpec`. |
| Icons | `Icon` | 39 drawn glyphs (search, bell, chart, heart, bolt, sparkle...). Not SF Symbols. |
| Raw surfaces | `Glass`, `Squircle` | Build your own cards on these. |
| Glossy objects | `Part`, `PartRig`, `registerParts` | PNG parts with pop/drop entries, glint, shadow, drift, exits; `PartRig` = one object in several moving pieces. |
| Camera | `StageCamera` | Stage kicks and plane nudges, transform only. |
| Chapter transitions | `ChapterLayer` (`transitions.tsx` underneath) | `tiles`, `whip`, `zoom`, `sweep` covers plus the scene-layer move. |
| The act turn | `RadialTurn` | The one light -> dark change. |
| Pulses | `Pulse` (`ring` / `glow` / `burst`), `impact()` (punch), `StampIn`, `hookIn` | Land on a landing or a focus word. |
| 3D | `Perspective`, `Flip`, `Tilt3D`, `persp3d` | Glass-safe 3D turns under one shared perspective. |
| Fast moves | `Ghost` | 2 crisp copies 1 frame apart. Parts and opaque cards only. |
| Drift your own things | `Drift`, `driftAt`, `driftCss` | Transform-only, inert while the scope's drift is 0. |
| Motion maths | `popAt`, `springAt`, `motionAt`, `settle`, `impact`, `lag`, `uiIn`, `exitAt`, `typed`, `bump`, `countAt`, `squashOf` | motion.ts / scope.tsx. |

`AppleTokens` is a one-frame token sheet.

## Tokens (tokens.ts)

- **Colour:** iOS 26 system colours light/dark (`SYSTEM`, `sys()`), greys, semantic palette (label, secondaryLabel, separator, fills, grouped backgrounds), `alpha(hex, a)`.
  - Blue is the accent: captions, the primary action, the HUD. It belongs to no contender in a comparison.
  - Green = done or win only. Orange = risky. Yellow = a guess. Red = no, invalid. Indigo = neutral tag.
  - In a comparison, each contender gets one system colour and keeps one screen side for the whole video.
- **Type:** `TYPE_PT` (Large Title 34/41 down to Caption 2 11/13) with `typeCss(style, pt)`; reel sizes in `REEL_TYPE`.
- **Radii (pt):** notification 24, sheet 32, alert 32, inset list 24, widget 22, card 26, phone screen 55, app icon 22.37% of size, controls = capsule. Nested corners: `concentric(outer, padding)`.
- **Materials:** `ultraThin/thin/regular/thick/glass/clear` (blur + fill), `glassEdge()` edge light, `SHADOW.card/float/knob/pin`.
- **Springs:** `SPRINGS` + `springAt(dt, name)` / `springConfig(name)` for Remotion `spring()`. Converted from SwiftUI: stiffness = (2π/duration)², damping = 4π(1−bounce)/duration, mass 1. smooth (0.5 s, 0) = 158 / 25.1; snappy (0.5 s, 0.15) = 158 / 21.4; bouncy (0.5 s, 0.3) = 158 / 17.6; sheet 0.4 s; gentle 0.8 s; quick 0.3 s.

## The rule book

`RULES_CARD.md` (next to this skill, or in the kit package root) is this rule book on one page: paste it into briefs and check against it before you finish. The full version with the component for each rule:

1. **One hero at a time.** One thing is the subject of each beat. Retire the old hero before the new one lands (`exitAt`: scale to .85 and fade over 6 frames; or `Part into` a HUD slot; or push it out). Nothing spawns from nowhere.
2. **A change about every 0.7 s.** The hero changes about every 0.7 s and holds 1.2 s at most; small beats inside it about every 0.4 s. The first 5 s carry at least 8 beats, and the hook's hero is on frame 0, big, settling in 4 frames (`hookIn`, no fade-up).
3. **Entrances snap.** Heroes enter on `popAt(dt, "pop")` (peak at frame 3, +8%, home by frame 10) or `Part spring="pop"`; cut-ins and receivers on `"kickPop"`. Secondary UI enters on `snappy` (`uiIn`: scale .94 -> 1 plus 40-60 px travel). Chips on `bouncy` or `"popSoft"`. Sheets on `sheet`, alerts on `smooth` from 1.12. The iOS springs alone read as floaty for heroes.
4. **Land dead, then drift. Nothing ever sits still.** Set `<AppleScope float={0} drift={1}>`. Entrances then stop dead (no bob, no rock), and once landed these drift 1.5-3 px and 0.3° on slow sines with their own phase: `Widget`, `ChartCard`, `MapCard`, `MailCard`, `NotificationBanner`, `NotificationStack`, `Sheet`, `Alert`, `InsetList`, `SearchField` and `Part` / `PartRig`. Not drifted on their own: `Phone`, `DynamicIsland` (pinned furniture), `Glass`, `Squircle`, `Pill`, `Chip`, `AppIcon`, `Toggle`, `ProgressRing`, `Counter` (usually inside a hero); wrap a free-standing one in `<Drift t seed since>`. Life also comes from inside the hero: carets blink, counters tick, rows type in, live dots pulse, toggles switch, charts grow. Never 9 frames in a row where almost nothing changes, and the last frame of the video is still moving.
5. **Pulses on landings.** A pulse is 8 frames or fewer on something already on screen, always on a landing or a focus word. At least 4 in the first 5 s, about 7 per 10 s after, never 1.5 s without one.
   - **kick:** `StageCamera kicks` — `peak` 0.015-0.025 on a hero landing, 0.03-0.05 on a payoff (about one per 3-4 s), pivot on the landing. Capped so x 96 / 984 never pass the side crop.
   - **punch:** `impact(t, at, { dx: 0, rot: 0, s: 0.08 })` on the receiver (use `.s` as a scale).
   - **ring:** `<Pulse kind="ring">`, once, never looped.
   - **glow:** `<Pulse kind="glow">` drawn behind a card (never a filter on a Glass parent).
   - **burst:** `<Pulse kind="burst">`, only together with a payoff kick.
6. **Chapter transitions.** A full-stage cover on a sentence boundary every 2.5-4 s (two in the first 5 s, one in the last 5 s): `<ChapterLayer transitions={[{ t, kind, origin? }]}>`. `t` = first cover frame; the cover is full at `transitionWindows({transitions})[i].full`: swap the scene, the caption group and the chapter chip there, and start the next hero at `underCover(win)` so the first clear frame is moving. Kinds: `tiles` (15 f), `whip` (9 f), `zoom` (12 f, into `origin`), `sweep` (12 f, a glass slab). Never the same kind twice running; use at least 3 kinds.
7. **One light -> dark turn, right before the payoff.** The only act change: `<RadialTurn at cx cy light={<LightAct/>} dark={<DarkAct/>}>` blooms the `dusk` stage out of an on-screen object in 6 frames. After it, `AppleScope mode="dark"` and make things big (about 2x the light act's scale). Never use the turn as a chapter transition.
8. **Captions (`TierCaption`).** Groups of 3-6 words, up 1-1.4 s, two lines at most. Emphasise 18-30% of words, one focus word per group: the name, the number, the negation or the object (never "this", "at", "one"). Tiers: 0 plain (Inter 600), 1 accent (800, Blue, small pop), 2 punch (1.25x, 900, `kickPop`, with `style` `highlight`, `underline` or `count`; green = win/free, red = no), 3 slam (its own line at up to 150 px, 2-3 per video, the first within 2 s). Never the same T2 style twice running. Visuals land 3-5 frames before their word.
9. **Camera.** The wallpaper holds still. The camera feel comes only from kicks, short plane nudges (`StageCamera nudges`: 3-18 px, +0.3-2.5% zoom, 0.13-0.37 s, then hold; about one per 2 s, never during a transition or within 0.25 s of a kick), 1-2 slow push-ins on a hero, and at least 3 flips or 3D tilts per video (`Flip`, `Tilt3D` inside one `Perspective`). No constant creep or parallax. Fast moves over ~150 px get a `Ghost` trail (opaque things only).
10. **Glass rules.** Never put `opacity`, `filter`, `clip-path` or `mask` on an ancestor of a `Glass`: the blur silently dies. Pass `opacity` to the component; transforms are fine (all camera, transition and 3D wrappers are transform-only). Glass sits only on the floating layer (banners, island, sheets, bars); parts are opaque. Never put a Glass inside a `Part` or `Ghost`. Unmount glass you can't see; several glass panels per frame cost render time.
11. **No placeholders.** Every screen shows made-up but believable content with something moving. No grey bars, no lorem ipsum.

## Instagram Reels safe zones (1080x1920)

`SAFE` in motion.ts holds these numbers.
- Text, card edges and UI panels stay inside x 96-984. Only wallpaper and bleeding parts go at x < 51 or x > 1029.
- Nothing readable in y 0-108 (status bar) or y 176-250 (the app's top row).
- Eyebrow / `ChapterChip`: one line, ink at y 112-166 (its defaults).
- Caption: x 96, y 256, w 888, cap top ≥ 266, two lines at most.
- Below y 960, no text right of x 888 (the like/comment rail). No text below y 1680.
- **All text is at least 28 px on screen after every scale.** iOS sizes are tiny at 2.75 px/pt: a 13 pt footnote is only 36 px, an 11 pt caption 30 px. Inside a scaled-down phone, check the actual px.

## No marks (keep it postable)

- **Font:** Inter only (SIL OFL). Never SF Pro, SF Compact, New York or any Apple font, even if installed.
- **No Apple logo** anywhere, no apple shapes, no "designed by Apple" lock-ups, no Apple product photos or renders.
- **No SF Symbols.** Use the kit's `Icon` glyphs or draw new ones (or Lucide / Phosphor, MIT).
- **Made-up apps only** (`APPS`). Never recreate a real app's icon (Messages, Mail, Maps, Wallet, Health...).
- **Real brands** appear only as plain Inter wordmarks in text, never as logos, and only when the user asks.
- Words like "iOS-style" or "Liquid Glass look" in a caption are fine; don't imply Apple made or endorses the video.

## Parts (glossy 3D objects)

Transparent PNGs in `public/parts/` with `parts.json`. Register sizes once (`registerParts(json)`, or inline as in `Showcase.tsx`), then `<Part src="coin" x y w t at spring="pop">`. Rules:
- Each moving piece is its own layer. `PartRig` draws a base plus pieces in one box, each with its own `move(t)`: the sample envelope is `envelope/back` (base), `envelope/letter` (slides out) and `envelope/front` (the pocket in front of the letter).
- Pivots: the gavel strikes about its handle end (`anchor={[0.92, 0.92]}`, rotate -25°); the coin spins on `sx` (1 -> 0.1 -> 1).
- Enter on `pop` from +8°, or `drop` 120-160 px with a 6% squash on landing; things that land on a pin get `settle`; each part has its own soft shadow.
- Generate new parts in the same style (glossy, emoji-like, white rim light, soft gradients, no text) and cut to alpha; cut anything that should move on its own into its own PNG.

## Before you call it done

- Render 3-5 stills at key moments (`npx remotion still`) and look at them: text size, safe zones, glass actually blurring, nothing overlapping.
- Scrub for dead stretches: anything held over 1.2 s with nothing moving inside it breaks rule 4.
- Count pulses, transitions (kinds), flips, and T3 slams against the budgets above.
- Check the no-marks list.

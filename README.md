# The Apple-style kit: make Claude's videos look like Apple designed them

A free design system for **Remotion** (React video) that rebuilds the iOS 26 / Liquid Glass look as parts Claude can move one by one, plus a Claude skill with the rule book that makes the result feel alive. You get vertical 1080x1920 reels with glass notifications, widgets, alerts, charts, maps and a Dynamic Island, all with iPhone-accurate springs. No Apple font and no Apple logo, so you can post what you make.

---

## What's in the box

| Folder / file | What it is |
|---|---|
| `kit/` | The kit source: 24 TypeScript files. Copy it into your Remotion project. |
| `SKILL.md` | The Claude skill: which part to use when, the tokens, the rule book, the safe zones, the no-marks rules. |
| `RULES_CARD.md` | The rule book on one page: one hero at a time, a change about every 0.7 s, nothing sits still, one light-to-dark turn, plus layout, type and no-marks rules. |
| `parts/` | Glossy 3D objects (transparent PNGs) with `parts.json`: coin, trophy, brain, star, gear, gavel, and an envelope cut into three pieces. |
| `LICENSE`, `parts/LICENSE`, `LICENSES.md` | MIT for the code and skill, CC BY 4.0 for the parts, and where every value came from. |

### The 19 parts

| # | Part | # | Part |
|---|---|---|---|
| 1 | `Glass` (Liquid Glass panel) | 11 | `MapCard` |
| 2 | `Pill` (capsule button) | 12 | `MailCard` |
| 3 | `Chip` | 13 | `Sheet` |
| 4 | `AppIcon` (made-up apps) | 14 | `Alert` |
| 5 | `Phone` | 15 | `InsetList` |
| 6 | `DynamicIsland` | 16 | `Toggle` |
| 7 | `NotificationBanner` | 17 | `ProgressRing` |
| 8 | `NotificationStack` | 18 | `Counter` (rolling digits) |
| 9 | `Widget` (stat, chart or list; three sizes) | 19 | `SearchField` |
| 10 | `ChartCard` (bars or line) | | |

### The rule book, as code

- **Captions:** `TierCaption` (four emphasis tiers: plain, accent, punch with highlight / underline / count-up, slam) and the simpler `Caption`.
- **Chapters:** `ChapterChip` (step counter + label) and `ChapterLayer` with four transition covers: tiles, whip, zoom, sweep.
- **The turn:** `RadialTurn`, the one light-to-dark change before the payoff.
- **Camera and pulses:** `StageCamera` (stage kicks and plane nudges), `Pulse` (ring, glow, burst), `impact` (punch), `StampIn`, `hookIn`.
- **3D and speed:** `Flip`, `Tilt3D` under a shared `Perspective` (glass keeps its blur), `Ghost` trails.
- **Never still:** "land dead, then drift": cards, banners, sheets, alerts, lists, the search field and parts drift a few pixels once they land.
- **Parts:** `Part` and `PartRig` (one object in pieces that move on their own).
- **Furniture:** `AppleStage` (wallpapers), `Icon` (39 drawn glyphs), `Squircle`, tokens, springs, motion maths.

### Where the look comes from

- **Colours:** the iOS 26 system colours and greys (light and dark) as published in Apple's design guidelines, plus the long-standing iOS semantic colours (label, separator, fills). Values only.
- **Type:** the iOS type ramp, set in **Inter** (free, open licence) instead of Apple's font.
- **Springs:** converted from SwiftUI's spring maths: stiffness = (2π / duration)², damping = 4π (1 − bounce) / duration, mass 1. They plug straight into Remotion's `spring()`.
- **Glass:** blur + saturation + an edge-light recipe based on the open-source Framework7 iOS theme (MIT).
- **Glossy objects:** generated images, with moving pieces cut into separate files: the sample envelope comes apart into back, letter and front, so the letter slides out on its own.

---

## What you need

- **Node.js 18 or newer** (nodejs.org).
- **Claude Code** on your computer.
- About 10 minutes.

No paid services, no API keys.

---

## Setup

### 1. Make a Remotion project

In a terminal, in the folder where you keep projects:

```
npx create-video@latest my-reels
```

Pick the **Blank** template. Then `cd my-reels`. (On Windows PowerShell, if `npx` is blocked, type `npx.cmd` instead.)

### 2. Copy the kit in

Get this repo: click **Use this template** at the top of the GitHub page (or **Code → Download ZIP**). Copy its `kit` folder to `my-reels/src/kit`.

### 3. Add the Inter font

1. Download Inter from **github.com/rsms/inter** (Releases, the latest `Inter-x.y.zip`).
2. From the zip's `web` folder, copy `InterVariable.woff2` and `InterVariable-Italic.woff2` into `my-reels/public/fonts/inter/`.
3. Also put the zip's `LICENSE.txt` in that folder. The font's licence asks you to keep it with the files.

### 4. Add the parts

Copy the `parts` folder to `my-reels/public/parts/`. The showcase uses them (it fails to render without them).

### 5. Register the showcase

Open `src/Root.tsx` and replace its contents with:

```tsx
import React from "react";
import { Composition } from "remotion";
import { Showcase, SHOWCASE_SECONDS, AppleTokens } from "./kit";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Showcase" component={Showcase} durationInFrames={Math.round(SHOWCASE_SECONDS * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Tokens" component={AppleTokens} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
```

Run `npm run dev` (or `npx remotion studio`). You should see **Showcase**: about 28 seconds of every part animating, ending with the envelope coming apart and the rule book in motion (tier captions, chapter chip, kicks, a 3D flip, transitions). **Tokens** is a one-frame sheet of the colours, type, radii, materials and springs.

### 6. Add the skill to Claude Code

1. Create the folder `~/.claude/skills/apple-style-reels/` (on Windows: `C:\Users\<you>\.claude\skills\apple-style-reels\`).
2. Put `SKILL.md` and `RULES_CARD.md` in it.
3. If your kit is not at `src/kit`, change the one line under **Your kit folder** in `SKILL.md`.

---

## Your first prompt

Open Claude Code in `my-reels` and try:

> Make a 15-second Apple-style reel that says "Your inbox, handled while you sleep." Light act: a phone where three notifications land, then a widget counting replies sent. Then turn to dark for the payoff: a Dynamic Island that counts up to 47. Follow the rule book. Render 4 stills so I can check it.

Then render the video:

```
npx remotion render <CompositionId> out/reel.mp4
```

Good follow-ups:

- "Make the hook hit harder in the first second."
- "There's a dead stretch around 6 s. Put a step machine inside the hero."
- "Check every text size is at least 28 px and inside the safe zones."

---

## FAQ

**Is this an official Apple thing?**
No. It's an independent, made-from-scratch kit that imitates the general iOS 26 style. Apple isn't involved and doesn't endorse it.

**Can I post videos I make with it, including for clients?**
That's the point of it: no Apple font, no Apple logo, no SF Symbols, made-up app icons. Two things stay your job: don't add Apple's logo or real app icons yourself, and don't present your video as coming from Apple.

**Why Inter and not SF Pro?**
Apple's font licence only allows it for mock-ups of software for Apple's own platforms. Marketing videos aren't that. Inter is close in feel and free to use anywhere.

**The glass looks flat or grey.**
Glass needs something colourful behind it. Put an `AppleStage` (or a photo) under it. And never fade a parent of a `Glass` with CSS `opacity`, `filter`, `clip-path` or `mask`: the blur silently stops. Pass `opacity` to the component itself.

**Rendering is slow.**
Each glass panel costs render time (backdrop blur). Unmount panels that are off screen, and avoid stacks of shadows on things that stay up the whole video.

**The text looks a bit off before it loads in the studio.**
`<AppleFonts />` must be in every composition. It holds rendering until Inter is loaded.

**Can I change the colours or make my own app icons?**
Yes. Pass any colour where a system colour name is accepted, and make an `AppSpec` (`{ name, glyph, colors: [top, bottom] }`) for your own made-up app.

**Can I use the parts?**
Yes, under CC BY 4.0: use and change them anywhere, including client work, and credit "Glossy parts by Black Diamond, CC BY 4.0" somewhere sensible (a caption, the description, your credits).

**Does it do real refraction like the real Liquid Glass?**
No. It's blur, saturation, an edge light and a moving sheen. At phone-video size it reads as glass and renders fast.

**Can I make more glossy objects?**
Yes. Any image generator that does "glossy 3D emoji-style object, soft gradients, white rim light, no text, plain background" will match. Cut it to a transparent PNG, and split anything that should move on its own (a wing, a lid, a handle) into its own file.

---

## Licences

- **Kit code and skill:** MIT (`LICENSE`). Keep the licence file with the code.
- **Framework7 credit:** the glass edge-light values and some component sizes are based on Framework7 (framework7.io), MIT.
- **Sample parts:** CC BY 4.0 (`parts/LICENSE`). Credit: "Glossy parts by Black Diamond, CC BY 4.0".
- **Inter font:** SIL Open Font License 1.1, by the Inter project authors (rsms). Download it yourself from the official repo.
- **Remotion** has its own licence: free for individuals and small companies, a company licence for larger teams (remotion.dev/license).
- Apple, iPhone, iOS, Dynamic Island, Liquid Glass and SF Pro are trademarks of Apple Inc. They're mentioned here only to describe the style. This kit is not affiliated with or endorsed by Apple.

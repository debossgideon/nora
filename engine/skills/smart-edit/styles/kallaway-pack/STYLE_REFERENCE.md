# Editing Style Reference

## Category index (check this first)

Before every edit, ask these three questions: (1) which template or style, (2) which platform, (3) what kind of video. Then pick a style from the category below. Every new style gets added under at least one category.

| Category | Drive folder | Styles |
|---|---|---|
| Podcast (clips from a conversation, 2+ people) | `NORA/POST/01 Podcast` | none yet |
| Talking head (one person to camera, educational or opinion) | `NORA/POST/02 Talking Head` | 01, 02, 03 (vertical) · 04 (horizontal long-form) |
| Lifestyle / Vlog (b-roll, day-in-life, story) | `NORA/POST/03 Lifestyle` | none yet |
| Faith & Relationships / Motivational (sermon or teaching clips, emotional stories) | `NORA/POST/04 Faith & Relationships` | none yet |
| Promo / Ads (product, event, offer, results) | `NORA/POST/05 Promo` | 03 (results and proof) |

**Platform presets:** IG Reels / TikTok / YT Shorts = 9:16 1080x1920, burned-in word captions, hook in the first 1.5 s · YouTube long-form = 16:9, chapters · Facebook = 9:16 or 4:5.

---

## 01 — "Dark Canvas Split Explainer"

**Source:** `kallawaymarketing_1795444334_4036781868013833967_67218622229.mp4` (@kallawaymarketing)
**Specs:** 9:16 · 720x1280 · 24 fps · 1:31 · ~13 hard cuts (avg 1 every ~7s)
**Genre:** talking-head educational / "framework" explainer (marketing, strategy, trends)

### One-line summary
The frame is split in two: a **black dotted-grid "whiteboard"** on top where motion graphics build the idea, and a **rounded-corner talking-head card** on the bottom. Every few beats it **punches in to a full-screen close-up** for emphasis, then returns to the split.

### Layout (the signature)
| Zone | What's there |
|---|---|
| Top ~8% | **Section title**: 2 lines, white bold grotesk (Inter / Helvetica Now Bold style) with **one word in an italic serif** (e.g. "This Is How AI *Changed* Social Media Forever"). Stays fixed for the whole section. |
| Middle ~55% | **Graphics canvas**: near-black (#0B0B0B) with a faint dot grid. Diagrams, timelines, phone-mockup cards, B-roll. |
| ~65% line | **Single-word caption**: white, bold, centered, sits just above the speaker card. |
| Bottom ~27% | **Speaker card**: talking head cropped wide, rounded top corners (~24px), the hands sometimes break out of the card's top edge. |

### Two shot modes (alternating)
1. **Split mode** (about 70% of runtime): canvas + speaker card. Used whenever a concept is being *shown*.
2. **Full-frame punch-in** (about 30%): tight close-up of the speaker (slight zoom-in, about 120–140%), the single-word caption moves to the center of the chest. Used for opinions, the hook, transitions and "here's why" moments. Sometimes an **italic serif keyword** fades in over the face (e.g. *Application Content*).

### Motion graphics language
- **Timeline / tree diagram** as the main visual metaphor: thin white lines, a **red dot node** (#C8102E) marks the "current" point, labels in **outlined pill boxes** (white 1px stroke, small bold text).
- **Year scrubber**: big bold years (2021 → 2024 → 2026) slide horizontally with **motion blur**, tick marks below.
- **Branching labels**: Entertainment / Storytelling / Educational → Application / Tactical Edu. / Eduslop. New buckets pop on, and at the end the "good" ones **turn green** (#1E7A1E fill).
- **Camera moves on the canvas**: smooth push-ins and lateral pans across the diagram (virtual camera, ease-in-out), with blur on fast moves.
- **Example clips as rounded phone cards** (about 12px radius, thin light border) that slide in from the side in a **horizontal carousel**, with the neighbours peeking in at the edges. Creator handle pills sit on the bottom of the card.
- **Light sweep / glow arc** behind the card when it is revealed.
- **Stat callouts** on a desaturated card (e.g. ♥ 270K, 💬 75K) in big bold white type.
- **Small italic serif annotations** next to cards ("Amazing at building authority", "Tough to scale") build line by line.

### Captions
- **One word at a time**, synced to speech; no box, no stroke, no colour pop.
- Bold sans, white, about 6% of frame height. Punctuation is kept ("content.", "2024,").
- Position: fixed above the speaker card in split mode, centered on the chest in full-frame.

### Typography system
- **Primary:** heavy grotesk (Inter Bold / Helvetica Now Display Bold / SF Pro Bold).
- **Accent:** condensed italic serif (Editorial New Italic / PP Editorial / Instrument Serif Italic) for **one emphasis word** per title, plus annotations.
- Mixed in one line: `Bold Sans + *Italic Serif* + Bold Sans`.

### Colour palette
| Role | Colour |
|---|---|
| Background | #0B0B0B with a #1A1A1A dot grid |
| Text / lines | #FFFFFF |
| Accent / node / CTA | #C8102E (deep red) |
| "Winner" state | #1E7A1E (green) |
| Speaker footage | dark moody grade, teal + warm practicals, low key |

### Pacing and audio
- Fast, dense talking track, no dead air (jump-cut tightened).
- Graphics change every 1–3 seconds even when the camera cut doesn't, so the *canvas* carries the pace.
- Subtle music bed; light whooshes on carousel slides and year scrubs.

### Structure (as used)
1. **Hook** (0–5s): title "This New Type Of Content Is Going *Crazy Viral* Right Now" + fast example-clip montage + a stat card.
2. **Context / Past**: "How Social Media Used To Look", timeline to 2024, 2 then 3 content buckets, examples.
3. **Shift**: "How AI *Changed* Social Media", timeline to 2026, new buckets (Application, Tactical Edu., Eduslop).
4. **Deep dive**: each bucket gets a carousel of examples (Scenarios / Case Studies / Hypotheticals / Live Builds).
5. **Payoff**: "These Formats Will *Change* Social Media Forever"; winning buckets turn green.
6. **CTA**: "Comment *"Format"*" + a red highlight bar "To Get The Doc" over a grid of document pages flying in.

### When to use it
Frameworks, "how X changed", trend breakdowns, category maps, anything with **a structure you can draw**. Less suited to vlogs, emotional storytelling or product glamour.

### How to recreate (quick checklist)
- [ ] 1080x1920 comp, #0B0B0B background + dot-grid overlay at 8–10% opacity
- [ ] Speaker plate: rounded-rect mask on the bottom ~27%, slightly scaled up so the hands overlap the top edge
- [ ] Section title layer: bold sans + one italic serif word, fixed top
- [ ] Word-by-word caption (CapCut "single word" / Premiere captions, 1 word per segment)
- [ ] Timeline/tree built from shape layers: white 2px lines, red dot node, outlined pill labels
- [ ] Virtual camera (null/parent) to push and pan around the diagram, with motion blur on
- [ ] Phone-card carousel for examples, about 12px radius, thin border, edges peeking
- [ ] Full-frame punch-in every ~6–10s for emphasis beats
- [ ] Red CTA bar end card with a grid of "lead magnet" pages

**Tags:** `split-screen` `talking-head` `motion-graphics` `timeline` `word-captions` `dark-minimal` `serif-accent` `educational` `lead-magnet-CTA`

---

## 02 — "Neon Glass Concept Board"

**Source:** `kallawaymarketing_1795618427_4038261881700681696_67218622229.mp4` (@kallawaymarketing)
**Specs:** 9:16 · 720x1280 · 24 fps · 1:30 · ~9 hard cuts
**Relation:** a variant of **#01**. It keeps the same split layout, word captions and punch-ins, but the canvas swaps flat diagrams for **glowing 3D objects and glass tiles**. Use it when the idea is a *concept* rather than a timeline.

### What's different from #01
- **3D glass keycap tiles**: dark rounded squares with soft bevel and inner glow, holding a number (italic serif "1", "2") or an icon (eye, hawk). They act as **chapter markers**; the active tile scales up and the others dim and blur.
- **Concept icon + label lockup**: an icon tile on top, then the name of the idea ("Visual Alignment", "*Hawk Eye* Narratives"). It moves up to become the **section header**, replacing the 2-line title.
- **Glowing 3D objects as metaphors**: a wireframe brain that fills **green, then yellow, then red** to show comprehension draining away; a neon **red cone/funnel** with a glowing dot for "setup, context, point"; an orbiting light line.
- **Neon glow on everything**: soft bloom on white type, red and green emissive colours, a vignette pulling to black.
- **Meter graphics**: a vertical "Understanding Level" bar (green to red gradient) next to a retention-graph card; a horizontal **progress bar** under B-roll that fills as the story advances.
- **B-roll in glass frames**: 16:9 clips (e.g. MrBeast footage) in rounded frames with a glow border, ending in a **3x3 clip-grid recap**.
- **Hook**: thumbnails of example videos in a **red circle**, which scatter outward around a red "*Storytelling Hack*" tag.
- **CTA comes before the last section**, not at the very end: "Comment *"Story"* / To Get The Doc" (red bar), then a full-frame close-up wrap-up.

### Palette shift
Black + white glow + **emissive red** #E0202E + **emissive green** #39D353 + warning yellow. The dot grid is still there, but darker and vignetted.

### Recreate checklist
- [ ] Everything from #01 (split layout, captions, punch-ins)
- [ ] Glass tile: rounded rect, gradient #2A2A2A to #111, 1px inner highlight, outer glow
- [ ] Glow (bloom) pass on all type and lines
- [ ] One 3D or wireframe "hero object" per section that changes colour to show state
- [ ] Progress bar or meter to visualise "how much is left / lost"

**Tags:** `split-screen` `glow` `3D-icons` `glassmorphism` `concept-metaphor` `meter-graphics` `word-captions`

---

## 03 — "Red-Line Receipts Explainer"

**Source:** `kallawaymarketing_1796135585_4042600277926286797_67218622229.mp4` (@kallawaymarketing)
**Specs:** 9:16 · 720x1280 · 25 fps · 0:50 · ~11 hard cuts (avg 1 every ~4.5s, the fastest of the set)
**Relation:** also built on **#01**, but tuned for **money / results / proof** content. The canvas is full of *receipts* (dashboards, earnings screens, phone mockups), and red does all the work.

### What's different from #01
- **Red highlighter titles**: each title line is wiped on behind a **solid red highlight bar** ("Your Short-Form Videos On X", "And Made $5,000"), or underlined with a thin red rule. The italic serif accent word stays ("I Posted My *Best-Performing* Videos").
- **Ticking money counter** in a small red pill above the visual: $979 → $9,613 → $18,248 → $26,883, counting up with the narration.
- **Real UI screenshots as evidence**: payout dashboards, bonus screens and profile grids, clean and readable, each with a **red under-glow**. They slide in like cards.
- **Phone mockups** (thin black iPhone frame) showing the IG/TikTok/YT grid, with a **"Crosspost" pill** animating between two phones to show the action.
- **Red circle spotlight**: a translucent red disc that slides over the part of the screen being talked about.
- **Calendar grid** (28 days) that fills with thumbnails and **green check marks** day by day to show consistency.
- **Big revenue card**: dark red gradient card with a large white number ("$6,000", "Days 15") and a big watermarked logo behind it.
- **Logo reveal** with a small red "• NEW" kicker above it and an italic serif word below ("X Content Rewards *Program*").
- **CTA twice**: once in the middle ("Comment *"CREATOR"*" in big red italic serif, plus a red "Application Link — sent to your DMs" button) and again as the end card.

### Palette shift
Pure black canvas (the dot grid is nearly invisible) + white + **signal red** #D6001C for highlights, glows and buttons + **money green** #2ECC71 only on dollar figures and check marks.

### Recreate checklist
- [ ] #01 split layout and word captions
- [ ] Title animation: red rectangle wipes left to right, then the text reveals over it
- [ ] Number counter (Text > Numbers / Slider expression) for every $ figure
- [ ] Screenshot cards: white UI, 12px radius, red outer glow 20–30px
- [ ] Red translucent spotlight circle with a slight blur edge
- [ ] Mid-roll + end CTA with a keyword in red italic serif and a red button

**Tags:** `split-screen` `proof-receipts` `money-counter` `red-highlight` `UI-screenshots` `phone-mockup` `results-content` `double-CTA`

---

## 04 — "Midnight Glass Long-Form"

**Source:** `kallawaymarketing_1796960096_4049515472495729624_67218622229.mp4` (@kallawaymarketing)
**Specs:** **16:9** · 1920x1080 · 30 fps · **19:56** · ~60 A-roll cuts (~1 every 20s), plus graphic cutaways roughly every 10–40s
**Genre:** long-form YouTube teaching video (numbered "X Ways To…" framework)
**Relation:** the **horizontal, long-form sibling** of the shorts style. Same "draw the framework" idea, but a **navy/blue glassmorphism** look and full-screen graphic cutaways instead of a split screen. **No word-by-word captions.**

### Layout and shot types
1. **A-roll**: a medium shot of the speaker at a podcast mic, dark studio with **cyan LED strips** and a warm practical lamp, shallow depth of field. Occasional push-in to a closer crop for emphasis.
2. **A-roll + floating glass overlays**: frosted rounded cards float in the empty space either side of the head (creator avatars with handles, numbered boxes 1–6, stat cards "2M+ Followers / 1B+ Views", small tool icons). The **lower-left "Takeaway"** title + one-line summary works as a lower third.
3. **Full-screen graphic cutaways** on a **deep navy gradient** (#0A1428 to #13294B), for:
   - **Chapter menu**: a "6 Ways To Grow Faster" grid, 2x3 cells drawn with glowing node-dot corners and huge numbers 1–6. It **returns between every chapter**, and the current number swaps for its icon + name ("#1 Visual Moats", "#3 Anti-Slop Protocol").
   - **Mind-map / tree**: a label on the left branching to a stack of glass list items, each with an outline icon, a title and small grey description ("Visual Style → character, set, layout, branding, motion…").
   - **Kinetic text**: a sentence types or fades on word by word along a **glowing wave line**, with key words in bold white and the rest grey.
   - **Example breakdowns**: "Example:" quote card + "1st Way / 2nd Way…" variations with a blue tag pill ("Monotone with no rhythm" → "Right emphasis and rhythm"), with a small vertical speaker clip on the right.
   - **Data visuals**: dot clusters converging (the "Post AI Era" bar), a pie of coloured dots, node/network diagrams with orange glowing icons.
   - **2x2 framework cards** ("The 4 S's of Hookwriting"): glass tiles with a neon-blue outline icon that light up one at a time.
4. **Screen recordings** (YouTube, web pages, AI tool chats) in a **window with a blue outer glow**, on the navy background, with slow push-ins; URLs shown as pill tags.
5. **Social-proof walls**: grids of the creator's own short-form thumbnails.

### Typography and colour
- Clean geometric sans (SF Pro / Inter Medium–Semibold), white with a **soft blue glow**. Italic serif accents only on the website plug ("views into *leads and sales*").
- Palette: navy #0B1730 → #1B3A6B gradient, **electric blue** #3D7BFF for glows/outlines/tags, white, grey #8A94A8 for secondary text, small **orange** #FF8A3D accents on icons.
- Glass: 10–15% white fill, background blur, 1px light border, outer blue glow.

### Pacing
- A-roll carries the talk; graphics land on every key *term* or list, holding for 3–10s.
- Chapter-grid return = a clear "where are we" reset for a 20-minute watch.
- Light whooshes and soft risers under the graphic builds; a calm music bed.

### Structure (as used)
Cold-open hook over A-roll + floating avatars → title grid "6 Ways…" → credibility stats (2M+ / 1B+) → chapter 1…6 (concept → mind-map → examples → screen demo → "Takeaway" lower third) → product/website plug mid-video → recap.

### When to use
Long-form YouTube tutorials and frameworks, courses, webinars, any **horizontal** talking-head video that needs to feel premium and calm rather than frantic.

### Recreate checklist
- [ ] 1920x1080, navy radial gradient background comp for cutaways
- [ ] Glass card preset: rounded rect, fill white 10%, background blur, stroke white 15%, outer glow #3D7BFF
- [ ] Chapter-grid comp reused between sections (swap number → icon + name)
- [ ] Mind-map template: left label → bracket lines → stacked glass list items
- [ ] Kinetic sentence reveal along a glowing bezier line
- [ ] Floating overlays tracked into the empty space beside the speaker on A-roll
- [ ] "Takeaway" lower third: bold title + grey one-liner, bottom-left
- [ ] Screen recordings in glowing browser windows, with slow scale 100→105%

**Tags:** `long-form` `16:9` `youtube` `glassmorphism` `navy-blue` `chapter-grid` `mind-map` `kinetic-type` `screen-recording` `no-captions`

---

## Style family notes (01–04)

All four come from the same creator and share one system. Use these rules to mix them:
- **Constant:** dark backgrounds, white bold sans + **one italic serif accent word**, "draw the framework" graphics, punch-in close-ups for emphasis, a "Comment *keyword*" lead-magnet CTA.
- **Pick by content:**
  - **#01** for timelines and categories.
  - **#02** for abstract concepts and metaphors.
  - **#03** for results, money and proof.
  - **#04** for long-form horizontal videos.
- **Accent colour signals the mode:** red = attention/proof (01, 03), red + green glow = good/bad states (02), blue = calm and premium (04).

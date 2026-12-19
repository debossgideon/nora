# Style library: 14 editor styles, mapped to this pipeline

Researched 2026-12-12 from public breakdowns of top short-form and YouTube editors
(sources at the end; most are tool-vendor blogs, so numbers are their claims, not
measured by us). Each style is a **recipe of options this pipeline already has**,
so picking one is a config choice, not a rebuild.

**House rules still win** (video-director §1): every spoken word stays in order,
no colour grade, storyboard first, 4K, SFX on graphics, @pamtechmedia, two post
captions. A style that "cuts filler" or "grades" only does so if the user asks
on that video. Default for talking-head reels stays **warm-serif**.

How to apply a style: set `overlays.captionStyle` (+ `captionAccent`), pick the
graphics listed, and name the style in the storyboard ("Style: Hormozi").
Run `scripts/retention-check.mjs` and hit that style's pacing target.

| # | Style (who it's from) | Best for | Captions (`captionStyle`) | Cut / change pace | Graphics + motion | Sound |
|---|---|---|---|---|---|---|
| 1 | **Warm-serif** (house, from @brand.nat) | Personal stories, advice, brand talks | `warm-serif`: 2–4 words, yellow italic-serif keyword | change every 1–3 s | hook title + pill, sparkle sections, emphasis lines, comment card | Mixkit UI kit −21, optional Rising Pulse |
| 2 | **Hormozi** (business value bombs) | Tips, offers, sales, "how to make money" | `hormozi`: 3 words, heavy caps, black stroke, said word turns yellow, keyword green | change every ~1.5 s, punch-in on every cut | emoji/icon pops on nouns, fx `badge` for numbers, `meter` for money | tick on emphasis, pop on badges; no music or a low bed |
| 3 | **MrBeast retention** | Challenges, reveals, big claims, giveaways | `beast`: 1–2 giant words punch in, yellow second word | change every ≤ 1 s in the hook, 2–3 s after | stake on screen from 0 s (hook title = the promise), countdown/`meter` progress, re-hook cards | whoosh + impact on every graphic; music bed −20 |
| 4 | **Karaoke / Submagic modern** | Fast talkers, podcast clips, Pidgin (helps reading along) | `karaoke`: full line dimmed, words light as said | change every 2–3 s | section titles, light punch-ins | SFX on sections only |
| 5 | **Ali Abdaal calm-teacher** | Productivity, lessons, book takeaways | `minimal` or `reveal` | change every 3–5 s (calmer; WARN in check is fine) | fx `recap` lists, numbered `sections`, layouts STACK/CARD | lo-fi bed −22, soft pops |
| 6 | **Dan Koe minimal** | Philosophy, mindset, long-form clips | `minimal`, keyword in white serif | single takes OK; cut every 2.5–6.5 s | almost none: one emphasis line per idea, plain outro | no SFX except outro chime; ambient bed −24 |
| 7 | **Iman Gadzhi premium motion** | Business authority, agency/brand promos | `neon` (white/gold accent) or `minimal` | change every 1–2 s | glass cards, UI mock-ups, icon grids (`grid`, `card`), night-glass look | whoosh on every move, risers before reveals, music −18 |
| 8 | **Johnny Harris / Vox documentary** | Explainers, news, "why X happened" | `minimal` lower third, captions only where needed | chart/map every 8–10 s | maps, charts, archival stills with slow push-in, lower-thirds | voice forward, music low −24, paper/whoosh SFX |
| 9 | **Greenscreen explainer** | Commentary on a screenshot, tweet, article, chart | `reveal` on a chip (keeps the visual clear) | swap side visual every 4–6 s | `npx hyperframes remove-background` + speaker in a third, proof card on the other side (layout CARD) | popups on each new visual |
| 10 | **UGC / POV phone-native** | Product reviews, day-in-life, testimonials | `karaoke` or `minimal`, casual text ("ok wait") | real-time, few cuts, product close-up about halfway | almost no graphics; one price `badge`; comment card | natural sound, one ding on the product |
| 11 | **Kallaway split / K1 Dark Canvas Split** (user's reference, 2026-12-18; on request) | Frameworks, timelines, categories, business teaching | 1-2 words, heavy sans, hard swap, key term in italic serif | new graphic every 0.5-1.5 s, layout cut every 2-18 s (~8.5 cuts/min) | `kallaway-split/STYLE.md` + `kallaway-pack/STYLE_REFERENCE.md` § 01: diagram stage + pop-out presenter card | bass bed if approved, pops/ticks/typing on builds |
| 12 | **K2 Neon Glass Concept Board** (user's reference, 2026-12-18; on request) | Abstract concepts, metaphors, "why your X fails" | as #11 | ~6 cuts/min; glowing object changes state every 2-4 s | `kallaway-pack/STYLE_REFERENCE.md` § 02: glass keycap tiles, glowing 3D hero object, meters, bloom | whoosh on tiles, rising tone on meters |
| 13 | **K3 Red-Line Receipts** (user's reference, 2026-12-18; on request) | Results, money, proof, case studies, promos | as #11 | fastest: ~13 cuts/min | `kallaway-pack/STYLE_REFERENCE.md` § 03: red highlighter titles, money counters, screenshot cards, calendar fill, double CTA | cash/tick on counters, pop on cards |
| 14 | **K4 Midnight Glass Long-Form** (user's reference, 2026-12-18; on request) | 16:9 YouTube tutorials, "X ways to…", courses | none (lower-third "Takeaway" only) | A-roll cut ~3/min, graphic cutaway every 10-40 s | `kallaway-pack/STYLE_REFERENCE.md` § 04: navy glassmorphism, chapter grid, mind-maps, floating overlays | soft whooshes + risers, calm bed |

Visual gallery of #11–14: `kallaway-pack/gallery/index.html` (see `kallaway-pack/README.md`).

## Caption rules that hold across styles (from the research)

- 1–3 words per beat for fast styles, up to 6 for calm ones; never full-sentence all-caps
  except the Hormozi/beast presets, where the caps are the look.
- Highlight 1–2 key terms per clip, not every line (`keywords` = one per caption max).
- Keep captions in the middle ~60% of the frame: platform UI covers the bottom ~15–20%
  (our safe zone already keeps clear of the bottom 450 px and top 220 px).
- One caption style per account for 4–6 weeks before judging it; compare 3-second
  retention and average watch time after 7 days.
- Proofread names, Pidgin and numbers (corrections) before the render.

## Picking a style (default logic)

0. **Ask first, every new video** (user, 2026-12-19): before planning, ask in one message
   (1) which style: the **default warm-serif**, one of K1–K4 (Kallaway pack), another style
   from this table, or Brand Nat codes; (2) which platform; (3) what kind of video
   (see the category index at the top of `kallaway-pack/STYLE_REFERENCE.md`). Offer to open
   `kallaway-pack/gallery/index.html` so they can see them. Skip only what the user already said.
1. **No answer or "default" = warm-serif** (user, 2026-12-18: "Keep warm-serif"). Never switch
   on topic alone.
2. If another style would clearly suit the video, offer it as one line in the storyboard:
   fast money/offer tips → Hormozi; hype/reveal → beast; calm teaching → Ali Abdaal or
   Dan Koe; explainer with visuals → documentary or greenscreen; framework/timeline → K1;
   concept/metaphor → K2; results/money/proof → K3; 16:9 long-form tutorial → K4.

## Sources

- OpusClip, [11 editing aesthetics 2026](https://www.opus.pro/blog/editing-aesthetics-dominating-short-form-2026) and [50 editing tips from 13.5M clips](https://www.opus.pro/blog/video-editing-tips)
- ClipSpeed, [11 caption styles ranked](https://www.clipspeed.ai/blog/11-caption-styles-ranked-viral-performance-2026.html)
- Submagic, [Hormozi captions](https://www.submagic.co/blog/how-to-make-alex-hormozi-captions); OpusClip, [Hormozi style guide](https://www.opus.pro/blog/create-videos-in-alex-hormozi-style-the-ultimate-guide)
- BlitzCut, [MrBeast pacing](https://blitzcutai.com/blog/mrbeast-pacing-for-mortals)
- Choppity, [Ali Abdaal style](https://www.choppity.com/tools/recreate-video-editing-style/ali-abdaal/); SendShort, [Iman Gadzhi style](https://sendshort.ai/guides/iman-gadzhi-style/)
- Descript, [editing short-form](https://descript.com/blog/article/edit-short-form-video); CapCut, [first-3-second hooks](https://www.capcut.com/create/short-form-video-hooks-first-3-second-patterns)

# Storytelling with graphics (2026-12-12)

The user's rule: **the spoken story stays in its original order**. So we tell a
better story with what's ON screen: what the viewer reads, sees and hears at each
moment. Apply this while planning `overlays.json`, before the storyboard.

## 1. Find the beats (read the transcript once, label each line)

| Beat | What it is | Graphic that carries it |
|---|---|---|
| HOOK | the promise / stake / surprise in the first line | `hookTitle` (≤ 5 words) + pill, on screen from frame 0 |
| CONTEXT | who/why/when | small `section` label, captions only |
| TENSION | the problem, the cost, the "but" | emphasis line on the pain word, `meter` that drains |
| TURN | the insight, the method, the reveal | `section` title phrased as the answer, `card` / `grid` |
| PROOF | number, result, example | `badge` / `meter` / `card` with the figure |
| PAYOFF | the line people will quote | big emphasis word (≤ 12 chars) |
| CTA | what to do next, specific | comment/DM card or `outro`; "Comment GUIDE", not "follow for more" |

Write these labels in the storyboard table so the user sees the story shape.

## 2. Hook rules (first 3 seconds decide the view)

- Something moves in frame 0: hook title or intro, never a plain face.
- The hook title restates the **payoff**, not the topic: "₦250k/month job" beats "Hiring update".
- Hook types that work (most common in high-performing clips): shock/surprise,
  direct question, bold number, "you're doing X wrong", the stake ("I'm giving away…").
- If the best line comes later in the audio, **tease it on screen** in the hook
  (pill or caps line quoting it) instead of moving the audio. This is how we get
  "payoff first" without breaking the keep-the-order rule.

## 3. Hold attention (pattern interrupts)

- Something changes on screen every 1–3 s (cut, punch-in, graphic, layout move).
  `retention-check.mjs` flags any stretch over 4 s and fails over 7 s.
- **Re-hook at 25–45%** of the video (where viewers usually drop): a section title
  phrased as an open loop ("The part nobody tells you"), a progress meter, or an
  emphasis line.
- **Open loops**: name what's coming before it comes ("3 mistakes" → numbered
  sections 1/3, 2/3, 3/3). Close every loop you open.
- One emphasis beat per idea, about one every 15–30 s; spread them across the
  start, middle and end.
- Cover every concrete noun you can show (a price, an app, a city) with a quick
  card or badge; that's b-roll without footage.

## 4. Endings

- CTA in the last 20%, specific and matching the offer.
- **Loop the ending**: make the outro tagline echo the hook title's words so the
  replay feels seamless.
- Hold ≥ 1.2 s after the last word (`edl.holdSec`) so the outro reads.

## 5. Check before the storyboard

```bash
node SKILL_DIR/scripts/retention-check.mjs     # in the work dir; aim ≥ 80/100, no FAIL
```

Report the score and any WARN in the storyboard ("Retention check 90/100; one 5.4 s
stretch at 0:37, covered by a punch-in").

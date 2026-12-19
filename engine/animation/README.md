# FAQ animations (60–90 s)

Animated explainers that answer one question Degxifi's audience keeps asking
("What is liquidity provision?", "What is impermanent loss?", "How do I cash out USDT to naira?").
Ideas arrive daily in `reports/trends/` (section 3); the owner picks one, then Nora builds it.

## How one is made

1. **Brief:** copy `brief.template.md` into `videos/<slug>/BRIEF.md` and fill it from the chosen idea.
2. **Storyboard first** (house rule): scene list with the spoken line, the illustration and the
   on-screen keyword per scene, total length, music and voice choice. Wait for approval.
3. **Build** with the HyperFrames *faceless-explainer* workflow (install: `npx hyperframes skills`),
   using `brand/degxifi.md` and these rules:
   - 9:16, 2160×3840 export, 60–90 s, 6–9 scenes, one idea per scene.
   - Clean flat illustrations that draw themselves in; no stock-photo look; no real people's likeness.
   - Brand fonts (Montserrat body, League Spartan numbers, Instrument Serif italic keywords).
   - Captions always on (warm-serif preset), max ~6 words on screen besides captions.
   - Voice: ElevenLabs or the client's own recording; music bed Rising Pulse at −18 dB under voice.
   - Every crypto animation ends on "Not financial advice. Crypto carries risk." and the CTA.
4. **Sound:** UI SFX on every entrance (smart-edit kit), −14 LUFS, −2 dBTP.
5. **QA + publish:** same as reels: `export/`, `publish/make-social.mjs`, hosting, Metricool.

Worked example: `examples/worked-examples/3d-explainer/` ("Liquidity.", 75 s).

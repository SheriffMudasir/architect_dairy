---
name: architect-diary-episode
description: Produce an Architect Diary episode end to end — a 90–120 s vertical (1080×1920) architecture story documentary built to drive comments: cinematic full-bleed look (archive photos, posters, flash words, AI images), real interview/talk clips, isometric 3D, word-timed captions, a designed Gemini narrator voice, a Lyria score and SFX. Use when the user asks for a new episode, a video about a building/architect/unbuilt project, or to revise, re-voice, re-score or re-render an existing episode in this repo.
---

# Architect Diary — episode workflow

Everything lives in this repo. Episode 01 (`src/ep01`, Zaha Hadid's Tokyo stadium)
is the reference implementation: copy its patterns.

```
src/channel.ts           channel name + narrator voice-design prompt (shared)
src/theme.ts             palette (paper, ink, vermilion accent, timber…)
src/iso/engine.ts        orthographic 3D -> SVG engine (box, band, ellipse, lines, dots)
src/iso/models.ts        reusable models: city, park, sitePlate, people, bowl, bar, zaha, kuma…
src/shared/              Episode composition, Captions, Soundtrack, camera, timeline, types
src/epNN/script.ts       beats + headlines + music plan + sfx cues  (node-safe data)
src/epNN/world.ts        storyboard: SHOTS per beat + worldAt(tl, t) choreography
src/epNN/index.ts        EpisodeDef (compositionId)
src/episodes.ts          registry (new-episode.mjs edits it)
docs/epNN-research.md    every claim -> source
public/epNN/             audio/<beat>.wav, timeline.json, music.wav
public/sfx/              shared synthesized SFX (whoosh, thud, swell)
voice/narrator.json      the channel's designed voice id (reuse; never recreate casually)
```

## 0. Environment check (cloud sandbox)

Providers (voice, music, stock media, transcription) are chosen in `studio.config.json` —
this channel uses Gemini voice (designed voice id) + Lyria + Openverse. Change with
`npm run setup -- --voice … --music … --media …`; verify with `npm run doctor` (prints only
set/missing for keys). `.env` holds `STUDIO_KEYS_VIA_PROXY=gemini` because the Gemini key is a
network secret injected by the sandbox proxy. Provider code: `scripts/providers/*.mjs`.

Run once per session before generating anything:

```bash
curl -sS -H "x-goog-api-key: x" "https://generativelanguage.googleapis.com/v1beta/models?pageSize=300" | head -c 300
export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
```

- The Gemini key is a **network secret** on the `architect_dairy` environment
  (host `generativelanguage.googleapis.com`, header `x-goog-api-key`, no prefix). The
  proxy injects it — never ask for the key in chat, never print or commit it. If the
  call says "API key not valid", tell the user how to add the secret (that exact
  form: Allowed websites = the host; header `x-goog-api-key`; Prefix empty).
- Remotion cannot download its own Chrome here (remotion.media blocked) and Google
  Fonts are blocked: fonts are vendored in `public/fonts`, and `REMOTION_BROWSER`
  points at the preinstalled headless shell (find it with `find /opt/pw-browsers -name "chrome-headless-shell"` if the path changed).
- Allowed extra hosts on the environment: `generativelanguage.googleapis.com`,
  `ai.google.dev` (docs redirect to aistudio.google.com, which is blocked — read the
  `@google/genai` npm package's `.d.ts` files for API shapes instead).
- Stock media hosts allowed: `api.openverse.org` (search), `live.staticflickr.com`
  (downloads). Wikimedia (`upload.wikimedia.org`) rate-limits this shared IP (429) —
  pick Flickr-hosted results. Pexels stopped issuing API keys. Pixabay needs its key in
  the URL, so it can't be a network secret: it would have to be an environment
  variable `PIXABAY_API_KEY` (read on session start) plus hosts `pixabay.com`,
  `cdn.pixabay.com` — not set up yet; ask the user before relying on stock video.
- Node's `fetch` ignores the proxy unless `NODE_USE_ENV_PROXY=1` (already in every
  npm script — always run scripts via `npm run`, or you'll get ENOTFOUND).
- huggingface CDN is blocked, so there is no Whisper; `scripts/voice.mjs` has its own
  pause-anchored aligner (good enough for 2–4 word caption pages).

## 1. Scaffold

```bash
npm run new-episode -- ep03 "Short Title"
```

If an `epNN` with placeholder content (`TODO` headlines, `Untitled`) already exists for
the next number, fill it in instead of creating another one. To rename, change
`title` in script.ts and `compositionId` in index.ts.

## 2. Research (before writing a word of script)

- Use WebSearch (several searches in one turn). Collect dates, names, numbers, quotes.
- Fill `docs/epNN-research.md`: one row per claim with a source link. Mark anything
  not confirmed with ⚠ and tell the user before publishing. Where sources disagree
  on a figure, leave it out of the script.
- Avoid quoted insults or attributions you can't source; prefer "critics called it…".

## 2b. Stock photos (`npm run media`)

```bash
npm run media -- epNN search "Japan National Stadium" 20   # Openverse, CC0/BY/BY-SA only
npm run media -- epNN get <openverse-id> <short-name>       # -> public/epNN/media/<name>.jpg + credits.json
```

- Plan 6–10 photos: the real building(s), the people (portraits), the place (street,
  park, skyline), the aftermath. Our 3D model stays the hero for anything unbuilt.
- **Licence hygiene:** only CC0 / PDM / CC BY / CC BY-SA (we crop, tint, animate, so
  no ND; commercial use, so no NC). Skip uploads that look like re-posted professional
  work (e.g. "Portrait by <famous photographer>" uploaded by an aggregator account,
  news-agency photos like REUTERS/AP) — the CC label is probably invalid.
  Prefer prolific original photographers (e.g. Dick Thomas Johnson on Flickr) and
  government public-domain photos.
- **Look before you use:** build a labelled contact sheet and inspect it — titles
  lie (ep01's "Shinzo Abe" photos showed only an honour guard).
  ```bash
  S=/tmp/…/scratchpad/m; mkdir -p $S; i=0; for f in public/epNN/media/*.jpg; do ffmpeg -v error -y -i $f -vf "scale=300:300:force_original_aspect_ratio=decrease,pad=300:300:(ow-iw)/2:(oh-ih)/2:white,drawtext=text='$i':x=4:y=4:fontsize=18:fontcolor=red" $S/$(printf %02d $i).png; i=$((i+1)); done; ffmpeg -v error -y -pattern_type glob -i "$S/*.png" -vf tile=6x2 $S/sheet.jpg
  ```
- **When you can't get a picture, ask the user for it** (they prefer this): list exactly which
  images you need, with Commons/Flickr links where you know them. In this sandbox Wikimedia
  downloads are blocked (429) and Openverse throttles for hours after a burst — don't wait on it.
  User-supplied images: convert with ffmpeg into `public/epNN/media/<name>.jpg` and add a
  `credits.json` entry by hand (`creator`, `license`, and an on-screen `label`, e.g.
  `"ARCHIVE · VIA WIKIMEDIA COMMONS"`). Flag late-life portraits and © watermarks (likely still in
  copyright) and remind the user to check each file page before posting.
- Images that arrive **mid-turn** (while a command is running) are visible but not saved to disk —
  ask the user to resend them as a new message.
- Small images (< 600 px): never full-bleed — use `layout: "wide"` (landscape) or a `poster` (people).
- People without a usable photo get a type-only name card (initials monogram) — fine.
- Delete unused downloads and their `credits.json` entries. Credits shown in-video
  (each photo's credit line + the end card) are generated from `credits.json`, so
  CC BY attribution is automatic; also paste `npm run media -- epNN credits` into the
  video description.

## 2c. Retention rules (learned from our own Instagram analytics — non-negotiable)

| Ep | Length | Views | Avg watch | Notes |
|---|---|---|---|---|
| 01 | 1:42 | 1,559 | 31 s | explainer |
| 02 | 2:02 | 548 | — | skip rate 68%; 100% → ~25% in 5 s (opened on blank paper) |
| 04 | 2:00 | 4,420 | **1m 8s (~57%)** | story/legal fight; 36 shares, 27 saves, 3 reposts, **1 comment**; 12 profile visits → 6 follows; 88% from Reels tab |
| 05 | 1:47 | 1,532 | — | Kéré; **~50% gone by 3 s** (statement hook "FIRST AFRICAN PRITZKER WINNER", unknown face to US/UK); 2 shares, 14 saves, 3 comments (rate 0.3%, "higher"), 2 follows |
| 06 | 2:04 | ? | ? | Bauhaus — first cinematic-look episode (posters, flash words, paper-craft AI) |
| 07 | 1:55 | 952 (589 IG) | 25 s (22%) | "Is fashion design?" real clips + comment engineering: **best skip rate (33%) and best comment rate (0.6%, 4 comments, 2 reposts)** but small reach; lost 55%→35% between 5–10 s at the cut from her clip to narrator exposition; audience India 25% + **Qatar 22%** (topic pulled the Gulf), US 8%; 0 follows |
| "$88M" | 1:58 | 2,000 | 41 s (35%) | made outside this pipeline in the old paper/iso look: billionaires suing their own NYC skyscraper — **US 27% (best ever)**, skip 43%, 4 shares, 0 comments, 0 follows; topic beat style |
| 08 | 2:09 | 1,249 | **18 s (14%)** | made outside this pipeline: "IS AI KILLING ARCHITECTS?" over an unknown talking face; **skip rate 55%**, ~35% left at 3 s; 8 shares, 1 comment, 3 follows; audience shifted younger + India 17% (US 10%, UK 7.5%) |

Ep04 retention: 100% → ~70% by 3 s → ~55% by 15 s, then **flat ~50% to 1:40**, 28% at 2:00.
Lessons: **story format (people + conflict + money + twist) holds viewers; length is not the
problem; the first 15 seconds are.** Audience (ep04): 80% men; ages 35–44 24%, 25–34 21%, 45–54 20%,
55+ 28%, under 25 only 7%; US 13.5%, UK 12.6%, India 6.6%, UAE 6.5%, Nigeria 5% — older,
professional, shares more than it comments.

**Length**: 90–120 s for story episodes (16–18 beats, ~250–280 words); 45–60 s only for a single
quick fact. Never pad — every beat must move the story.

**The 15-second rule** (check every script against it before voicing):
- Beat 1 (≤ 5 s) states the hook *and* the twist; beat 2 (≤ 5 s) states the stakes. By ~10 s the
  viewer must know who, what, and why it matters.
- Something new on screen every 2–3 s until 15 s (photo → card → stamp → 3D move). No slow
  animation that holds one image for > 4 s in the first 15 s (ep04's 6.6 s letters sign = the drop).
- Frame 0 = the most striking image, a **face** when the story has a person, never blank paper or a
  fade-in. `hook: { lines, until: ~3, top }` — big on-screen text from frame 0; set `top` so it
  sits **below the face** (≈ 980–1000 for a portrait). Narration starts at 0.1 s with a hit.
- Re-hook every ~10–15 s ("But…", "Then…", a new date stamp).

**Comment engineering** (our weakest metric — every script must plan these, by timestamp):
1. **Pick a side early (~10–15 s)**, *before* the answer: "Team Foster or Team Mayassa? Comment it."
   → `prompts: [{ beat, text, from, untilBeat }]` + `pause: ~1.5` on that beat. One-word comments
   are the easiest to leave.
2. **A contradiction to catch / a guess before a reveal** — "If everything is designed, how can
   fashion not be?"; Kandinsky's colour test with a `pause: ~2` before the answer.
3. **A second argument mid-video** that splits the audience again ("Did he back down, or did she
   miss his point?").
4. **Binary CTA + tag** at the end (`cta`): "Is fashion design? YES or NO" / "…and tag the friend
   who'll disagree." Never an abstract question.
- **Steelman both sides; the narrator never picks a winner** (a settled argument gets no comments).
- Posting playbook to give the user every time: upload the cover; caption ends with the question;
  **a pinned comment where the user takes a playful side** ("I'm Team Mayassa. Change my mind 👇");
  reply to every comment in the first hour with a question back; a Story with a poll sticker
  linking to the Reel; tag the people/organisations featured.
- A "follow" reason: name a series ("Architecture's Dark Secrets, Part 1") and tease the next episode.

**Loop + cover**:
- Loop ending: the last beat returns to the opening image/face; `endCard: false`.
- `cover: { lines, beat, offset, style: "hook" }` reuses the hook title exactly as it appears at
  frame 0 (the user prefers this); otherwise `lines/sub/top`. Keep titles off faces.
  Remind the user to upload `out/epNN-cover.png` as the Reel cover (Instagram otherwise picks a
  mid-video frame).

**Topics** that fit: people + conflict + money + a twist (estates, lawsuits, rivalries, underdogs,
"never built", disasters). Lean into where the viewers are: UK, US, the Gulf, India, Africa.

**Why ep05 lost two thirds of the reach of ep04:** the first 3 s. A *question* about a famous name
("WHO OWNS ZAHA HADID?") opens a curiosity gap; a *statement* about someone the audience doesn't
know ("FIRST AFRICAN PRITZKER WINNER") reads like a tribute post. Admirable ≠ shareable.
**Target audience: US, UK, Europe** (user's decision).
**Post-mortem update (Dec 2026, with ep07 + "$88M"):** (1) **topic sets reach AND geography** —
US money/legal fights over famous buildings (ep04 Zaha, "$88M" NYC) bring the most views and the US
audience; a Qatar topic brings Qatar/India, AI brings India/young. (2) Comment engineering works
(ep07 comment rate 0.6% = 6× anything else) but can't create reach — pair it with a US money-conflict
topic. (3) Don't explain who people are right after the hook: keep the conflict moving, introduce
people in passing (ep07's drop at 5–10 s). (4) Openers built on someone else's footage may be
limited by Instagram's originality ranking — keep real clips as quotes inside our own visuals,
never the opening shot on its own. (5) Follows ≈ 0 without a series promise.
**Post-mortem ep01–08 (Dec 2026):** after ~15 s every episode holds (flat curves) — content and
production are not the bottleneck; **the first 3 s and the topic are.** Only ep04 (famous real face +
question + conflict) held ~70% at 3 s and spread (36 shares). Unknown faces, statements and
saturated tech-anxiety topics ("Is AI killing…") get skipped and pull the audience away from US/UK/EU.
Comments stay ~0 even when prompted: cold audiences (98% non-followers) rarely comment — prompts
must be paired with the creator ritual (pinned stance, first-hour replies, Story poll). Until a hook is
proven, keep unproven topics to 60–90 s and test two openings with Trial Reels.

**Topic gate (stage 0)** — score every idea before research; go ahead only at ≥ 5/6:
1. a name/place the US/UK/EU audience already knows
2. a conflict with two sides (lawsuit, feud, scandal, rivalry, a public challenge)
3. a shocking number or a twist
4. it can open as a **question**, not a statement
5. people will want to send it to someone ("you won't believe…")
6. a debate at the end people can take sides on
Show the user 3–6 scored options with a one-line hook each and a recommendation.

**Hook lab (stage 1)** — write ~5 hook variants (question / villain / number / "everyone's wrong" /
forbidden), pick the best with the user. Hook text = 2 lines ≤ 22 chars, a question or a
confrontation ("SHE CHALLENGED FOSTER / TO HIS FACE", "THE NAZIS SHUT IT / WHY IS IT EVERYWHERE?").

After posting, ask for Reel insights (retention graph, avg watch time, shares/saves/comments,
follows, audience) and add a row to the table above.

## 3. Script (`src/epNN/script.ts`)

Story shape that works (ep04/ep05): **face + hook with the twist** → stakes in one line → origin
→ the conflict (who wanted what) → [comment prompt before the reveal] → the reveal/turn → the
outcome with a hard number → an ironic or emotional coda → loop back to the face + one-word question.
Older shape (ep01): **hook with the twist** → competition/commission →
the design (model rises) → the friction (site, critics) → the hard number (cost bar)
→ who's to blame → the break (scrapped/changed) → the aftermath → the replacement
→ an emotional beat → an ironic coda → outro line that mirrors the hook.

Rules:
- Story episodes: 16–18 beats, ~250–280 words, 90–120 s (see 2c, incl. the 15-second rule). Each beat = 1–2 short sentences.
- `text` is spoken **verbatim**. Never put stage directions, brackets or "say this
  warmly" in it — Gemini TTS reads them aloud (ep01 lost a whole voice pass to this).
  Delivery style belongs to the voice design in `src/channel.ts`.
- Write numbers so the captions read well (`2015`, `forty-seven`) — the TTS says them fine.
- `label` = mono line under the headline: `YEAR · PLACE` style, uppercase.
- `act` switches the big headline (2–3 acts). Headlines: `lead` (ink) + `accent` (vermilion).
- `music.sections` reference beat ids; `music.dips` = beats where music nearly vanishes.
- `sfx`: `swell` when a building rises. Whooshes (beat changes), thuds (stamps) and
  ticks (cards/numbers) are added automatically from the inserts.
- `year` on every beat drives the running year bar (`years: [start, end]` on the script).
- `em: [...]` per beat = caption words to highlight (names, numbers, the twist word).
  2–4 per beat; multi-word entries are fine ("Tadao Ando").

Show the user the script (beats as a numbered list) before voicing if they want to
review; otherwise proceed — they can request changes after the animatic.

## 3b. The cinematic look (`look: "cinematic"`) — default from ep06 on

Learned from a reference reel the user liked: the frame is never empty, a cut or visible motion
every 2–4 s, one-word flash cards for rhythm, "how it was made" assembly, real faces, small quiet
type. `look: "cinematic"` on the script gives: dark base + film grain + vignette, no headline /
label / year bar, hard cuts (no paper wipes), white captions, in-world tags hidden whenever a
full-frame insert covers the 3D. Full-frame media that runs to `to: 1` holds through the pause
into the next beat (no bare-3D flashes between beats). Inserts (`src/shared/Cine.tsx`):

| kind | use | notes |
|---|---|---|
| `poster` | every person, first mention | mono cut-out portrait + halftone on a red/yellow/blue block with a big circle/square/triangle; `name` (≤ 14 chars stays large), `role`; hides low-res archive photos |
| `flash` | rhythm + the twist word | full-screen one-word card for ~0.55 s, lands on the spoken word via `atWord`; `tone` light/dark/red/yellow/blue; 1–2 per beat max |
| `mark` | point at something in a photo | hand-drawn `circle` / `arrow` / `underline` in frame px (1080×1920) + `label`; check placement in stills |
| `shapes` | quiz/guess moments | three outlined shapes with "?", filled at `revealAt` |
| `chapter` | act changes | big number + title on a colour block, 1.1 s |
| `photo layout:"wide"` | small/landscape archive photos | full-width print over a blurred copy of itself |

Rules: every second of the frame is filled — plan 2–4 images per beat; 3D only for the one
mechanism/assembly moment (pick a yaw where the signature face — e.g. a glass curtain wall —
faces camera; test 3–4 yaws in stills). Captions stay at y≈1470; poster names sit above them.

## 3c. Real clips (talks, interviews) — `clip` beats

A beat with `clip: { src, from, to, who?, role? }` plays `public/epNN/media/<src>.mp4` from..to
full-screen with **its own sound** instead of narration: `npm run voice` cuts and loudness-matches
the audio (no TTS), captions switch off for it (clips usually carry burned-in subtitles), music
ducks to 0.06, a speaker tag shows `who` / `role`. `text` = what is said (reference only;
`check-voice` skips clip beats).
- Finding cut points: transcribe the source in timed chunks (scripts/providers/transcribe.mjs
  via a small node script), `ffmpeg … -af silencedetect=noise=-32dB:d=0.25` for pauses, then
  **re-transcribe each exact cut** and adjust until it starts and ends on whole words.
- Rights: short excerpts inside our own commentary (each ≤ ~8 s, ≤ ~35% of the runtime), credited
  on screen (`credits.json` `label`, e.g. "VIDEO · DESIGN DOHA / QATAR MUSEUMS") and tagged in the
  caption. Tell the user the risk (Instagram rights matching can flag/mute) and get their OK.
- Posters can be cropped from clip frames (`ffmpeg -ss T -i talk.mp4 -frames:v 1 -vf crop=…`).
- Open on a clip of the person's real face (frame 0) with the hook text above their head
  (`hook.top` ≈ 300 when the face is mid-frame) and loop back to that frame at the end.
- Get the facts around the clip right (e.g. Sheikha Al Mayassa is the Emir's *sister*, not
  daughter) and represent what each speaker meant fairly.

## 4. Storyboard + models (`src/epNN/world.ts`, `src/iso/models.ts`)

- One `Shot` per beat in `SHOTS` (yaw radians, scale ≈ px/m: 1.0 wide → 2.4 close,
  target = world point, drift = slow orbit). Camera eases between beats automatically.
- `worldAt(tl, t)` returns `{ items, tags }`. Time everything with
  `beatClock(tl, t)`: `fr(id, a, b)` = fraction of beat, `at(id, a, b)` = seconds
  from beat start, `since(id)`. Never use absolute seconds — the voice re-times beats.
- Model buildings as low-poly in metres (z up), around the origin, footprint ~300 m
  wide for a stadium. Build with `band(ellipse…)` rings, `box`, `line`, `dot`.
  Add reusable models to `src/iso/models.ts` with an options object
  (`rise`, `opacity`, `ghost`, …) so they can animate.
- Visual language (keep it consistent across episodes):
  - built/solid = white mass, ink contour lines, faint seams;
  - **unbuilt / lost / proposed = dashed vermilion ghost wireframe** (`ghost: 1`);
  - timber = `C.wood`/`C.woodTop`; numbers = bars (`bar()`), accent for the bad one;
  - in-world tags: `tone: "paper"` for names, `"accent"` for the twist/number,
    default ink for facts. Use `align: "left" | "right"` when two tags sit close.
- Context: `city()`, `park()`, `sitePlate()`, `people()` give scale and place.

## 4a. AI-generated media (hybrid episodes) — images cheap, video rare

Declare in `script.ts` → `generate: { style, subjects, images[], videos[] }` (see `src/ep03`).
- **Images** (`gemini-3.1-flash-image`, ~10 s, ~1.5k tokens each): use freely as `photo` inserts
  (`layout: "full"`, `move: in|out|left|right|up|down`, `sweep: true`) or cards.
- **Video** (`gemini-omni-1.2-flash` via the Interactions API, 6 s ≈ 35k tokens): **max 2–3 per
  episode** (`generate.video.maxPerEpisode`), only for the hook and the climax. Always animate a
  generated keyframe (`from: "<image name>"`) so the subject stays consistent.
- `subjects` = an exact description of the building reused in every prompt (consistency);
  `style` = the look bible. Prompts must say no text/logos (AI text is garbage).
- `npm run gen -- epNN` previews counts + rough tokens and generates nothing; get the user's OK,
  then `--yes`. Cached by prompt hash; `--only a,b` to redo; `--force` to ignore cache.
- Inspect every output (contact sheet + frame strips for clips). AI clips often contain a
  cross-dissolve/morph — cut it with `trimStart` on the video insert instead of paying for a redo.
- AI media is credited automatically as "AI visualisation"; keep a small on-screen note in the outro.
  Never generate depictions of real tragedies/violence; use the 3D engine for those beats.
- **Two image styles — ask the user which per episode** (they approved AI images "for scenes
  that can't be photographed"):
  - *paper-craft diorama* (history, reconstructions — ep06 Bauhaus): layered cut paper, warm
    studio light, Bauhaus accents; on-screen label `ILLUSTRATION · AI`.
  - *photoreal cinematic* (modern/glamorous topics — ep07; the user rejected paper-craft there):
    full-frame camera, shallow depth of field, moody grade; label `AI-GENERATED IMAGE`.
  Set the label with `credits.json` → `label` on every `ai-*` entry.
- Check every output for: **anachronisms** (ep06's 1933 raid first came out with modern police
  cars), **garbled text/signs**, **logos and brand look-alikes / trade dress** (a swoosh-like
  trainer, a Birkin-like bag) — regenerate with explicit "no logos / plain / no clasp" wording.
- Real buildings and real people = real photos, never AI.
- Everything else (explanations) = 3D engine + stock photos + motion graphics.

## 4b. Inserts — the motion-graphics layer (`inserts` in script.ts)

The 3D world alone gets repetitive. **Rule: something new on screen every 2–3 s.**
Alternate 3D shots with inserts; each beat should have at most two inserts. Vocabulary
(see `src/shared/Inserts.tsx`, timing = fractions of a beat, `untilBeat` to span):

| kind | use for | notes |
|---|---|---|
| `photo` `layout:"full"` | establishing the real place/building, emotional beats | blends into the paper top/bottom; `grade:"mono"` for tributes; `focus` = zoom origin |
| `photo` `layout:"card"` | details, "here's the real thing" | tilted print sliding in from `side`; caption + automatic credit |
| `person` | first mention of a person | lower-third; `photo` optional (else initials); simultaneous cards stack |
| `number` | the hard numbers | counts up, lands with a bump; `accent:true` for the shocking one; `format:"plain"` for small numbers |
| `stamp` | the break ("SCRAPPED", "CANCELLED", "DEMOLISHED") | slams in with camera shake + thud |
| `quote` | a critic's line / nickname | big type, only sourced quotes |

Cinematic-look inserts (`poster`, `flash`, `mark`, `shapes`, `chapter`, `photo` `wide`): see 3b.

The world dims behind cards/numbers/quotes automatically, and in-world tags fade.
Keep the 3D build moments (a building rising, a ghost dropping) free of cards.

## 5. Preview silently (cheap; do this before spending on audio)

```bash
npm run stills -- epNN /tmp/…/scratchpad/sN beats      # 50% + 90% of every beat
ffmpeg -v error -y -pattern_type glob -i '/tmp/…/sN/*.png' -vf "scale=270:-1,tile=7x4" /tmp/…/sN/sheet.jpg
```

Before the full render of a new look or format, render the first ~25 s
(`npx remotion render <Id> out/epNN-preview.mp4 --frames=0-764`) and send it to the user.

Read the contact sheet, then full-size frames of anything suspicious. Check:
overlapping tags, tags off-frame, subject too small, empty frames, caption wrapping,
headline collisions. Fix and re-render. Optionally `npm run render -- epNN --silent`
for an animatic and send it with SendUserFile.

## 6. Voice

```bash
npm run voice -- epNN            # creates the channel voice only if voice/narrator.json is missing
npm run check-voice -- epNN      # Gemini transcribes each clip and diffs it with the script
npm run voice -- epNN cost hook  # redo bad beats; then check again
```

- Model `gemini-3.8-flash-tts`; voice = the id in `voice/narrator.json` (designed via
  `POST /v1beta/voices` with `type: "prompted"`, `store: true`).
- Clips are normalised to **−14 LUFS** (louder than ep01 v1, which the user found too
  low); music sits at 0.15 under speech.
- To try a different narrator: `npm run voice-audition -- <name> "<description>"`
  renders the same three lines (also `voice-audition -- current`); send the wavs to
  the user, then `npm run voice-audition -- use <name>` and re-run `voice --force`,
  `check-voice`, `music`.
- Expect ~2.4 words/s. If a 10-word beat produces >8 s, something was read aloud
  that shouldn't have been — check-voice will show it.
- After any voice change, re-run music (its timestamps come from the timeline).

## 7. Music + SFX

```bash
npm run sfx                      # only if public/sfx is missing
npm run music -- epNN            # Lyria (lyria-3.5), shaped by script.music + timeline
```

You can't listen: verify by measuring. Duration should be ≈ episode length, and the
loudness curve should follow the plan:

```bash
ffmpeg -v error -i public/epNN/music.wav -af "asetnsamples=n=144000,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-" -f null - | grep RMS | awk -F= '{printf "%d:%.0f ", (NR-1)*3, $NF}'
```

Lyria returns at most ~120 s and often a few seconds short: stretch it to the episode length
(`ffmpeg -i music.wav -filter:a "atempo=<music_len/episode_len>" …`, keep the ratio ≥ 0.93).

Mix lives in `src/shared/Soundtrack.tsx`: voice at full level, music 0.2 under speech /
0.3 in gaps / 0.1 on `dips`, fades at both ends.

## 8. Final render + delivery

```bash
npm run render -- epNN           # out/epNN.mp4, prints integrated loudness (aim ≈ -14 LUFS)
```

- Re-check a few stills from the final timing (captions now real).
- Send the mp4 with SendUserFile (`display: "render"`).
- Commit everything except `out/` (audio, timeline, music are kept — regenerating
  costs API calls and isn't deterministic). Push to the session's branch.
- Tell the user: length, what to listen for (music level, voice, caption sync —
  you can't hear it), and every ⚠ fact.

## The 3D engine (know its limits when modelling)

`src/iso/engine.ts` projects 3D points (metres, z up) with a fixed 2:1 isometric
camera (no perspective) into SVG paths, shades each face from its normal against a
fixed light (tops light, sides darker), and draws back-to-front (painter's sort on
face centroids). Consequences:
- Keep faces small and low-poly (rings of ~44 segments). Large or intersecting faces
  can sort wrongly; nudge with `bias` (positive = drawn later/on top) or split faces.
- Flat ground things (site plates, roads, park lawns) go in the ground layer
  (`ground: true`) so they never cover buildings.
- Thin elements seen edge-on read badly (ep01's arches looked like vertical sticks at
  yaw ≈ 0.6): check orbit angles in stills and pick yaws where the signature element
  reads in profile.
- Smooth "solid" forms: give faces a faint seam stroke (near the fill colour) and draw
  a few ink contour lines (rims, ridges) — per-face ink strokes look like ribs.
- No shadows, textures or real lighting. If an episode truly needs that for a hero
  shot, use `@remotion/three` for that shot only and keep this engine elsewhere.

## Look & feel rules

- The channel look is our own (warm paper, ink, vermilion, timber; Instrument Sans +
  JetBrains Mono). It was inspired by isometric explainer videos — never copy another
  creator's palette, typography, label style or layouts.
- Frame the subject big: stadium-scale models want `scale` ≈ 1.5–2.4; the scene area
  is between the headline (~y 360) and the caption (~y 1500).
- One idea per beat: the viewer should know where to look within half a second.

## Selling this as a product

`node tools/build-product.mjs` builds the generic, sellable skill (`dist/isometric-explainer-studio/`
+ zip) from this repo's code: `product-src/` holds its SKILL.md, references, licence and listing copy;
the template is copied from `src/` and `scripts/` with personal material stripped (the build fails
if channel name, voice ids or keys leak). Rebuild after improving the pipeline.

## Pitfalls already hit

- TTS reading delivery instructions aloud → never prefix `text`.
- Aligner producing backwards word times → fixed (phrase breaks are placed relative
  to the previous one); if captions look off, inspect `public/epNN/timeline.json`
  for non-monotonic `startMs`.
- Overlapping cost tags → put tags beside bars with `align`.
- Dense city stealing focus → city fades with distance; keep it at ≤ 0.95 opacity.
- `npm run media` needs the episode id first (`media -- epNN search …`).
- `npm run stills -- epNN <dir> …`: a directory or argument starting with `-` is read as a flag.
- Voice ran long (ep06 135 s): trim lines, re-voice only those beats (`voice -- epNN a b c`).
- Duplicate `credits.json` entries (a throttled download that finished later) → the first match
  wins on screen; dedupe after swapping in user images.
- Changing beat ids after voicing → `loadTimeline` falls back to the estimate
  (silent) until `npm run voice` is re-run.

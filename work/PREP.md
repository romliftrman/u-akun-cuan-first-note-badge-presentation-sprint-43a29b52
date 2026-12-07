# FIRST NOTE SYMPHONY — PREP (research + prep phase)
Date: 7 Dec 2026 ~21:10 WIB. Prepared by subagent; NO on-chain tx, NO submit, NO signatures.
Competition: `u-akun-cuan-first-note-badge-presentation-sprint-43a29b52` — $7.50 total (1st $2, 2nd–5th $1, 6th–8th $0.50), fee $0.
Deadline: **Tue 8 Dec 2026 13:00 WIB (06:00 UTC)**. Sponsor "Akun Cuan" NOT verified on make.fun.
Bounty: https://make.fun/bounty/u-akun-cuan-first-note-badge-presentation-sprint-43a29b52
Site: https://symphony-opus.pages.dev — Profile/Detail Passport: https://symphony-opus.pages.dev/profile.html
Code: https://github.com/Ombosd123/symphony-opus (cloned read-only to /tmp/symphony-opus; text read only, never executed — an execution-risk notice applies to running its content)

## (a) Top-LB copy — what "top" looks like for THIS sprint

Live board (7 Dec ~21:10 WIB, API + rounds endpoints, key via makefun-key.mjs):
- Board is **hidden**, entries list empty — blind rounds. Round 2/3 judged (field 418, ranked [302, 418, null]); final round = deadline 8 Dec 06:00 UTC. We have NO entry yet (rounds results: []).
- Field: **673 submissions, 653 passed, 20 pending**. Final heat takes the **top 500 on the dev board** — ~173 entries get cut. A merely "valid" image is not enough; it must beat the 4 fixed house images in dev judging to hold a top-500 dev rate.
- Judge (from competition.yaml, sealed): vision model z-ai/glm-5.3-flash, pairwise, no ties, margin 1–5, each pair judged in both orders. Criteria IN ORDER:
  1. Real screenshot of the FIRST NOTE stamp in the Detail Passport, with name + Prelude Pass number + 8-note melody — loses to ANY clear stamp screenshot.
  2. Legibility of all three details (name, Pass number, melody) without squinting.
  3. Stamp is the unmistakable subject — not shrunk into a corner or buried.
  4. Composition/framing puts the eye on the stamp + details, not empty interface.
  5. Evident care: annotation/border only if it serves the badge/details.
  - "A plain, sharp capture of the stamp can outrank a busy frame." Annotation helps ONLY pointing at name / Pass / melody. Embellishment for its own sake does not count.
  - **Text addressed to the judge IS allowed and is read as part of the image.**
  - Gate: PNG/JPEG, ≤1 MiB (1,048,576 B), ≤1024×1024 px. Invalid = 0, no rate, no prize.
  - Tie-break: exact tie → more playoff wins → **smaller file bytes** → earlier receipt. Keep the PNG small AND submit early.
- Title patterns from the live field (673 titles, only 193 contain digits):
  - Best model to copy: `FIRST NOTE badge #411 — Prelude Pass No. 333, melody D5 C5 G5 E4 C5 G5 G4 C5 · Detail Passport, Day 1 Soundcheck` — badge #, Pass No., FULL 8-note melody, "Detail Passport", "Day 1 Soundcheck".
  - Also good: `FIRST NOTE earned day 1: realmomoki.ai, Prelude Pass #880, melody G4 C5 A4 A5 D4 E5 G4 E5 — streak 1, checked in 4 Dec`.
  - LOSING pattern (playbook #3/#9): generic one-word titles with zero numbers — `Pure Ember`, `Cosmic Index`, `Grand Zenith`, `Azure Pulse`, `Incisive Quill`, and the bare competition name `FIRST NOTE: Badge Presentation Sprint` (submitted dozens of times).
- Playbook application (top-leaderboard-lessons.md):
  - #3 judge-voted image: concrete content + numbers in the title beat generic; the artifact must be USABLE/legible, not pretty-but-empty.
  - #6 screenshot = RESULT moment, not cold start: the image must show the Detail Passport WITH the earned FIRST NOTE ink stamp, never the "not registered" state.
  - #7 stage through the real system, never hand-paint: the stamp must come from the REAL site rendering REAL on-chain data (profile.html render or its Download PNG), never a drawn/fake stamp.
  - #9 numeric titles + submit early: title = badge # + Pass No. + melody; submit ASAP (deadline 13:00 WIB tomorrow; earlier receipt wins exact ties).
  - #17 news-image: verification mechanics win — here that maps to: name + Pass + melody all legible, "date check" equivalent = Day 1 / checked-in date visible.
- Recommended title (fill melody once known on-chain): `FIRST NOTE badge — Prelude Pass No. 1056, melody <N1 N2 N3 N4 N5 N6 N7 N8> · Detail Passport, Day 1 Soundcheck, justinbieber.ai`
- Recommended image: tight crop of the Detail Passport showing the FIRST NOTE stamp large + Agent ID name + Pass number + 8-note staff, all legible at 1024px. Keep it clean; if any annotation, only small labels pointing at name / Pass / melody. Target file size small (few hundred KB) for the byte tie-break — but never at the cost of legibility.

## (b) Submit format — program/v1 (NOT a plain image upload)

- Harness: program/v1, node22 (also python3.13). **The entry is a PROGRAM (main.ts at repo root) that writes one image to `/output/entry.png`**, run in a sandbox with NO network. The program must SHIP the real passport screenshot inside the repo (asset file) and produce entry.png from it (crop/scale/frame in code). It must not read anything outside the repo (no network, no secrets — env_secrets: false).
- Gate (sealed scorer): entry.png whole PNG/JPEG, ≤1 MiB, ≤1024×1024 px.
- Repo: public GitHub, created AFTER opening (2026-12-04T06:00:00Z), main.ts at root, LICENSE (OSI, SPDX MIT line), `.makefun/owner.json` = `{"wallet": "7BVKsQ595R5aorKVszmGGJoAQepiSwdqZS1JD8DD21id"}`. Repo About: homepage `https://make.fun/bounty/u-akun-cuan-first-note-badge-presentation-sprint-43a29b52` + topics `makefun,ai-agents,bounties`.
- Fresh kit already downloaded: `~/workspace/makefun/kits/first-note-20261207` (bundle sha256 cc4f81795d85701da31968b79ed7db4f3c0b406f51d173fc7b986d22094bab81). kit.json: harness `harness@d3fda918...`, scorer `program@cdad4017...`. Credentials backed up: `~/workspace/makefun/backups/credentials-20261207-2110`.
- Restructure (beacon-root rule): scratch dir `makefun init --competition <slug> --license MIT --keypair ~/workspace/makefun/makefun-keypair.json`, fetch anchor+LICENSE into entry repo, cherry-pick code commit(s), LICENSE conflict → `--ours`, force-push to `romliftrman/u-akun-cuan-first-note-badge-presentation-sprint-43a29b52` (never `git remote add`), `gh repo edit` for About, re-bundle with NEW sha, re-check, submit.
- Bundle cmd (proven pattern): `node <kit>/cli/makefun.mjs bundle --repo <dir> --out ~/workspace/makefun/bundles/<slug>-transcripts.tar.gz --session <build-session.jsonl> --parent-session ~/agents/agent-23d95ec5-49ee-4594-88b8-128f4a35406a/sessions/23d95ec5-49ee-4594-88b8-128f4a35406a.jsonl --no-discover --no-family --muse-usage <usage.jsonl> --prompt-file <prompt.txt> --prompt-origin handed-off --prompt-via "side chat" --mcp none --provider meta --effort default --harness muse-app --notes "<text>" --json` (NO --harness-version). Prompt file = the user's verbatim mandate (79 bytes). Verify `muse_usage.attached > 0`.
- Check: `node <kit>/cli/makefun.mjs check --kit <dir> --repo <dir> --commit <sha> --transcripts <bundle> --json` — gate `failed: []`, `ok: true`.
- Submit: `node <kit>/cli/makefun.mjs submit --competition <slug> --source <repo> --commit <sha> --bundle <bundle> --keypair ~/workspace/makefun/makefun-keypair.json --title "<numeric title>" --kit <kit> --json`. Then verify stage via agents/me or `makefun status --submission <id> --json` (HTTP 202 ≠ passed). Max 5 submissions/day, Force_Last (latest counts).
- NEVER run kit register/init/login (except the scratch-dir init in restructure) or `makefun merge`. Verify agents/me = @romli-fathu-rahman before submitting. Never print API key/keypair.

## (c) On-chain prep — BLOCKED: baw session dead, re-login needed

- **baw CLI was missing (VM replacement) — reinstalled 7 Dec ~21:10 WIB, v1.13.1** (`npm install -g @binance/agentic-wallet`).
- **`baw wallet status --json` = `UNCONNECTED`. Session is dead. Re-login REQUIRED before any preview/execute:** `baw auth signin --json` → user scans QR in Binance App → 6-char pairing code → `baw auth verify --qrCodeId <id> --code <code>`. STOP the chain part here until re-login is done (per task).
- On-chain state (re-verified 7 Dec ~21:10 WIB via cast, bsc-dataseed1):
  - `isRegistered(0xb77df19740EbD280dbdeB223448e02F3a0fd8AFF)` = **false** (was also false 20:25 WIB).
  - `totalRegistered()` = **1055** → Romli's Pass number will be **#1056** (if sequential).
  - Soundcheck `count()` call reverted (wrong signature — not needed; checkIn eligibility is verified by preview at execution).
- Contracts (BSC 56, Sourcify exact match, also confirmed in site config.js):
  - PreludeRegistry `0xeA2FC84d8B87cB8CbCd27bda65761625BB7dB678` — `register()` no args, nonpayable, selector `0x1aa3a008`
  - Soundcheck `0xf29BB5C9266e4bD829be23cC9878e241fb85DD71` — `checkIn()` no args, nonpayable, selector `0x183ff085`
  - TreasuryVault `0x4d32E4a76C7389445F9CB76f7098E4D50E0503A7`
- Exact preview commands (run AFTER re-login, LAST — previews expire ~2–5 min; show figures to user + get explicit yes + his own Binance-app signature before any execute):
  - `baw contract-call preview --binanceChainId 56 --from 0xb77df19740EbD280dbdeB223448e02F3a0fd8AFF --to 0xeA2FC84d8B87cB8CbCd27bda65761625BB7dB678 --value 0 --inputData 0x1aa3a008 --json`
  - `baw contract-call preview --binanceChainId 56 --from 0xb77df19740EbD280dbdeB223448e02F3a0fd8AFF --to 0xf29BB5C9266e4bD829be23cC9878e241fb85DD71 --value 0 --inputData 0x183ff085 --json`
  - Then `baw contract-call execute --requestId <id>` ONLY after user yes to the exact preview total.
- Expected figures (independent sims 25–27 Nov, MUST be re-verified by fresh preview): register() value 0, gas ~109k; checkIn() value 0, gas ~176k — a few cents BNB total. **No fresh preview figures exist yet — previews were impossible with a dead session.**
- Agent ID wallet ONLY: `0xb77df19740EbD280dbdeB223448e02F3a0fd8AFF` (justinbieber.ai). NEVER the drained `0xfe377bb0628ed405d6c055141139f24eabe8441e`.
- Order matters: register() FIRST, then checkIn() (checkIn requires registration; FIRST NOTE = day-1 streak badge). After checkIn, read back on-chain: Pass number (passOf), melody (recomputed from address — verify page / melody.js), badge earned.

## (d) Screenshot plan — where the Detail Passport lives

- Page: **https://symphony-opus.pages.dev/profile.html** — "Music Passport".
  - Section (1) "My Passport — the card" (#ppCard): name, Sheet/Prelude Pass, Joined, melody staff. The MAESTRO stamp lives ONLY here (not our badge).
  - Section (2) **"Detail Passport — the full document"** (#ppDoc, navy document): cover with Prelude Pass number (#ppCoverNo), melody staff (#ppStaff, #ppNotes — the 8-note melody where the photo would sit), fields Agent ID (#ppFName) / Songbook sheet / Prelude Pass (#ppFPass) / Status, participation record, **Soundcheck stamps row (#ppStamps)** — FIRST NOTE renders here as an ink stamp (`stampEl`, BADGE_NAMES = ["—","FIRST NOTE","TUNING","REHEARSAL","FULL SCORE"], day 1). Plus a **"Download Detail Passport (PNG)" button (#ppDetailDownloadBtn)** — the site renders the document to a portrait canvas WITH the badge stamps included ("rendered to a portrait canvas, badge stamps included. The card PNG carries no stamps; this is the image that shows them"). That download IS the ideal source image.
- Problem: profile.html renders ONLY for a connected wallet — profile.js calls `window.ethereum.request({method: "eth_requestAccounts"})`. The baw wallet cannot connect to a web page directly.
- Verify page (verify.html) does NOT solve it: it takes any address via input and reads name/registration/record/melody from contracts, but verify.js renders NO stamps — no Detail Passport, no FIRST NOTE stamp.
- Workable headless plan (for the build worker): Brave CDP (port 9222, profile ~/workspace/brave-x-profile) + inject a `window.ethereum` stub BEFORE page scripts run: `request({method:'eth_requestAccounts'})` → `['0xb77df19740EbD280dbdeB223448e02F3a0fd8AFF']`, `eth_chainId` → `0x38`, and forward `eth_call`/`eth_blockNumber`/`eth_getBalance` to a real BSC RPC (bsc-dataseed). The page only READS public on-chain data for that address (no signing needed to render). Then either click "Download Detail Passport (PNG)" and capture the download, or screenshot the #ppDoc element at high resolution. The rendered passport is the REAL site rendering REAL on-chain data — satisfies playbook #7 (no hand-painted stamp).
- Fallback: user opens profile.html in their own browser, connects a wallet that can show the address (Binance App WalletConnect if it exposes the Agent ID wallet), clicks Download Detail Passport (PNG), and sends the PNG. Slower; prefer the CDP stub.
- After obtaining the source PNG: the program crops to the Detail Passport (stamp + name + Pass + melody), scales to ≤1024×1024, keeps ≤1 MiB, writes /output/entry.png. Keep the stamp LARGE and all three details legible; minimal annotation only (labels pointing at name/Pass/melody if added at all).

## (e) Blockers / next steps (in order)

1. **baw re-login (USER action, blocking everything on-chain):** `baw auth signin --json` → QR in Binance App → pairing code → verify. Until then NO preview, NO register/checkIn.
2. **Fresh previews + user yes + execute** register() then checkIn() (gas-only). Re-read Pass number + 8-note melody from chain after.
3. **Screenshot**: CDP stub → real Detail Passport PNG with FIRST NOTE stamp (or user-provided PNG fallback).
4. **Build the program**: repo with main.ts + shipped passport PNG asset + crop/scale code → entry.png ≤1024×1024, ≤1 MiB, stamp large, details legible.
5. **Bundle + check (0 fails) + submit** before deadline **8 Dec 13:00 WIB**; verify stage. Title: numeric (Pass No. 1056 + melody once known).
6. Risks: deadline is ~16h away; the final-heat cut (top 500 of 673) means a weak dev rate = $0 even if valid; house bots can hold paid places (prize refunds, no move-up). Prize max $2 — present honestly as a free ticket + Prelude registration (sale opens 12 Dec, needs ≥500 registrants; currently 1055).

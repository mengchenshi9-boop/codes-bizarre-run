# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
- 2026-11-27 · 深色站里的输入框、状态芯片、码芯片必须有 2px 的 --edge（#5C8B7C）边，不能只靠 --surface-2 的底色。 — why: #1D3A32 的填充落在 #16302A 的卡片上只有 1.14:1，质检的「输入框/下拉框的边框、下边线或底色对背后颜色 ≥3:1」是阻断项；#5C8B7C 对 surface 约 3.7:1、对 ground 约 4.6:1。 (from run_eca97673-6c3-design)

## Product decisions
- 2026-11-28 · This site sells nothing and has no accounts by contract: pricing.md is monetization_model=ad_supported with tiers:[] and mon-impl-3 forbids any price, plan, trial, sign-in wall or checkout entry anywhere; prd AC-10 DOM-s — why: A repair task asked to turn on sign-in/payments "as pricing.md sells them"; pricing.md sells no tiers (no pricing page exists, no Coming soon placeholders exist) and the owner's accounts held no payment provider, no domain and no Google client (check_site_setu (from run_f8193d54-d75)
- 2026-11-27 · Maker chose build: Home visitor's job works end to end: (1) In components/native/HomePage.tsx stop mapping rows positionally off cells[] — render each of the 17 rows from content/ — why: QA run run_53bc17a7-467 blocked on built-page defects against frozen plan decisions, not on any wrong upstream decision: the home mapper ignores the structured row data (D05/T1/T2/T4/T5 fail together from one bug), the row statuses contradi (from run_53bc17a7-467-infra-qa)
- 2026-11-27 · The stamp baseline is 7 working · 9 expired · 1 unconfirmed over 17 codes checked 27 Nov 2026, and the stamp must DERIVE from the row statuses (design-direction.md signature + line 165); content/home.json row statuses mu — why: QA found the build showing 5 working · 0 expired · 12 unconfirmed from an off-plan editorial rule ("disputed stay unconfirmed") while content rows disagreed with the frozen stamp; T2/D08 fail on the counts. Three-state rule lives in one dataset (prd 2.2) and r (from run_53bc17a7-467-infra-qa)
- 2026-11-27 · /redeem/ is a FIRST-VERSION page: the PRD page matrix marks it 第一版就上=是, line 60 says v1 builds the first 5 rows (which include /redeem/), and frozen done-criteria D09 gates launch on it (game-literal steps, three prerequ — why: The PRD's top scope note (prd.md lines 2-3, echoed in README) wrongly lists /redeem/ among the 6 post-launch routes — the matrix only lists 5. Build and QA follow the matrix + frozen D09; do not treat /redeem/ as post-launch. /why-codes-not-working/ stays post (from run_53bc17a7-467-infra-qa)
- 2026-11-27 · SVG label contrast on this dark site: the build checker measures svg <text> as the CSS color (inherited cream) over a raster average of the tiny text box, so thin gold glyphs on dark read as a gold-dark blend (#887a32) a — why: color-contrast-measured phone-390 flagged text[x=412] at 3.75:1; solid badge + dark ink passes under fill-based (9.3:1) and raster-average (≥5:1) models; the root cause was the .split squeeze, fixed the same round. (from run_53bc17a7-467)

## Open issues
- 2026-11-28 · 生产上线审批无法经对话授权卡完成：平台以"缺少自动发布策略"为由拒绝批准生产门的调用，批准未被记录，上线门仍待批。不要再为同一个批准调用发新的确认卡。 — why: 同一批准调用已用掉两张授权卡（cns_7ccf8a…、cns_f98977be…）均被拒，原因是平台侧配置缺口，本轮对话内无法补上；手工路径是本人在 Studio 项目页顶部"这一版可以上线了，等你批准"卡片上直接批准。 (from dijiang:turn_86b980b8fcd748528e53)
- 2026-11-27 · Design-phase draft screenshots owed (site_browser_busy ×23) are discharged for the home page: this run rendered / at 390 and 1440 on the built site — overflow-x 0 at both, stage map full column and readable, first screen — why: Open issues from run_eca97673 asked the next run with a browser to render and measure before trusting the draft; done via Playwright on dist/ (stage-map + full-page crops, reviewed by sight). (from run_53bc17a7-467)

## Lessons
- 2026-11-27 · The home h1 must say the primary keyword exactly once and never repeat the phrase: "Codes Bizarre Run: every working code in one table" passes both h1_missing_keyword and h1_stuffing; "A Bizarre Run codes" fails the firs — why: factory_qa_copy rejected two successive h1 drafts in run 53bc17a7; the checker reads content/home.json's h1 as one human headline, keyword ≤1×. (from run_53bc17a7-467)
- 2026-11-27 · globals.css must keep each selector defined once: a second, later unquoted definition beats an earlier @media collapse in the cascade — the duplicate .split (7fr/5fr) resurrected the two-column grid on phones and squeeze — why: Two .split blocks (old ~line 690, new ~line 987) raced: the later unscoped rule won over the earlier media query at every width, so phones got a 140px column and the CODES svg text rendered 11x5px, which also tripped the contrast check. (from run_53bc17a7-467)
- 2026-11-27 · recipe-styles.ts is retired (recipeStyles = ""): PageRenderer injects it AFTER Next's globals.css, so its rules won every specificity tie — its stray clip-path/aspect-ratio on .masthead-photo was clipping the hero captio — why: Every style change must go into app/globals.css. Never reintroduce recipe rules or re-fill recipe-styles.ts; a style bug that "won't fix" there is usually this file still holding an old rule. (from run_53bc17a7-467)

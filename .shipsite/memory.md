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
- 2026-11-27 · SVG label contrast on this dark site: the build checker measures svg <text> as the CSS color (inherited cream) over a raster average of the tiny text box, so thin gold glyphs on dark read as a gold-dark blend (#887a32) a — why: color-contrast-measured phone-390 flagged text[x=412] at 3.75:1; solid badge + dark ink passes under fill-based (9.3:1) and raster-average (≥5:1) models; the root cause was the .split squeeze, fixed the same round. (from run_53bc17a7-467)

## Open issues
- 2026-11-27 · Design-phase draft screenshots owed (site_browser_busy ×23) are discharged for the home page: this run rendered / at 390 and 1440 on the built site — overflow-x 0 at both, stage map full column and readable, first screen — why: Open issues from run_eca97673 asked the next run with a browser to render and measure before trusting the draft; done via Playwright on dist/ (stage-map + full-page crops, reviewed by sight). (from run_53bc17a7-467)
- 2026-11-27 · 本设计阶段结束时首页首屏 draft 仍未渲染过：render_draft 跨 5 个回合共 23 次、browse 探针 1 次，全部返回 site_browser_busy:no_free_browser。draft 与契约都已保存（check_design passes）。 — why: 截图缺口欠下五项实测：文字遮挡、容器裁切、390 宽横向溢出、手机首屏工具位置、与参考板的字号相对尺度。下一轮构建/QA 拿到浏览器后先跑 render_draft(edits:"") 取图再量，别把这些当成已核对。 (from run_eca97673-6c3-design)
- 2026-11-27 · 首页首屏 draft 已写好并在 check_design 中保留，但渲染在 2026-11-27 连续 7 次返回 site_browser_busy:no_free_browser，至今没有任何截图。 — why: 像素级核对（文字遮挡、裁切、390 宽横向溢出、手机首屏工具位置）因此没有做，下一次能取图时应先 render_draft(edits:"") 再判断；契约与 draft 本身的机械自查是干净的。 (from run_eca97673-6c3-design)

## Lessons
- 2026-11-27 · globals.css must keep each selector defined once: a second, later unquoted definition beats an earlier @media collapse in the cascade — the duplicate .split (7fr/5fr) resurrected the two-column grid on phones and squeeze — why: Two .split blocks (old ~line 690, new ~line 987) raced: the later unscoped rule won over the earlier media query at every width, so phones got a 140px column and the CODES svg text rendered 11x5px, which also tripped the contrast check. (from run_53bc17a7-467)
- 2026-11-27 · recipe-styles.ts is retired (recipeStyles = ""): PageRenderer injects it AFTER Next's globals.css, so its rules won every specificity tie — its stray clip-path/aspect-ratio on .masthead-photo was clipping the hero captio — why: Every style change must go into app/globals.css. Never reintroduce recipe rules or re-fill recipe-styles.ts; a style bug that "won't fix" there is usually this file still holding an old rule. (from run_53bc17a7-467)

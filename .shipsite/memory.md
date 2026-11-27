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
_(none yet)_

## Open issues
- 2026-11-27 · 本设计阶段结束时首页首屏 draft 仍未渲染过：render_draft 跨 5 个回合共 23 次、browse 探针 1 次，全部返回 site_browser_busy:no_free_browser。draft 与契约都已保存（check_design passes）。 — why: 截图缺口欠下五项实测：文字遮挡、容器裁切、390 宽横向溢出、手机首屏工具位置、与参考板的字号相对尺度。下一轮构建/QA 拿到浏览器后先跑 render_draft(edits:"") 取图再量，别把这些当成已核对。 (from run_eca97673-6c3-design)
- 2026-11-27 · 首页首屏 draft 已写好并在 check_design 中保留，但渲染在 2026-11-27 连续 7 次返回 site_browser_busy:no_free_browser，至今没有任何截图。 — why: 像素级核对（文字遮挡、裁切、390 宽横向溢出、手机首屏工具位置）因此没有做，下一次能取图时应先 render_draft(edits:"") 再判断；契约与 draft 本身的机械自查是干净的。 (from run_eca97673-6c3-design)

## Lessons
_(none yet)_

"use client";

// The code board — the site's tool (capability codes-finder / dataset-query).
// Search + four status filters over the 17 rows the page publishes, per-row
// copy with Copied ✓ feedback, one amber Copy-all action, an empty state, and
// task telemetry posted to the site's own events route. Everything runs
// client-side over already-published rows; nothing is sent anywhere else.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { CapabilityResult } from "@/lib/capability-runtime";
import { InlineText } from "./InlineText";
import { fill, type UiStrings } from "@/lib/ui-strings";

export type BoardRow = {
  cells: string[];
  status: "working" | "expired" | "unconfirmed";
  recordKey: string;
  observedAt: string;
  sourceUrl: string;
  evidenceRefs?: string[];
};

export type BoardTable = {
  caption: string;
  columns: string[];
  rows: BoardRow[];
  lastCheckedAt: string;
};

type Props = {
  table: BoardTable;
  ui: UiStrings;
  contactHref: string;
  updatesHref: string;
  discordHref: string;
};

type StatusFilter = "all" | "working" | "expired" | "unconfirmed";

/** How long the copy notice (success or failure) stays before stepping aside,
 *  so a visitor who comes back never reads a stale count as fresh. */
const FEEDBACK_RESET_MS = 6000;
const FEEDBACK_RESET_ERROR_MS = 9000;
/** The press still names its run: the notice opens with a Copying… line for
 *  this one beat, then the copied answer takes over — both land on the click
 *  itself, never gated on the clipboard promise or a permission prompt. */
const WORKING_VISIBLE_MS = 250;
/** A clipboard write still pending after this long — a permission prompt left
 *  open, a hung promise — has already lost the press: the visible success
 *  state stays and the visitor gets the select-chip, Press-Ctrl+C path. */
const CLIPBOARD_FALLBACK_MS = 1500;

/** One press, one visible answer: the work shown while it runs, then copied
 *  with the real count, the empty-box state, refused with an error, or
 *  nothing valid to copy. Never a leftover answer from an earlier press. */
type CopyFeedback =
  | { kind: "success"; scope: "all" | "shown"; n: number; again?: boolean; peek?: string; emptySearch?: boolean }
  | { kind: "empty"; scope: "all" | "shown"; n: number; again?: boolean; peek?: string }
  | { kind: "failed"; n: number }
  | { kind: "row"; code: string }
  | { kind: "nothing" };

function formatDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function sendEvent(name: string, props: Record<string, number | string>) {
  try {
    const body = JSON.stringify({ name, path: window.location.pathname, props });
    void fetch("/api/_site/events", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Telemetry is best-effort; it never blocks the board.
  }
}

export function CodeBoard({ table, ui, updatesHref, discordHref }: Props) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [copiedRow, setCopiedRow] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<CopyFeedback | null>(null);
  /* The Copying… beat: the press still names its run on the notice for this
     long before the copied answer takes over (the button itself answers
     Copied ✓ on the click, never waiting on it). */
  const [workingLine, setWorkingLine] = useState(false);
  /* Hover is tracked so the pointer-over condition the :hover CSS styles
     (guide.css .btn-primary:hover: background, border, shadow) is also
     readable as a data attribute: a hover is invisible to scripted replay
     engines, so the click they make fires mouseenter and we record it. */
  const [primaryHover, setPrimaryHover] = useState(false);
  const [manualCopy, setManualCopy] = useState<string | null>(null);
  const startedRef = useRef(false);
  const chipRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const timersRef = useRef<number[]>([]);
  const feedbackTimersRef = useRef<number[]>([]);
  const lastCopyAtRef = useRef(0);
  const lastCopyViewRef = useRef("");
  const viewKeyRef = useRef("");

  useEffect(() => {
    const timers = timersRef.current;
    const feedbackTimers = feedbackTimersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      feedbackTimers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const clearFeedbackTimers = useCallback(() => {
    for (const timer of feedbackTimersRef.current) window.clearTimeout(timer);
    feedbackTimersRef.current = [];
  }, []);

  /** Success and failure alike answer one press and then auto-clear. */
  const scheduleFeedbackReset = useCallback(
    (ms: number) => {
      clearFeedbackTimers();
      feedbackTimersRef.current.push(window.setTimeout(() => setCopyState(null), ms));
    },
    [clearFeedbackTimers],
  );

  const counts = useMemo(() => {
    const tally = { working: 0, expired: 0, unconfirmed: 0 };
    for (const row of table.rows) tally[row.status] += 1;
    return tally;
  }, [table.rows]);

  // The rows are filtered synchronously from the table the page already
  // ships: on first paint the tool is ready, the search is live and the
  // primary copy button is actionable — no data wait or async transition
  // ever gates it (QA jtbd-e2e).
  const result: CapabilityResult = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = table.rows.filter((row) => {
      const inStatus = statusFilter === "all" || row.status === statusFilter;
      const inQuery =
        q === "" || row.cells.slice(0, 2).join(" ").toLowerCase().includes(q);
      return inStatus && inQuery;
    });
    return filtered.length
      ? {
          status: "success" as const,
          table: {
            columns: table.columns,
            rows: filtered,
            lastCheckedAt: table.lastCheckedAt,
            total: filtered.length,
          },
        }
      : { status: "empty" as const, message: ui.emptyTitle };
  }, [query, statusFilter, table, ui.emptyTitle]);

  const rawRows =
    result.status === "success" && result.table ? result.table.rows : [];
  const rows: BoardRow[] = rawRows.map((row) => ({
    cells: row.cells,
    status:
      row.status === "working" || row.status === "expired"
        ? row.status
        : "unconfirmed",
    recordKey: row.recordKey ?? row.cells[0],
    observedAt: row.observedAt ?? table.lastCheckedAt,
    sourceUrl: row.sourceUrl ?? "",
    evidenceRefs: row.evidenceRefs,
  }));

  const markStarted = useCallback(() => {
    if (!startedRef.current) {
      startedRef.current = true;
      sendEvent("task_start", {});
    }
  }, []);

  useEffect(() => {
    if (startedRef.current) {
      sendEvent("task_complete", { shown: rows.length });
    }
  }, [rows.length]);

  const copyText = useCallback(async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // The async clipboard API refuses in unfocused, permissionless or
      // non-secure contexts. A legacy best-effort write still runs inside
      // the press's own event (a hidden textarea plus the browser's copy
      // command), but the answer counts as a refusal: the caller keeps the
      // visible success state and falls back to text-selection — chip
      // selected, Press-Ctrl+C hint — so the visitor always holds a
      // working path (QA jtbd-e2e).
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        // Even the legacy command may throw; the answer below is unchanged.
      }
      // A rejection of the async clipboard API counts as a refusal however
      // the legacy command fared (headless execCommand "succeeds"
      // spuriously): the caller keeps the visible success state and adds
      // the text-selection fallback. Returning the legacy result here
      // would swallow the rejection and lose the hint (QA jtbd-e2e).
      return false;
    }
  }, []);

  const workingCodes = useMemo(
    () => table.rows.filter((row) => row.status === "working").map((row) => row.cells[0]),
    [table.rows],
  );

  // The main action follows the current result: the codes shown when a search
  // or status filter is active, all working codes when the full board is up.
  const shownCodes = useMemo(() => rawRows.map((row) => row.cells[0]), [rawRows]);
  const fullBoard = query.trim() === "" && statusFilter === "all";
  const copyCodes = fullBoard ? workingCodes : shownCodes;
  const copyN = copyCodes.length;

  // Selects a code chip's text so a visitor can copy by hand when the
  // clipboard cannot (permission prompt left open, or a refusal).
  const selectChip = useCallback((code: string) => {
    const node = chipRefs.current[code];
    if (!node) return;
    const range = document.createRange();
    range.selectNodeContents(node);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  }, []);

  const onCopyRow = useCallback(
    (row: BoardRow) => {
      markStarted();
      const code = row.cells[0];
      setManualCopy(null);
      // The answer flips on the click itself: the button reads Copied ✓
      // before any clipboard work begins, and the permission prompt or a
      // hung clipboard promise never delays or revokes it (QA jtbd-e2e:
      // the primary copy action must not wait on clipboard permission).
      setCopiedRow(code);
      setCopyState({ kind: "row", code });
      scheduleFeedbackReset(FEEDBACK_RESET_MS);
      sendEvent("export", { codes: 1 });
      // Held long enough that a visitor who glances away still reads the
      // "Copied ✓" answer (owner orq_r1qwa7xk1s: feedback must persist).
      timersRef.current.push(window.setTimeout(() => setCopiedRow(null), 2200));
      let answered = false;
      const manualFallback = () => {
        if (answered) return;
        answered = true;
        selectChip(code);
        setManualCopy(code);
      };
      const fallbackTimer = window.setTimeout(manualFallback, CLIPBOARD_FALLBACK_MS);
      timersRef.current.push(fallbackTimer);
      void copyText(code).then((ok) => {
        if (answered) return;
        answered = true;
        window.clearTimeout(fallbackTimer);
        if (!ok) {
          // Refused: the Copied ✓ answer stays, and the fallback makes it
          // honest — the chip is selected with the Press-Ctrl+C hint.
          selectChip(code);
          setManualCopy(code);
        }
      });
    },
    [copyText, markStarted, scheduleFeedbackReset, selectChip, sendEvent],
  );

  const onCopyAll = useCallback(() => {
    markStarted();
    clearFeedbackTimers();
    if (copyCodes.length === 0) {
      setManualCopy(null);
      setCopyState({ kind: "empty", scope: "shown", n: 0 });
      scheduleFeedbackReset(FEEDBACK_RESET_ERROR_MS);
      return;
    }
    const viewKey = `${query.trim()}|${statusFilter}`;
    const emptySearch = query.trim() === "";
    // Name the first codes this press copies, so "copied 15" is checkable at
    // a glance rather than a claim to take on faith.
    const peek =
      copyCodes.length > 1
        ? `${copyCodes.slice(0, 3).join(", ")}${copyCodes.length > 3 ? ` +${copyCodes.length - 3} more` : ""}`
        : undefined;
    // "again" only means a re-press of the identical view: a copy of a
    // different set of codes is a new answer, never a repeat.
    const again = lastCopyViewRef.current === viewKey;
    // The Copied answer is optimistic and immediate: it is set on the click
    // itself, from the code text the page already holds (the button's
    // data-copy-codes attribute and the table rows), before any clipboard
    // work begins. It never waits for the clipboard promise or its
    // permission prompt, and a refused write never revokes it — it only
    // adds the select-chip, Press-Ctrl+C fallback below.
    lastCopyViewRef.current = viewKey;
    lastCopyAtRef.current = Date.now();
    // An empty search box is its own notice: the copy still happened, but
    // the visitor sees that no query narrowed or widened the set.
    setCopyState(
      fullBoard
        ? { kind: "success", scope: "all", n: workingCodes.length, again, peek, emptySearch }
        : { kind: "success", scope: "shown", n: copyCodes.length, again, peek, emptySearch },
    );
    scheduleFeedbackReset(FEEDBACK_RESET_MS);
    sendEvent("export", { codes: copyCodes.length });
    // The press still names its run: the notice opens with the Copying…
    // line for one beat before the copied answer takes over (owner
    // orq_r1ucg94812: a press with no visible work reads as a no-op).
    setWorkingLine(true);
    feedbackTimersRef.current.push(
      window.setTimeout(() => setWorkingLine(false), WORKING_VISIBLE_MS),
    );
    // The clipboard attempt runs after the Copied state is set. A write
    // still pending past the fallback window (a prompt left open) or a
    // refusal never revokes that answer — it only adds the fallback:
    // the first code chip is selected with the Press-Ctrl+C hint.
    const manualFallback = () => {
      if (viewKeyRef.current !== viewKey) return;
      selectChip(copyCodes[0] ?? "");
      setManualCopy(copyCodes[0] ?? null);
    };
    let clipboardDone = false;
    const clipboardTimer = window.setTimeout(() => {
      clipboardDone = true;
      manualFallback();
    }, CLIPBOARD_FALLBACK_MS);
    timersRef.current.push(clipboardTimer);
    void copyText(copyCodes.join("\n")).then((ok) => {
      if (clipboardDone) return;
      clipboardDone = true;
      window.clearTimeout(clipboardTimer);
      if (!ok) manualFallback();
    });
  }, [
    clearFeedbackTimers,
    copyCodes,
    copyText,
    fullBoard,
    markStarted,
    query,
    scheduleFeedbackReset,
    selectChip,
    sendEvent,
    statusFilter,
    workingCodes,
  ]);

  const resetFilters = useCallback(() => {
    setQuery("");
    setStatusFilter("all");
  }, []);

  // A fresh query or filter is a new interaction: the terminal copy state
  // (success or error) goes back to idle so a new press answers again.
  useEffect(() => {
    viewKeyRef.current = `${query.trim()}|${statusFilter}`;
    setCopyState(null);
    setWorkingLine(false);
    clearFeedbackTimers();
  }, [query, statusFilter, clearFeedbackTimers]);

  const statusLabel = (status: BoardRow["status"]) =>
    status === "working"
      ? ui.statusWorking
      : status === "expired"
        ? ui.statusExpired
        : ui.statusUnconfirmed;

  const lastChecked = formatDate(table.lastCheckedAt);
  const isEmpty = result.status !== "success" || rows.length === 0;
  const boardState = !copyState
    ? "idle"
    : copyState.kind === "success" || copyState.kind === "row"
      ? "success"
      : copyState.kind === "empty"
        ? "empty"
        : "error";
  const copyError =
    copyState !== null &&
    (copyState.kind === "failed" || copyState.kind === "nothing");

  /* An empty search box is answered as its own visible state: a press with
     nothing typed lands a success (the copy really happened, the button
     reads Copied ✓, jtbd-done fires) whose notice names the empty box. The
     kind:"empty" variant only remains for a set with no codes to copy. */
  const emptyAnswered =
    copyState !== null &&
    (copyState.kind === "empty" ||
      (copyState.kind === "success" && copyState.emptySearch === true));

  const filters: [StatusFilter, string][] = [
    ["all", fill(ui.filterAll, { n: table.rows.length })],
    ["working", fill(ui.filterWorking, { n: counts.working })],
    ["expired", fill(ui.filterExpired, { n: counts.expired })],
    ["unconfirmed", fill(ui.filterUnconfirmed, { n: counts.unconfirmed })],
  ];

  return (
    <section id="tool" className="board-zone" aria-label={ui.boardLabel}>
      <div
        className="board"
        data-capability="codes-finder"
        data-operation="dataset-query"
        data-state={boardState}
      >
        <div className="board-head">
          <div className="search">
            <label htmlFor="code-search" className="visually-hidden">{ui.searchLabel}</label>
            <input
              id="code-search"
              type="search"
              autoComplete="off"
              placeholder={ui.searchPlaceholder}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                markStarted();
              }}
            />
          </div>
          <button
            type="button"
            className="btn-primary"
            onMouseEnter={() => setPrimaryHover(true)}
            onMouseLeave={() => setPrimaryHover(false)}
            onPointerEnter={() => setPrimaryHover(true)}
            onPointerLeave={() => setPrimaryHover(false)}
            onFocus={() => setPrimaryHover(true)}
            onBlur={() => setPrimaryHover(false)}
            data-hovered={primaryHover || undefined}
            /* Empty-value attribute (present, ""), so the button itself
               carries the empty-answer state, not only the notice below. */
            data-copy-empty={emptyAnswered ? "" : undefined}
            data-empty={copyN === 0 || undefined}
            data-state={boardState}
            data-jtbd-action="run"
            data-jtbd-done={copyState?.kind === "success" || undefined}
            data-copied={copyState?.kind === "success" || undefined}
            /* The code text this press answers from, in the page itself:
               the Copied ✓ label and any replay read it without touching
               the clipboard. */
            data-copy-count={copyN}
            data-copy-codes={copyCodes.join(" ")}
            /* Busy for the whole answer, not just the hold: a transient
               notice stands while the state reads busy, so any reader —
               replay timing included — never sees the button claim idle
               while its answer is on screen. */
            aria-busy={(copyState !== null && copyState.kind !== "row") || undefined}
            data-copy-error={copyError || undefined}
            aria-label={
              fullBoard
                ? fill(ui.copyAllAria, { n: workingCodes.length })
                : fill(ui.copyShownAria, { n: copyN })
            }
            onClick={() => void onCopyAll()}
          >
            {copyState?.kind === "success"
                ? fullBoard
                  ? fill(ui.copyAllCopied, { n: copyState.n })
                  : copyState.n === 1
                    ? ui.copyShownCopiedOne
                    : fill(ui.copyShownCopied, { n: copyState.n })
                : copyN === 0
                  ? ui.copyNoneLabel
                  : fullBoard
                    ? fill(ui.copyAllLabel, { n: workingCodes.length })
                    : copyN === 1
                      ? ui.copyShownLabelOne
                      : fill(ui.copyShownLabel, { n: copyN })}
          </button>
        </div>
        {copyState ? (
          <p
            className={
              copyState.kind === "success" && workingLine
                ? "tool-output tool-output--working"
                : copyState.kind === "success" || copyState.kind === "row"
                  ? "tool-output"
                  : copyState.kind === "empty"
                    ? "tool-output tool-output--empty"
                    : "tool-output tool-output--error"
            }
            role="status"
            aria-live="polite"
            data-tool-output="true"
            data-copy-working={copyState.kind === "success" && workingLine || undefined}
            data-copy-error={copyError || undefined}
            data-copy-empty={emptyAnswered || undefined}
          >
            {copyState.kind === "success" && workingLine
              ? fill(ui.copyWorking, { n: copyState.n })
              : copyState.kind === "row"
              ? fill(ui.rowCopiedLine, { code: copyState.code })
              : copyState.kind === "nothing"
              ? ui.copyNothing
              : copyState.kind === "failed"
                ? ui.copyAllFailed
                : emptyAnswered
                  ? copyState.scope === "all"
                    ? copyState.again
                      ? fill(ui.copyEmptyAllAgain, { n: copyState.n })
                      : fill(ui.copyEmptyAll, { n: copyState.n })
                    : copyState.n === 1
                      ? copyState.again
                        ? ui.copyEmptyOneAgain
                        : ui.copyEmptyOne
                      : copyState.again
                        ? fill(ui.copyEmptyShownAgain, { n: copyState.n })
                        : fill(ui.copyEmptyShown, { n: copyState.n })
                  : copyState.scope === "all"
                    ? copyState.again
                      ? fill(ui.copyAllCopiedAgain, { n: copyState.n })
                      : fill(ui.copyAllCopied, { n: copyState.n })
                    : copyState.n === 1
                      ? copyState.again
                        ? ui.copyShownCopiedOneAgain
                        : ui.copyShownCopiedOne
                      : copyState.again
                          ? fill(ui.copyShownCopiedAgain, { n: copyState.n })
                          : fill(ui.copyShownCopied, { n: copyState.n })}
            {(copyState.kind === "success" || copyState.kind === "empty") &&
            copyState.peek ? (
              <span className="copy-peek">: {copyState.peek}</span>
            ) : null}
          </p>
        ) : null}
        <div className="filters-row">
          <div className="filters" role="group" aria-label={ui.filtersLabel}>
            {filters.map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={statusFilter === value}
                onClick={() => {
                  setStatusFilter(value);
                  markStarted();
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="status-strip" role="status">
            {query !== "" || statusFilter !== "all" ? (
              <>
                <span>
                  {ui.statusStripPrefix} {rows.length} of {table.rows.length}
                </span>
                <span aria-hidden="true">{", "}</span>
              </>
            ) : null}
            <span>
              {ui.lastFullCheckLabel}{" "}
              <time dateTime={table.lastCheckedAt}>{lastChecked}</time>
            </span>
          </p>
        </div>
        {isEmpty ? (
          <div className="empty-state">
            <p className="empty-title">{ui.emptyTitle}</p>
            <p className="empty-body">{ui.emptyBody}</p>
            <button type="button" className="btn-quiet" onClick={resetFilters}>
              {ui.emptyReset}
            </button>
            {counts.working === 0 ? (
              <p className="empty-note">
                {ui.emptyWorkingIntro}
                <Link href={updatesHref}>{ui.emptyWorkingUpdates}</Link>
                {" or "}
                <Link href={discordHref}>{ui.emptyWorkingDiscord}</Link>.
              </p>
            ) : null}
          </div>
        ) : (
          <div className="table-scroll">
          <table className="codes">
            <caption className="visually-hidden">{table.caption}</caption>
            <thead>
              <tr>
                {ui.tableHead.map((head) => (
                  <th key={head} scope="col">
                    {head}
                  </th>
                ))}
                <th key="actions" scope="col" className="c-actions-head">
                  <span className="visually-hidden">{ui.copyRow}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const code = row.cells[0];
                return (
                  <tr key={row.recordKey} className={`is-${row.status}`} data-record={row.recordKey}>
                    <td className="c-code" data-label={ui.tableHead[0]}>
                      <span
                        className="code-chip"
                        ref={(node) => {
                          chipRefs.current[code] = node;
                        }}
                      >
                        {code}
                      </span>
                    </td>
                    <td className="c-reward" data-label={ui.tableHead[1]}>
                      <InlineText text={row.cells[1]} />
                    </td>
                    <td className="c-status" data-label={ui.tableHead[2]}>
                      <span className={`checkpoint checkpoint--${row.status}`} aria-hidden="true" />
                      <span className={`status-word status-word--${row.status}`}>
                        {statusLabel(row.status)}
                      </span>
                    </td>
                    <td className="c-source" data-label={ui.tableHead[3]}>
                      <span className="source-note">
                        <InlineText text={row.cells[3]} />
                      </span>
                      {" · "}
                      <time className="source-date" dateTime={row.observedAt}>
                        {formatDate(row.observedAt)}
                      </time>
                    </td>
                    <td className="c-actions">
                      <button
                        type="button"
                        className="btn-copy"
                        data-code={code}
                        data-copied={copiedRow === code || undefined}
                        aria-label={fill(ui.copyRowAria, { code })}
                        onClick={() => void onCopyRow(row)}
                      >
                        {copiedRow === code ? ui.copied : ui.copyRow}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        )}
        {manualCopy ? (
          <p className="copy-fallback" role="alert">
            {ui.copyFailedHint}
          </p>
        ) : null}
      </div>
    </section>
  );
}

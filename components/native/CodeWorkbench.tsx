"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { formatWorkingCount, type UiStrings } from "@/lib/ui-strings";

export type CodeRow = {
  code: string;
  reward: string;
  listed: string;
  checked: string;
  checkedIso?: string;
  sourceLabel: string;
  sourceUrl: string;
  sourceDate?: string;
  sourceDateIso?: string;
  status: "working" | "expired" | "unconfirmed";
  tested: boolean;
};

type Filter = "all" | "working" | "expired" | "unconfirmed";

const COPIED_MS = 1500;

function normalize(value: string): string {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the selection path */
  }
  return false;
}

export function CodeWorkbench({
  rows,
  ui,
  lastCheckedAt,
  checkedCount,
  filters,
  searchOnly = false,
  limit,
  heading,
  note,
  footnotes,
}: {
  rows: CodeRow[];
  ui: UiStrings;
  lastCheckedAt: string;
  checkedCount: number;
  filters?: Filter[];
  searchOnly?: boolean;
  limit?: number;
  heading?: string;
  note?: string;
  footnotes?: { title: string; body?: string }[];
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [copied, setCopied] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [selectRow, setSelectRow] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const chipRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const timer = useRef<number | null>(null);

  const activeFilters: Filter[] = filters && filters.length > 0 ? filters : ["all", "working", "expired", "unconfirmed"];

  const filtered = useMemo(() => {
    const q = normalize(query);
    const matches = rows.filter((row) => {
      if (filter !== "all" && row.status !== filter) return false;
      if (!q) return true;
      return (
        normalize(row.code).includes(q) ||
        normalize(row.reward).includes(q) ||
        normalize(row.listed).includes(q)
      );
    });
    return typeof limit === "number" ? matches.slice(0, limit) : matches;
  }, [rows, filter, query, limit]);

  const workingCount = useMemo(
    () => rows.filter((row) => row.status === "working").length,
    [rows],
  );

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  function flash(id: string, text: string) {
    setCopied(id);
    setMessage(text);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(null), COPIED_MS);
  }

  async function copyRow(row: CodeRow) {
    const ok = await writeClipboard(row.code);
    if (ok) {
      setSelectRow(null);
      flash(row.code, `${row.code} copied. ${ui.copyHint}`);
      return;
    }
    setCopied(null);
    setSelectRow(row.code);
    const node = chipRefs.current[row.code];
    if (node) {
      const range = document.createRange();
      range.selectNodeContents(node);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
    setMessage(`${ui.copyManual}: ${row.code}`);
  }

  async function copyAll() {
    const codes = filtered
      .filter((row) => row.status === "working")
      .map((row) => row.code);
    if (codes.length === 0) {
      setMessage(ui.copyAllEmpty);
      return;
    }
    const ok = await writeClipboard(codes.join("\n"));
    if (ok) flash("__all__", `${ui.copyAllDone} (${codes.length}).`);
    else setMessage(ui.copyManual);
  }

  const statusTags: Record<CodeRow["status"], string> = {
    working: ui.statusWorking,
    expired: ui.statusExpired,
    unconfirmed: ui.statusUnconfirmed,
  };

  return (
    <div className="wb-wrap" data-tool="code-workbench">
      {(heading || note) ? (
        <header className="wb-heading">
          {heading ? (
            <h2 className="h2" id="table-title">{heading}</h2>
          ) : null}
          {note ? <p className="wb-note">{note}</p> : null}
        </header>
      ) : null}
      <div className="workbench">
      <div className="wb-body">
      <div className="toolbar">
        <div className="search-wrap">
          <label className="field-label" htmlFor="code-search">
            {ui.searchLabel}
          </label>
          <svg className="search-icon" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="9" cy="9" r="6" />
            <path d="M13.5 13.5 18 18" strokeLinecap="round" />
          </svg>
          <input
            id="code-search"
            ref={searchRef}
            className="field"
            type="search"
            value={query}
            placeholder={ui.searchPlaceholder}
            onChange={(event) => setQuery(event.target.value)}
            data-tool-input="search"
          />
        </div>

        {searchOnly ? null : (
          <div className="chip-row" role="group" aria-label={ui.filterLabel}>
            {activeFilters.map((key) => (
              <button
                key={key}
                type="button"
                className="chip"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
              >
                {key === "all"
                  ? ui.statusAll
                  : key === "working"
                    ? ui.statusWorking
                    : key === "expired"
                      ? ui.statusExpired
                      : ui.statusUnconfirmed}
              </button>
            ))}
          </div>
        )}

        <div className="copy-all-wrap">
          <span className="copy-all-count">{formatWorkingCount(workingCount, ui)}</span>
          <button type="button" className="btn btn-primary" onClick={copyAll} data-tool-primary="copy-all">
            {ui.copyAllAction}
          </button>
        </div>
      </div>

      <p className="copy-hint">{ui.copyHint}</p>

      <table className="code-table" data-tool-result="codes">
        <caption className="sr-only">
          {ui.checkedLabel} {lastCheckedAt}. {checkedCount} of {rows.length} {ui.rowsChecked}.
        </caption>
        <thead>
          <tr>
            <th scope="col">{ui.columns.code}</th>
            <th scope="col">{ui.columns.reward}</th>
            <th scope="col">{ui.columns.listed}</th>
            <th scope="col">{ui.columns.checked}</th>
            <th scope="col">{ui.columns.source}</th>
            <th scope="col">{ui.columns.actions}</th>
          </tr>
        </thead>
        <tbody key={`${filter}-${query}`}>
          {filtered.map((row) => {
            const isCopied = copied === row.code;
            return (
              <tr
                key={`${row.code}-${row.sourceUrl}`}
                className={`status-${row.status}${isCopied ? " is-copied" : ""}`}
              >
                <td data-label={ui.columns.code}>
                  <span className="code-chip" ref={(node) => { chipRefs.current[row.code] = node; }}>
                    {row.code}
                  </span>
                  <span className={`status-tag ${row.status}`}>{statusTags[row.status]}</span>
                  {row.tested ? <span className="tested-tag">{ui.testedLabel}</span> : null}
                </td>
                <td className="c-reward" data-label={ui.columns.reward}>
                  {row.reward}
                </td>
                <td data-label={ui.columns.listed}>{row.listed}</td>
                <td className="c-checked" data-label={ui.columns.checked}>
                  {row.checkedIso ? <time dateTime={row.checkedIso}>{row.checked}</time> : row.checked}
                </td>
                <td className="c-source" data-label={ui.columns.source}>
                  {row.sourceUrl ? (
                    <a href={row.sourceUrl} target="_blank" rel="noopener noreferrer">
                      {row.sourceLabel || row.sourceUrl}
                    </a>
                  ) : row.sourceLabel ? (
                    <span className="src-label">{row.sourceLabel}</span>
                  ) : (
                    <span className="src-none">—</span>
                  )}
                  {row.sourceDate ? (
                    <span className="src-date">
                      {row.sourceDateIso ? (
                        <time dateTime={row.sourceDateIso}>{row.sourceDate}</time>
                      ) : (
                        row.sourceDate
                      )}
                    </span>
                  ) : null}
                </td>
                <td className="c-actions" data-label={ui.columns.actions}>
                  <button
                    type="button"
                    className="row-copy"
                    onClick={() => copyRow(row)}
                    aria-label={`${ui.copyAction} ${row.code}`}
                  >
                    {isCopied ? ui.copyCopied : ui.copyAction}
                  </button>
                  <a className="not-working" href="#not-working">
                    {ui.notWorkingLink}
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {footnotes?.length ? (
        <ul className="note-grid">
          {footnotes.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              {item.body ? <p>{item.body}</p> : null}
            </li>
          ))}
        </ul>
      ) : null}

      {filtered.length === 0 ? (
        <div className="table-empty">
          <p>{ui.emptyTitle}</p>
          <button
            type="button"
            className="btn btn-secondary btn-small"
            onClick={() => {
              setQuery("");
              setFilter("all");
              searchRef.current?.focus();
            }}
          >
            {ui.emptyClear}
          </button>
        </div>
      ) : null}

      <p className="status-line" role="status" aria-live="polite" data-tool-status="">
        {message}
        {selectRow ? "" : ""}
      </p>
      </div>
    </div>
    </div>
  );
}

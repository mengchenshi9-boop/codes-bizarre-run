// The site's chrome and tool words, by key, in the site's language.
// Pages call uiStringsFor(config.language) and pass the result to client
// components as props; a client component never imports site-config.
// Every value is plain serializable data — strings only. Counts are
// composed at the call site with fill(): a function value in this object
// would fail the server→client prop serialization at prerender.

export type UiStrings = {
  skipLabel: string;
  navLabel: string;
  menuLabel: string;
  menuCloseLabel: string;
  brandTagline: string;
  headerAction: string;
  tocLabel: string;
  searchLabel: string;
  searchPlaceholder: string;
  filtersLabel: string;
  filterAll: string;
  filterWorking: string;
  filterExpired: string;
  filterUnconfirmed: string;
  tableHead: [string, string, string, string];
  lastFullCheckLabel: string;
  statusStripPrefix: string;
  copyRow: string;
  copyRowAria: string;
  copied: string;
  rowCopiedLine: string;
  copyFailed: string;
  copyAllFailed: string;
  copyFailedHint: string;
  copyAllLabel: string;
  copyAllAria: string;
  copyAllCopied: string;
  copyAllCopiedAgain: string;
  copyShownLabel: string;
  copyShownLabelOne: string;
  copyNoneLabel: string;
  copyShownAria: string;
  copyShownCopied: string;
  copyShownCopiedOne: string;
  copyShownCopiedOneAgain: string;
  copyShownCopiedAgain: string;
  copyWorkingLabel: string;
  copyWorking: string;
  copyEmptyAll: string;
  copyEmptyShown: string;
  copyEmptyOne: string;
  copyEmptyAllAgain: string;
  copyEmptyShownAgain: string;
  copyEmptyOneAgain: string;
  copyNothing: string;
  notWorking: string;
  reportTitle: string;
  statusWorking: string;
  statusExpired: string;
  statusUnconfirmed: string;
  rowShownAria: string;
  closingLine: string;
  closingCta: string;
  emptyTitle: string;
  emptyBody: string;
  emptyReset: string;
  boardLabel: string;
  boardIntro: string;
  jumpRedeem: string;
  jumpWhy: string;
  jumpUpdates: string;
  watchUpdatesLink: string;
  watchDiscordLink: string;
  watchCaption: string;
  emptyWorkingIntro: string;
  emptyWorkingUpdates: string;
  emptyWorkingDiscord: string;
  ledgerHeadSource: string;
  ledgerHeadClaim: string;
  conflictCaption: string;
  boardLegendCaption: string;
  galleryCaption: string;
  faqHeading: string;
  formTitle: string;
  formIntro: string;
  retention: string;
  formReasonLabel: string;
  formReasonCodes: string;
  formReasonReward: string;
  formReasonPrivacy: string;
  formReasonOther: string;
  fieldName: string;
  fieldNameOptional: string;
  fieldEmail: string;
  fieldEmailNote: string;
  fieldMessage: string;
  messagePlaceholder: string;
  formSubmit: string;
  formSending: string;
  formOk: string;
  formError: string;
  formInvalid: string;
};

const en: UiStrings = {
  skipLabel: "Skip to content",
  navLabel: "Primary",
  menuLabel: "Menu",
  menuCloseLabel: "Close menu",
  brandTagline: "Working A Bizarre Run codes, checked against dated sources",
  headerAction: "Report a code",
  tocLabel: "On this page",
  searchLabel: "Search codes",
  searchPlaceholder: "Search a code or reward, e.g. QOLUPD",
  filtersLabel: "Filter by status",
  filterAll: "All {n}",
  filterWorking: "Working {n}",
  filterExpired: "Expired {n}",
  filterUnconfirmed: "Unconfirmed {n}",
  tableHead: ["Code", "Reward", "Status", "Source"],
  lastFullCheckLabel: "Last full check",
  statusStripPrefix: "Showing",
  copyRow: "Copy",
  copyRowAria: "Copy code {code}",
  copied: "Copied ✓",
  rowCopiedLine: "Copied {code} — paste it into the game's Enter Code box.",
  copyFailed: "Press Ctrl+C",
  copyAllFailed:
    "Copy didn't go through — the browser refused the clipboard. Nothing was copied; tap a code chip, then press Ctrl+C (or ⌘C).",
  copyFailedHint:
    "Your browser refused the clipboard write. The code is selected in its chip; press Ctrl+C (or ⌘C) to copy it.",
  copyAllLabel: "Copy all {n} working codes",
  copyAllAria: "Copy all {n} working codes to the clipboard",
  copyAllCopied: "Copied all {n} working codes ✓",
  copyAllCopiedAgain: "Copied all {n} working codes again ✓",
  copyShownLabel: "Copy {n} shown codes",
  copyShownLabelOne: "Copy 1 shown code",
  copyNoneLabel: "Nothing to copy here",
  copyShownAria: "Copy the {n} codes shown in the table to the clipboard",
  copyShownCopied: "Copied {n} shown codes ✓",
  copyShownCopiedOne: "Copied 1 shown code ✓",
  copyShownCopiedOneAgain: "Copied 1 shown code again ✓",
  copyShownCopiedAgain: "Copied {n} shown codes again ✓",
  copyWorkingLabel: "Copying…",
  copyWorking: "Copying {n} codes…",
  copyEmptyAll: "The search box is empty — copied all {n} working codes",
  copyEmptyShown: "The search box is empty — copied all {n} shown codes",
  copyEmptyOne: "The search box is empty — copied the 1 shown code",
  copyEmptyAllAgain: "The search box is empty — copied all {n} working codes again",
  copyEmptyShownAgain: "The search box is empty — copied all {n} shown codes again",
  copyEmptyOneAgain: "The search box is empty — copied the 1 shown code again",
  copyNothing: "Nothing to copy — no codes match this filter.",
  notWorking: "Not working?",
  reportTitle: "Report a code that failed",
  statusWorking: "Working",
  statusExpired: "Expired",
  statusUnconfirmed: "Unconfirmed",
  rowShownAria: "Showing {shown} of {total} rows",
  closingLine:
    "Codes can die overnight — Codes Bizarre Run re-checks the board about every three days.",
  closingCta: "Copy a code from the board",
  emptyTitle: "No codes match this filter",
  emptyBody: "Clear the search box or pick another status to see the full table.",
  emptyReset: "Show all codes",
  boardLabel: "Code board",
  boardIntro:
    "Tap a code to copy, then paste it into the game's code box.",
  jumpRedeem: "How to redeem",
  jumpWhy: "Why codes fail",
  jumpUpdates: "Update log",
  watchUpdatesLink: "See what changed since the last check",
  conflictCaption: "Each band is one list's own dated position — newest first.",
  boardLegendCaption: "The row colors the codes board uses.",
  watchDiscordLink: "Where new codes drop first",
  watchCaption:
    "New codes are announced in community channels first — the watch list below points you at where.",
  emptyWorkingIntro: "No code is marked working right now — ",
  emptyWorkingUpdates: "see what changed since the last check",
  emptyWorkingDiscord: "where new codes drop first",
  ledgerHeadSource: "Source, with date",
  ledgerHeadClaim: "What its list shows",
  galleryCaption: "The sport behind the game: dirt tracks, starting gates and dusk runs. The world the codes drop into.",
  faqHeading: "Questions players ask",
  formTitle: "Send a message",
  formIntro:
    "Tell the owner what you found: a new code, a code that stopped working, or a correction to a claim.",
  retention:
    "Messages are kept for 90 days, then deleted. Only the site's owner reads them.",
  formReasonLabel: "What is this about?",
  formReasonCodes: "A code that did not work",
  formReasonReward: "A missing or wrong reward",
  formReasonPrivacy: "A privacy request",
  formReasonOther: "Anything else",
  fieldName: "Name",
  fieldNameOptional: " (optional)",
  fieldEmail: "Email",
  fieldEmailNote: "Required — replies go here.",
  fieldMessage: "Message",
  messagePlaceholder: "Which code, what the game said, and when you tried it",
  formSubmit: "Send message",
  formSending: "Sending…",
  formOk:
    "Message stored. The owner reads every message and replies where an email is given.",
  formError: "The message could not be stored. Please try again in a moment.",
  formInvalid: "Add your email and a message before sending.",
};

/** Compose a template string's {placeholders} at the call site. */
export function fill(
  template: string,
  values: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  );
}

const tables: Record<string, UiStrings> = { en };

export function uiStringsFor(language: string): UiStrings {
  return tables[language] ?? tables.en;
}

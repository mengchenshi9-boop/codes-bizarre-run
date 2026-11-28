/**
 * Every word this site's own code writes for a visitor.
 *
 * Pages pass uiStringsFor(language) to the client tools as a plain object: it
 * holds strings only, because a value that crosses the server/client boundary
 * must be serialisable. The counting helpers below live beside it so the client
 * can format a number with the same words, and no component carries a literal.
 */

export type UiStrings = {
  language: string;
  skipToContent: string;
  skipToTable: string;
  brandMarkAlt: string;
  headerAction: string;
  menuLabel: string;
  menuCloseLabel: string;
  navLabel: string;
  footerGroupsLabel: string;
  searchLabel: string;
  searchPlaceholder: string;
  filterLabel: string;
  statusAll: string;
  statusWorking: string;
  statusExpired: string;
  statusUnconfirmed: string;
  copyAction: string;
  copyCopied: string;
  copyManual: string;
  copyAllAction: string;
  copyAllDone: string;
  copyAllEmpty: string;
  copyHint: string;
  oneWorking: string;
  codesWorking: string;
  oneCodeShown: string;
  codesShown: string;
  notWorkingLink: string;
  testedLabel: string;
  emptyTitle: string;
  emptyClear: string;
  showingEmpty: string;
  checkedLabel: string;
  rowsChecked: string;
  sourceDated: string;
  columns: {
    code: string;
    reward: string;
    listed: string;
    checked: string;
    source: string;
    actions: string;
  };
  faqTitle: string;
  lastUpdated: string;
  onThisPage: string;
  tocLabel: string;
  issuesLabel: string;
  backToCodes: string;
  contactNameLabel: string;
  contactNamePlaceholder: string;
  contactEmailLabel: string;
  contactEmailPlaceholder: string;
  contactEmailHint: string;
  contactEmailMissing: string;
  contactMessageLabel: string;
  skipToForm: string;
  contactMessagePlaceholder: string;
  contactMessageHint: string;
  contactMessageMissing: string;
  contactSubmit: string;
  contactSending: string;
  contactOk: string;
  contactError: string;
  contactInvalid: string;
};

const en: UiStrings = {
  language: "en",
  skipToContent: "Skip to the codes",
  skipToTable: "Skip to the code table",
  brandMarkAlt: "Codes Bizarre Run home",
  headerAction: "How to redeem",
  menuLabel: "Menu",
  menuCloseLabel: "Close",
  navLabel: "Pages",
  footerGroupsLabel: "Site",
  searchLabel: "Search the codes",
  searchPlaceholder: "Search a code or a reward",
  filterLabel: "Show codes",
  statusAll: "All",
  statusWorking: "Working",
  statusExpired: "Expired",
  statusUnconfirmed: "Unconfirmed",
  copyAction: "Copy",
  copyCopied: "Copied",
  copyManual: "Select the code and copy it by hand",
  copyAllAction: "Copy all working codes",
  copyAllDone: "Copied every working code",
  copyAllEmpty: "No working codes to copy",
  copyHint: "Paste it into the game's Codes box",
  oneWorking: "1 code working",
  codesWorking: "codes working",
  oneCodeShown: "1 code shown",
  codesShown: "codes shown",
  notWorkingLink: "Not working?",
  testedLabel: "Tested in game",
  emptyTitle: "No code matches that search",
  emptyClear: "Clear the search",
  showingEmpty: "0 of",
  checkedLabel: "Checked",
  rowsChecked: "rows checked",
  sourceDated: "Source dated",
  columns: {
    code: "Code",
    reward: "Reward",
    listed: "Listed as",
    checked: "Last checked",
    source: "Source",
    actions: "This code",
  },
  faqTitle: "Common questions",
  lastUpdated: "Last updated",
  onThisPage: "On this page",
  tocLabel: "Sections",
  issuesLabel: "Something wrong here?",
  backToCodes: "Back to the code table",
  contactNameLabel: "Your name",
  contactNamePlaceholder: "Name or handle",
  contactEmailLabel: "Your email",
  contactEmailPlaceholder: "you@example.com",
  contactEmailHint: "Only used to answer you.",
  contactEmailMissing: "Add an email so we can reply",
  contactMessageLabel: "What happened",
  skipToForm: "Skip to the message form",
  contactMessagePlaceholder: "The code, what the game said, and when you tried it",
  contactMessageHint: "The code, the game's message and when you tried it help most.",
  contactMessageMissing: "Write the message first",
  contactSubmit: "Send the report",
  contactSending: "Sending",
  contactOk: "Stored. Your report is in our inbox and someone reads it.",
  contactError: "The message did not get through. Try again in a minute.",
  contactInvalid: "Add an email and a message first.",
};

export function uiStringsFor(language?: string): UiStrings {
  void language;
  return en;
}

/** "7 codes working", "1 code working". */
export function formatWorkingCount(n: number, ui: UiStrings): string {
  return n === 1 ? ui.oneWorking : `${n} ${ui.codesWorking}`;
}

/** "12 of 17 codes". */
export function formatRowsShown(shown: number, total: number, ui: UiStrings): string {
  const noun = total === 1 ? "1 code" : `${total} codes`;
  return `${shown} of ${noun}`;
}

/** The one line above the table: how many still work, when they were checked. */
export function formatHeroHint(working: number, total: number, date: string, ui: UiStrings): string {
  return `${formatWorkingCount(working, ui)} of ${total}, checked ${date}. ${ui.copyHint}.`;
}

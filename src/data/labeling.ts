// v3.C: the labeling guide, item by item. Each state's `labeling_requirements` lines are matched to
// common label items so the guide can answer "does <state> require X on the label?" with the
// state's own line, verbatim and cited. A line can match several items (Virginia lists several in
// one line); a line that matches none is shown under "other rules", so every line appears on the
// page. When no line matches, the guide says the state's cited rules don't list the item (ADR-006:
// unaddressed is not "no"). Counts across states are computed from the same matching.

import type { StateLaw } from "./schema";
import { isUnverified } from "./schema";
import { STATES } from "./states";

const QUOTE = /["“”]/;
const HOME_WORDS = /home|residen|kitchen|inspect|cottage|private|exempt|not subject/i;

// Quoted text in a line, e.g. the exact statement wording.
const quoted = (l: string) => [...l.matchAll(/["“]([^"”]+)["”]/g)].map((m) => m[1]).join(" ");

/** The home-kitchen / not-inspected statement the label must carry: a quoted statement that itself
 *  talks about a home, kitchen, or inspection (so NJ's quoted "New Jersey" doesn't count), or a line
 *  that requires "a statement that…". A "Recommended" phrase is not a requirement. */
export const isStatementLine = (l: string) =>
  (QUOTE.test(l) && HOME_WORDS.test(quoted(l)) && !/^Recommended/i.test(l)) || /^A statement that/i.test(l);

// "May contain allergens" in a disclosure is a warning, not an allergen declaration.
const ALLERGEN_WARNING = /may (also )?(contain|process|come in contact)[^.]*allergen/i;

export interface LabelItem {
  id: string;
  name: string;
  // Noun phrase used in sentences: "Ohio's rules list {phrase}".
  phrase: string;
  question: (state: string) => string;
  match: (line: string) => boolean;
}

export const LABEL_ITEMS: LabelItem[] = [
  {
    id: "statement",
    name: "Required home-kitchen statement",
    phrase: "a required home-kitchen statement",
    question: (n) => `What statement must a cottage food label carry in ${n}?`,
    match: isStatementLine,
  },
  {
    id: "product-name",
    name: "Product name",
    phrase: "the product name",
    question: (n) => `Does the label need the product's name in ${n}?`,
    match: (l) =>
      /(common|usual|descriptive) (or usual |or descriptive )?name|name of the (product|food|cottage food product|homemade)\b|product name/i.test(l),
  },
  {
    id: "ingredients",
    name: "Ingredients",
    phrase: "the ingredients",
    question: (n) => `Do you have to list ingredients on a cottage food label in ${n}?`,
    match: (l) => /ingredient/i.test(l) && !isStatementLine(l),
  },
  {
    id: "allergens",
    name: "Allergens",
    phrase: "allergen information",
    question: (n) => `Do cottage food labels need allergen information in ${n}?`,
    match: (l) =>
      (/allergen|from milk, eggs/i.test(l) && !isStatementLine(l) && !ALLERGEN_WARNING.test(l)) || /"Contains"/.test(l),
  },
  {
    id: "net-quantity",
    name: "Net weight or quantity",
    phrase: "the net weight or quantity",
    question: (n) => `Does a cottage food label need the net weight in ${n}?`,
    match: (l) => /net (weight|quantity|volume|contents)|\bcount\b/i.test(l),
  },
  {
    id: "name-address",
    name: "Your name and address",
    phrase: "the seller's name and address",
    question: (n) => `Do you have to put your name and address on a cottage food label in ${n}?`,
    match: (l) => {
      // A website address (AZ's ADHS reporting URL) is not the seller's address.
      const s = l.replace(/website address/gi, "");
      return (
        /\b(name|address|municipality)\b/i.test(s) &&
        /address|operation|business|producer|preparer|operator|processor|manufacturer|person|CFO|vendor|municipality/i.test(s) &&
        !isStatementLine(l)
      );
    },
  },
  {
    id: "phone",
    name: "Phone number",
    phrase: "a phone number",
    question: (n) => `Does the label need a phone number in ${n}?`,
    match: (l) => /(tele)?phone number/i.test(l),
  },
  {
    id: "permit-number",
    name: "Permit or registration number",
    phrase: "a permit or registration number",
    question: (n) => `Does the label need a permit or registration number in ${n}?`,
    match: (l) => /(permit|registration|identification)\b[^.;]{0,25}number|registration or permit number/i.test(l),
  },
  {
    id: "date",
    name: "Date made",
    phrase: "a date",
    question: (n) => `Does a cottage food label need a date in ${n}?`,
    match: (l) => /\bdate\b/i.test(l),
  },
  {
    id: "nutrition",
    name: "Nutrition facts",
    phrase: "nutrition facts",
    question: (n) => `Do cottage foods need a Nutrition Facts panel in ${n}?`,
    match: (l) => /nutrition/i.test(l),
  },
];

export const labelLines = (state: StateLaw): string[] =>
  isUnverified(state.labeling_requirements) ? [] : state.labeling_requirements.value;

/** Lines of `state` that match `item`, verbatim. */
export const linesFor = (state: StateLaw, item: LabelItem): string[] => labelLines(state).filter(item.match);

/** Lines that match no label item, so the page can show them as "other rules". */
export const otherLines = (state: StateLaw): string[] =>
  labelLines(state).filter((l) => !LABEL_ITEMS.some((it) => it.match(l)));

/** Covered states (with verified label rules) whose lines include `item`. */
export const statesListing = (item: LabelItem): StateLaw[] =>
  STATES.filter((s) => linesFor(s, item).length > 0);

export const statesWithLabelData = (): StateLaw[] => STATES.filter((s) => labelLines(s).length > 0);

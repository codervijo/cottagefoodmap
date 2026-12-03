// v3.B: the state page as answers to the questions people search for "<state> cottage food law".
// Every answer is a cited restatement of a verified Fact (ADR-010); unverified facts produce no
// statement and the question is dropped if nothing is left to say. The same objects feed the
// visible sections and the FAQPage JSON-LD, so the markup always matches the page.

import type { StateLaw } from "./schema";
import { isUnverified } from "./schema";
import { isTiered } from "./format";
import {
  agencyStatement, capDetail, capStatements, channelNotes, channelStatement, compact, costStatement,
  factNotes, inspectionStatement, permitStatement, trainingStatement,
  type Cited, type Citation,
} from "./guide";
import { isStatementLine } from "./labeling";

/** A bulleted list taken verbatim from one Fact's value, with that Fact's citation. */
export type CitedListBlock = { lead: string; items: string[]; cite: Citation };

export interface StateQuestion {
  id: string;
  q: string;
  a: Cited[];
  list?: CitedListBlock;
}

const cite = (f: { source_url: string; source_title?: string; last_verified: string }): Citation => ({
  source_url: f.source_url,
  source_title: f.source_title,
  last_verified: f.last_verified,
});

const listBlock = (f: StateLaw["allowed_foods"], lead: string): CitedListBlock | undefined =>
  isUnverified(f) || !f.value.length ? undefined : { lead, items: f.value, cite: cite(f) };

const detailsOf = (state: StateLaw): Cited | null =>
  isUnverified(state.permit_details) ? null : { text: state.permit_details.value, cite: cite(state.permit_details) };

/** The opening answer: permit, fee, and sales cap, each cited. */
export function directAnswer(state: StateLaw): Cited[] {
  return compact([permitStatement(state), costStatement(state), ...capStatements(state)]);
}

function labelSummary(state: StateLaw): Cited[] {
  const lab = state.labeling_requirements;
  if (isUnverified(lab) || !lab.value.length) return [];
  const c = cite(lab);
  const statement = lab.value.filter(isStatementLine);
  const lead = `${state.name}'s cited rules set ${lab.value.length} labeling requirements for cottage food`;
  return [
    { text: statement.length ? `${lead}, including a statement about where the food was made:` : `${lead}.`, cite: c },
    ...statement.map((l) => ({ text: l, cite: c })),
  ];
}

/** Question sections, in the order people ask them. Empty questions are removed. */
export function stateQuestions(state: StateLaw): StateQuestion[] {
  const n = state.name;
  const qs: StateQuestion[] = [
    {
      id: "permit",
      q: `Do you need a permit or license to sell cottage food in ${n}?`,
      a: compact([
        detailsOf(state),
        factNotes(state.permit_required),
        factNotes(state.permit_details),
        // Fee in one sentence; the fee's notes (terms, renewals, other licenses' fees) and the fee
        // comparison live on the license-cost guide, linked from this section.
        costStatement(state),
        agencyStatement(state),
      ]),
    },
    {
      id: "allowed",
      q: `What foods can you sell under ${n}'s cottage food law?`,
      a: compact([factNotes(state.allowed_foods)]),
      list: listBlock(
        state.allowed_foods,
        state.allows_all_except_prohibited
          ? `${n} allows any food except those on its prohibited list. The source states the rule as:`
          : `Foods the official ${n} source allows:`,
      ),
    },
    {
      id: "prohibited",
      q: `What foods are not allowed in ${n}?`,
      a: compact([factNotes(state.prohibited_foods)]),
      list: listBlock(state.prohibited_foods, `Foods the official ${n} source excludes:`),
    },
    {
      id: "cap",
      q: `Is there a sales limit for cottage food in ${n}?`,
      a: [...capStatements(state), ...capDetail(state)],
    },
    {
      id: "channels",
      q: `Where can you sell cottage food in ${n}?`,
      a: compact([channelStatement(state), channelNotes(state)]),
    },
    {
      id: "labels",
      q: `What must cottage food labels include in ${n}?`,
      // Short answer here; the full checklist, item by item, is the labeling guide (v3.C). Keeping the
      // whole list on both pages made them compete for the same label queries.
      a: labelSummary(state),
    },
    {
      id: "training",
      q: `Do you need food safety training or a home inspection in ${n}?`,
      a: compact([
        trainingStatement(state),
        factNotes(state.training_required),
        inspectionStatement(state),
        factNotes(state.inspection_required),
      ]),
    },
  ];
  return qs.filter((x) => x.a.length > 0 || x.list);
}

/** "How to start selling" — ordered steps, each restating one cited fact. */
export function startSteps(state: StateLaw): Cited[] {
  const n = state.name;
  const steps: (Cited | null)[] = [];
  const allowed = state.allowed_foods;
  if (!isUnverified(allowed)) {
    steps.push({
      text: `Check that your product is on ${n}'s allowed list and not on its prohibited list (both are above).`,
      cite: cite(allowed),
    });
  }
  const p = state.permit_required;
  if (!isUnverified(p)) {
    steps.push(
      p.value
        ? { text: `Get the ${n} permit or registration before you sell.`, cite: cite(p) }
        : { text: `No state permit is needed in ${n}; you can start once the other steps are done.`, cite: cite(p) },
    );
  }
  const fee = state.license_cost_usd;
  if (!isUnverified(fee) && fee.value !== "none") steps.push(costStatement(state));
  const t = state.training_required;
  if (!isUnverified(t) && t.value) {
    // Notes carry conditions (who, when) that the bare yes/no drops; keep them in the step.
    steps.push({ text: t.notes ? `Complete the food safety training ${n} requires: ${t.notes}` : `Complete the food safety training ${n} requires.`, cite: cite(t) });
  }
  const i = state.inspection_required;
  if (!isUnverified(i) && i.value) {
    steps.push({ text: i.notes ? `Plan for a home kitchen inspection where ${n} requires one: ${i.notes}` : `Have your home kitchen inspected, as ${n} requires.`, cite: cite(i) });
  }
  const lab = state.labeling_requirements;
  if (!isUnverified(lab) && lab.value.length) {
    steps.push({ text: `Label every package as ${n} requires (${lab.value.length} requirements; the labeling guide has the checklist).`, cite: cite(lab) });
  }
  const ch = state.sales_channels;
  if (!isUnverified(ch)) {
    steps.push({ text: `Sell only through the channels ${n} allows (see where you can sell, above).`, cite: cite(ch) });
  }
  const cap = state.sales_cap_usd_annual;
  if (!isUnverified(cap) && cap.value !== "none") {
    steps.push({
      text: isTiered(cap.value)
        ? `Track your gross sales: ${n}'s caps differ by class (above).`
        : `Track your gross sales to stay under ${n}'s annual cap.`,
      cite: cite(cap),
    });
  }
  return compact(steps);
}

// Short title-case phrases for the <title>, from verified facts only.
export function titleAnswer(state: StateLaw): string {
  const parts: string[] = [];
  const p = state.permit_required;
  if (!isUnverified(p)) parts.push(p.value ? "Permit Needed" : "No Permit");
  const f = state.license_cost_usd;
  if (!isUnverified(f)) {
    const term = state.license_fee_term_years;
    const fee = typeof f.value === "number" ? `$${f.value.toLocaleString("en-US")}${term === 1 ? "/yr" : term ? `/${term}-yr` : ""} Fee` : "";
    parts.push(f.value === "none" || f.value === 0 ? "No Fee" : f.value === "varies" ? "Local Fees" : fee);
  }
  const c = state.sales_cap_usd_annual;
  if (!isUnverified(c)) {
    if (c.value === "none") parts.push("No Sales Cap");
    else if (isTiered(c.value)) {
      const top = Math.max(...c.value.map((t) => t.adjusted_usd));
      parts.push(`Caps up to $${top.toLocaleString("en-US")}`);
    } else parts.push(`$${c.value.toLocaleString("en-US")} Cap`);
  }
  return parts.join(", ");
}

/** FAQPage JSON-LD from the question sections: answer text = the list (if any) then the statements, in page order. */
export function stateFaqJsonLd(qs: StateQuestion[]): object | null {
  if (!qs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: qs.map((x) => ({
      "@type": "Question",
      name: x.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: [...(x.list ? [x.list.lead, ...x.list.items] : []), ...x.a.map((c) => c.text)].join(" "),
      },
    })),
  };
}

/** Newest `last_verified` among the facts the state page renders (overrides aren't rendered there). */
export function newestShownDate(state: StateLaw): string {
  const dates: string[] = [];
  const walk = (o: unknown) => {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === "object") {
      for (const [k, v] of Object.entries(o)) {
        if (k === "food_status_overrides") continue;
        if (k === "last_verified" && typeof v === "string") dates.push(v);
        else walk(v);
      }
    }
  };
  walk(state);
  return dates.sort().at(-1) ?? state.last_reviewed;
}

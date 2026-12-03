// v3.D: the home and /foods/ hubs. Every group is computed from verified Facts (ADR-010): a state is
// listed under a value only if that Fact is verified and has the value; unverified facts and
// "Not addressed" channels are listed as such, never folded into "no". Each state links to the page
// that shows the citation.

import type { ChannelStatus, StateLaw } from "./schema";
import { isUnverified } from "./schema";
import { STATES } from "./states";
import { FOODS, STATUS_ANSWER, statusForFood, type FoodCategory, type FoodStatus } from "./foods";
import { capPhrase, costPhrase } from "./phrases";

export interface StateRef {
  slug: string;
  name: string;
  detail?: string;
}

export interface HubQuestion {
  id: string;
  q: string;
  /** Groups shown under the question, e.g. "Yes (8)" → states. Empty groups are dropped. */
  groups: { label: string; states: StateRef[] }[];
}

const ref = (s: StateLaw, detail?: string): StateRef => ({ slug: s.slug, name: s.name, detail });

function groupBy(states: StateLaw[], key: (s: StateLaw) => string | null, order: string[], detail?: (s: StateLaw) => string | undefined) {
  const out = order.map((label) => ({ label, states: [] as StateRef[] }));
  for (const s of states) {
    const k = key(s);
    if (k === null) continue;
    const g = out.find((x) => x.label === k);
    if (g) g.states.push(ref(s, detail?.(s)));
  }
  return out.filter((g) => g.states.length > 0);
}

const bool = (f: StateLaw["permit_required"], yes: string, no: string) =>
  isUnverified(f) ? "Unverified" : f.value ? yes : no;

const channel = (v: ChannelStatus): string =>
  v === true ? "Yes" : v === false ? "No" : v === "not_authorized" ? "No — not authorized" : "Not addressed";

/** Home: the covered states grouped by the answer to each common question. */
export function homeQuestions(states: StateLaw[] = STATES): HubQuestion[] {
  const ch = (pick: (c: Exclude<StateLaw["sales_channels"], { unverified: true }>["value"]) => ChannelStatus) => (s: StateLaw) =>
    isUnverified(s.sales_channels) ? "Unverified" : channel(pick(s.sales_channels.value));
  const chOrder = ["Yes", "No", "No — not authorized", "Not addressed", "Unverified"];
  return [
    {
      id: "permit",
      q: "Which states require a cottage food permit or registration?",
      groups: groupBy(states, (s) => bool(s.permit_required, "Permit or registration required", "No state permit"), ["Permit or registration required", "No state permit", "Unverified"]),
    },
    {
      id: "fee",
      q: "Which states charge a cottage food license fee?",
      groups: groupBy(
        states,
        (s) => (isUnverified(s.license_cost_usd) ? "Unverified" : s.license_cost_usd.value === "none" || s.license_cost_usd.value === 0 ? "No state fee" : s.license_cost_usd.value === "varies" ? "Set locally" : "State fee"),
        ["State fee", "Set locally", "No state fee", "Unverified"],
        (s) => (!isUnverified(s.license_cost_usd) && typeof s.license_cost_usd.value === "number" && s.license_cost_usd.value > 0 ? costPhrase(s) ?? undefined : undefined),
      ),
    },
    {
      id: "cap",
      q: "Which states cap cottage food sales?",
      groups: groupBy(
        states,
        (s) => (isUnverified(s.sales_cap_usd_annual) ? "Unverified" : s.sales_cap_usd_annual.value === "none" ? "No overall cap" : "Annual sales cap"),
        ["Annual sales cap", "No overall cap", "Unverified"],
        (s) => (!isUnverified(s.sales_cap_usd_annual) && s.sales_cap_usd_annual.value !== "none" ? capPhrase(s) ?? undefined : undefined),
      ),
    },
    {
      id: "online",
      q: "In which states can you take cottage food orders online within the state?",
      groups: groupBy(states, ch((c) => c.online_in_state), chOrder),
    },
    {
      id: "shipping",
      q: "Which states let you ship cottage food to other states?",
      groups: groupBy(states, ch((c) => c.online_out_of_state), chOrder),
    },
    {
      id: "training",
      q: "Which states require food safety training?",
      groups: groupBy(states, (s) => bool(s.training_required, "Training required", "No training required"), ["Training required", "No training required", "Unverified"]),
    },
    {
      id: "inspection",
      q: "Which states inspect the home kitchen?",
      groups: groupBy(states, (s) => bool(s.inspection_required, "Inspection required", "No inspection required"), ["Inspection required", "No inspection required", "Unverified"]),
    },
  ].filter((q) => q.groups.length > 0);
}

/** Answer text for a hub question, the same text the page shows (for FAQPage). */
export const hubAnswerText = (q: HubQuestion): string =>
  q.groups
    .map((g) => `${g.label} (${g.states.length}): ${g.states.map((s) => (s.detail ? `${s.name} (${s.detail})` : s.name)).join(", ")}.`)
    .join(" ");

export const STATUS_ORDER: FoodStatus[] = ["allowed", "restricted", "prohibited", "unclear"];

/** /foods/: covered states grouped by their status for one food category. */
export function foodStatusGroups(food: FoodCategory, states: StateLaw[] = STATES) {
  return STATUS_ORDER.map((st) => ({
    status: st,
    label: STATUS_ANSWER[st],
    states: states.filter((s) => statusForFood(s, food) === st).map((s) => ref(s)),
  }));
}

export const foodAnswerText = (food: FoodCategory, states: StateLaw[] = STATES): string =>
  foodStatusGroups(food, states)
    .filter((g) => g.states.length)
    .map((g) => `${g.label} (${g.states.length}): ${g.states.map((s) => s.name).join(", ")}.`)
    .join(" ");

export const allowAllExceptStates = (states: StateLaw[] = STATES) => states.filter((s) => s.allows_all_except_prohibited);

export { FOODS };

// The 50 states, for listing the ones not yet covered (a site-coverage fact, not a law fact).
export const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "Florida", "Georgia",
  "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland",
  "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey",
  "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina",
  "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming",
];
export const notYetCovered = (states: StateLaw[] = STATES) => US_STATES.filter((n) => !states.some((s) => s.name === n));

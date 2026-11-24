// v2.H: "Recently reviewed" — the states whose whole record was most recently checked against
// its official sources. Ranked by each record's `last_reviewed` (the date of the state's
// research pass), not by its newest single `last_verified`: one re-checked override source
// would otherwise push an old state above a newly added one.

import { STATES } from "./states";

export interface RecentState {
  slug: string;
  name: string;
  reviewed: string;
}

/** States ordered most recently reviewed first (ties by name), limited to `n`. */
export function recentlyReviewed(n = 5): RecentState[] {
  return STATES.map((s) => ({ slug: s.slug, name: s.name, reviewed: s.last_reviewed }))
    .sort((a, b) => b.reviewed.localeCompare(a.reviewed) || a.name.localeCompare(b.name))
    .slice(0, n);
}

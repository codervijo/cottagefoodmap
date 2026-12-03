import type { StateLaw } from "../data/schema";
import { FactRow, YesNo, MoneyOrNone, SalesCap } from "./Fact";

// "At a glance" fact table on the state page (v3.B). Each row shows its fact's citation.
export function StateGlance({ state }: { state: StateLaw }) {
  return (
    <dl className="mt-2 divide-y divide-rule border-y border-rule">
      <FactRow hideNotes label="Administering agency" fact={state.agency} />
      <FactRow hideNotes label="Permit required" fact={state.permit_required} render={(v) => <YesNo value={v} />} />
      <FactRow hideNotes label="License cost" fact={state.license_cost_usd} render={(v) => <MoneyOrNone value={v} />} />
      <FactRow hideNotes label="Annual sales cap" fact={state.sales_cap_usd_annual} render={(v) => <SalesCap value={v} />} />
      <FactRow hideNotes label="Training required" fact={state.training_required} render={(v) => <YesNo value={v} />} />
      <FactRow hideNotes label="Home inspection" fact={state.inspection_required} render={(v) => <YesNo value={v} />} />
    </dl>
  );
}

import { CastSwitch } from "./CastSwitch";
import { useCastOrder } from "./cast-order";

const ORDERS = [
  { id: "billing", label: "By billing" },
  { id: "group", label: "By group" },
] as const;

/** Lays the cast out star first, or gathered by team. */
export function CastOrderToggle({ className }: { className?: string }) {
  const [order, setOrder] = useCastOrder();

  return (
    <CastSwitch
      label="Show the cast by billing or by group"
      options={ORDERS}
      value={order}
      onChange={setOrder}
      className={className}
    />
  );
}

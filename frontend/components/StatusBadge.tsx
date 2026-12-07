import type { OrderStatus } from "@/lib/types";
import { STATUS, cx } from "@/lib/utils";

export default function StatusBadge({ status }: { status: OrderStatus }) {
  const s = STATUS[status];
  return (
    <span className={cx("inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold ring-1", s.classes)}>
      {s.label}
    </span>
  );
}

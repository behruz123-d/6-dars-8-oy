import { Loader2 } from "lucide-react";
import { cx } from "@/lib/utils";

export default function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <div className={cx("flex flex-col items-center justify-center gap-3 py-20 text-slate-400", className)}>
      <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      {label && <p className="text-sm">{label}</p>}
    </div>
  );
}

import type { ReactNode } from "react";
import { Banknote, CreditCard, MapPin, MessageSquare, Phone, User } from "lucide-react";
import type { Order } from "@/lib/types";
import { PAYMENT_METHOD, PAYMENT_STATUS, cx, formatDate, formatPrice } from "@/lib/utils";
import ProductImage from "./ProductImage";
import StatusBadge from "./StatusBadge";

export default function OrderCard({
  order,
  showCustomer,
  actions,
}: {
  order: Order;
  showCustomer?: boolean;
  actions?: ReactNode;
}) {
  const customer = typeof order.user === "object" ? order.user : null;
  const method = order.paymentMethod ?? "cash";
  const payStatus = PAYMENT_STATUS[order.paymentStatus ?? "unpaid"];

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
        <div>
          <p className="font-display text-base font-bold text-slate-900">Buyurtma #{order._id.slice(-6).toUpperCase()}</p>
          <p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <ul className="divide-y divide-slate-100 px-5">
        {order.items.map((i, idx) => (
          <li key={idx} className="flex items-center gap-4 py-3.5">
            <ProductImage src={i.imageUrl} alt={i.name} className="h-14 w-14 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-slate-900">{i.name}</p>
              <p className="text-xs text-slate-500">
                {i.quantity} × {formatPrice(i.price)}
              </p>
            </div>
            <p className="text-sm font-semibold text-slate-900">{formatPrice(i.subtotal)}</p>
          </li>
        ))}
      </ul>

      <div className="space-y-1.5 border-t border-slate-100 px-5 py-3.5 text-sm text-slate-600">
        {showCustomer && customer && (
          <p className="flex items-center gap-2">
            <User className="h-4 w-4 text-slate-400" /> {customer.name} ({customer.email})
          </p>
        )}
        <p className="flex items-center gap-2">
          <Phone className="h-4 w-4 text-slate-400" /> {order.phone}
        </p>
        <p className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-slate-400" /> {order.address}
        </p>
        <p className="flex flex-wrap items-center gap-2">
          {method === "card" ? (
            <CreditCard className="h-4 w-4 text-slate-400" />
          ) : (
            <Banknote className="h-4 w-4 text-slate-400" />
          )}
          {PAYMENT_METHOD[method]}
          <span className={cx("rounded-md px-2 py-0.5 text-xs font-semibold ring-1", payStatus.classes)}>
            {payStatus.label}
          </span>
        </p>
        {order.note && (
          <p className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-slate-400" /> {order.note}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
        <p className="text-sm text-slate-500">
          Jami: <b className="font-display text-xl text-slate-900 tabular-nums">{formatPrice(order.totalPrice)}</b>
        </p>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}

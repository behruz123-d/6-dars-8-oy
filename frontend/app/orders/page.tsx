"use client";

import { useState } from "react";
import Link from "next/link";
import { ClipboardList, CreditCard, XCircle } from "lucide-react";
import { api } from "@/lib/api";
import { useQuery } from "@/lib/useQuery";
import { STATUS_TABS, cx, errorMessage } from "@/lib/utils";
import type { Order, OrderStatus } from "@/lib/types";
import { useApp, useRequireAuth } from "@/context/AppContext";
import OrderCard from "@/components/OrderCard";
import Pagination from "@/components/Pagination";
import EmptyState from "@/components/EmptyState";
import Spinner from "@/components/Spinner";
import PaymentModal from "@/components/PaymentModal";

export default function OrdersPage() {
  const { allowed } = useRequireAuth();
  const { toast } = useApp();
  const [status, setStatus] = useState<"" | OrderStatus>("");
  const [page, setPage] = useState(1);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [payOrder, setPayOrder] = useState<Order | null>(null);

  const orders = useQuery(() => (allowed ? api.orders.list({ status, page, limit: 5 }) : Promise.resolve(null)), [
    allowed,
    status,
    page,
  ]);

  const patchOrder = (id: string, patch: Partial<Order>) =>
    orders.mutate((d) => (d ? { ...d, orders: d.orders.map((o) => (o._id === id ? { ...o, ...patch } : o)) } : d));

  const cancel = async (order: Order) => {
    if (!confirm("Buyurtmani bekor qilasizmi? Mahsulotlar omborga qaytariladi.")) return;
    setCancelling(order._id);
    try {
      const updated = await api.orders.cancel(order._id);
      patchOrder(order._id, { status: updated.status, paymentStatus: updated.paymentStatus });
      toast("Buyurtma bekor qilindi", "info");
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setCancelling(null);
    }
  };

  if (!allowed) return <Spinner />;
  const data = orders.data;

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold text-slate-900">Buyurtmalarim</h1>

      <div className="mb-6 flex flex-wrap gap-2">
        {STATUS_TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => {
              setStatus(t.value);
              setPage(1);
            }}
            className={cx(
              "rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
              status === t.value
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {orders.error && <p className="mb-4 rounded-lg bg-rose-50 p-4 text-sm text-rose-700">{orders.error}</p>}

      {data === undefined && !orders.error ? (
        <Spinner label="Yuklanmoqda..." />
      ) : data && data.orders.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-8 w-8" />}
          title={data.message ?? "Buyurtmalar topilmadi"}
          text="Buyurtma bergach, u shu yerda ko'rinadi."
          action={
            <Link href="/" className="btn btn-primary">
              Xarid qilish
            </Link>
          }
        />
      ) : data ? (
        <>
          <div className={cx("space-y-4 transition-opacity", orders.loading && "opacity-60")}>
            {data.orders.map((o) => {
              const canPay =
                o.paymentMethod === "card" &&
                o.paymentStatus === "unpaid" &&
                (o.status === "pending" || o.status === "accepted");
              return (
                <OrderCard
                  key={o._id}
                  order={o}
                  showCustomer
                  actions={
                    <>
                      {canPay && (
                        <button onClick={() => setPayOrder(o)} className="btn btn-primary btn-sm">
                          <CreditCard className="h-4 w-4" /> To&apos;lash
                        </button>
                      )}
                      {o.status === "pending" && (
                        <button onClick={() => cancel(o)} disabled={cancelling === o._id} className="btn btn-danger btn-sm">
                          <XCircle className="h-4 w-4" /> Bekor qilish
                        </button>
                      )}
                    </>
                  }
                />
              );
            })}
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      ) : null}

      {payOrder && (
        <PaymentModal
          order={payOrder}
          onClose={() => setPayOrder(null)}
          onPaid={(updated) => {
            patchOrder(payOrder._id, { paymentStatus: updated.paymentStatus });
            setPayOrder(null);
            toast("To'lov muvaffaqiyatli amalga oshirildi!");
          }}
        />
      )}
    </div>
  );
}

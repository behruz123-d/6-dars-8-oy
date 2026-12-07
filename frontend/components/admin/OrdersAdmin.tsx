"use client";

import { useState } from "react";
import { Check, ClipboardList, Truck, XCircle } from "lucide-react";
import { api } from "@/lib/api";
import { useQuery } from "@/lib/useQuery";
import { STATUS_TABS, cx, errorMessage } from "@/lib/utils";
import type { Order, OrderStatus } from "@/lib/types";
import { useApp } from "@/context/AppContext";
import EmptyState from "@/components/EmptyState";
import OrderCard from "@/components/OrderCard";
import Pagination from "@/components/Pagination";
import Spinner from "@/components/Spinner";

export default function OrdersAdmin() {
  const { toast } = useApp();
  const [status, setStatus] = useState<"" | OrderStatus>("");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState<string | null>(null);

  const orders = useQuery(() => api.orders.list({ status, page, limit: 5 }), [status, page]);

  const act = async (order: Order, action: "accept" | "deliver" | "cancel", okText: string) => {
    if (action === "cancel" && !confirm("Buyurtmani bekor qilasizmi? Mahsulotlar omborga qaytariladi.")) return;
    setBusy(order._id);
    try {
      await api.orders[action](order._id);
      toast(okText, action === "cancel" ? "info" : "success");
      orders.reload();
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setBusy(null);
    }
  };

  const data = orders.data;

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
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

      {data === undefined && !orders.error ? (
        <Spinner />
      ) : data && data.orders.length === 0 ? (
        <EmptyState icon={<ClipboardList className="h-8 w-8" />} title={data.message ?? "Buyurtmalar topilmadi"} />
      ) : data ? (
        <>
          <div className={cx("space-y-4 transition-opacity", orders.loading && "opacity-60")}>
            {data.orders.map((o) => {
              // Karta bilan buyurtma to'lanmaguncha yetkazib bo'lmaydi
              const unpaidCard = o.paymentMethod === "card" && o.paymentStatus === "unpaid";
              return (
                <OrderCard
                  key={o._id}
                  order={o}
                  showCustomer
                  actions={
                    <>
                      {o.status === "pending" && (
                        <button
                          disabled={busy === o._id}
                          onClick={() => act(o, "accept", "Buyurtma qabul qilindi")}
                          className="btn btn-success btn-sm"
                        >
                          <Check className="h-4 w-4" /> Qabul qilish
                        </button>
                      )}
                      {o.status === "accepted" && (
                        <button
                          disabled={busy === o._id || unpaidCard}
                          title={unpaidCard ? "Karta orqali hali to'lanmagan" : undefined}
                          onClick={() => act(o, "deliver", "Buyurtma yetkazildi deb belgilandi")}
                          className="btn btn-primary btn-sm"
                        >
                          <Truck className="h-4 w-4" /> Yetkazildi
                        </button>
                      )}
                      {(o.status === "pending" || o.status === "accepted") && (
                        <button
                          disabled={busy === o._id}
                          onClick={() => act(o, "cancel", "Buyurtma bekor qilindi")}
                          className="btn btn-danger btn-sm"
                        >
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
      ) : (
        <p className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700">{orders.error}</p>
      )}
    </div>
  );
}

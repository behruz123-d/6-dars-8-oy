"use client";

import { useState } from "react";
import { CreditCard, Loader2, Lock, ShieldAlert } from "lucide-react";
import { api } from "@/lib/api";
import type { Order } from "@/lib/types";
import { errorMessage, formatPrice } from "@/lib/utils";
import Modal from "./Modal";

// DEMO to'lov oynasi: karta ma'lumotlari hech qayerga yuborilmaydi va saqlanmaydi.
// Faqat "to'landi" holati backendga yoziladi. Haqiqiy to'lov (Click / Payme) keyin ulanadi.
export default function PaymentModal({
  order,
  onClose,
  onPaid,
}: {
  order: Order;
  onClose: () => void;
  onPaid: (order: Order) => void;
}) {
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [holder, setHolder] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onNumber = (v: string) =>
    setNumber(v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim());

  const onExpiry = (v: string) => {
    const d = v.replace(/\D/g, "").slice(0, 4);
    setExpiry(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const month = Number(expiry.slice(0, 2));
    if (number.replace(/\s/g, "").length !== 16) return setError("Karta raqami 16 ta raqamdan iborat bo'lishi kerak");
    if (expiry.length !== 5 || month < 1 || month > 12) return setError("Amal qilish muddatini MM/YY ko'rinishida kiriting");
    if (cvv.length !== 3) return setError("CVV 3 ta raqamdan iborat bo'lishi kerak");

    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 1200)); // to'lov tizimi javobini kutayotgandek
      onPaid(await api.orders.pay(order._id));
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  };

  return (
    <Modal title="Karta orqali to'lash" onClose={onClose}>
      <div className="mb-4 flex items-start gap-2.5 rounded-lg bg-amber-50 p-3 text-xs text-amber-800 ring-1 ring-amber-100">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <b>Demo rejim.</b> Karta ma&apos;lumotlari hech qayerga yuborilmaydi va saqlanmaydi. Haqiqiy karta raqamini
          kiritmang, istalgan 16 xonali raqam yetarli.
        </p>
      </div>

      <div className="mb-5 rounded-xl border-b-4 border-sun-400 bg-brand-900 p-5 text-white">
        <div className="flex items-center justify-between">
          <CreditCard className="h-7 w-7 opacity-90" />
          <span className="text-xs opacity-80">Buyurtma #{order._id.slice(-6).toUpperCase()}</span>
        </div>
        <p className="mt-6 font-mono text-lg tracking-widest">{number || "•••• •••• •••• ••••"}</p>
        <div className="mt-4 flex items-end justify-between text-xs">
          <span className="max-w-40 truncate uppercase opacity-90">{holder || "KARTA EGASI"}</span>
          <span className="opacity-90">{expiry || "MM/YY"}</span>
        </div>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Karta raqami</label>
          <input
            required
            inputMode="numeric"
            autoComplete="off"
            value={number}
            onChange={(e) => onNumber(e.target.value)}
            placeholder="0000 0000 0000 0000"
            className="input font-mono"
          />
        </div>
        <div>
          <label className="label">Karta egasi</label>
          <input
            required
            autoComplete="off"
            value={holder}
            onChange={(e) => setHolder(e.target.value)}
            placeholder="ISM FAMILIYA"
            className="input uppercase"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Amal qilish muddati</label>
            <input
              required
              inputMode="numeric"
              autoComplete="off"
              value={expiry}
              onChange={(e) => onExpiry(e.target.value)}
              placeholder="MM/YY"
              className="input font-mono"
            />
          </div>
          <div>
            <label className="label">CVV</label>
            <input
              required
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={3}
              value={cvv}
              onChange={(e) => setCvv(e.target.value.replace(/\D/g, ""))}
              placeholder="•••"
              className="input font-mono"
            />
          </div>
        </div>

        {error && <p className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-600 ring-1 ring-rose-100">{error}</p>}

        <button type="submit" disabled={loading} className="btn btn-primary w-full py-3">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
          {formatPrice(order.totalPrice)} to&apos;lash
        </button>
      </form>
    </Modal>
  );
}

import type { OrderStatus, PaymentMethod, PaymentStatus } from "./types";

export const cx = (...classes: (string | false | null | undefined)[]) =>
  classes.filter(Boolean).join(" ");

// 12000000 -> "12 000 000"
export const formatNumber = (n: number) =>
  Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");

// 12000000 -> "12 000 000 so'm"
export const formatPrice = (n: number) => `${formatNumber(n)} so'm`;

// ISO sana -> "27.11.2026 14:30"
export const formatDate = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

export const STATUS: Record<OrderStatus, { label: string; classes: string }> = {
  pending: { label: "Kutilmoqda", classes: "bg-amber-50 text-amber-700 ring-amber-200" },
  accepted: { label: "Qabul qilindi", classes: "bg-sky-50 text-sky-700 ring-sky-200" },
  delivered: { label: "Yetkazildi", classes: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  cancelled: { label: "Bekor qilindi", classes: "bg-rose-50 text-rose-700 ring-rose-200" },
};

export const STATUS_TABS: { value: "" | OrderStatus; label: string }[] = [
  { value: "", label: "Hammasi" },
  { value: "pending", label: "Kutilmoqda" },
  { value: "accepted", label: "Qabul qilingan" },
  { value: "delivered", label: "Yetkazilgan" },
  { value: "cancelled", label: "Bekor qilingan" },
];

export const PAYMENT_METHOD: Record<PaymentMethod, string> = {
  cash: "Naqd pul",
  card: "Karta orqali",
};

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; classes: string }> = {
  unpaid: { label: "To'lanmagan", classes: "bg-amber-50 text-amber-700 ring-amber-200" },
  paid: { label: "To'langan", classes: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  refunded: { label: "Qaytarilgan", classes: "bg-slate-100 text-slate-600 ring-slate-200" },
};

export const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : "Xatolik yuz berdi";

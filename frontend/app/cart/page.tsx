"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Banknote, CreditCard, Loader2, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { cx, errorMessage, formatPrice } from "@/lib/utils";
import type { CartItem, Order, PaymentMethod } from "@/lib/types";
import { useApp, useRequireAuth } from "@/context/AppContext";
import ProductImage from "@/components/ProductImage";
import EmptyState from "@/components/EmptyState";
import Spinner from "@/components/Spinner";
import PaymentModal from "@/components/PaymentModal";

const METHODS: { value: PaymentMethod; title: string; text: string; icon: typeof Banknote }[] = [
  { value: "cash", title: "Naqd pul", text: "Yetkazilganda to'laysiz", icon: Banknote },
  { value: "card", title: "Karta orqali", text: "Hozir onlayn to'laysiz", icon: CreditCard },
];

export default function CartPage() {
  const router = useRouter();
  const { allowed, user } = useRequireAuth();
  const { cart, setCart, refreshCart, toast } = useApp();

  const [busyId, setBusyId] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [ordering, setOrdering] = useState(false);
  const [payOrder, setPayOrder] = useState<Order | null>(null);

  // Sahifa ochilganda savatni yangilab olamiz (ombordagi son o'zgargan bo'lishi mumkin)
  useEffect(() => {
    if (user) refreshCart();
  }, [user, refreshCart]);

  if (!allowed || !cart) return <Spinner label="Savat yuklanmoqda..." />;

  const changeQty = async (item: CartItem, qty: number) => {
    setBusyId(item.product.id);
    try {
      setCart(await api.cart.update(item.product.id, qty));
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (item: CartItem) => {
    setBusyId(item.product.id);
    try {
      setCart(await api.cart.remove(item.product.id));
      toast(`"${item.product.name}" savatdan olib tashlandi`, "info");
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setBusyId(null);
    }
  };

  const clear = async () => {
    if (!confirm("Savatni to'liq tozalaysizmi?")) return;
    try {
      setCart(await api.cart.clear());
      toast("Savat tozalandi", "info");
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  };

  const order = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrdering(true);
    try {
      const created = await api.orders.create({
        phone: phone.trim(),
        address: address.trim(),
        note: note.trim(),
        paymentMethod: method,
      });
      await refreshCart();
      if (method === "card") {
        toast("Buyurtma yaratildi. Endi to'lovni amalga oshiring", "info");
        setPayOrder(created); // karta bo'lsa darrov to'lov oynasi ochiladi
      } else {
        toast("Buyurtmangiz qabul qilindi!");
        router.push("/orders");
      }
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setOrdering(false);
    }
  };

  if (cart.items.length === 0 && !payOrder) {
    return (
      <EmptyState
        icon={<ShoppingCart className="h-8 w-8" />}
        title="Savatingiz bo'sh"
        text="Hali hech narsa tanlamadingiz. Mahsulotlar sahifasiga o'ting va yoqqanini savatga soling."
        action={
          <Link href="/" className="btn btn-primary">
            Mahsulotlarni ko&apos;rish <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">Savat</h1>
        {cart.items.length > 0 && (
          <button onClick={clear} className="btn btn-danger btn-sm">
            <Trash2 className="h-4 w-4" /> Tozalash
          </button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
        {/* Mahsulotlar */}
        <div className="space-y-3">
          {cart.items.map((item) => {
            const busy = busyId === item.product.id;
            return (
              <div key={item.product.id} className="card flex items-center gap-4 p-4">
                <ProductImage src={item.product.imageUrl} alt={item.product.name} className="h-20 w-20 shrink-0 rounded-lg" />

                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900">{item.product.name}</p>
                  <p className="text-sm text-slate-500">{formatPrice(item.product.price)}</p>

                  <div className="mt-2 inline-flex items-center rounded-lg ring-1 ring-slate-200">
                    <button
                      disabled={busy || item.quantity <= 1}
                      onClick={() => changeQty(item, item.quantity - 1)}
                      className="rounded-l-lg p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-10 text-center text-sm font-semibold">
                      {busy ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : item.quantity}
                    </span>
                    <button
                      disabled={busy || item.product.stock < 1}
                      onClick={() => changeQty(item, item.quantity + 1)}
                      title={item.product.stock < 1 ? "Omborda boshqa qolmagan" : undefined}
                      className="rounded-r-lg p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-3">
                  <p className="font-display font-bold text-slate-900 tabular-nums">{formatPrice(item.subtotal)}</p>
                  <button
                    disabled={busy}
                    onClick={() => remove(item)}
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
                    aria-label="Olib tashlash"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Buyurtma berish va to'lov */}
        {cart.items.length > 0 && (
          <form onSubmit={order} className="card h-fit space-y-4 p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold text-slate-900">Buyurtma berish</h2>

            <div className="space-y-2 border-b border-slate-100 pb-4 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Mahsulotlar soni</span>
                <span className="font-medium text-slate-900">{cart.totalItems} ta</span>
              </div>
              <div className="flex justify-between text-base">
                <span className="text-slate-500">Jami</span>
                <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">{formatPrice(cart.totalPrice)}</span>
              </div>
            </div>

            <div>
              <label className="label">To&apos;lov usuli</label>
              <div className="grid grid-cols-2 gap-2">
                {METHODS.map((m) => (
                  <button
                    type="button"
                    key={m.value}
                    onClick={() => setMethod(m.value)}
                    className={cx(
                      "rounded-lg border p-3 text-left transition",
                      method === m.value
                        ? "border-brand-600 bg-brand-50 ring-1 ring-brand-600"
                        : "border-slate-200 hover:bg-slate-50"
                    )}
                  >
                    <m.icon className={cx("mb-1.5 h-5 w-5", method === m.value ? "text-brand-700" : "text-slate-500")} />
                    <p className="text-sm font-semibold text-slate-900">{m.title}</p>
                    <p className="text-xs text-slate-500">{m.text}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Telefon raqam</label>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+998 90 123 45 67"
                className="input"
              />
            </div>
            <div>
              <label className="label">Manzil</label>
              <input
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Shahar, ko'cha, uy"
                className="input"
              />
            </div>
            <div>
              <label className="label">
                Izoh <span className="font-normal text-slate-400">(ixtiyoriy)</span>
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Qo'shimcha istaklar..."
                className="input resize-none"
              />
            </div>

            <button type="submit" disabled={ordering} className="btn btn-primary w-full py-3">
              {ordering && <Loader2 className="h-4 w-4 animate-spin" />}
              {method === "card" ? "Buyurtma berish va to'lash" : "Buyurtma berish"}
            </button>
          </form>
        )}
      </div>

      {payOrder && (
        <PaymentModal
          order={payOrder}
          onClose={() => {
            toast("To'lovni «Buyurtmalarim» bo'limidan amalga oshirishingiz mumkin", "info");
            router.push("/orders");
          }}
          onPaid={() => {
            toast("To'lov muvaffaqiyatli amalga oshirildi!");
            router.push("/orders");
          }}
        />
      )}
    </div>
  );
}

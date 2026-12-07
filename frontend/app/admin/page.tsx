"use client";

import { useState } from "react";
import { ClipboardList, Package, Tags } from "lucide-react";
import { useRequireAuth } from "@/context/AppContext";
import { cx } from "@/lib/utils";
import Spinner from "@/components/Spinner";
import ProductsAdmin from "@/components/admin/ProductsAdmin";
import CategoriesAdmin from "@/components/admin/CategoriesAdmin";
import OrdersAdmin from "@/components/admin/OrdersAdmin";

const TABS = [
  { id: "products", label: "Mahsulotlar", icon: Package },
  { id: "categories", label: "Kategoriyalar", icon: Tags },
  { id: "orders", label: "Buyurtmalar", icon: ClipboardList },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function AdminPage() {
  const { allowed } = useRequireAuth(["admin"]);
  const [tab, setTab] = useState<TabId>("products");

  if (!allowed) return <Spinner />;

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900">Admin panel</h1>
      <p className="mt-1 mb-6 text-sm text-slate-500">Mahsulot, kategoriya va buyurtmalarni boshqaring</p>

      <div className="mb-6 inline-flex rounded-lg bg-slate-200/70 p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cx(
              "flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors",
              tab === t.id ? "bg-white text-brand-700 ring-1 ring-slate-200" : "text-slate-500 hover:text-slate-800"
            )}
          >
            <t.icon className="h-4 w-4" />
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      {tab === "products" && <ProductsAdmin />}
      {tab === "categories" && <CategoriesAdmin />}
      {tab === "orders" && <OrdersAdmin />}
    </div>
  );
}

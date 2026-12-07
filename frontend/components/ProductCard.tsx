"use client";

import { useState } from "react";
import { Loader2, ShoppingCart } from "lucide-react";
import type { Product } from "@/lib/types";
import { cx, formatNumber } from "@/lib/utils";
import ProductImage from "./ProductImage";

export default function ProductCard({
  product,
  onAdd,
}: {
  product: Product;
  onAdd: (product: Product) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const soldOut = product.stock < 1;
  const categoryName = product.category && typeof product.category === "object" ? product.category.name : null;

  const handleAdd = async () => {
    setBusy(true);
    try {
      await onAdd(product);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card group flex flex-col overflow-hidden transition-colors hover:border-brand-500">
      <div className="relative aspect-square overflow-hidden border-b border-slate-100 bg-white">
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full p-3 transition duration-500 group-hover:scale-105"
        />
        {categoryName && (
          <span className="absolute top-3 left-3 rounded-md bg-slate-900 px-2 py-1 text-xs font-semibold text-white">
            {categoryName}
          </span>
        )}
        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/60">
            <span className="rounded-md bg-white px-4 py-1.5 text-sm font-bold text-slate-900">Tugagan</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-1 text-lg font-semibold text-slate-900">{product.name}</h3>
        <p className="line-clamp-2 min-h-10 text-sm text-slate-600">{product.description || "Tavsif yo'q"}</p>

        <div className="mt-auto flex items-end justify-between pt-2">
          <p className="leading-none">
            <span className="font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums">{formatNumber(product.price)}</span>{" "}
            <span className="text-sm font-semibold text-slate-600">so&apos;m</span>
          </p>
          <p
            className={cx(
              "text-xs font-medium",
              soldOut ? "text-rose-600" : product.stock <= 3 ? "text-amber-700" : "text-slate-500"
            )}
          >
            {soldOut ? "Qolmagan" : `Omborda: ${product.stock} ta`}
          </p>
        </div>

        <button onClick={handleAdd} disabled={soldOut || busy} className="btn btn-primary mt-1 w-full">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
          Savatga qo&apos;shish
        </button>
      </div>
    </div>
  );
}

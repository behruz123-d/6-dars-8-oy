"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PackageSearch, Search, Sparkles, Truck, ShieldCheck, CreditCard } from "lucide-react";
import { api } from "@/lib/api";
import { useQuery } from "@/lib/useQuery";
import { cx, errorMessage } from "@/lib/utils";
import type { Product } from "@/lib/types";
import { useApp } from "@/context/AppContext";
import ProductCard from "@/components/ProductCard";
import CategoryIcon from "@/components/CategoryIcon";
import Pagination from "@/components/Pagination";
import EmptyState from "@/components/EmptyState";

export default function HomePage() {
  const router = useRouter();
  const { user, setCart, toast } = useApp();

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(""); // "" = hamma mahsulot
  const [page, setPage] = useState(1);

  // Qidiruv: yozishni to'xtatgach 0.4 soniyadan keyin so'rov ketadi
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const categories = useQuery(() => api.categories.list(), []);
  const products = useQuery(
    () => api.products.list({ search, category, page, limit: 12 }),
    [search, category, page]
  );

  const addToCart = async (product: Product) => {
    if (!user) {
      toast("Savatga qo'shish uchun avval tizimga kiring", "info");
      router.push("/login");
      return;
    }
    try {
      const cart = await api.cart.add(product._id, 1);
      setCart(cart);
      // Savatga tushgan mahsulot omborda kamayadi, ro'yxatda ham shuni ko'rsatamiz
      products.mutate((d) => ({
        ...d,
        products: d.products.map((p) => (p._id === product._id ? { ...p, stock: p.stock - 1 } : p)),
      }));
      toast(`"${product.name}" savatga qo'shildi`);
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  };

  const data = products.data;
  const firstLoad = data === undefined && !products.error;
  const activeCategory = categories.data?.find((c) => c._id === category);

  const tiles = [{ _id: "", name: "Barchasi" }, ...(categories.data ?? [])];

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-brand-900 px-6 py-14 text-white sm:px-12 sm:py-20">
        <div className="tile-pattern absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-sun-400" />
        <div className="relative max-w-2xl">
          <span className="mb-5 inline-flex items-center gap-1.5 rounded-md bg-sun-400 px-3 py-1.5 text-xs font-semibold text-slate-900">
            <Sparkles className="h-3.5 w-3.5" /> Smartfon, noutbuk va maishiy texnika
          </span>
          <h1 className="text-4xl leading-[1.05] font-bold tracking-tight sm:text-6xl">Texnikani qulay narxda oling</h1>
          <p className="mt-4 max-w-lg text-base text-brand-100 sm:text-lg">
            Tanlang, savatga soling, naqd yoki karta orqali to&apos;lang. Yetkazib beramiz.
          </p>

          <div className="relative mt-8 max-w-xl">
            <Search className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Masalan: iPhone, Lenovo, muzlatgich..."
              className="w-full rounded-lg border-0 bg-white py-4 pr-4 pl-12 text-slate-900 outline-none placeholder:text-slate-500 focus:ring-4 focus:ring-sun-400/60"
            />
          </div>
        </div>
      </section>

      {/* Afzalliklar */}
      <section className="grid overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-slate-200">
        {[
          { icon: Truck, title: "Tez yetkazish", text: "Buyurtmangizni manzilingizgacha olib boramiz" },
          { icon: CreditCard, title: "Qulay to'lov", text: "Naqd pul yoki karta orqali to'lang" },
          { icon: ShieldCheck, title: "Ishonchli", text: "Asl mahsulotlar va kafolat" },
        ].map((f) => (
          <div key={f.title} className="flex items-center gap-4 border-b border-slate-200 p-5 last:border-b-0 sm:border-b-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
              <f.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">{f.title}</p>
              <p className="text-xs text-slate-600">{f.text}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Bo'limlar (kategoriyalar) */}
      <section>
        <h2 className="mb-4 text-2xl font-bold text-slate-900">Bo&apos;limlar</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {tiles.map((c) => {
            const active = category === c._id;
            return (
              <button
                key={c._id || "all"}
                onClick={() => {
                  setCategory(c._id);
                  setPage(1);
                }}
                className={cx(
                  "group flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors",
                  active
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-800 hover:border-brand-500"
                )}
              >
                <span
                  className={cx(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors",
                    active ? "bg-sun-400 text-slate-900" : "bg-brand-50 text-brand-700 group-hover:bg-brand-100"
                  )}
                >
                  <CategoryIcon name={c.name} className="h-5 w-5" />
                </span>
                <span className="text-sm font-semibold">{c.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Mahsulotlar: boshida hammasi chiqib turadi */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {search ? `"${search}" bo'yicha natijalar` : activeCategory ? activeCategory.name : "Barcha mahsulotlar"}
            </h2>
            {data && data.total > 0 && (
              <p className="text-sm text-slate-600">
                Jami <b className="text-slate-900">{data.total}</b> ta mahsulot
              </p>
            )}
          </div>
          {(category || search) && (
            <button
              onClick={() => {
                setCategory("");
                setSearchInput("");
                setPage(1);
              }}
              className="text-sm font-semibold text-brand-700 hover:underline"
            >
              Hammasini ko&apos;rsatish
            </button>
          )}
        </div>

        {products.error && (
          <div className="mb-4 rounded-lg bg-rose-50 p-4 text-sm text-rose-700 ring-1 ring-rose-100">
            {products.error}
          </div>
        )}

        {firstLoad ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card h-96 animate-pulse bg-slate-100" />
            ))}
          </div>
        ) : data && data.products.length === 0 ? (
          <EmptyState
            icon={<PackageSearch className="h-8 w-8" />}
            title={data.message ?? "Bu mahsulot topilmadi"}
            text={search ? `"${search}" bo'yicha hech narsa topilmadi. Boshqa so'z bilan urinib ko'ring.` : undefined}
          />
        ) : data ? (
          <>
            <div
              className={cx(
                "grid grid-cols-1 gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
                products.loading && "opacity-60"
              )}
            >
              {data.products.map((p) => (
                <ProductCard key={p._id} product={p} onAdd={addToCart} />
              ))}
            </div>
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </>
        ) : null}
      </section>
    </div>
  );
}

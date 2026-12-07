"use client";

import { useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Search, Trash2, Upload } from "lucide-react";
import { api } from "@/lib/api";
import { useQuery } from "@/lib/useQuery";
import { errorMessage, formatPrice } from "@/lib/utils";
import type { Category, Product } from "@/lib/types";
import { useApp } from "@/context/AppContext";
import Modal from "@/components/Modal";
import Pagination from "@/components/Pagination";
import ProductImage from "@/components/ProductImage";
import Spinner from "@/components/Spinner";

const categoryIdOf = (p: Product) =>
  p.category && typeof p.category === "object" ? p.category._id : (p.category ?? "");
const categoryNameOf = (p: Product) =>
  p.category && typeof p.category === "object" ? p.category.name : "—";

function ProductForm({
  product,
  categories,
  onDone,
  onClose,
}: {
  product: Product | null;
  categories: Category[];
  onDone: () => void;
  onClose: () => void;
}) {
  const { toast } = useApp();
  const [name, setName] = useState(product?.name ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [stock, setStock] = useState(product ? String(product.stock) : "");
  const [category, setCategory] = useState(product ? categoryIdOf(product) : (categories[0]?._id ?? ""));
  const [description, setDescription] = useState(product?.description ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(product?.imageUrl ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const pickFile = (f: File | null) => {
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    if (!f) {
      setFile(null);
      setPreview(product?.imageUrl ?? "");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setError("Rasm hajmi 5 MB dan oshmasligi kerak");
      return;
    }
    setError("");
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!category) {
      setError("Avval kategoriya tanlang (yoki yarating)");
      return;
    }
    const fd = new FormData();
    fd.append("name", name.trim());
    fd.append("price", price);
    fd.append("stock", stock || "0");
    fd.append("category", category);
    fd.append("description", description.trim());
    if (file) fd.append("image", file);

    setSaving(true);
    try {
      if (product) await api.products.update(product._id, fd);
      else await api.products.create(fd);
      toast(product ? "Mahsulot yangilandi" : "Mahsulot qo'shildi");
      onDone();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={product ? "Mahsulotni tahrirlash" : "Yangi mahsulot"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Rasm</label>
          <label className="flex cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed border-slate-200 p-3 transition hover:border-brand-300 hover:bg-brand-50/40">
            <ProductImage src={preview} alt="Ko'rinish" className="h-20 w-20 shrink-0 rounded-lg" />
            <div className="text-sm">
              <p className="flex items-center gap-1.5 font-semibold text-brand-600">
                <Upload className="h-4 w-4" /> Rasm tanlash
              </p>
              <p className="text-xs text-slate-400">PNG, JPG, WEBP — 5 MB gacha</p>
              {file && <p className="mt-1 max-w-48 truncate text-xs text-slate-500">{file.name}</p>}
            </div>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>

        <div>
          <label className="label">Nomi</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="Masalan: iPhone 15" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Narxi (so&apos;m)</label>
            <input required type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} className="input" />
          </div>
          <div>
            <label className="label">Omborda (dona)</label>
            <input type="number" min={0} value={stock} onChange={(e) => setStock(e.target.value)} className="input" placeholder="0" />
          </div>
        </div>

        <div>
          <label className="label">Kategoriya</label>
          <select required value={category} onChange={(e) => setCategory(e.target.value)} className="input">
            {categories.length === 0 && <option value="">Kategoriya yo&apos;q</option>}
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Tavsif</label>
          <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="input resize-none" />
        </div>

        {error && <p className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-600 ring-1 ring-rose-100">{error}</p>}

        <div className="flex gap-3 pt-1">
          <button type="button" onClick={onClose} className="btn btn-secondary flex-1">
            Bekor qilish
          </button>
          <button type="submit" disabled={saving} className="btn btn-primary flex-1">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />} Saqlash
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function ProductsAdmin() {
  const { toast } = useApp();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Product | "new" | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const categories = useQuery(() => api.categories.list(), []);
  const products = useQuery(() => api.products.list({ search, page, limit: 8 }), [search, page]);

  const remove = async (p: Product) => {
    if (!confirm(`"${p.name}" mahsulotini o'chirasizmi?`)) return;
    try {
      await api.products.remove(p._id);
      toast("Mahsulot o'chirildi", "info");
      products.reload();
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  };

  const data = products.data;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Mahsulot qidirish..."
            className="input pl-10"
          />
        </div>
        <button onClick={() => setEditing("new")} className="btn btn-primary">
          <Plus className="h-4 w-4" /> Yangi mahsulot
        </button>
      </div>

      {data === undefined && !products.error ? (
        <Spinner />
      ) : data && data.products.length === 0 ? (
        <div className="card py-14 text-center text-slate-500">{data.message ?? "Mahsulot topilmadi"}</div>
      ) : data ? (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-170 text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Mahsulot</th>
                  <th className="px-4 py-3">Kategoriya</th>
                  <th className="px-4 py-3">Narxi</th>
                  <th className="px-4 py-3">Omborda</th>
                  <th className="px-4 py-3 text-right">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.products.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <ProductImage src={p.imageUrl} alt={p.name} className="h-12 w-12 shrink-0 rounded-lg" />
                        <span className="font-medium text-slate-900">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{categoryNameOf(p)}</td>
                    <td className="px-4 py-3 font-medium">{formatPrice(p.price)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          p.stock < 1
                            ? "rounded-md bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700"
                            : "text-slate-600"
                        }
                      >
                        {p.stock < 1 ? "Tugagan" : `${p.stock} ta`}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setEditing(p)} className="btn btn-secondary btn-sm">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => remove(p)} className="btn btn-danger btn-sm">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      ) : (
        <p className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700">{products.error}</p>
      )}

      {editing && (
        <ProductForm
          product={editing === "new" ? null : editing}
          categories={categories.data ?? []}
          onClose={() => setEditing(null)}
          onDone={() => {
            setEditing(null);
            products.reload();
          }}
        />
      )}
    </div>
  );
}

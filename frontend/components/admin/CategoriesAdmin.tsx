"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { useQuery } from "@/lib/useQuery";
import { errorMessage } from "@/lib/utils";
import type { Category } from "@/lib/types";
import { useApp } from "@/context/AppContext";
import CategoryIcon from "@/components/CategoryIcon";
import Modal from "@/components/Modal";
import Spinner from "@/components/Spinner";

function CategoryForm({
  category,
  onDone,
  onClose,
}: {
  category: Category | null;
  onDone: () => void;
  onClose: () => void;
}) {
  const { toast } = useApp();
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const body = { name: name.trim(), description: description.trim() };
      if (category) await api.categories.update(category._id, body);
      else await api.categories.create(body);
      toast(category ? "Kategoriya yangilandi" : "Kategoriya qo'shildi");
      onDone();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={category ? "Kategoriyani tahrirlash" : "Yangi kategoriya"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Nomi</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="Masalan: Smartfonlar" />
        </div>
        <div>
          <label className="label">Tavsif</label>
          <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="input resize-none" />
        </div>
        {error && <p className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-600 ring-1 ring-rose-100">{error}</p>}
        <div className="flex gap-3">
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

export default function CategoriesAdmin() {
  const { toast } = useApp();
  const categories = useQuery(() => api.categories.list(), []);
  const [editing, setEditing] = useState<Category | "new" | null>(null);

  const remove = async (c: Category) => {
    if (!confirm(`"${c.name}" kategoriyasini o'chirasizmi?`)) return;
    try {
      await api.categories.remove(c._id);
      toast("Kategoriya o'chirildi", "info");
      categories.reload();
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  };

  const data = categories.data;

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button onClick={() => setEditing("new")} className="btn btn-primary">
          <Plus className="h-4 w-4" /> Yangi kategoriya
        </button>
      </div>

      {data === undefined && !categories.error ? (
        <Spinner />
      ) : data && data.length === 0 ? (
        <div className="card py-14 text-center text-slate-500">Hali kategoriya yo&apos;q. Birinchisini qo&apos;shing.</div>
      ) : data ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((c) => (
            <div key={c._id} className="card flex items-start gap-3 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <CategoryIcon name={c.name} className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-900">{c.name}</p>
                <p className="line-clamp-2 text-sm text-slate-500">{c.description || "Tavsif yo'q"}</p>
              </div>
              <div className="flex gap-1.5">
                <button onClick={() => setEditing(c)} className="btn btn-secondary btn-sm">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => remove(c)} className="btn btn-danger btn-sm">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700">{categories.error}</p>
      )}

      {editing && (
        <CategoryForm
          category={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onDone={() => {
            setEditing(null);
            categories.reload();
          }}
        />
      )}
    </div>
  );
}

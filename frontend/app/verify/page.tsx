"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/utils";
import { useApp } from "@/context/AppContext";

// Tasdiqlash kodini kiritish sahifasi.
// Eslatma: backendda POST /api/auth/verify hali yo'q, uni keyingi bosqichda qo'shamiz.
export default function VerifyPage() {
  const router = useRouter();
  const { user, ready } = useApp();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.auth.verify(code);
      setDone(true);
      setTimeout(() => router.push("/"), 1200);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col py-8">
      <div className="card p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Tasdiqlash</h1>
          <p className="mt-1 text-sm text-slate-500">
            {user ? (
              <>
                <b className="text-slate-700">{user.email}</b> manziliga yuborilgan 6 xonali kodni kiriting
              </>
            ) : (
              "6 xonali kodni kiriting"
            )}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <input
            required
            inputMode="numeric"
            maxLength={6}
            pattern="\d{6}"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="______"
            className="input py-3.5 text-center text-2xl font-bold tracking-[0.6em]"
          />

          {error && <p className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-600 ring-1 ring-rose-100">{error}</p>}
          {done && <p className="rounded-lg bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700 ring-1 ring-emerald-100">Tasdiqlandi!</p>}

          <button type="submit" disabled={loading || code.length !== 6} className="btn btn-primary w-full py-3">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />} Tasdiqlash
          </button>
        </form>
      </div>
    </div>
  );
}

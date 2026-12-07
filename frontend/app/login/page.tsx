"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Lock, LogIn, Mail } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { errorMessage } from "@/lib/utils";

export default function LoginPage() {
  const router = useRouter();
  const { user, login, toast } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email.trim(), password);
      toast("Xush kelibsiz!");
      router.push("/");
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
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <LogIn className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Tizimga kirish</h1>
          <p className="mt-1 text-sm text-slate-500">Hisobingizga kiring va xarid qiling</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <div className="relative">
              <Mail className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="siz@example.com"
                className="input pl-10"
              />
            </div>
          </div>
          <div>
            <label className="label">Parol</label>
            <div className="relative">
              <Lock className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="input pl-10"
              />
            </div>
          </div>

          {error && <p className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-600 ring-1 ring-rose-100">{error}</p>}

          <button type="submit" disabled={loading} className="btn btn-primary w-full py-3">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />} Kirish
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Hisobingiz yo&apos;qmi?{" "}
          <Link href="/register" className="font-semibold text-brand-600 hover:underline">
            Ro&apos;yxatdan o&apos;ting
          </Link>
        </p>
      </div>
    </div>
  );
}

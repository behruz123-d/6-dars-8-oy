"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Lock, Mail, User, UserPlus } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { errorMessage } from "@/lib/utils";

export default function RegisterPage() {
  const router = useRouter();
  const { user, register, toast } = useApp();
  const [name, setName] = useState("");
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
    if (password.length < 6) {
      setError("Parol kamida 6 ta belgidan iborat bo'lishi kerak");
      return;
    }
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      toast("Ro'yxatdan muvaffaqiyatli o'tdingiz!");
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
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-sun-100 text-slate-900">
            <UserPlus className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Ro&apos;yxatdan o&apos;tish</h1>
          <p className="mt-1 text-sm text-slate-500">Yangi hisob yarating</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Ism</label>
            <div className="relative">
              <User className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ismingiz"
                className="input pl-10"
              />
            </div>
          </div>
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
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Kamida 6 ta belgi"
                className="input pl-10"
              />
            </div>
          </div>

          {error && <p className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-600 ring-1 ring-rose-100">{error}</p>}

          <button type="submit" disabled={loading} className="btn btn-primary w-full py-3">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />} Ro&apos;yxatdan o&apos;tish
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Hisobingiz bormi?{" "}
          <Link href="/login" className="font-semibold text-brand-600 hover:underline">
            Kirish
          </Link>
        </p>
      </div>
    </div>
  );
}

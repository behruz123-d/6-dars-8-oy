"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Info, XCircle } from "lucide-react";
import { api, tokenStore } from "@/lib/api";
import type { Cart, Role, User } from "@/lib/types";
import { cx } from "@/lib/utils";

type ToastType = "success" | "error" | "info";
interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

interface AppContextValue {
  user: User | null;
  ready: boolean; // sessiya tekshirib bo'lindimi
  cart: Cart | null;
  cartCount: number;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshCart: () => Promise<void>;
  setCart: (cart: Cart | null) => void;
  toast: (message: string, type?: ToastType) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<Cart | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  const toast = useCallback((message: string, type: ToastType = "success") => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  // Sahifa ochilganda saqlangan token bo'yicha foydalanuvchini tiklaymiz
  useEffect(() => {
    let ignore = false;
    const token = tokenStore.get();
    (token ? api.auth.me().then((r) => r.user).catch(() => null) : Promise.resolve(null)).then(
      (u) => {
        if (ignore) return;
        setUser(u);
        setReady(true);
      }
    );
    return () => {
      ignore = true;
    };
  }, []);

  // Foydalanuvchi kirgach savatini yuklaymiz
  useEffect(() => {
    if (!user) return;
    let ignore = false;
    api.cart
      .get()
      .then((c) => !ignore && setCart(c))
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [user]);

  // Token eskirsa (401) api.ts shu hodisani yuboradi
  useEffect(() => {
    const onLogout = () => {
      setUser(null);
      setCart(null);
    };
    window.addEventListener("auth:logout", onLogout);
    return () => window.removeEventListener("auth:logout", onLogout);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.auth.login({ email, password });
    tokenStore.set(res.token);
    setUser(res.user);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = await api.auth.register({ name, email, password });
    tokenStore.set(res.token);
    setUser(res.user);
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    setCart(null);
    router.push("/");
    toast("Tizimdan chiqdingiz", "info");
  }, [router, toast]);

  const refreshCart = useCallback(async () => {
    try {
      setCart(await api.cart.get());
    } catch {
      /* e'tiborsiz */
    }
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      ready,
      cart,
      cartCount: cart?.totalItems ?? 0,
      login,
      register,
      logout,
      refreshCart,
      setCart,
      toast,
    }),
    [user, ready, cart, login, register, logout, refreshCart, toast]
  );

  return (
    <AppContext.Provider value={value}>
      {children}

      {/* Toast xabarlar */}
      <div className="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-[min(92vw,22rem)] flex-col gap-2">
        {toasts.map((t) => {
          const Icon = t.type === "success" ? CheckCircle2 : t.type === "error" ? XCircle : Info;
          return (
            <div
              key={t.id}
              className={cx(
                "pointer-events-auto flex items-start gap-3 rounded-lg border border-l-4 border-slate-200 bg-white p-3.5 text-sm shadow-lg",
                t.type === "success" && "border-l-emerald-500",
                t.type === "error" && "border-l-rose-500",
                t.type === "info" && "border-l-sky-500"
              )}
            >
              <Icon
                className={cx(
                  "mt-0.5 h-5 w-5 shrink-0",
                  t.type === "success" && "text-emerald-500",
                  t.type === "error" && "text-rose-500",
                  t.type === "info" && "text-sky-500"
                )}
              />
              <p className="text-slate-700">{t.message}</p>
            </div>
          );
        })}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp faqat AppProvider ichida ishlaydi");
  return ctx;
}

// Tizimga kirmaganlarni /login ga, ruxsati yo'qlarni bosh sahifaga yuboradi
export function useRequireAuth(roles?: Role[]) {
  const { user, ready } = useApp();
  const router = useRouter();
  const allowed = !!user && (!roles || roles.includes(user.role));

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace("/login");
    else if (!allowed) router.replace("/");
  }, [ready, user, allowed, router]);

  return { user, ready, allowed };
}

import type {
  AuthResponse,
  Cart,
  Category,
  Order,
  OrdersResponse,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductsResponse,
  User,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4001/api";
const TOKEN_KEY = "dokon_token";

export const tokenStore = {
  get: () => (typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY)),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type Query = Record<string, string | number | undefined | null>;

const qs = (params?: Query) => {
  if (!params) return "";
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : "";
};

async function request<T>(
  path: string,
  options: { method?: string; body?: unknown } = {}
): Promise<T> {
  const { method = "GET", body } = options;
  const headers: Record<string, string> = {};
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body; // brauzer o'zi Content-Type qo'yadi
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError("Serverga ulanib bo'lmadi. Backend (4001-port) ishlayotganini tekshiring.", 0);
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    // Token eskirgan bo'lsa, tizimdan chiqaramiz
    if (res.status === 401 && token) {
      tokenStore.clear();
      window.dispatchEvent(new Event("auth:logout"));
    }
    throw new ApiError(data?.message ?? "Xatolik yuz berdi", res.status);
  }
  return data as T;
}

export const api = {
  auth: {
    register: (b: { name: string; email: string; password: string }) =>
      request<AuthResponse>("/auth/register", { method: "POST", body: b }),
    login: (b: { email: string; password: string }) =>
      request<AuthResponse>("/auth/login", { method: "POST", body: b }),
    me: () => request<{ user: User }>("/auth/me"),
    // Diqqat: backendda bu endpoint hali yo'q (keyingi bosqichda qo'shamiz)
    verify: (code: string) =>
      request<{ message: string }>("/auth/verify", { method: "POST", body: { code } }),
  },

  categories: {
    list: () => request<Category[]>("/categories"),
    create: (b: { name: string; description?: string }) =>
      request<Category>("/categories", { method: "POST", body: b }),
    update: (id: string, b: { name: string; description?: string }) =>
      request<Category>(`/categories/${id}`, { method: "PUT", body: b }),
    remove: (id: string) =>
      request<{ message: string }>(`/categories/${id}`, { method: "DELETE" }),
  },

  products: {
    list: (p: { search?: string; category?: string; page?: number; limit?: number }) =>
      request<ProductsResponse>(`/products${qs(p)}`),
    create: (fd: FormData) => request<Product>("/products", { method: "POST", body: fd }),
    update: (id: string, fd: FormData) =>
      request<Product>(`/products/${id}`, { method: "PUT", body: fd }),
    remove: (id: string) =>
      request<{ message: string }>(`/products/${id}`, { method: "DELETE" }),
  },

  cart: {
    get: () => request<Cart>("/cart"),
    add: (productId: string, quantity = 1) =>
      request<Cart>("/cart", { method: "POST", body: { productId, quantity } }),
    update: (productId: string, quantity: number) =>
      request<Cart>(`/cart/${productId}`, { method: "PUT", body: { quantity } }),
    remove: (productId: string) => request<Cart>(`/cart/${productId}`, { method: "DELETE" }),
    clear: () => request<Cart>("/cart", { method: "DELETE" }),
  },

  orders: {
    create: (b: { phone: string; address: string; note?: string; paymentMethod: PaymentMethod }) =>
      request<Order>("/orders", { method: "POST", body: b }),
    list: (p: { status?: OrderStatus | ""; page?: number; limit?: number }) =>
      request<OrdersResponse>(`/orders${qs(p)}`),
    cancel: (id: string) => request<Order>(`/orders/${id}/cancel`, { method: "PUT" }),
    accept: (id: string) => request<Order>(`/orders/${id}/accept`, { method: "PUT" }),
    deliver: (id: string) => request<Order>(`/orders/${id}/deliver`, { method: "PUT" }),
    pay: (id: string) => request<Order>(`/orders/${id}/pay`, { method: "PUT" }),
  },
};

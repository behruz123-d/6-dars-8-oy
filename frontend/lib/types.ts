export type Role = "user" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Category {
  _id: string;
  name: string;
  description?: string;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: { _id: string; name: string } | string | null;
  image: string;
  imageUrl: string;
  createdAt: string;
}

export interface ProductsResponse {
  message?: string;
  total: number;
  page: number;
  pages: number;
  products: Product[];
}

export interface CartItem {
  product: {
    id: string;
    name: string;
    price: number;
    stock: number;
    image: string;
    imageUrl: string;
  };
  quantity: number;
  subtotal: number;
}

export interface Cart {
  id: string;
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
}

export type OrderStatus = "pending" | "accepted" | "delivered" | "cancelled";
export type PaymentMethod = "cash" | "card";
export type PaymentStatus = "unpaid" | "paid" | "refunded";

export interface OrderItem {
  product?: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  imageUrl: string;
  subtotal: number;
}

export interface Order {
  _id: string;
  user: string | { _id: string; name: string; email: string };
  items: OrderItem[];
  totalPrice: number;
  phone: string;
  address: string;
  note: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export interface OrdersResponse {
  message?: string;
  total: number;
  page: number;
  pages: number;
  orders: Order[];
}

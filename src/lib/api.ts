import type { CartItem, Category, HotelTable, MenuItem, OrderRecord, OrderStatus, Role, ServeSection, StaffMember, TableStatus } from "./types";
import {
  demoCreateStaff,
  demoCreateTable,
  demoDeleteStaff,
  demoDeleteTable,
  demoGetCategories,
  demoGetItems,
  demoGetOrderForTable,
  demoGetSections,
  demoGetStaff,
  demoGetTables,
  demoSaveOrder,
  demoUpdateTable,
} from "./demoStore";

// Set NEXT_PUBLIC_DEMO_MODE=true (e.g. in Vercel project env vars) to serve data from
// an in-memory store instead of the SQL Server DB, which is only reachable on localhost.
const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export interface LoginPayload {
  username: string;
  password: string;
  role: Role;
}

export interface LoginResult {
  role: Role;
  displayName: string;
}

export async function login(payload: LoginPayload): Promise<LoginResult> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || "Login failed");
  }
  return res.json();
}

export interface NewStaffInput {
  username: string;
  password: string;
  displayName: string;
}

export async function fetchStaff(): Promise<StaffMember[]> {
  if (DEMO_MODE) return demoGetStaff();
  const res = await fetch("/api/staff");
  if (!res.ok) throw new Error("Failed to load staff");
  return res.json();
}

export async function createStaff(payload: NewStaffInput): Promise<StaffMember> {
  if (DEMO_MODE) return demoCreateStaff(payload);
  const res = await fetch("/api/staff", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || "Failed to add staff");
  }
  return res.json();
}

export async function deleteStaff(id: string): Promise<void> {
  if (DEMO_MODE) return demoDeleteStaff(id);
  const res = await fetch(`/api/staff/${encodeURIComponent(id)}`, { method: "DELETE" });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || "Failed to remove staff");
  }
}

export async function fetchSections(): Promise<string[]> {
  if (DEMO_MODE) return demoGetSections();
  const res = await fetch("/api/sections");
  if (!res.ok) throw new Error("Failed to load sections");
  return res.json();
}

export async function fetchCategories(): Promise<Category[]> {
  if (DEMO_MODE) return demoGetCategories();
  const res = await fetch("/api/categories");
  if (!res.ok) throw new Error("Failed to load categories");
  return res.json();
}

export async function fetchItems(): Promise<MenuItem[]> {
  if (DEMO_MODE) return demoGetItems();
  const res = await fetch("/api/items");
  if (!res.ok) throw new Error("Failed to load items");
  return res.json();
}

export async function fetchTables(): Promise<HotelTable[]> {
  if (DEMO_MODE) return demoGetTables();
  const res = await fetch("/api/tables");
  if (!res.ok) throw new Error("Failed to load tables");
  return res.json();
}

export interface TableInput {
  section: string;
  seats: number;
  name?: string;
}

export async function createTable(payload: TableInput): Promise<HotelTable> {
  if (DEMO_MODE) return demoCreateTable(payload);
  const res = await fetch("/api/tables", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || "Failed to create table");
  }
  return res.json();
}

export interface TableUpdateInput {
  section?: string;
  seats?: number;
  name?: string;
  status?: TableStatus;
  occupiedSince?: number | null;
}

export async function updateTable(id: string, payload: TableUpdateInput): Promise<void> {
  if (DEMO_MODE) return demoUpdateTable(id, payload);
  const res = await fetch(`/api/tables/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || "Failed to update table");
  }
}

export async function deleteTable(id: string): Promise<void> {
  if (DEMO_MODE) return demoDeleteTable(id);
  const res = await fetch(`/api/tables/${encodeURIComponent(id)}`, { method: "DELETE" });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || "Failed to delete table");
  }
}

export async function fetchOrderForTable(tableId: string): Promise<OrderRecord | null> {
  if (DEMO_MODE) return demoGetOrderForTable(tableId);
  const res = await fetch(`/api/orders?tableId=${encodeURIComponent(tableId)}`);
  if (!res.ok) throw new Error("Failed to load order");
  return res.json();
}

export interface SaveOrderPayload {
  tableId: string;
  status: OrderStatus;
  serveSection: ServeSection;
  customerName: string;
  customerPhone: string;
  items: CartItem[];
}

export async function saveOrder(payload: SaveOrderPayload): Promise<{ id: number }> {
  if (DEMO_MODE) return demoSaveOrder(payload);
  const res = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to save order");
  return res.json();
}

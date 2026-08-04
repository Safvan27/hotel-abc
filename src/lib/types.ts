export type Screen = "login" | "tables" | "order" | "admin";
export type Role = "waiter" | "admin";
export type TableStatus = "free" | "occupied" | "ordered" | "billing";
export type ServeSection = "Dine In" | "Parcel" | "Delivery";
export type InvoiceTab = "invoice" | "customer" | "held" | "transactions";
export type AdminTab = "overview" | "menu" | "tables" | "staff" | "reports";

export interface Category {
  id: string;
  label: string;
}

export interface MenuItem {
  id: string;
  cat: string;
  name: string;
  price: number;
}

export interface HotelTable {
  id: string;
  num: number;
  section: string;
  seats: number;
  status: TableStatus;
  occupiedSince?: number;
  name?: string;
}

export interface CartItem {
  cartId: string;
  itemId: string;
  name: string;
  price: number;
  qty: number;
  note: string;
}

export type OrderStatus = "open" | "held" | "sent" | "billing" | "completed" | "cancelled";

export interface OrderRecord {
  id: number;
  tableId: string;
  status: OrderStatus;
  serveSection: ServeSection;
  customerName: string;
  customerPhone: string;
  items: CartItem[];
}

export interface StaffMember {
  id: string;
  username: string;
  role: Role;
  displayName: string;
}

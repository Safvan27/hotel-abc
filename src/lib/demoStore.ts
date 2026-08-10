import { DEMO_CATEGORIES, DEMO_ITEMS, DEMO_ORDERS, DEMO_SECTIONS, DEMO_STAFF, DEMO_TABLES } from "./demoData";
import type { HotelTable, OrderHistoryEntry, OrderRecord, StaffMember } from "./types";
import type { NewStaffInput, SaveOrderPayload, TableInput, TableUpdateInput } from "./api";

// In-memory data for the Vercel demo, where no real database is reachable.
// Seeded from demoData.ts and mutated in place; resets on page refresh / cold start.
let tables: HotelTable[] = DEMO_TABLES.map((t) => ({ ...t }));
const orders: Record<string, OrderRecord> = { ...DEMO_ORDERS };
let staff: StaffMember[] = DEMO_STAFF.map((s) => ({ ...s }));
let nextOrderId = Math.max(0, ...Object.values(DEMO_ORDERS).map((o) => o.id)) + 1;
let nextTableNum = Math.max(0, ...tables.map((t) => t.num)) + 1;

// tableId -> id of the waiter who first took that order (mirrors Orders.createdBy in the real
// DB). Demo mode only ever logs a session in as the single seeded waiter account ("u2"/Raj), so
// every order created during a demo session is attributed to them too.
const DEMO_SESSION_WAITER_ID = "u2";
const orderWaiterByTable: Record<string, string> = Object.fromEntries(
  Object.keys(DEMO_ORDERS).map((tableId) => [tableId, DEMO_SESSION_WAITER_ID])
);

export function demoGetSections(): string[] {
  return DEMO_SECTIONS;
}

export function demoGetCategories() {
  return DEMO_CATEGORIES;
}

export function demoGetItems() {
  return DEMO_ITEMS;
}

export function demoGetTables(): HotelTable[] {
  return tables;
}

export function demoCreateTable(payload: TableInput): HotelTable {
  if (!payload.section || !Number.isInteger(payload.seats) || payload.seats < 1) {
    throw new Error("section and a positive integer seats are required");
  }
  if (!DEMO_SECTIONS.includes(payload.section)) {
    throw new Error("Unknown section");
  }
  const num = nextTableNum++;
  const table: HotelTable = {
    id: "T" + num,
    num,
    section: payload.section,
    seats: payload.seats,
    status: "free",
    name: payload.name || undefined,
  };
  tables = [...tables, table];
  return table;
}

export function demoUpdateTable(id: string, payload: TableUpdateInput): void {
  const table = tables.find((t) => t.id === id);
  if (!table) throw new Error("Table not found");
  if (payload.section !== undefined && !DEMO_SECTIONS.includes(payload.section)) {
    throw new Error("Unknown section");
  }
  if (payload.seats !== undefined && (!Number.isInteger(payload.seats) || payload.seats < 1)) {
    throw new Error("Seats must be a positive integer");
  }
  tables = tables.map((t) =>
    t.id === id
      ? {
          ...t,
          ...(payload.section !== undefined ? { section: payload.section } : {}),
          ...(payload.seats !== undefined ? { seats: payload.seats } : {}),
          ...(payload.name !== undefined ? { name: payload.name || undefined } : {}),
          ...(payload.status !== undefined ? { status: payload.status } : {}),
          ...(payload.occupiedSince !== undefined ? { occupiedSince: payload.occupiedSince ?? undefined } : {}),
          ...(payload.waiterName !== undefined ? { waiterName: payload.waiterName ?? undefined } : {}),
        }
      : t
  );
}

export function demoDeleteTable(id: string): void {
  const table = tables.find((t) => t.id === id);
  if (!table) throw new Error("Table not found");
  if (table.status !== "free") throw new Error("Table must be free before it can be removed");
  tables = tables.filter((t) => t.id !== id);
}

export function demoGetOrderForTable(tableId: string): OrderRecord | null {
  const order = orders[tableId];
  if (!order || order.status === "completed" || order.status === "cancelled") return null;
  return order;
}

export function demoGetStaff(): StaffMember[] {
  return staff;
}

export function demoCreateStaff(payload: NewStaffInput): StaffMember {
  if (!payload.username || !payload.password || !payload.displayName) {
    throw new Error("username, password and displayName are required");
  }
  if (payload.password.length < 4) {
    throw new Error("Password must be at least 4 characters");
  }
  if (staff.some((s) => s.username === payload.username)) {
    throw new Error("Username is already taken");
  }
  // Staff added from this screen are always waiters — admin accounts are provisioned separately.
  const member: StaffMember = {
    id: "u" + Date.now().toString(36),
    username: payload.username,
    role: "waiter",
    displayName: payload.displayName,
  };
  staff = [...staff, member];
  return member;
}

export function demoDeleteStaff(id: string): void {
  const member = staff.find((s) => s.id === id);
  if (!member) throw new Error("Staff member not found");
  if (member.role === "admin") throw new Error("Admin accounts can't be removed here");
  staff = staff.filter((s) => s.id !== id);
}

export function demoSaveOrder(payload: SaveOrderPayload): { id: number } {
  const existing = orders[payload.tableId];
  const id = existing ? existing.id : nextOrderId++;
  if (!existing) {
    orderWaiterByTable[payload.tableId] = DEMO_SESSION_WAITER_ID;
  }
  orders[payload.tableId] = {
    id,
    tableId: payload.tableId,
    status: payload.status,
    serveSection: payload.serveSection,
    customerName: payload.customerName,
    customerPhone: payload.customerPhone,
    items: payload.items,
  };
  return { id };
}

export function demoGetOrderHistory(waiterId?: string | null): OrderHistoryEntry[] {
  return Object.values(orders)
    .filter((o) => !waiterId || orderWaiterByTable[o.tableId] === waiterId)
    .map((o) => {
      const table = tables.find((t) => t.id === o.tableId);
      const wId = orderWaiterByTable[o.tableId] ?? null;
      const waiter = staff.find((s) => s.id === wId);
      const timestamp = new Date(table?.occupiedSince ?? Date.now()).toISOString();
      return {
        id: o.id,
        tableId: o.tableId,
        tableNum: table?.num ?? 0,
        tableSection: table?.section ?? "",
        status: o.status,
        serveSection: o.serveSection,
        customerName: o.customerName,
        customerPhone: o.customerPhone,
        items: o.items,
        waiterId: wId,
        waiterName: waiter?.displayName ?? "Unassigned",
        createdAt: timestamp,
        updatedAt: timestamp,
        total: o.items.reduce((sum, i) => sum + i.price * i.qty, 0),
      };
    })
    .sort((a, b) => b.id - a.id);
}

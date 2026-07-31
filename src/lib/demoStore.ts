import { DEMO_CATEGORIES, DEMO_ITEMS, DEMO_ORDERS, DEMO_SECTIONS, DEMO_TABLES } from "./demoData";
import type { HotelTable, OrderRecord } from "./types";
import type { SaveOrderPayload, TableInput, TableUpdateInput } from "./api";

// In-memory data for the Vercel demo, where no real database is reachable.
// Seeded from demoData.ts and mutated in place; resets on page refresh / cold start.
let tables: HotelTable[] = DEMO_TABLES.map((t) => ({ ...t }));
const orders: Record<string, OrderRecord> = { ...DEMO_ORDERS };
let nextOrderId = Math.max(0, ...Object.values(DEMO_ORDERS).map((o) => o.id)) + 1;
let nextTableNum = Math.max(0, ...tables.map((t) => t.num)) + 1;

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

export function demoSaveOrder(payload: SaveOrderPayload): { id: number } {
  const existing = orders[payload.tableId];
  const id = existing ? existing.id : nextOrderId++;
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

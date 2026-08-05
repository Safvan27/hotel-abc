import { getPool, sql } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import type { NextRequest } from "next/server";

// Lists orders (with their items) for the order-history views — "my orders" for a waiter,
// or "orders by waiter" for an admin. Waiters can only ever see their own; a waiterId query
// param is honored only for admins.
export async function GET(request: NextRequest) {
  const auth = requireAuth(request);
  if (auth instanceof Response) return auth;

  const requestedWaiterId = request.nextUrl.searchParams.get("waiterId");
  const waiterId = auth.role === "waiter" ? auth.sub : requestedWaiterId || null;

  const pool = await getPool();
  const ordersResult = await pool
    .request()
    .input("waiterId", sql.NVarChar, waiterId)
    .query(`
      SELECT o.id, o.tableId, t.num AS tableNum, s.name AS tableSection,
             o.status, o.serveSection, o.customerName, o.customerPhone,
             o.createdBy AS waiterId, u.displayName AS waiterName,
             o.createdAt, o.updatedAt
      FROM dbo.Orders o
      LEFT JOIN dbo.HotelTables t ON t.id = o.tableId
      LEFT JOIN dbo.Sections s ON s.id = t.sectionId
      LEFT JOIN dbo.Users u ON u.id = o.createdBy
      WHERE (@waiterId IS NULL OR o.createdBy = @waiterId)
      ORDER BY o.id DESC
    `);

  const orders = ordersResult.recordset;
  if (orders.length === 0) return Response.json([]);

  const orderIds = orders.map((o) => o.id as number);
  const itemsResult = await pool
    .request()
    .query(`SELECT orderId, id, itemId, name, price, qty, note FROM dbo.OrderItems WHERE orderId IN (${orderIds.join(",")})`);

  type OrderItemRow = { orderId: number; id: number; itemId: string; name: string; price: number; qty: number; note: string | null };
  const itemsByOrder = new Map<number, OrderItemRow[]>();
  for (const row of itemsResult.recordset as OrderItemRow[]) {
    const list = itemsByOrder.get(row.orderId) ?? [];
    list.push(row);
    itemsByOrder.set(row.orderId, list);
  }

  return Response.json(
    orders.map((o) => {
      const items = (itemsByOrder.get(o.id) ?? []).map((r) => ({
        cartId: String(r.id),
        itemId: r.itemId,
        name: r.name,
        price: r.price,
        qty: r.qty,
        note: r.note ?? "",
      }));
      return {
        id: o.id,
        tableId: o.tableId,
        tableNum: o.tableNum,
        tableSection: o.tableSection,
        status: o.status,
        serveSection: o.serveSection,
        customerName: o.customerName ?? "",
        customerPhone: o.customerPhone ?? "",
        items,
        waiterId: o.waiterId,
        waiterName: o.waiterName ?? "Unassigned",
        createdAt: o.createdAt,
        updatedAt: o.updatedAt,
        total: items.reduce((sum, i) => sum + i.price * i.qty, 0),
      };
    })
  );
}

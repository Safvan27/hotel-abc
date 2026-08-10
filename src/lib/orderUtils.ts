import type { CartItem } from "./types";

/**
 * Sums quantities per menu item id, ignoring per-line notes — used as the "already sent to the
 * kitchen" baseline so a later KOT preview only shows what's new.
 */
export function sumQtyByItemId(items: CartItem[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const it of items) {
    map[it.itemId] = (map[it.itemId] ?? 0) + it.qty;
  }
  return map;
}

/**
 * Returns the cart lines that haven't been sent to the kitchen yet, with each line's qty
 * reduced to just the unsent portion. `sentQtyByItemId` is consumed left-to-right across cart
 * lines that share an itemId (e.g. the same dish added again later with a different note), so a
 * table that already had a KOT sent — then gets two more of an item added — only shows those two
 * in the next preview.
 */
export function computeUnsentItems(cart: CartItem[], sentQtyByItemId: Record<string, number>): CartItem[] {
  const remaining = { ...sentQtyByItemId };
  const result: CartItem[] = [];
  for (const line of cart) {
    const already = remaining[line.itemId] ?? 0;
    const consumed = Math.min(already, line.qty);
    remaining[line.itemId] = already - consumed;
    const unsentQty = line.qty - consumed;
    if (unsentQty > 0) {
      result.push({ ...line, qty: unsentQty });
    }
  }
  return result;
}

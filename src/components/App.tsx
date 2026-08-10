"use client";

import { useState } from "react";
import { useIsNarrow } from "@/hooks/useIsNarrow";
import { createStaff, createTable, deleteStaff, deleteTable, fetchCategories, fetchItems, fetchOrderForTable, fetchSections, fetchStaff, fetchTables, login, logout, saveOrder, updateTable } from "@/lib/api";
import type { NewStaffInput, TableInput } from "@/lib/api";
import { sumQtyByItemId } from "@/lib/orderUtils";
import type { CartItem, Category, HotelTable, MenuItem, OrderStatus, Role, Screen, ServeSection, StaffMember, TableStatus } from "@/lib/types";
import LoginScreen from "./LoginScreen";
import TablesScreen from "./TablesScreen";
import OrderScreen from "./OrderScreen";
import AdminScreen from "./AdminScreen";
import NoteModal from "./NoteModal";
import CustomerModal from "./CustomerModal";
import OrderHistoryModal from "./OrderHistoryModal";
import Toast from "./Toast";
import { LoadingPanel } from "./Spinner";

export default function App() {
  const isNarrow = useIsNarrow();

  const [screen, setScreen] = useState<Screen>("login");
  const [role, setRole] = useState<Role | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [userDisplay, setUserDisplay] = useState("");
  const [tables, setTables] = useState<HotelTable[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [sections, setSections] = useState<string[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [serveSection, setServeSection] = useState<ServeSection>("Dine In");
  const [cart, setCart] = useState<CartItem[]>([]);
  // Qty already sent to the kitchen per menu item, so a later KOT preview only shows what's new.
  const [sentQtyByItemId, setSentQtyByItemId] = useState<Record<string, number>>({});
  // Id of the currently open table's order, once it exists — shown on the printed bill so it can
  // be matched back to this record. Null until the order is first saved (or if none exists yet).
  const [currentOrderId, setCurrentOrderId] = useState<number | null>(null);
  const [noteItemId, setNoteItemId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [customerOpen, setCustomerOpen] = useState(false);
  const [orderHistoryOpen, setOrderHistoryOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [toastMsg, setToastMsg] = useState("");
  const [toastTimer, setToastTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer) clearTimeout(toastTimer);
    const t = setTimeout(() => setToastMsg(""), 1800);
    setToastTimer(t);
  };

  const selectedTable = tables.find((t) => t.id === selectedTableId) || null;

  // Every data-fetching API route requires the JWT issued at login, so this only
  // runs once a token exists — not on mount.
  // /api/staff is admin-only server-side, so waiters skip that fetch entirely (they'd get a
  // 403 otherwise) and simply keep the empty staff list — nothing waiter-facing reads it.
  const loadData = async (r: Role) => {
    setDataError(null);
    try {
      const [t, i, c, s, st] = await Promise.all([
        fetchTables(),
        fetchItems(),
        fetchCategories(),
        fetchSections(),
        r === "admin" ? fetchStaff() : Promise.resolve<StaffMember[]>([]),
      ]);
      setTables(t);
      setItems(i);
      setCategories(c);
      setSections(s);
      setStaff(st);
      setDataLoaded(true);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : "Failed to load data");
    }
  };

  const handleLogin = async (r: Role, username: string, password: string) => {
    const { id, displayName } = await login({ role: r, username, password });
    setRole(r);
    setUserId(id);
    setUserDisplay(displayName);
    setScreen("tables");
    await loadData(r);
  };

  const handleLogout = () => {
    logout();
    setScreen("login");
    setRole(null);
    setUserId(null);
    setUserDisplay("");
    setSelectedTableId(null);
    setCart([]);
    setSentQtyByItemId({});
    setCurrentOrderId(null);
    setDataLoaded(false);
    setDataError(null);
    setOrderHistoryOpen(false);
  };

  const handleAddTable = async (input: TableInput) => {
    try {
      const created = await createTable(input);
      setTables((ts) => [...ts, created].sort((a, b) => a.num - b.num));
      showToast(`Table ${created.num} added`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to add table");
      throw err;
    }
  };

  const handleUpdateTable = async (id: string, input: TableInput) => {
    try {
      await updateTable(id, input);
      setTables((ts) => ts.map((t) => (t.id === id ? { ...t, ...input, name: input.name || undefined } : t)));
      showToast("Table updated");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to update table");
      throw err;
    }
  };

  const handleDeleteTable = async (id: string) => {
    try {
      await deleteTable(id);
      setTables((ts) => ts.filter((t) => t.id !== id));
      showToast("Table removed");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to remove table");
      throw err;
    }
  };

  const handleAddStaff = async (input: NewStaffInput) => {
    try {
      const created = await createStaff(input);
      setStaff((ss) => [...ss, created]);
      showToast(`${created.displayName} added`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to add staff");
      throw err;
    }
  };

  const handleDeleteStaff = async (id: string) => {
    try {
      await deleteStaff(id);
      setStaff((ss) => ss.filter((s) => s.id !== id));
      showToast("Staff removed");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to remove staff");
      throw err;
    }
  };

  const syncTableStatus = (id: string, patch: { status?: TableStatus; occupiedSince?: number | null; waiterName?: string | null }) => {
    updateTable(id, patch).catch(() => showToast("Table status change wasn't saved to the server"));
  };

  const handleOpenTable = async (tbl: HotelTable) => {
    // Table's already being served by someone else — surface that up front so nobody
    // unknowingly works the same table as another waiter.
    if (tbl.waiterName && tbl.waiterName !== userDisplay) {
      showToast(`${tbl.waiterName} is already serving Table ${tbl.num}`);
    }
    setScreen("order");
    setSelectedTableId(tbl.id);

    const existing = await fetchOrderForTable(tbl.id).catch(() => null);
    if (existing) {
      setCart(existing.items);
      setServeSection(existing.serveSection);
      setCustomerName(existing.customerName);
      setCustomerPhone(existing.customerPhone);
      // "sent"/"billing" mean a KOT already went to the kitchen for these items — anything added
      // from here on should be the only thing shown in the next KOT preview. A "held" order never
      // reached the kitchen, so nothing counts as already sent.
      setSentQtyByItemId(existing.status === "sent" || existing.status === "billing" ? sumQtyByItemId(existing.items) : {});
      setCurrentOrderId(existing.id);
    } else {
      setCart([]);
      setServeSection("Dine In");
      setCustomerName("");
      setCustomerPhone("");
      setSentQtyByItemId({});
      setCurrentOrderId(null);
    }
  };

  const handleMarkOccupied = async (tbl: HotelTable) => {
    const occupiedSince = Date.now();
    // Attribute the table to whoever marked it occupied, so anyone else who opens it can see
    // who's already serving it instead of unknowingly duplicating their work.
    setTables((ts) => ts.map((t) => (t.id === tbl.id ? { ...t, status: "occupied", occupiedSince, waiterName: userDisplay } : t)));
    syncTableStatus(tbl.id, { status: "occupied", occupiedSince, waiterName: userDisplay });
    await handleOpenTable(tbl);
  };

  const persistOrder = async (status: OrderStatus) => {
    if (!selectedTableId) return;
    const { id } = await saveOrder({ tableId: selectedTableId, status, serveSection, customerName, customerPhone, items: cart });
    setCurrentOrderId(id);
  };

  const handleAddToCart = (itemId: string) => {
    const item = items.find((i) => i.id === itemId);
    if (!item) return;
    setCart((c) => {
      const existing = c.find((ci) => ci.itemId === item.id && !ci.note);
      if (existing) {
        return c.map((ci) => (ci === existing ? { ...ci, qty: ci.qty + 1 } : ci));
      }
      return [...c, { cartId: item.id + "-" + Date.now(), itemId: item.id, name: item.name, price: item.price, qty: 1, note: "" }];
    });
  };

  const incQty = (cartId: string) => {
    setCart((c) => c.map((ci) => (ci.cartId === cartId ? { ...ci, qty: ci.qty + 1 } : ci)));
  };
  const decQty = (cartId: string) => {
    setCart((c) => c.map((ci) => (ci.cartId === cartId ? { ...ci, qty: Math.max(0, ci.qty - 1) } : ci)).filter((ci) => ci.qty > 0));
  };

  const openNote = (itemId: string) => {
    const existing = cart.find((c) => c.itemId === itemId);
    setNoteItemId(itemId);
    setNoteDraft(existing ? existing.note : "");
  };
  const closeNote = () => {
    setNoteItemId(null);
    setNoteDraft("");
  };
  const saveNote = () => {
    setCart((c) => c.map((ci) => (ci.itemId === noteItemId ? { ...ci, note: noteDraft } : ci)));
    setNoteItemId(null);
    setNoteDraft("");
  };

  const handleSaveError = async (err: unknown, fallbackMsg: string) => {
    showToast(err instanceof Error ? err.message : fallbackMsg);
    // the table list may be stale (e.g. the table was removed elsewhere) — resync it
    try {
      setTables(await fetchTables());
    } catch {
      // keep the existing list if the refetch also fails
    }
  };

  // Attributes a still-unclaimed table to whoever's acting on it the moment an order is actually
  // taken — Hold / Send / Print — not just via the explicit "Mark Occupied" button on TablesScreen.
  // A table can be opened (and even have items added) straight from a "free" card without that
  // button ever being pressed, and until now nothing set occupiedSince/waiterName for that path —
  // so e.g. an admin taking an order that way never showed up as serving the table.
  const claimTableIfNeeded = (tableId: string) => {
    const tbl = tables.find((t) => t.id === tableId);
    if (!tbl || tbl.waiterName) return;
    const occupiedSince = tbl.occupiedSince ?? Date.now();
    setTables((ts) => ts.map((t) => (t.id === tableId ? { ...t, status: "occupied", occupiedSince, waiterName: userDisplay } : t)));
    syncTableStatus(tableId, { status: "occupied", occupiedSince, waiterName: userDisplay });
  };

  const holdOrder = async () => {
    try {
      await persistOrder("held");
      if (selectedTableId) claimTableIfNeeded(selectedTableId);
      showToast("Order held for Table " + (selectedTable ? selectedTable.num : ""));
      setScreen("tables");
    } catch (err) {
      await handleSaveError(err, "Failed to hold order");
    }
  };
  const sendOrder = async () => {
    if (cart.length === 0) {
      showToast("Add items before sending to kitchen");
      return;
    }
    try {
      await persistOrder("sent");
      if (selectedTableId) {
        claimTableIfNeeded(selectedTableId);
        setTables((ts) => ts.map((t) => (t.id === selectedTableId ? { ...t, status: "ordered" } : t)));
        syncTableStatus(selectedTableId, { status: "ordered" });
      }
      // Everything currently in the cart just went to the kitchen — the next KOT preview should
      // only show whatever gets added after this point.
      setSentQtyByItemId(sumQtyByItemId(cart));
      showToast("Sent to kitchen • KOT printed");
    } catch (err) {
      await handleSaveError(err, "Failed to send order");
    }
  };
  const cancelOrder = async () => {
    try {
      await persistOrder("cancelled");
      setCart([]);
      setSentQtyByItemId({});
      setCurrentOrderId(null);
      setTables((ts) => ts.map((t) => (t.id === selectedTableId ? { ...t, status: "free", occupiedSince: undefined, waiterName: undefined } : t)));
      if (selectedTableId) syncTableStatus(selectedTableId, { status: "free", occupiedSince: null, waiterName: null });
      showToast("Order cancelled");
    } catch (err) {
      await handleSaveError(err, "Failed to cancel order");
    }
  };
  const printBill = async () => {
    if (cart.length === 0) {
      showToast("Add items before printing");
      return;
    }
    try {
      await persistOrder("billing");
      if (selectedTableId) claimTableIfNeeded(selectedTableId);
      setTables((ts) => ts.map((t) => (t.id === selectedTableId ? { ...t, status: "billing" } : t)));
      if (selectedTableId) syncTableStatus(selectedTableId, { status: "billing" });
      showToast("Bill sent to printer");
    } catch (err) {
      await handleSaveError(err, "Failed to print bill");
    }
  };
  const completeOrder = async () => {
    try {
      await persistOrder("completed");
      setCart([]);
      setSentQtyByItemId({});
      setCurrentOrderId(null);
      setTables((ts) => ts.map((t) => (t.id === selectedTableId ? { ...t, status: "free", occupiedSince: undefined, waiterName: undefined } : t)));
      if (selectedTableId) syncTableStatus(selectedTableId, { status: "free", occupiedSince: null, waiterName: null });
      showToast("Order completed — table freed");
      setScreen("tables");
    } catch (err) {
      await handleSaveError(err, "Failed to complete order");
    }
  };

  const noteItem = noteItemId ? items.find((i) => i.id === noteItemId) : null;

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        background: "white",
        fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif",
        color: "oklch(0.22 0.02 260)",
      }}
    >
      {screen === "login" && <LoginScreen onLogin={handleLogin} />}

      {screen !== "login" && dataError && (
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center" }}>
          Failed to load data from the server: {dataError}
        </div>
      )}

      {screen !== "login" && !dataLoaded && !dataError && (
        <LoadingPanel label="Loading…" />
      )}

      {screen === "tables" && role && dataLoaded && (
        <TablesScreen
          tables={tables}
          sections={sections}
          role={role}
          userDisplay={userDisplay}
          onOpenTable={handleOpenTable}
          onMarkOccupied={handleMarkOccupied}
          onGoAdmin={() => setScreen("admin")}
          onOpenMyOrders={() => setOrderHistoryOpen(true)}
          onLogout={handleLogout}
        />
      )}

      {screen === "order" && selectedTable && dataLoaded && (
        <OrderScreen
          table={selectedTable}
          items={items}
          categories={categories}
          cart={cart}
          serveSection={serveSection}
          customerName={customerName}
          waiterName={userDisplay}
          orderId={currentOrderId}
          sentQtyByItemId={sentQtyByItemId}
          isNarrow={isNarrow}
          onBack={() => setScreen("tables")}
          onServeSectionChange={setServeSection}
          onAddToCart={handleAddToCart}
          onIncQty={incQty}
          onDecQty={decQty}
          onOpenNote={openNote}
          onOpenCustomer={() => setCustomerOpen(true)}
          onHold={holdOrder}
          onSend={sendOrder}
          onPrint={printBill}
          onCancel={cancelOrder}
          onComplete={completeOrder}
        />
      )}

      {screen === "admin" && dataLoaded && (
        <AdminScreen
          isNarrow={isNarrow}
          tables={tables}
          items={items}
          categories={categories}
          sections={sections}
          staff={staff}
          onBackToTables={() => setScreen("tables")}
          onAddTable={handleAddTable}
          onUpdateTable={handleUpdateTable}
          onDeleteTable={handleDeleteTable}
          onAddStaff={handleAddStaff}
          onDeleteStaff={handleDeleteStaff}
          onLogout={handleLogout}
        />
      )}

      {noteItem && (
        <NoteModal itemName={noteItem.name} draft={noteDraft} onDraftChange={setNoteDraft} onClose={closeNote} onSave={saveNote} />
      )}

      {customerOpen && (
        <CustomerModal
          name={customerName}
          phone={customerPhone}
          onNameChange={setCustomerName}
          onPhoneChange={setCustomerPhone}
          onClose={() => setCustomerOpen(false)}
        />
      )}

      {orderHistoryOpen && (
        <OrderHistoryModal waiterId={userId} onClose={() => setOrderHistoryOpen(false)} />
      )}

      <Toast message={toastMsg} />
    </div>
  );
}

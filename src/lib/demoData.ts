import type { Category, HotelTable, MenuItem, OrderRecord, StaffMember } from "./types";

export const DEMO_SECTIONS: string[] = ["AC", "Outdoor"];

export const DEMO_CATEGORIES: Category[] = [
  { id: "soft", label: "SOFTDRINKS" },
  { id: "starters", label: "STARTERS" },
  { id: "hot", label: "HOTDRINK" },
  { id: "breads", label: "BREADS" },
  { id: "biriyani", label: "BIRIYANI" },
  { id: "rices", label: "RICES" },
  { id: "mandi", label: "MANDI" },
  { id: "chicken", label: "CHICKEN" },
];

export const DEMO_ITEMS: MenuItem[] = [
  { id: "s1", cat: "soft", name: "Water 2L", price: 60 },
  { id: "s2", cat: "soft", name: "7UP 320ML", price: 40 },
  { id: "s3", cat: "soft", name: "Pepsi 320ML", price: 40 },
  { id: "s4", cat: "soft", name: "Mirinda 320ML", price: 40 },
  { id: "s5", cat: "soft", name: "Sting 320ML", price: 40 },
  { id: "s6", cat: "soft", name: "Cola 250ML", price: 35 },
  { id: "s7", cat: "soft", name: "Sprite 185ML", price: 30 },
  { id: "s8", cat: "soft", name: "Badam Milk", price: 50 },
  { id: "st1", cat: "starters", name: "Chicken 65", price: 180 },
  { id: "st2", cat: "starters", name: "Paneer Tikka", price: 200 },
  { id: "st3", cat: "starters", name: "Chilli Chicken", price: 220 },
  { id: "st4", cat: "starters", name: "Gobi Manchurian", price: 170 },
  { id: "h1", cat: "hot", name: "Filter Coffee", price: 40 },
  { id: "h2", cat: "hot", name: "Masala Chai", price: 30 },
  { id: "h3", cat: "hot", name: "Green Tea", price: 35 },
  { id: "b1", cat: "breads", name: "Butter Naan", price: 40 },
  { id: "b2", cat: "breads", name: "Tandoori Roti", price: 20 },
  { id: "b3", cat: "breads", name: "Garlic Naan", price: 50 },
  { id: "b4", cat: "breads", name: "Kulcha", price: 45 },
  { id: "br1", cat: "biriyani", name: "Hyderabadi Chicken Biryani", price: 250 },
  { id: "br2", cat: "biriyani", name: "Kerala Biryani", price: 230 },
  { id: "br3", cat: "biriyani", name: "Mutton Biryani", price: 350 },
  { id: "br4", cat: "biriyani", name: "Ambur Biryani", price: 200 },
  { id: "br5", cat: "biriyani", name: "Fish Biryani", price: 250 },
  { id: "br6", cat: "biriyani", name: "Veg Biryani", price: 180 },
  { id: "r1", cat: "rices", name: "Ghee Rice", price: 90 },
  { id: "r2", cat: "rices", name: "Jeera Rice", price: 100 },
  { id: "r3", cat: "rices", name: "Fried Rice", price: 120 },
  { id: "r4", cat: "rices", name: "Curd Rice", price: 80 },
  { id: "m1", cat: "mandi", name: "Chicken Mandi", price: 300 },
  { id: "m2", cat: "mandi", name: "Mutton Mandi", price: 450 },
  { id: "m3", cat: "mandi", name: "Veg Mandi", price: 220 },
  { id: "c1", cat: "chicken", name: "Chicken Roast", price: 220 },
  { id: "c2", cat: "chicken", name: "Chicken Chilli", price: 240 },
  { id: "c3", cat: "chicken", name: "Butter Chicken", price: 260 },
  { id: "c4", cat: "chicken", name: "Tandoori Chicken", price: 280 },
];

const minutesAgo = (m: number) => Date.now() - m * 60_000;

export const DEMO_TABLES: HotelTable[] = [
  { id: "T1", num: 1, section: "AC", seats: 4, status: "ordered", occupiedSince: minutesAgo(18), waiterName: "Waiter Raj" },
  { id: "T2", num: 2, section: "AC", seats: 2, status: "billing", occupiedSince: minutesAgo(31), waiterName: "Waiter Raj" },
  { id: "T3", num: 3, section: "AC", seats: 4, status: "free" },
  { id: "T4", num: 4, section: "AC", seats: 6, status: "free" },
  { id: "T5", num: 5, section: "AC", seats: 4, status: "ordered", occupiedSince: minutesAgo(70), waiterName: "Waiter Raj" },
  { id: "T6", num: 6, section: "AC", seats: 2, status: "free" },
  { id: "T7", num: 7, section: "Outdoor", seats: 4, status: "billing", occupiedSince: minutesAgo(6), waiterName: "Waiter Raj" },
  { id: "T8", num: 8, section: "Outdoor", seats: 4, status: "free" },
  { id: "T9", num: 9, section: "Outdoor", seats: 2, status: "free" },
  { id: "T10", num: 10, section: "Outdoor", seats: 6, status: "ordered", occupiedSince: minutesAgo(45), waiterName: "Waiter Raj" },
  { id: "T11", num: 11, section: "Outdoor", seats: 4, status: "free" },
  { id: "T12", num: 12, section: "Outdoor", seats: 4, status: "ordered", occupiedSince: minutesAgo(71), waiterName: "Waiter Raj" },
];

let cartIdSeq = 0;
const cartId = (itemId: string) => `${itemId}-demo-${++cartIdSeq}`;

export const DEMO_ORDERS: Record<string, OrderRecord> = {
  T1: {
    id: 1,
    tableId: "T1",
    status: "sent",
    serveSection: "Dine In",
    customerName: "",
    customerPhone: "",
    items: [
      { cartId: cartId("st1"), itemId: "st1", name: "Chicken 65", price: 180, qty: 1, note: "" },
      { cartId: cartId("b1"), itemId: "b1", name: "Butter Naan", price: 40, qty: 2, note: "" },
      { cartId: cartId("s7"), itemId: "s7", name: "Sprite 185ML", price: 30, qty: 2, note: "" },
    ],
  },
  T2: {
    id: 2,
    tableId: "T2",
    status: "billing",
    serveSection: "Dine In",
    customerName: "",
    customerPhone: "",
    items: [
      { cartId: cartId("br1"), itemId: "br1", name: "Hyderabadi Chicken Biryani", price: 250, qty: 2, note: "" },
      { cartId: cartId("st1"), itemId: "st1", name: "Chicken 65", price: 180, qty: 1, note: "" },
      { cartId: cartId("s1"), itemId: "s1", name: "Water 2L", price: 60, qty: 1, note: "" },
    ],
  },
  T5: {
    id: 5,
    tableId: "T5",
    status: "sent",
    serveSection: "Dine In",
    customerName: "",
    customerPhone: "",
    items: [
      { cartId: cartId("br3"), itemId: "br3", name: "Mutton Biryani", price: 350, qty: 1, note: "" },
      { cartId: cartId("c3"), itemId: "c3", name: "Butter Chicken", price: 260, qty: 1, note: "" },
      { cartId: cartId("b3"), itemId: "b3", name: "Garlic Naan", price: 50, qty: 3, note: "" },
      { cartId: cartId("h2"), itemId: "h2", name: "Masala Chai", price: 30, qty: 2, note: "" },
    ],
  },
  T7: {
    id: 7,
    tableId: "T7",
    status: "billing",
    serveSection: "Dine In",
    customerName: "",
    customerPhone: "",
    items: [
      { cartId: cartId("h1"), itemId: "h1", name: "Filter Coffee", price: 40, qty: 2, note: "" },
      { cartId: cartId("c2"), itemId: "c2", name: "Chicken Chilli", price: 240, qty: 1, note: "" },
    ],
  },
  T10: {
    id: 10,
    tableId: "T10",
    status: "sent",
    serveSection: "Dine In",
    customerName: "",
    customerPhone: "",
    items: [
      { cartId: cartId("m1"), itemId: "m1", name: "Chicken Mandi", price: 300, qty: 2, note: "" },
      { cartId: cartId("m3"), itemId: "m3", name: "Veg Mandi", price: 220, qty: 1, note: "" },
      { cartId: cartId("b2"), itemId: "b2", name: "Tandoori Roti", price: 20, qty: 4, note: "" },
      { cartId: cartId("s6"), itemId: "s6", name: "Cola 250ML", price: 35, qty: 3, note: "" },
    ],
  },
  T12: {
    id: 12,
    tableId: "T12",
    status: "sent",
    serveSection: "Dine In",
    customerName: "",
    customerPhone: "",
    items: [
      { cartId: cartId("c1"), itemId: "c1", name: "Chicken Roast", price: 220, qty: 1, note: "" },
      { cartId: cartId("r1"), itemId: "r1", name: "Ghee Rice", price: 90, qty: 1, note: "" },
    ],
  },
};

export const DEMO_STAFF: StaffMember[] = [
  { id: "u1", username: "admin", role: "admin", displayName: "Admin" },
  { id: "u2", username: "raj", role: "waiter", displayName: "Waiter Raj" },
  { id: "u3", username: "priya", role: "waiter", displayName: "Priya S" },
  { id: "u4", username: "arun", role: "waiter", displayName: "Arun M" },
];

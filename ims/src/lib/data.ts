import type { AppData, Product } from "./types";

const d = (offset: number) => { const x = new Date(); x.setDate(x.getDate() - offset); return x.toISOString().slice(0, 10); };

export const categories = [
  { id: "c1", name: "Kayu & Panel" }, { id: "c2", name: "Logam" }, { id: "c3", name: "Finishing" },
  { id: "c4", name: "Aksesoris" }, { id: "c5", name: "Furnitur" },
];

const raw = (i: number, name: string, cat: string, unit: string, price: number, stock: number, min: number, sup: string): Product => ({
  id: "p" + i, code: "BB-" + String(i).padStart(3, "0"), name, categoryId: cat, type: "bahan_baku", unit, price, cost: 0, stock, minStock: min, supplierId: sup,
});
const fin = (i: number, name: string, cost: number, price: number, stock: number, min: number, loc: string): Product => ({
  id: "p" + i, code: "BJ-" + String(i).padStart(3, "0"), name, categoryId: "c5", type: "barang_jadi", unit: "unit", price, cost, stock, minStock: min, location: loc,
});

export const seed = (): AppData => ({
  categories,
  products: [
    raw(1, "Kayu Jati Balok", "c1", "m³", 9500000, 42, 15, "s1"),
    raw(2, "Triplek 18mm", "c1", "lembar", 285000, 160, 60, "s1"),
    raw(3, "Besi Hollow 4x4", "c2", "batang", 92000, 210, 80, "s2"),
    raw(4, "Plat Besi 2mm", "c2", "lembar", 410000, 18, 25, "s2"),
    raw(5, "Cat Politur", "c3", "liter", 78000, 95, 40, "s3"),
    raw(6, "Lem Kayu", "c3", "kg", 45000, 30, 30, "s3"),
    raw(7, "Engsel & Handle", "c4", "set", 12500, 640, 300, "s4"),
    raw(8, "Busa Rebounded", "c4", "lembar", 160000, 55, 20, "s4"),
    fin(9, "Meja Kerja Executive", 1450000, 2250000, 38, 15, "Gudang A-01"),
    fin(10, "Kursi Kantor Ergonomis", 620000, 985000, 74, 30, "Gudang A-02"),
    fin(11, "Lemari Pakaian 2 Pintu", 1780000, 2750000, 21, 10, "Gudang B-01"),
    fin(12, "Rak Buku Minimalis", 540000, 890000, 8, 12, "Gudang B-02"),
    fin(13, "Meja Makan 6 Kursi", 2650000, 4100000, 14, 8, "Gudang B-03"),
    fin(14, "Kursi Makan Jati", 390000, 650000, 96, 40, "Gudang A-03"),
    fin(15, "Tempat Tidur King", 2900000, 4450000, 11, 6, "Gudang C-01"),
    fin(16, "Nakas Laci Dua", 310000, 520000, 52, 20, "Gudang C-02"),
    fin(17, "Meja TV Modern", 780000, 1250000, 6, 10, "Gudang C-03"),
    fin(18, "Sofa Sudut Minimalis", 3200000, 5100000, 9, 5, "Gudang D-01"),
  ],
  suppliers: [
    { id: "s1", code: "SUP-001", name: "PT Jati Nusantara", address: "Jl. Industri Kayu No. 12, Jepara", phone: "0291-555-0101", email: "sales@jatinusantara.co.id" },
    { id: "s2", code: "SUP-002", name: "CV Baja Mandiri", address: "Jl. Raya Cikarang Km 7, Bekasi", phone: "021-8800-2211", email: "order@bajamandiri.co.id" },
    { id: "s3", code: "SUP-003", name: "PT Warna Kimia Persada", address: "Kawasan Industri Rungkut, Surabaya", phone: "031-7300-4455", email: "cs@warnakimia.co.id" },
    { id: "s4", code: "SUP-004", name: "UD Aksesori Prima", address: "Jl. Pasar Baru No. 45, Semarang", phone: "024-3500-7788", email: "info@aksesoriprima.co.id" },
  ],
  purchases: [
    { id: "u1", no: "PB-2026-001", date: d(40), supplierId: "s1", productId: "p1", qty: 20, price: 9500000, status: "Lunas" },
    { id: "u2", no: "PB-2026-002", date: d(28), supplierId: "s2", productId: "p3", qty: 120, price: 92000, status: "Lunas" },
    { id: "u3", no: "PB-2026-003", date: d(15), supplierId: "s3", productId: "p5", qty: 50, price: 78000, status: "Belum Lunas" },
    { id: "u4", no: "PB-2026-004", date: d(6), supplierId: "s4", productId: "p7", qty: 300, price: 12500, status: "Lunas" },
  ],
  sales: [
    { id: "l1", no: "PJ-2026-001", date: d(35), customer: "PT Graha Perkantoran", productId: "p9", qty: 12, price: 2250000, status: "Selesai" },
    { id: "l2", no: "PJ-2026-002", date: d(25), customer: "Toko Mebel Sejahtera", productId: "p10", qty: 30, price: 985000, status: "Selesai" },
    { id: "l3", no: "PJ-2026-003", date: d(18), customer: "Hotel Santika Solo", productId: "p15", qty: 6, price: 4450000, status: "Selesai" },
    { id: "l4", no: "PJ-2026-004", date: d(9), customer: "CV Interior Prima", productId: "p14", qty: 40, price: 650000, status: "Selesai" },
    { id: "l5", no: "PJ-2026-005", date: d(3), customer: "Ibu Ratna Dewi", productId: "p18", qty: 2, price: 5100000, status: "Diproses" },
  ],
  production: [
    { id: "o1", code: "PRD-2026-001", productId: "p11", qty: 10, startDate: d(8), estDate: d(-4), status: "Proses" },
    { id: "o2", code: "PRD-2026-002", productId: "p13", qty: 6, startDate: d(5), estDate: d(-7), status: "Proses" },
    { id: "o3", code: "PRD-2026-003", productId: "p10", qty: 40, startDate: d(30), estDate: d(20), status: "Selesai" },
  ],
  bom: [
    ...[["p9", [["p1", 0.12], ["p7", 2], ["p5", 1]]], ["p10", [["p3", 1], ["p8", 1], ["p7", 1]]], ["p11", [["p2", 4], ["p7", 4], ["p5", 2]]],
      ["p12", [["p2", 2], ["p6", 1], ["p5", 1]]], ["p13", [["p1", 0.25], ["p5", 3], ["p6", 2]]], ["p14", [["p1", 0.04], ["p8", 0.5]]],
      ["p15", [["p1", 0.3], ["p8", 3], ["p5", 3]]], ["p16", [["p2", 1], ["p7", 1]]], ["p17", [["p2", 3], ["p3", 2], ["p5", 1]]],
      ["p18", [["p4", 1], ["p8", 6], ["p3", 4]]]].flatMap(([pid, ms]) =>
      (ms as [string, number][]).map(([m, q]) => ({ productId: pid as string, materialId: m, qty: q }))),
  ],
  movements: [
    { id: "m1", date: d(40), productId: "p1", type: "Masuk", qty: 20, ref: "PB-2026-001", note: "Pembelian" },
    { id: "m2", date: d(28), productId: "p3", type: "Masuk", qty: 120, ref: "PB-2026-002", note: "Pembelian" },
    { id: "m3", date: d(8), productId: "p2", type: "Keluar", qty: 40, ref: "PRD-2026-001", note: "Pemakaian produksi" },
    { id: "m4", date: d(5), productId: "p1", type: "Keluar", qty: 1.5, ref: "PRD-2026-002", note: "Pemakaian produksi" },
    { id: "m5", date: d(6), productId: "p7", type: "Masuk", qty: 300, ref: "PB-2026-004", note: "Pembelian" },
  ],
  activities: [
    { id: "a1", date: d(0), kind: "Penjualan", text: "Penjualan PJ-2026-005 untuk Ibu Ratna Dewi dibuat" },
    { id: "a2", date: d(1), kind: "Produksi", text: "Produksi PRD-2026-002 (Meja Makan 6 Kursi) dimulai" },
    { id: "a3", date: d(3), kind: "Pembelian", text: "Pembelian PB-2026-004 dari UD Aksesori Prima diterima" },
    { id: "a4", date: d(4), kind: "Stok", text: "Stok Rak Buku Minimalis berada di bawah batas minimum" },
    { id: "a5", date: d(8), kind: "Produksi", text: "Produksi PRD-2026-001 (Lemari Pakaian 2 Pintu) dimulai" },
  ],
});

export const monthlyFinance = [
  { bulan: "Jul", biaya: 182, untung: 96 }, { bulan: "Agu", biaya: 195, untung: 110 }, { bulan: "Sep", biaya: 210, untung: 124 },
  { bulan: "Okt", biaya: 204, untung: 138 }, { bulan: "Nov", biaya: 226, untung: 151 }, { bulan: "Des", biaya: 238, untung: 169 },
]; // dalam juta rupiah

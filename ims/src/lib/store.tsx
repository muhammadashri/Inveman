"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { AppData, Product, Supplier, Purchase, Sale, ProductionOrder, Movement, Activity } from "./types";
import { seed } from "./data";
import { stockStatus, today, uid } from "./utils";

type Result = { ok: boolean; message: string };
interface Toast { id: string; text: string; tone: "ok" | "warn" | "err" }
interface Store {
  data: AppData; ready: boolean; toasts: Toast[]; lowStock: Product[];
  saveProduct: (p: Omit<Product, "id"> & { id?: string }) => Result;
  deleteProduct: (id: string) => Result;
  saveSupplier: (s: Omit<Supplier, "id"> & { id?: string }) => Result;
  deleteSupplier: (id: string) => Result;
  addPurchase: (p: Omit<Purchase, "id" | "no">) => Result;
  deletePurchase: (id: string) => Result;
  addSale: (s: Omit<Sale, "id" | "no">) => Result;
  deleteSale: (id: string) => Result;
  addProduction: (o: { productId: string; qty: number; startDate: string; estDate: string }) => Result;
  completeProduction: (id: string) => Result;
  deleteProduction: (id: string) => Result;
  bomFor: (productId: string, qty: number) => { material: Product; need: number }[];
  notify: (text: string, tone?: Toast["tone"]) => void;
  resetDemo: () => void;
}
const Ctx = createContext<Store | null>(null);
const KEY = "ims_data_v1";
const pad = (n: number) => String(n + 1).padStart(3, "0");
const year = () => new Date().getFullYear();

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => seed());
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    try { const s = localStorage.getItem(KEY); if (s) setData(JSON.parse(s)); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} }, [data, ready]);

  const notify = useCallback((text: string, tone: Toast["tone"] = "ok") => {
    const id = uid();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  const lowStock = useMemo(() => data.products.filter((p) => stockStatus(p.stock, p.minStock) !== "Aman"), [data.products]);

  // Menerapkan perubahan stok + pencatatan pergerakan + aktivitas dalam satu langkah konsisten.
  const apply = (d: AppData, changes: { productId: string; delta: number; ref: string; note: string }[], act?: Omit<Activity, "id" | "date">): AppData => {
    const products = d.products.map((p) => ({ ...p }));
    const movements: Movement[] = [];
    const warn: string[] = [];
    for (const c of changes) {
      const p = products.find((x) => x.id === c.productId);
      if (!p) continue;
      const before = stockStatus(p.stock, p.minStock);
      p.stock = Math.round((p.stock + c.delta) * 1000) / 1000;
      if (before === "Aman" && stockStatus(p.stock, p.minStock) !== "Aman") warn.push(p.name);
      movements.push({ id: uid(), date: today(), productId: p.id, type: c.delta >= 0 ? "Masuk" : "Keluar", qty: Math.abs(c.delta), ref: c.ref, note: c.note });
    }
    const activities = [...d.activities];
    if (act) activities.unshift({ id: uid(), date: today(), ...act });
    warn.forEach((n) => activities.unshift({ id: uid(), date: today(), kind: "Stok", text: `Stok ${n} mencapai batas minimum` }));
    if (warn.length) setTimeout(() => notify(`Stok menipis: ${warn.join(", ")}`, "warn"), 0);
    return { ...d, products, movements: [...movements, ...d.movements], activities: activities.slice(0, 30) };
  };

  const bomFor: Store["bomFor"] = (productId, qty) =>
    data.bom.filter((b) => b.productId === productId).flatMap((b) => {
      const material = data.products.find((p) => p.id === b.materialId);
      return material ? [{ material, need: Math.round(b.qty * qty * 1000) / 1000 }] : [];
    });

  const ok = (message: string): Result => { notify(message, "ok"); return { ok: true, message }; };
  const fail = (message: string): Result => { notify(message, "err"); return { ok: false, message }; };

  const saveProduct: Store["saveProduct"] = (p) => {
    if (data.products.some((x) => x.code === p.code && x.id !== p.id)) return fail("Kode barang sudah digunakan.");
    if (p.id) setData((d) => ({ ...d, products: d.products.map((x) => (x.id === p.id ? { ...x, ...p } as Product : x)) }));
    else setData((d) => ({ ...d, products: [{ ...p, id: uid() } as Product, ...d.products] }));
    return ok(p.id ? "Barang berhasil diperbarui." : "Barang berhasil ditambahkan.");
  };
  const deleteProduct: Store["deleteProduct"] = (id) => {
    const used = data.purchases.some((x) => x.productId === id) || data.sales.some((x) => x.productId === id) || data.production.some((x) => x.productId === id);
    if (used) return fail("Barang sudah dipakai pada transaksi dan tidak dapat dihapus.");
    setData((d) => ({ ...d, products: d.products.filter((x) => x.id !== id), bom: d.bom.filter((b) => b.productId !== id && b.materialId !== id) }));
    return ok("Barang berhasil dihapus.");
  };
  const saveSupplier: Store["saveSupplier"] = (s) => {
    if (data.suppliers.some((x) => x.code === s.code && x.id !== s.id)) return fail("Kode supplier sudah digunakan.");
    if (s.id) setData((d) => ({ ...d, suppliers: d.suppliers.map((x) => (x.id === s.id ? ({ ...x, ...s } as Supplier) : x)) }));
    else setData((d) => ({ ...d, suppliers: [{ ...s, id: uid() } as Supplier, ...d.suppliers] }));
    return ok(s.id ? "Supplier berhasil diperbarui." : "Supplier berhasil ditambahkan.");
  };
  const deleteSupplier: Store["deleteSupplier"] = (id) => {
    if (data.purchases.some((x) => x.supplierId === id)) return fail("Supplier memiliki transaksi pembelian dan tidak dapat dihapus.");
    setData((d) => ({ ...d, suppliers: d.suppliers.filter((x) => x.id !== id), products: d.products.map((p) => (p.supplierId === id ? { ...p, supplierId: undefined } : p)) }));
    return ok("Supplier berhasil dihapus.");
  };

  const addPurchase: Store["addPurchase"] = (p) => {
    const no = `PB-${year()}-${pad(data.purchases.length)}`;
    const prod = data.products.find((x) => x.id === p.productId);
    setData((d) => apply({ ...d, purchases: [{ ...p, id: uid(), no }, ...d.purchases] },
      [{ productId: p.productId, delta: p.qty, ref: no, note: "Pembelian" }], { kind: "Pembelian", text: `Pembelian ${no} (${prod?.name ?? "-"}) dicatat` }));
    return ok(`Pembelian ${no} tersimpan, stok bertambah ${p.qty}.`);
  };
  const deletePurchase: Store["deletePurchase"] = (id) => {
    const p = data.purchases.find((x) => x.id === id); if (!p) return fail("Data tidak ditemukan.");
    const prod = data.products.find((x) => x.id === p.productId);
    if (prod && prod.stock < p.qty) return fail("Stok saat ini lebih kecil dari kuantitas pembelian; transaksi tidak dapat dibatalkan.");
    setData((d) => apply({ ...d, purchases: d.purchases.filter((x) => x.id !== id) }, [{ productId: p.productId, delta: -p.qty, ref: p.no, note: "Pembatalan pembelian" }]));
    return ok("Pembelian dihapus dan stok dikembalikan.");
  };

  const addSale: Store["addSale"] = (s) => {
    const prod = data.products.find((x) => x.id === s.productId);
    if (!prod) return fail("Produk tidak ditemukan.");
    if (s.status !== "Batal" && prod.stock < s.qty) return fail(`Stok ${prod.name} tidak cukup (tersedia ${prod.stock}).`);
    const no = `PJ-${year()}-${pad(data.sales.length)}`;
    setData((d) => apply({ ...d, sales: [{ ...s, id: uid(), no }, ...d.sales] },
      s.status === "Batal" ? [] : [{ productId: s.productId, delta: -s.qty, ref: no, note: "Penjualan" }],
      { kind: "Penjualan", text: `Penjualan ${no} untuk ${s.customer} dibuat` }));
    return ok(`Penjualan ${no} tersimpan.`);
  };
  const deleteSale: Store["deleteSale"] = (id) => {
    const s = data.sales.find((x) => x.id === id); if (!s) return fail("Data tidak ditemukan.");
    setData((d) => apply({ ...d, sales: d.sales.filter((x) => x.id !== id) },
      s.status === "Batal" ? [] : [{ productId: s.productId, delta: s.qty, ref: s.no, note: "Pembatalan penjualan" }]));
    return ok("Penjualan dihapus dan stok dikembalikan.");
  };

  const addProduction: Store["addProduction"] = (o) => {
    const lines = bomFor(o.productId, o.qty);
    if (!lines.length) return fail("Produk ini belum memiliki Bill of Materials (BOM).");
    const short = lines.find((l) => l.material.stock < l.need);
    if (short) return fail(`Bahan baku ${short.material.name} kurang (butuh ${short.need}, tersedia ${short.material.stock}).`);
    const code = `PRD-${year()}-${pad(data.production.length)}`;
    const prod = data.products.find((x) => x.id === o.productId);
    setData((d) => apply({ ...d, production: [{ ...o, id: uid(), code, status: "Proses" }, ...d.production] },
      lines.map((l) => ({ productId: l.material.id, delta: -l.need, ref: code, note: "Pemakaian produksi" })),
      { kind: "Produksi", text: `Produksi ${code} (${prod?.name ?? "-"}) dimulai` }));
    return ok(`Perintah produksi ${code} dibuat, bahan baku dipotong.`);
  };
  const completeProduction: Store["completeProduction"] = (id) => {
    const o = data.production.find((x) => x.id === id); if (!o || o.status === "Selesai") return fail("Produksi sudah selesai.");
    const prod = data.products.find((x) => x.id === o.productId);
    setData((d) => apply({ ...d, production: d.production.map((x) => (x.id === id ? { ...x, status: "Selesai" as const } : x)) },
      [{ productId: o.productId, delta: o.qty, ref: o.code, note: "Hasil produksi" }], { kind: "Produksi", text: `Produksi ${o.code} selesai, ${o.qty} ${prod?.name ?? ""} masuk barang jadi` }));
    return ok(`Produksi ${o.code} selesai, barang jadi bertambah ${o.qty}.`);
  };
  const deleteProduction: Store["deleteProduction"] = (id) => {
    const o = data.production.find((x) => x.id === id); if (!o) return fail("Data tidak ditemukan.");
    if (o.status === "Selesai") return fail("Produksi yang sudah selesai tidak dapat dihapus.");
    const lines = bomFor(o.productId, o.qty);
    setData((d) => apply({ ...d, production: d.production.filter((x) => x.id !== id) },
      lines.map((l) => ({ productId: l.material.id, delta: l.need, ref: o.code, note: "Pembatalan produksi" }))));
    return ok("Produksi dibatalkan dan bahan baku dikembalikan.");
  };
  const resetDemo = () => { setData(seed()); notify("Data demo dikembalikan ke kondisi awal."); };

  return (
    <Ctx.Provider value={{ data, ready, toasts, lowStock, saveProduct, deleteProduct, saveSupplier, deleteSupplier, addPurchase, deletePurchase, addSale, deleteSale, addProduction, completeProduction, deleteProduction, bomFor, notify, resetDemo }}>
      {children}
    </Ctx.Provider>
  );
}
export const useStore = () => { const c = useContext(Ctx); if (!c) throw new Error("StoreProvider belum terpasang"); return c; };

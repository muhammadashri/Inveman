"use client";
import { useStore } from "@/lib/store";
import { Badge, stockTone } from "./ui";
import { CrudTable, type Column, type FieldDef } from "./crud";
import { num, rupiah, stockStatus } from "@/lib/utils";
import type { Product, ProductType } from "@/lib/types";

export function useProductMeta() {
  const { data } = useStore();
  const cat = (id: string) => data.categories.find((c) => c.id === id)?.name ?? "-";
  const sup = (id?: string) => data.suppliers.find((s) => s.id === id)?.name ?? "-";
  return { data, cat, sup };
}

export function ProductCrud({ type, columns, initialQuery }: { type?: ProductType; columns: "all" | "raw" | "finished"; initialQuery?: string }) {
  const { saveProduct, deleteProduct } = useStore();
  const { data, cat, sup } = useProductMeta();
  const rows = data.products.filter((p) => !type || p.type === type);
  const status = (p: Product) => stockStatus(p.stock, p.minStock);
  const badge = (p: Product) => <Badge tone={stockTone(status(p))}>{status(p)}</Badge>;
  const stock = (p: Product) => <>{num(p.stock)} {p.unit}</>;

  const cols: Record<string, Column<Product>[]> = {
    all: [
      { label: "Kode", render: (p) => <span className="font-mono text-xs">{p.code}</span> },
      { label: "Nama barang", render: (p) => <b className="font-medium">{p.name}</b> },
      { label: "Kategori", render: (p) => cat(p.categoryId) },
      { label: "Satuan", render: (p) => p.unit },
      { label: "Harga", right: true, render: (p) => rupiah(p.price) },
      { label: "Stok", right: true, render: stock },
      { label: "Stok min.", right: true, render: (p) => num(p.minStock) },
      { label: "Status", render: badge },
    ],
    raw: [
      { label: "Kode", render: (p) => <span className="font-mono text-xs">{p.code}</span> },
      { label: "Bahan baku", render: (p) => <b className="font-medium">{p.name}</b> },
      { label: "Persediaan", right: true, render: stock },
      { label: "Supplier", render: (p) => sup(p.supplierId) },
      { label: "Harga/unit", right: true, render: (p) => rupiah(p.price) },
      { label: "Batas min.", right: true, render: (p) => `${num(p.minStock)} ${p.unit}` },
      { label: "Status", render: badge },
    ],
    finished: [
      { label: "Kode", render: (p) => <span className="font-mono text-xs">{p.code}</span> },
      { label: "Produk", render: (p) => <b className="font-medium">{p.name}</b> },
      { label: "Stok", right: true, render: stock },
      { label: "HPP", right: true, render: (p) => rupiah(p.cost) },
      { label: "Harga jual", right: true, render: (p) => rupiah(p.price) },
      { label: "Lokasi", render: (p) => p.location || "-" },
      { label: "Status", render: badge },
    ],
  };

  const fields: FieldDef[] = [
    { key: "code", label: "Kode barang", required: true },
    { key: "name", label: "Nama barang", required: true },
    ...(!type ? [{ key: "type", label: "Jenis", type: "select" as const, required: true, options: [{ value: "bahan_baku", label: "Bahan baku" }, { value: "barang_jadi", label: "Barang jadi" }] }] : []),
    { key: "categoryId", label: "Kategori", type: "select", required: true, options: data.categories.map((c) => ({ value: c.id, label: c.name })) },
    { key: "unit", label: "Satuan", required: true, hint: "Contoh: unit, kg, lembar" },
    { key: "price", label: type === "barang_jadi" ? "Harga jual (Rp)" : "Harga (Rp)", type: "number", required: true, min: 0 },
    ...(type !== "bahan_baku" ? [{ key: "cost", label: "Harga pokok produksi (Rp)", type: "number" as const, min: 0 }] : []),
    { key: "stock", label: "Jumlah stok", type: "number", required: true, min: 0 },
    { key: "minStock", label: "Stok minimum", type: "number", required: true, min: 0 },
    ...(type !== "barang_jadi" ? [{ key: "supplierId", label: "Supplier", type: "select" as const, options: data.suppliers.map((s) => ({ value: s.id, label: s.name })) }] : []),
    ...(type !== "bahan_baku" ? [{ key: "location", label: "Lokasi penyimpanan" }] : []),
  ];

  return (
    <CrudTable<Product>
      initialQuery={initialQuery} rows={rows} columns={cols[columns]} formTitle="barang" addLabel="Tambah barang"
      searchText={(p) => `${p.code} ${p.name} ${cat(p.categoryId)}`}
      filter={{ label: "Semua kategori", options: data.categories.map((c) => ({ value: c.id, label: c.name })), match: (p, v) => p.categoryId === v }}
      fields={fields}
      initial={(p) => p ? { code: p.code, name: p.name, type: p.type, categoryId: p.categoryId, unit: p.unit, price: String(p.price), cost: String(p.cost), stock: String(p.stock), minStock: String(p.minStock), supplierId: p.supplierId ?? "", location: p.location ?? "" }
        : { type: type ?? "", cost: "0", location: "" }}
      onSubmit={(v, row) => saveProduct({
        id: row?.id, code: v.code.trim(), name: v.name.trim(), type: (type ?? v.type) as ProductType, categoryId: v.categoryId, unit: v.unit.trim(),
        price: Number(v.price), cost: Number(v.cost || 0), stock: Number(v.stock), minStock: Number(v.minStock), supplierId: v.supplierId || undefined, location: v.location || undefined,
      })}
      onDelete={(p) => deleteProduct(p.id)}
      deleteText={(p) => `Hapus "${p.name}"? Data barang dan BOM terkait akan hilang.`}
    />
  );
}

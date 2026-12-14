"use client";
import { Badge, PageHeader } from "@/components/ui";
import { CrudTable } from "@/components/crud";
import { useStore } from "@/lib/store";
import { fmtDate, num, rupiah, today } from "@/lib/utils";
import type { PayStatus, Purchase } from "@/lib/types";

export default function Page() {
  const { data, addPurchase, deletePurchase } = useStore();
  const sup = (id: string) => data.suppliers.find((s) => s.id === id)?.name ?? "-";
  const prod = (id: string) => data.products.find((p) => p.id === id);
  const raws = data.products.filter((p) => p.type === "bahan_baku");
  return (
    <>
      <PageHeader title="Pembelian" desc="Pencatatan pembelian bahan baku. Stok bertambah otomatis saat transaksi disimpan." />
      <CrudTable<Purchase> rows={data.purchases} searchText={(r) => `${r.no} ${sup(r.supplierId)} ${prod(r.productId)?.name}`}
        formTitle="pembelian" addLabel="Catat pembelian" canEdit={false}
        filter={{ label: "Semua status", options: [{ value: "Lunas", label: "Lunas" }, { value: "Belum Lunas", label: "Belum Lunas" }], match: (r, v) => r.status === v }}
        columns={[
          { label: "No. transaksi", render: (r) => <span className="font-mono text-xs">{r.no}</span> },
          { label: "Tanggal", render: (r) => fmtDate(r.date) },
          { label: "Supplier", render: (r) => sup(r.supplierId) },
          { label: "Barang", render: (r) => prod(r.productId)?.name },
          { label: "Kuantitas", right: true, render: (r) => `${num(r.qty)} ${prod(r.productId)?.unit ?? ""}` },
          { label: "Harga", right: true, render: (r) => rupiah(r.price) },
          { label: "Total", right: true, render: (r) => <b>{rupiah(r.qty * r.price)}</b> },
          { label: "Pembayaran", render: (r) => <Badge tone={r.status === "Lunas" ? "green" : "amber"}>{r.status}</Badge> },
        ]}
        fields={[
          { key: "date", label: "Tanggal pembelian", type: "date", required: true },
          { key: "supplierId", label: "Supplier", type: "select", required: true, options: data.suppliers.map((s) => ({ value: s.id, label: s.name })) },
          { key: "productId", label: "Bahan baku", type: "select", required: true, options: raws.map((p) => ({ value: p.id, label: p.name })) },
          { key: "qty", label: "Kuantitas", type: "number", required: true, min: 0.001 },
          { key: "price", label: "Harga pembelian (Rp)", type: "number", required: true, min: 0 },
          { key: "status", label: "Status pembayaran", type: "select", required: true, options: [{ value: "Lunas", label: "Lunas" }, { value: "Belum Lunas", label: "Belum Lunas" }] },
        ]}
        initial={() => ({ date: today(), status: "Lunas" })}
        onSubmit={(v) => addPurchase({ date: v.date, supplierId: v.supplierId, productId: v.productId, qty: Number(v.qty), price: Number(v.price), status: v.status as PayStatus })}
        formExtra={(v) => { const t = Number(v.qty) * Number(v.price); return Number.isFinite(t) && t > 0 ? <p className="mt-4 text-sm text-slate-600">Total pembelian: <b>{rupiah(t)}</b></p> : null; }}
        onDelete={(r) => deletePurchase(r.id)}
        deleteText={(r) => `Hapus pembelian ${r.no}? Stok bahan baku akan dikurangi kembali.`} />
    </>
  );
}

"use client";
import { Badge, PageHeader } from "@/components/ui";
import { CrudTable } from "@/components/crud";
import { useStore } from "@/lib/store";
import { fmtDate, num, rupiah, today } from "@/lib/utils";
import type { Sale, SaleStatus } from "@/lib/types";

export default function Page() {
  const { data, addSale, deleteSale } = useStore();
  const prod = (id: string) => data.products.find((p) => p.id === id);
  const fins = data.products.filter((p) => p.type === "barang_jadi");
  const opts = ["Selesai", "Diproses", "Batal"];
  return (
    <>
      <PageHeader title="Penjualan" desc="Transaksi penjualan barang jadi. Stok berkurang otomatis saat transaksi disimpan." />
      <CrudTable<Sale> rows={data.sales} searchText={(r) => `${r.no} ${r.customer} ${prod(r.productId)?.name}`}
        formTitle="penjualan" addLabel="Catat penjualan" canEdit={false}
        filter={{ label: "Semua status", options: opts.map((o) => ({ value: o, label: o })), match: (r, v) => r.status === v }}
        columns={[
          { label: "No. transaksi", render: (r) => <span className="font-mono text-xs">{r.no}</span> },
          { label: "Tanggal", render: (r) => fmtDate(r.date) },
          { label: "Pelanggan", render: (r) => r.customer },
          { label: "Produk", render: (r) => prod(r.productId)?.name },
          { label: "Kuantitas", right: true, render: (r) => num(r.qty) },
          { label: "Harga jual", right: true, render: (r) => rupiah(r.price) },
          { label: "Total", right: true, render: (r) => <b>{rupiah(r.qty * r.price)}</b> },
          { label: "Status", render: (r) => <Badge tone={r.status === "Selesai" ? "green" : r.status === "Diproses" ? "blue" : "red"}>{r.status}</Badge> },
        ]}
        fields={[
          { key: "date", label: "Tanggal penjualan", type: "date", required: true },
          { key: "customer", label: "Nama pelanggan", required: true },
          { key: "productId", label: "Produk", type: "select", required: true, options: fins.map((p) => ({ value: p.id, label: `${p.name} (stok ${p.stock})` })) },
          { key: "qty", label: "Kuantitas", type: "number", required: true, min: 1 },
          { key: "price", label: "Harga jual (Rp)", type: "number", required: true, min: 0, hint: "Terisi otomatis dari harga produk, dapat diubah." },
          { key: "status", label: "Status transaksi", type: "select", required: true, options: opts.map((o) => ({ value: o, label: o })) },
        ]}
        initial={() => ({ date: today(), status: "Selesai" })}
        onSubmit={(v) => addSale({ date: v.date, customer: v.customer.trim(), productId: v.productId, qty: Number(v.qty), price: Number(v.price || prod(v.productId)?.price || 0), status: v.status as SaleStatus })}
        formExtra={(v) => { const t = Number(v.qty) * Number(v.price || prod(v.productId)?.price || 0); return Number.isFinite(t) && t > 0 ? <p className="mt-4 text-sm text-slate-600">Total penjualan: <b>{rupiah(t)}</b></p> : null; }}
        onDelete={(r) => deleteSale(r.id)}
        deleteText={(r) => `Hapus penjualan ${r.no}? Stok barang jadi akan dikembalikan.`} />
    </>
  );
}

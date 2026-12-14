"use client";
import { CheckCircle2 } from "lucide-react";
import { Badge, Button, PageHeader } from "@/components/ui";
import { CrudTable } from "@/components/crud";
import { useStore } from "@/lib/store";
import { fmtDate, num, today } from "@/lib/utils";
import type { ProductionOrder } from "@/lib/types";

export default function Page() {
  const { data, addProduction, completeProduction, deleteProduction, bomFor, notify } = useStore();
  const name = (id: string) => data.products.find((p) => p.id === id)?.name ?? "-";
  const fins = data.products.filter((p) => p.type === "barang_jadi");
  const plus7 = () => { const d = new Date(); d.setDate(d.getDate() + 7); return d.toISOString().slice(0, 10); };
  return (
    <>
      <PageHeader title="Produksi" desc="Buat perintah produksi. Bahan baku dipotong sesuai BOM, lalu masuk WIP dan menjadi barang jadi saat selesai." />
      <CrudTable<ProductionOrder> rows={data.production} searchText={(o) => `${o.code} ${name(o.productId)}`} formTitle="perintah produksi" addLabel="Buat perintah produksi" canEdit={false}
        filter={{ label: "Semua status", options: [{ value: "Proses", label: "Proses" }, { value: "Selesai", label: "Selesai" }], match: (o, v) => o.status === v }}
        columns={[
          { label: "Kode produksi", render: (o) => <span className="font-mono text-xs">{o.code}</span> },
          { label: "Produk", render: (o) => <b className="font-medium">{name(o.productId)}</b> },
          { label: "Jumlah", right: true, render: (o) => num(o.qty) },
          { label: "Mulai", render: (o) => fmtDate(o.startDate) },
          { label: "Estimasi selesai", render: (o) => fmtDate(o.estDate) },
          { label: "Status", render: (o) => <Badge tone={o.status === "Selesai" ? "green" : "blue"}>{o.status}</Badge> },
        ]}
        rowActions={(o) => o.status === "Proses" ? <Button size="sm" variant="outline" onClick={() => completeProduction(o.id)}><CheckCircle2 size={14} />Selesaikan</Button> : null}
        canDelete={(o) => o.status === "Proses"}
        fields={[
          { key: "productId", label: "Produk yang dibuat", type: "select", required: true, options: fins.map((p) => ({ value: p.id, label: p.name })) },
          { key: "qty", label: "Jumlah produksi", type: "number", required: true, min: 1 },
          { key: "startDate", label: "Tanggal mulai", type: "date", required: true },
          { key: "estDate", label: "Estimasi selesai", type: "date", required: true },
        ]}
        initial={() => ({ startDate: today(), estDate: plus7() })}
        onSubmit={(v) => {
          if (v.estDate < v.startDate) { notify("Estimasi selesai tidak boleh sebelum tanggal mulai.", "err"); return { ok: false }; }
          return addProduction({ productId: v.productId, qty: Number(v.qty), startDate: v.startDate, estDate: v.estDate });
        }}
        formExtra={(v) => {
          const qty = Number(v.qty); if (!v.productId || !(qty > 0)) return null;
          const lines = bomFor(v.productId, qty);
          return (
            <div className="mt-5 rounded-lg bg-slate-50 p-4">
              <div className="mb-2 text-sm font-semibold text-navy-900">Kebutuhan bahan baku (BOM)</div>
              {!lines.length && <p className="text-sm text-red-600">Produk ini belum memiliki BOM.</p>}
              {lines.map((l) => (
                <div key={l.material.id} className="flex justify-between py-1 text-sm">
                  <span>{l.material.name}</span>
                  <span className={l.material.stock < l.need ? "font-medium text-red-600" : "text-slate-600"}>butuh {num(l.need)} / tersedia {num(l.material.stock)} {l.material.unit}</span>
                </div>
              ))}
            </div>
          );
        }}
        onDelete={(o) => deleteProduction(o.id)} deleteText={(o) => `Batalkan produksi ${o.code}? Bahan baku akan dikembalikan.`} />
    </>
  );
}

"use client";
import { Badge, Card, CardHeader, PageHeader } from "@/components/ui";
import { ProductCrud, useProductMeta } from "@/components/product-crud";
import { fmtDate, num } from "@/lib/utils";

export default function Page() {
  const { data } = useProductMeta();
  const rawIds = new Set(data.products.filter((p) => p.type === "bahan_baku").map((p) => p.id));
  const moves = data.movements.filter((m) => rawIds.has(m.productId)).slice(0, 12);
  return (
    <>
      <PageHeader title="Persediaan Bahan Baku" desc="Stok bahan baku, supplier, dan riwayat keluar masuk." />
      <ProductCrud type="bahan_baku" columns="raw" />
      <Card className="mt-6">
        <CardHeader title="Riwayat keluar masuk bahan baku" />
        <div className="overflow-x-auto p-2">
          <table className="w-full min-w-[600px] text-sm">
            <thead><tr className="text-left text-slate-500"><th className="px-3 py-2">Tanggal</th><th className="px-3 py-2">Bahan baku</th><th className="px-3 py-2">Jenis</th><th className="px-3 py-2 text-right">Jumlah</th><th className="px-3 py-2">Referensi</th><th className="px-3 py-2">Keterangan</th></tr></thead>
            <tbody>
              {moves.map((m) => {
                const p = data.products.find((x) => x.id === m.productId);
                return (<tr key={m.id} className="border-t border-slate-50"><td className="px-3 py-2">{fmtDate(m.date)}</td><td className="px-3 py-2">{p?.name}</td>
                  <td className="px-3 py-2"><Badge tone={m.type === "Masuk" ? "green" : "amber"}>{m.type}</Badge></td><td className="px-3 py-2 text-right tabular-nums">{num(m.qty)} {p?.unit}</td>
                  <td className="px-3 py-2 font-mono text-xs">{m.ref}</td><td className="px-3 py-2">{m.note}</td></tr>);
              })}
              {!moves.length && <tr><td colSpan={6} className="px-3 py-8 text-center text-slate-400">Belum ada pergerakan bahan baku.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

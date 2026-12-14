"use client";
import { useMemo, useState } from "react";
import { FileSpreadsheet, FileText } from "lucide-react";
import { Button, Card, Input, PageHeader, Select } from "@/components/ui";
import { useStore } from "@/lib/store";
import { exportExcel, exportPdf } from "@/lib/export";
import { fmtDate, num, rupiah, stockStatus } from "@/lib/utils";

type Cell = string | number;
const REPORTS = ["Laporan stok barang", "Laporan pembelian", "Laporan penjualan", "Laporan pemakaian bahan baku", "Laporan hasil produksi", "Laporan persediaan akhir", "Laporan nilai persediaan"];

export default function Page() {
  const { data } = useStore();
  const [type, setType] = useState(REPORTS[0]);
  const first = new Date(); first.setDate(first.getDate() - 90);
  const [from, setFrom] = useState(first.toISOString().slice(0, 10)); const [to, setTo] = useState(new Date().toISOString().slice(0, 10));
  const inRange = (d: string) => d >= from && d <= to;
  const P = (id: string) => data.products.find((p) => p.id === id);

  const rep = useMemo((): { head: string[]; rows: Cell[][]; period: boolean } => {
    switch (type) {
      case REPORTS[1]: return { period: true, head: ["No.", "Tanggal", "Supplier", "Barang", "Qty", "Harga", "Total", "Status"],
        rows: data.purchases.filter((r) => inRange(r.date)).map((r) => [r.no, fmtDate(r.date), data.suppliers.find((s) => s.id === r.supplierId)?.name ?? "-", P(r.productId)?.name ?? "-", r.qty, rupiah(r.price), rupiah(r.qty * r.price), r.status]) };
      case REPORTS[2]: return { period: true, head: ["No.", "Tanggal", "Pelanggan", "Produk", "Qty", "Harga", "Total", "Status"],
        rows: data.sales.filter((r) => inRange(r.date)).map((r) => [r.no, fmtDate(r.date), r.customer, P(r.productId)?.name ?? "-", r.qty, rupiah(r.price), rupiah(r.qty * r.price), r.status]) };
      case REPORTS[3]: return { period: true, head: ["Tanggal", "Bahan baku", "Jumlah", "Satuan", "Referensi produksi"],
        rows: data.movements.filter((m) => m.type === "Keluar" && m.note === "Pemakaian produksi" && inRange(m.date)).map((m) => [fmtDate(m.date), P(m.productId)?.name ?? "-", m.qty, P(m.productId)?.unit ?? "", m.ref]) };
      case REPORTS[4]: return { period: true, head: ["Kode", "Produk", "Jumlah", "Mulai", "Estimasi selesai", "Status"],
        rows: data.production.filter((o) => inRange(o.startDate)).map((o) => [o.code, P(o.productId)?.name ?? "-", o.qty, fmtDate(o.startDate), fmtDate(o.estDate), o.status]) };
      case REPORTS[5]: return { period: false, head: ["Kode", "Barang", "Jenis", "Stok akhir", "Satuan"],
        rows: data.products.map((p) => [p.code, p.name, p.type === "bahan_baku" ? "Bahan baku" : "Barang jadi", p.stock, p.unit]) };
      case REPORTS[6]: return { period: false, head: ["Kode", "Barang", "Stok", "Nilai per unit", "Nilai persediaan"],
        rows: [...data.products.map((p) => [p.code, p.name, p.stock, rupiah(p.type === "bahan_baku" ? p.price : p.cost), rupiah(p.stock * (p.type === "bahan_baku" ? p.price : p.cost))] as Cell[]),
          ["", "TOTAL", "", "", rupiah(data.products.reduce((t, p) => t + p.stock * (p.type === "bahan_baku" ? p.price : p.cost), 0))]] };
      default: return { period: false, head: ["Kode", "Barang", "Stok", "Min.", "Status"],
        rows: data.products.map((p) => [p.code, p.name, `${num(p.stock)} ${p.unit}`, p.minStock, stockStatus(p.stock, p.minStock)]) };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, from, to, data]);

  return (
    <>
      <PageHeader title="Laporan" desc="Pilih jenis laporan dan periode, lalu ekspor ke Excel atau PDF." />
      <Card className="mb-4 flex flex-wrap items-end gap-3 p-4">
        <label className="text-sm"><span className="mb-1 block font-medium">Jenis laporan</span><Select value={type} onChange={(e) => setType(e.target.value)} className="min-w-[240px]">{REPORTS.map((r) => <option key={r}>{r}</option>)}</Select></label>
        {rep.period ? (<>
          <label className="text-sm"><span className="mb-1 block font-medium">Dari</span><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
          <label className="text-sm"><span className="mb-1 block font-medium">Sampai</span><Input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        </>) : <span className="pb-2 text-sm text-slate-500">Posisi saat ini (tanpa filter periode)</span>}
        <div className="ml-auto flex gap-2">
          <Button variant="outline" onClick={() => exportExcel(type, rep.head, rep.rows)}><FileSpreadsheet size={16} />Excel</Button>
          <Button variant="outline" onClick={() => exportPdf(type, rep.head, rep.rows)}><FileText size={16} />PDF</Button>
        </div>
      </Card>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="border-b border-slate-100 bg-slate-50 text-left text-slate-500">{rep.head.map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {rep.rows.map((r, i) => <tr key={i} className="border-b border-slate-50">{r.map((c, j) => <td key={j} className="px-4 py-3">{c}</td>)}</tr>)}
              {!rep.rows.length && <tr><td colSpan={rep.head.length} className="px-4 py-12 text-center text-slate-400">Tidak ada data pada periode ini.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

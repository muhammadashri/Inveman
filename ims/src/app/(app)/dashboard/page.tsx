"use client";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, Package, ShoppingBag, Warehouse } from "lucide-react";
import { Badge, Card, CardHeader, PageHeader } from "@/components/ui";
import { useStore } from "@/lib/store";
import { monthlyFinance } from "@/lib/data";
import { fmtDate, num, rupiah } from "@/lib/utils";

const COLORS = ["#0b2557", "#2563eb", "#93c5fd"];
const kindTone = { Pembelian: "blue", Penjualan: "green", Produksi: "gray", Stok: "amber" } as const;

export default function Page() {
  const { data, lowStock } = useStore();
  const wipValue = data.production.filter((o) => o.status === "Proses").reduce((t, o) => t + o.qty * (data.products.find((p) => p.id === o.productId)?.cost ?? 0), 0);
  const raw = data.products.filter((p) => p.type === "bahan_baku").reduce((t, p) => t + p.stock * p.price, 0);
  const fin = data.products.filter((p) => p.type === "barang_jadi").reduce((t, p) => t + p.stock * p.cost, 0);
  const pie = [{ name: "Bahan baku", value: raw }, { name: "Barang dalam proses", value: wipValue }, { name: "Barang jadi", value: fin }];
  const totalStock = data.products.reduce((t, p) => t + p.stock, 0);

  const sold = new Map<string, number>();
  data.sales.filter((s) => s.status !== "Batal").forEach((s) => sold.set(s.productId, (sold.get(s.productId) ?? 0) + s.qty));
  const top = data.products.filter((p) => p.type === "barang_jadi")
    .map((p) => ({ name: p.name, qty: sold.get(p.id) ?? 0 })).sort((a, b) => b.qty - a.qty).slice(0, 10);

  const cards = [
    { label: "Total Produk", value: num(data.products.length), icon: Package, tone: "bg-blue-50 text-blue-600" },
    { label: "Total Pesanan", value: num(data.sales.length), icon: ShoppingBag, tone: "bg-indigo-50 text-indigo-600" },
    { label: "Total Stok", value: num(Math.round(totalStock)), icon: Warehouse, tone: "bg-emerald-50 text-emerald-600" },
    { label: "Stok Menipis", value: num(lowStock.length), icon: AlertTriangle, tone: "bg-amber-50 text-amber-600" },
  ];
  return (
    <>
      <PageHeader title="Dashboard" desc="Ringkasan persediaan dan aktivitas perusahaan." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <Card key={label} className="flex items-center gap-4 p-5">
            <div className={`grid h-12 w-12 place-items-center rounded-xl ${tone}`}><Icon size={22} /></div>
            <div><div className="text-sm text-slate-500">{label}</div><div className="text-2xl font-bold text-navy-900">{value}</div></div>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader title="Nilai Persediaan" />
          <div className="h-64 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart><Pie data={pie} dataKey="value" innerRadius={55} outerRadius={85} paddingAngle={2}>{pie.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}</Pie>
                <Tooltip formatter={(v: number) => rupiah(v)} /><Legend /></PieChart>
            </ResponsiveContainer>
          </div>
          <div className="px-5 pb-5 text-sm text-slate-500">Total nilai: <b className="text-navy-900">{rupiah(raw + wipValue + fin)}</b></div>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader title="Pengeluaran dan Keuntungan (6 bulan, juta Rp)" />
          <div className="h-72 p-2 pr-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyFinance}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="bulan" /><YAxis />
                <Tooltip formatter={(v: number) => `Rp${v} jt`} /><Legend />
                <Line type="monotone" dataKey="biaya" name="Pengeluaran" stroke="#0b2557" strokeWidth={2.5} />
                <Line type="monotone" dataKey="untung" name="Keuntungan" stroke="#2563eb" strokeWidth={2.5} /></LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="10 Produk Terlaris" />
          <div className="h-80 p-2 pr-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={top} layout="vertical" margin={{ left: 10 }}><CartesianGrid horizontal={false} stroke="#e2e8f0" /><XAxis type="number" />
                <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 11 }} /><Tooltip formatter={(v: number) => `${v} unit`} />
                <Bar dataKey="qty" name="Terjual" fill="#2563eb" radius={[0, 6, 6, 0]} /></BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title="Aktivitas Terbaru" />
          <ul className="divide-y divide-slate-100 p-3">
            {data.activities.slice(0, 8).map((a) => (
              <li key={a.id} className="flex items-start gap-3 px-2 py-3 text-sm">
                <Badge tone={kindTone[a.kind]}>{a.kind}</Badge>
                <span className="flex-1">{a.text}</span><span className="shrink-0 text-xs text-slate-400">{fmtDate(a.date)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

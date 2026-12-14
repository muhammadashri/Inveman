"use client";
import Link from "next/link";
import { Badge, PageHeader } from "@/components/ui";
import { CrudTable } from "@/components/crud";
import { useStore } from "@/lib/store";
import { fmtDate, num } from "@/lib/utils";
import type { ProductionOrder } from "@/lib/types";

export default function Page() {
  const { data } = useStore();
  const rows = data.production.filter((o) => o.status === "Proses");
  const name = (id: string) => data.products.find((p) => p.id === id)?.name ?? "-";
  const late = (o: ProductionOrder) => new Date(o.estDate) < new Date(new Date().toDateString());
  return (
    <>
      <PageHeader title="Persediaan Barang Dalam Proses (WIP)" desc="Barang yang sedang diproduksi. Selesaikan produksi di halaman Produksi."
        action={<Link href="/produksi" className="text-sm font-medium text-brand hover:underline">Buka halaman Produksi</Link>} />
      <CrudTable<ProductionOrder> rows={rows} searchText={(o) => `${o.code} ${name(o.productId)}`} empty="Tidak ada barang dalam proses."
        columns={[
          { label: "Kode produksi", render: (o) => <span className="font-mono text-xs">{o.code}</span> },
          { label: "Nama produk", render: (o) => <b className="font-medium">{name(o.productId)}</b> },
          { label: "Unit diproses", right: true, render: (o) => num(o.qty) },
          { label: "Mulai produksi", render: (o) => fmtDate(o.startDate) },
          { label: "Status", render: (o) => <Badge tone={late(o) ? "red" : "blue"}>{late(o) ? "Terlambat" : "Dalam proses"}</Badge> },
          { label: "Estimasi selesai", render: (o) => fmtDate(o.estDate) },
        ]} />
    </>
  );
}

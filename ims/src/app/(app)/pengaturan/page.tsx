"use client";
import { useState } from "react";
import { Button, Card, CardHeader, Confirm, PageHeader } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { useStore } from "@/lib/store";

export default function Page() {
  const { user, demo } = useAuth();
  const { resetDemo, data } = useStore();
  const [ask, setAsk] = useState(false);
  return (
    <>
      <PageHeader title="Pengaturan" desc="Profil, koneksi database, dan data demo." />
      <div className="grid max-w-3xl gap-6">
        <Card><CardHeader title="Profil pengguna" /><dl className="grid gap-3 p-5 text-sm sm:grid-cols-2">
          <div><dt className="text-slate-500">Nama</dt><dd className="font-medium">{user?.name}</dd></div><div><dt className="text-slate-500">Email</dt><dd className="font-medium">{user?.email}</dd></div></dl></Card>
        <Card><CardHeader title="Koneksi database" /><div className="space-y-1 p-5 text-sm">
          <p>Status: <b className={demo ? "text-amber-600" : "text-emerald-600"}>{demo ? "Mode demo (data disimpan di browser)" : "Supabase terhubung (autentikasi)"}</b></p>
          <p className="text-slate-500">Atur NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di environment variables, lalu jalankan supabase/schema.sql.</p></div></Card>
        <Card><CardHeader title="Data demo" /><div className="flex flex-wrap items-center justify-between gap-3 p-5 text-sm">
          <span className="text-slate-500">{data.products.length} barang, {data.sales.length} penjualan, {data.purchases.length} pembelian.</span>
          <Button variant="danger" onClick={() => setAsk(true)}>Reset data demo</Button></div></Card>
      </div>
      {ask && <Confirm text="Semua perubahan akan hilang dan data kembali ke contoh awal. Lanjutkan?" onNo={() => setAsk(false)} onYes={() => { resetDemo(); setAsk(false); }} />}
    </>
  );
}

"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ClipboardList } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button, Input } from "@/components/ui";

export default function LoginPage() {
  const { user, login, demo } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { if (user) router.replace("/dashboard"); }, [user, router]);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !pw) return setErr("Email dan kata sandi wajib diisi.");
    setBusy(true); const m = await login(email.trim(), pw); setBusy(false);
    if (m) setErr(m); else router.replace("/dashboard");
  };
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-navy-900 p-12 text-white lg:flex">
        <div className="flex items-center gap-3 font-bold"><span className="grid h-11 w-11 place-items-center rounded-xl bg-brand"><ClipboardList /></span>INVENTORY MANAGEMENT SYSTEM</div>
        <div><h2 className="max-w-md text-3xl font-bold leading-tight">Persediaan bahan baku, produksi, dan barang jadi dalam satu tempat.</h2>
          <p className="mt-3 max-w-md text-blue-200">Pantau stok, catat transaksi, dan lihat laporan nilai persediaan secara langsung.</p></div>
        <div className="text-sm text-blue-300">Untuk perusahaan manufaktur</div>
      </div>
      <div className="grid place-items-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm space-y-4">
          <h1 className="text-2xl font-bold text-navy-900">Masuk</h1>
          {demo && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">Mode demo aktif. Masukkan email dan kata sandi apa saja untuk melanjutkan.</p>}
          <label className="block text-sm"><span className="mb-1 block font-medium">Email</span><Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@perusahaan.co.id" /></label>
          <label className="block text-sm"><span className="mb-1 block font-medium">Kata sandi</span><Input type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
          {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
          <Button type="submit" className="w-full" disabled={busy}>{busy ? "Memproses..." : "Masuk"}</Button>
        </form>
      </div>
    </div>
  );
}

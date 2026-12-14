"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AlertTriangle, Bell, Boxes, ClipboardList, Factory, FileBarChart, Hammer, LayoutDashboard, LogOut, Menu, PackageCheck, Package, Search, Settings, ShoppingCart, Truck, Wallet, X } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/data-barang", label: "Data Barang", icon: Package },
  { href: "/bahan-baku", label: "Persediaan Bahan Baku", icon: Boxes },
  { href: "/wip", label: "Persediaan Barang Dalam Proses (WIP)", icon: Hammer },
  { href: "/barang-jadi", label: "Persediaan Barang Jadi", icon: PackageCheck },
  { href: "/pembelian", label: "Pembelian", icon: ShoppingCart },
  { href: "/produksi", label: "Produksi", icon: Factory },
  { href: "/penjualan", label: "Penjualan", icon: Wallet },
  { href: "/supplier", label: "Supplier", icon: Truck },
  { href: "/laporan", label: "Laporan", icon: FileBarChart },
  { href: "/pengaturan", label: "Pengaturan", icon: Settings },
];

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <div className="flex h-full flex-col bg-navy-900 text-blue-100">
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-white"><ClipboardList size={22} /></div>
        <div className="text-sm font-bold leading-tight text-white">INVENTORY<br />MANAGEMENT SYSTEM</div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = path === href;
          return (
            <Link key={href} href={href} onClick={onNavigate} aria-current={active ? "page" : undefined}
              className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors", active ? "bg-brand text-white shadow" : "hover:bg-navy-800")}>
              <Icon size={18} className="shrink-0" /><span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function Topbar({ onMenu }: { onMenu: () => void }) {
  const { user, logout, demo } = useAuth();
  const { lowStock } = useStore();
  const router = useRouter();
  const [bell, setBell] = useState(false); const [prof, setProf] = useState(false); const [q, setQ] = useState("");
  const date = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const hour = new Date().getHours();
  const greet = hour < 11 ? "Selamat pagi" : hour < 15 ? "Selamat siang" : hour < 18 ? "Selamat sore" : "Selamat malam";
  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:px-8">
      <button className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" onClick={onMenu} aria-label="Buka menu"><Menu size={20} /></button>
      <div className="mr-auto min-w-0">
        <div className="truncate font-semibold text-navy-900">{greet}, {user?.name} 👋</div>
        <div className="truncate text-xs text-slate-500">{date}</div>
      </div>
      <form className="relative order-last w-full sm:order-none sm:w-64" onSubmit={(e) => { e.preventDefault(); router.push(`/data-barang?q=${encodeURIComponent(q)}`); }}>
        <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari barang" placeholder="Cari barang..." className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm focus:border-brand focus:outline-none" />
      </form>
      <div className="relative">
        <button onClick={() => { setBell(!bell); setProf(false); }} aria-label="Notifikasi" className="relative rounded-lg p-2 hover:bg-slate-100">
          <Bell size={20} />{lowStock.length > 0 && <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{lowStock.length}</span>}
        </button>
        {bell && (
          <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl bg-white p-2 shadow-xl ring-1 ring-slate-100">
            <div className="px-3 py-2 text-sm font-semibold text-navy-900">Peringatan stok</div>
            {lowStock.length === 0 && <div className="px-3 py-4 text-sm text-slate-500">Semua stok dalam kondisi aman.</div>}
            <div className="max-h-72 overflow-y-auto">
              {lowStock.map((p) => (
                <Link key={p.id} href={p.type === "bahan_baku" ? "/bahan-baku" : "/barang-jadi"} onClick={() => setBell(false)} className="flex items-start gap-2 rounded-lg px-3 py-2 hover:bg-slate-50">
                  <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-500" />
                  <span className="text-sm"><b>{p.name}</b><br /><span className="text-slate-500">Stok {p.stock} {p.unit} (min. {p.minStock})</span></span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="relative">
        <button onClick={() => { setProf(!prof); setBell(false); }} className="flex items-center gap-2 rounded-lg p-1 hover:bg-slate-100" aria-label="Profil">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-navy-800 text-sm font-bold uppercase text-white">{user?.name.slice(0, 1)}</span>
        </button>
        {prof && (
          <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white p-2 shadow-xl ring-1 ring-slate-100">
            <div className="px-3 py-2"><div className="truncate text-sm font-semibold">{user?.name}</div><div className="truncate text-xs text-slate-500">{user?.email}</div>{demo && <div className="mt-1 text-xs text-amber-600">Mode demo</div>}</div>
            <button onClick={async () => { await logout(); router.replace("/login"); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"><LogOut size={16} />Keluar</button>
          </div>
        )}
      </div>
    </header>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const { toasts } = useStore();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => { if (!loading && !user) router.replace("/login"); }, [loading, user, router]);
  useEffect(() => setOpen(false), [path]);
  if (loading || !user) return <div className="grid min-h-screen place-items-center text-slate-500">Memuat...</div>;
  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block"><Sidebar /></aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-950/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72"><Sidebar onNavigate={() => setOpen(false)} />
            <button onClick={() => setOpen(false)} aria-label="Tutup menu" className="absolute right-3 top-4 text-white"><X /></button></div>
        </div>
      )}
      <div className="lg:pl-64">
        <Topbar onMenu={() => setOpen(true)} />
        <main className="p-4 lg:p-8">{children}</main>
      </div>
      <div className="fixed bottom-4 right-4 z-[60] space-y-2" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={cn("max-w-sm rounded-lg px-4 py-3 text-sm text-white shadow-lg", t.tone === "ok" ? "bg-emerald-600" : t.tone === "warn" ? "bg-amber-600" : "bg-red-600")}>{t.text}</div>
        ))}
      </div>
    </div>
  );
}

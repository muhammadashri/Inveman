# Inventory Management System

Aplikasi pengelolaan persediaan untuk perusahaan manufaktur: bahan baku, barang dalam proses (WIP), barang jadi, pembelian, produksi (BOM), penjualan, supplier, dan laporan.

**Teknologi:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Lucide React, Recharts, Supabase, xlsx + jsPDF untuk ekspor.

## Menjalankan secara lokal
```bash
npm install
cp .env.example .env.local   # opsional; kosongkan untuk mode demo
npm run dev                  # http://localhost:3000
npm run build                # uji build produksi
```

## Mode demo
Tanpa kredensial Supabase, aplikasi berjalan dalam **mode demo**: login menerima email dan kata sandi apa saja, dan seluruh data (dummy manufaktur mebel) disimpan di `localStorage` browser. Semua fitur berfungsi, termasuk perubahan stok otomatis. Data dapat direset di menu Pengaturan.

## Menghubungkan Supabase
1. Buat proyek di supabase.com.
2. Jalankan `supabase/schema.sql` di SQL Editor (tabel, relasi, trigger stok, dan RLS).
3. Authentication > Users > tambahkan pengguna (email dan kata sandi).
4. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` di `.env.local` (dan di Vercel).

> Status saat ini: **login/logout** memakai Supabase Auth saat dikonfigurasi. Penyimpanan data transaksi di aplikasi masih memakai store lokal (`src/lib/store.tsx`); skema dan trigger SQL sudah siap. Untuk memindahkan data ke Supabase, ganti fungsi di `store.tsx` dengan pemanggilan `getSupabase().from(...)`.

## Aturan bisnis
- Pembelian menambah stok bahan baku. Penjualan mengurangi stok barang jadi (ditolak bila stok kurang).
- Perintah produksi memotong bahan baku sesuai BOM dan masuk WIP; tombol **Selesaikan** menambah stok barang jadi.
- Menghapus transaksi mengembalikan stok. Status stok (Aman, Menipis, Habis) dan notifikasi diperbarui otomatis.

## Deploy ke GitHub dan Vercel
```bash
git init && git add . && git commit -m "Inventory Management System"
git branch -M main
git remote add origin https://github.com/<akun>/<repo>.git
git push -u origin main
```
Di vercel.com pilih **Add New > Project**, impor repositori, isi environment variables (opsional), lalu **Deploy**. Setiap push ke `main` memicu deployment otomatis.

## Struktur folder
```
src/app/(app)/*    halaman (dashboard, data-barang, bahan-baku, wip, barang-jadi, pembelian, produksi, penjualan, supplier, laporan, pengaturan)
src/app/login      halaman login
src/components     ui.tsx, crud.tsx (tabel + form + validasi), shell.tsx (sidebar, topbar), product-crud.tsx
src/lib            types, data (seed), store (logika stok), auth, supabase, export
supabase/schema.sql
```

-- Skema database Inventory Management System (Supabase / PostgreSQL)
-- Jalankan di Supabase: SQL Editor > New query > tempel > Run.

create extension if not exists "pgcrypto";

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null, role text not null default 'staf' check (role in ('admin','staf')),
  created_at timestamptz not null default now()
);
create table public.categories (id uuid primary key default gen_random_uuid(), name text not null unique);
create table public.suppliers (
  id uuid primary key default gen_random_uuid(), code text not null unique, name text not null,
  address text, phone text, email text, created_at timestamptz not null default now()
);
create table public.products (
  id uuid primary key default gen_random_uuid(), code text not null unique, name text not null,
  category_id uuid references public.categories(id), supplier_id uuid references public.suppliers(id) on delete set null,
  type text not null check (type in ('bahan_baku','barang_jadi')), unit text not null,
  price numeric(15,2) not null default 0 check (price >= 0), cost numeric(15,2) not null default 0 check (cost >= 0),
  stock numeric(15,3) not null default 0 check (stock >= 0), min_stock numeric(15,3) not null default 0 check (min_stock >= 0),
  location text, created_at timestamptz not null default now()
);
create table public.purchases (
  id uuid primary key default gen_random_uuid(), no text not null unique, date date not null,
  supplier_id uuid not null references public.suppliers(id), status text not null default 'Belum Lunas' check (status in ('Lunas','Belum Lunas'))
);
create table public.purchase_items (
  id uuid primary key default gen_random_uuid(), purchase_id uuid not null references public.purchases(id) on delete cascade,
  product_id uuid not null references public.products(id), qty numeric(15,3) not null check (qty > 0), price numeric(15,2) not null check (price >= 0)
);
create table public.sales (
  id uuid primary key default gen_random_uuid(), no text not null unique, date date not null, customer text not null,
  status text not null default 'Diproses' check (status in ('Selesai','Diproses','Batal'))
);
create table public.sales_items (
  id uuid primary key default gen_random_uuid(), sale_id uuid not null references public.sales(id) on delete cascade,
  product_id uuid not null references public.products(id), qty numeric(15,3) not null check (qty > 0), price numeric(15,2) not null check (price >= 0)
);
create table public.production_orders (
  id uuid primary key default gen_random_uuid(), code text not null unique, product_id uuid not null references public.products(id),
  qty numeric(15,3) not null check (qty > 0), start_date date not null, est_date date not null,
  status text not null default 'Proses' check (status in ('Proses','Selesai'))
);
create table public.bill_of_materials (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade,
  material_id uuid not null references public.products(id), qty numeric(15,4) not null check (qty > 0), unique (product_id, material_id)
);
create table public.inventory_movements (
  id uuid primary key default gen_random_uuid(), date date not null default current_date, product_id uuid not null references public.products(id),
  type text not null check (type in ('Masuk','Keluar')), qty numeric(15,3) not null check (qty > 0), ref text, note text,
  created_at timestamptz not null default now()
);
create index on public.products (type); create index on public.inventory_movements (product_id, date);
create index on public.purchase_items (purchase_id); create index on public.sales_items (sale_id);

-- Konsistensi stok: pembelian menambah stok bahan baku.
create or replace function public.apply_purchase_item() returns trigger language plpgsql as $$
declare ref text;
begin
  select no into ref from public.purchases where id = new.purchase_id;
  update public.products set stock = stock + new.qty where id = new.product_id;
  insert into public.inventory_movements(product_id, type, qty, ref, note) values (new.product_id, 'Masuk', new.qty, ref, 'Pembelian');
  return new;
end $$;
create trigger trg_purchase_item after insert on public.purchase_items for each row execute function public.apply_purchase_item();

-- Penjualan mengurangi stok barang jadi (ditolak jika stok tidak cukup, karena check stock >= 0).
create or replace function public.apply_sales_item() returns trigger language plpgsql as $$
declare ref text; st text;
begin
  select no, status into ref, st from public.sales where id = new.sale_id;
  if st = 'Batal' then return new; end if;
  update public.products set stock = stock - new.qty where id = new.product_id;
  insert into public.inventory_movements(product_id, type, qty, ref, note) values (new.product_id, 'Keluar', new.qty, ref, 'Penjualan');
  return new;
end $$;
create trigger trg_sales_item after insert on public.sales_items for each row execute function public.apply_sales_item();

-- Produksi: bahan baku dipotong sesuai BOM saat order dibuat; barang jadi bertambah saat status menjadi 'Selesai'.
create or replace function public.apply_production() returns trigger language plpgsql as $$
declare b record;
begin
  if tg_op = 'INSERT' then
    for b in select material_id, qty from public.bill_of_materials where product_id = new.product_id loop
      update public.products set stock = stock - b.qty * new.qty where id = b.material_id;
      insert into public.inventory_movements(product_id, type, qty, ref, note) values (b.material_id, 'Keluar', b.qty * new.qty, new.code, 'Pemakaian produksi');
    end loop;
  elsif new.status = 'Selesai' and old.status <> 'Selesai' then
    update public.products set stock = stock + new.qty where id = new.product_id;
    insert into public.inventory_movements(product_id, type, qty, ref, note) values (new.product_id, 'Masuk', new.qty, new.code, 'Hasil produksi');
  end if;
  return new;
end $$;
create trigger trg_production_ins after insert on public.production_orders for each row execute function public.apply_production();
create trigger trg_production_upd after update on public.production_orders for each row execute function public.apply_production();

-- Row Level Security: hanya pengguna yang sudah login.
do $$ declare t text; begin
  foreach t in array array['users','categories','suppliers','products','purchases','purchase_items','sales','sales_items','production_orders','bill_of_materials','inventory_movements'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "akses pengguna login" on public.%I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

insert into public.categories(name) values ('Kayu & Panel'),('Logam'),('Finishing'),('Aksesoris'),('Furnitur') on conflict do nothing;

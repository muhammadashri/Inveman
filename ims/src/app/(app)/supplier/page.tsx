"use client";
import { PageHeader } from "@/components/ui";
import { CrudTable } from "@/components/crud";
import { useStore } from "@/lib/store";
import type { Supplier } from "@/lib/types";

export default function Page() {
  const { data, saveSupplier, deleteSupplier } = useStore();
  const mats = (id: string) => data.products.filter((p) => p.supplierId === id).map((p) => p.name);
  return (
    <>
      <PageHeader title="Supplier" desc="Daftar pemasok bahan baku." />
      <CrudTable<Supplier> rows={data.suppliers} searchText={(s) => `${s.code} ${s.name} ${s.email} ${s.address}`} formTitle="supplier" addLabel="Tambah supplier"
        columns={[
          { label: "Kode", render: (s) => <span className="font-mono text-xs">{s.code}</span> },
          { label: "Nama supplier", render: (s) => <b className="font-medium">{s.name}</b> },
          { label: "Alamat", render: (s) => s.address },
          { label: "Telepon", render: (s) => s.phone },
          { label: "Email", render: (s) => s.email },
          { label: "Bahan baku", render: (s) => <span className="text-slate-600">{mats(s.id).join(", ") || "-"}</span> },
        ]}
        fields={[
          { key: "code", label: "Kode supplier", required: true }, { key: "name", label: "Nama supplier", required: true },
          { key: "phone", label: "Nomor telepon", required: true }, { key: "email", label: "Email", type: "email", required: true },
          { key: "address", label: "Alamat", required: true },
        ]}
        initial={(s): Record<string, string> => s ? { code: s.code, name: s.name, phone: s.phone, email: s.email, address: s.address } : { code: `SUP-${String(data.suppliers.length + 1).padStart(3, "0")}` }}
        onSubmit={(v, row) => saveSupplier({ id: row?.id, code: v.code.trim(), name: v.name.trim(), phone: v.phone.trim(), email: v.email.trim(), address: v.address.trim() })}
        onDelete={(s) => deleteSupplier(s.id)} deleteText={(s) => `Hapus supplier "${s.name}"?`} />
    </>
  );
}

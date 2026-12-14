"use client";
import { useMemo, useState, type ReactNode } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Button, Card, Confirm, Input, Modal, Select } from "./ui";

export interface Column<T> { label: string; render: (row: T) => ReactNode; text?: (row: T) => string; right?: boolean }
export interface FieldDef {
  key: string; label: string; type?: "text" | "number" | "date" | "email" | "select";
  options?: { value: string; label: string }[]; required?: boolean; min?: number; hint?: string;
}
type Vals = Record<string, string>;

interface Props<T extends { id: string }> {
  rows: T[]; columns: Column<T>[]; searchText: (r: T) => string; empty?: string;
  filter?: { label: string; options: { value: string; label: string }[]; match: (r: T, v: string) => boolean };
  fields?: FieldDef[]; initial?: (row?: T) => Record<string, string | undefined>; formTitle?: string; addLabel?: string;
  onSubmit?: (vals: Vals, row?: T) => { ok: boolean } | void; onDelete?: (row: T) => { ok: boolean } | void;
  deleteText?: (row: T) => string; canDelete?: (row: T) => boolean; canEdit?: boolean;
  rowActions?: (row: T) => ReactNode; formExtra?: (vals: Vals) => ReactNode; toolbar?: ReactNode; pageSize?: number; initialQuery?: string;
}

export function validate(fields: FieldDef[], v: Vals): Record<string, string> {
  const e: Record<string, string> = {};
  for (const f of fields) {
    const val = (v[f.key] ?? "").trim();
    if (f.required && !val) { e[f.key] = `${f.label} wajib diisi.`; continue; }
    if (f.type === "number" && val) {
      const n = Number(val);
      if (Number.isNaN(n)) e[f.key] = `${f.label} harus berupa angka.`;
      else if (f.min !== undefined && n < f.min) e[f.key] = `${f.label} minimal ${f.min}.`;
    }
    if (f.type === "email" && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) e[f.key] = "Format email tidak valid.";
  }
  return e;
}

export function CrudTable<T extends { id: string }>(p: Props<T>) {
  const [q, setQ] = useState(p.initialQuery ?? ""); const [f, setF] = useState(""); const [page, setPage] = useState(1);
  const [form, setForm] = useState<{ row?: T } | null>(null);
  const [del, setDel] = useState<T | null>(null);
  const [vals, setVals] = useState<Vals>({}); const [errs, setErrs] = useState<Record<string, string>>({});
  const size = p.pageSize ?? 10;

  const filtered = useMemo(() => p.rows.filter((r) => (!f || !p.filter || p.filter.match(r, f)) && (!q || p.searchText(r).toLowerCase().includes(q.toLowerCase()))), [p, q, f]);
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const cur = Math.min(page, pages);
  const shown = filtered.slice((cur - 1) * size, cur * size);
  const hasActions = Boolean(p.onSubmit && p.canEdit !== false) || Boolean(p.onDelete) || Boolean(p.rowActions);

  const openForm = (row?: T) => { setVals((p.initial ? p.initial(row) : {}) as Vals); setErrs({}); setForm({ row }); };
  const submit = () => {
    const e = validate(p.fields ?? [], vals); setErrs(e);
    if (Object.keys(e).length) return;
    const r = p.onSubmit?.(vals, form?.row);
    if (!r || r.ok) setForm(null);
  };

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-2 p-4">
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search size={16} className="absolute left-3 top-3 text-slate-400" />
          <Input aria-label="Cari" placeholder="Cari data..." value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} className="pl-9" />
        </div>
        {p.filter && (
          <Select aria-label={p.filter.label} value={f} onChange={(e) => { setF(e.target.value); setPage(1); }} className="w-auto min-w-[160px]">
            <option value="">{p.filter.label}</option>
            {p.filter.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
        )}
        <div className="ml-auto flex gap-2">{p.toolbar}
          {p.onSubmit && p.addLabel && <Button onClick={() => openForm()}><Plus size={16} />{p.addLabel}</Button>}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-y border-slate-100 bg-slate-50 text-left text-slate-500">
              {p.columns.map((c) => <th key={c.label} className={"px-4 py-3 font-medium " + (c.right ? "text-right" : "")}>{c.label}</th>)}
              {hasActions && <th className="px-4 py-3 text-right font-medium">Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} className="border-b border-slate-50 hover:bg-brand-light/40">
                {p.columns.map((c) => <td key={c.label} className={"px-4 py-3 " + (c.right ? "text-right tabular-nums" : "")}>{c.render(r)}</td>)}
                {hasActions && (
                  <td className="px-4 py-2 text-right"><div className="flex justify-end gap-1">
                    {p.rowActions?.(r)}
                    {p.onSubmit && p.canEdit !== false && <button aria-label="Edit" onClick={() => openForm(r)} className="rounded-md p-2 text-slate-500 hover:bg-brand-light hover:text-brand"><Pencil size={16} /></button>}
                    {p.onDelete && (p.canDelete?.(r) ?? true) && <button aria-label="Hapus" onClick={() => setDel(r)} className="rounded-md p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>}
                  </div></td>
                )}
              </tr>
            ))}
            {!shown.length && <tr><td colSpan={p.columns.length + 1} className="px-4 py-12 text-center text-slate-400">{p.empty ?? "Tidak ada data yang cocok. Ubah kata kunci atau filter."}</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between gap-2 p-4 text-sm text-slate-500">
        <span>{filtered.length} data</span>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" disabled={cur <= 1} onClick={() => setPage(cur - 1)}>Sebelumnya</Button>
          <span>{cur} / {pages}</span>
          <Button size="sm" variant="outline" disabled={cur >= pages} onClick={() => setPage(cur + 1)}>Berikutnya</Button>
        </div>
      </div>

      {form && p.fields && (
        <Modal title={(form.row ? "Edit " : "Tambah ") + (p.formTitle ?? "data")} onClose={() => setForm(null)} wide>
          <div className="grid gap-4 sm:grid-cols-2">
            {p.fields.map((fd) => (
              <label key={fd.key} className={"block text-sm " + (fd.type === "text" && fd.key === "address" ? "sm:col-span-2" : "")}>
                <span className="mb-1 block font-medium text-slate-700">{fd.label}{fd.required && <span className="text-red-500"> *</span>}</span>
                {fd.type === "select" ? (
                  <Select value={vals[fd.key] ?? ""} onChange={(e) => setVals({ ...vals, [fd.key]: e.target.value })}>
                    <option value="">Pilih...</option>
                    {fd.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </Select>
                ) : (
                  <Input type={fd.type ?? "text"} step="any" value={vals[fd.key] ?? ""} onChange={(e) => setVals({ ...vals, [fd.key]: e.target.value })} />
                )}
                {fd.hint && !errs[fd.key] && <span className="mt-1 block text-xs text-slate-400">{fd.hint}</span>}
                {errs[fd.key] && <span className="mt-1 block text-xs text-red-600">{errs[fd.key]}</span>}
              </label>
            ))}
          </div>
          {p.formExtra?.(vals)}
          <div className="mt-6 flex justify-end gap-2"><Button variant="outline" onClick={() => setForm(null)}>Batal</Button><Button onClick={submit}>Simpan</Button></div>
        </Modal>
      )}
      {del && <Confirm text={p.deleteText?.(del) ?? "Data yang dihapus tidak dapat dikembalikan. Lanjutkan?"} onNo={() => setDel(null)} onYes={() => { p.onDelete?.(del); setDel(null); }} />}
    </Card>
  );
}

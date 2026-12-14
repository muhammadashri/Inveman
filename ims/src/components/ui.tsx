"use client";
import { useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-xl2 bg-white shadow-card", className)}>{children}</div>;
}
export function CardHeader({ title, action }: { title: string; action?: ReactNode }) {
  return <div className="flex items-center justify-between gap-2 px-5 pt-5"><h3 className="font-semibold text-navy-900">{title}</h3>{action}</div>;
}
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "danger" | "ghost"; size?: "sm" | "md" };
export function Button({ variant = "primary", size = "md", className, ...p }: BtnProps) {
  return (
    <button {...p} className={cn("inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:opacity-50",
      size === "sm" ? "h-8 px-3 text-xs" : "h-10 px-4 text-sm",
      variant === "primary" && "bg-brand text-white hover:bg-blue-700",
      variant === "outline" && "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
      variant === "danger" && "bg-red-600 text-white hover:bg-red-700",
      variant === "ghost" && "text-slate-600 hover:bg-slate-100", className)} />
  );
}
const field = "h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cn(field, p.className)} />;
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={cn(field, p.className)} />;
export function Badge({ tone, children }: { tone: "green" | "amber" | "red" | "blue" | "gray"; children: ReactNode }) {
  const t = { green: "bg-emerald-50 text-emerald-700", amber: "bg-amber-50 text-amber-700", red: "bg-red-50 text-red-700", blue: "bg-blue-50 text-blue-700", gray: "bg-slate-100 text-slate-600" }[tone];
  return <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium", t)}>{children}</span>;
}
export const stockTone = (s: string) => (s === "Aman" ? "green" : s === "Menipis" ? "amber" : "red") as "green" | "amber" | "red";

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/50 p-0 sm:items-center sm:p-4" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}
        className={cn("max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-xl sm:rounded-2xl", wide ? "sm:max-w-2xl" : "sm:max-w-lg")}>
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-navy-900">{title}</h2>
          <button onClick={onClose} aria-label="Tutup" className="rounded-md p-1 text-slate-500 hover:bg-slate-100"><X size={18} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
export function Confirm({ text, onYes, onNo }: { text: string; onYes: () => void; onNo: () => void }) {
  return (
    <Modal title="Konfirmasi hapus" onClose={onNo}>
      <p className="text-sm text-slate-600">{text}</p>
      <div className="mt-5 flex justify-end gap-2"><Button variant="outline" onClick={onNo}>Batal</Button><Button variant="danger" onClick={onYes}>Ya, hapus</Button></div>
    </Modal>
  );
}
export function PageHeader({ title, desc, action }: { title: string; desc?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-xl font-bold text-navy-900 sm:text-2xl">{title}</h1>{desc && <p className="mt-0.5 text-sm text-slate-500">{desc}</p>}</div>
      {action}
    </div>
  );
}

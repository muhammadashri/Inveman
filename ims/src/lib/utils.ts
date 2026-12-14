import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export const cn = (...i: ClassValue[]) => twMerge(clsx(i));
export const rupiah = (n: number) => "Rp" + Math.round(n).toLocaleString("id-ID");
export const num = (n: number) => n.toLocaleString("id-ID");
export const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
export const today = () => new Date().toISOString().slice(0, 10);
export const uid = () => Math.random().toString(36).slice(2, 10);
export const stockStatus = (stock: number, min: number): "Habis" | "Menipis" | "Aman" =>
  stock <= 0 ? "Habis" : stock <= min ? "Menipis" : "Aman";

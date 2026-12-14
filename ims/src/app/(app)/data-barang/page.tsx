"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { ProductCrud } from "@/components/product-crud";

function Inner() {
  const q = useSearchParams().get("q") ?? "";
  return <ProductCrud key={q} columns="all" initialQuery={q} />;
}
export default function Page() {
  return (<><PageHeader title="Data Barang" desc="Seluruh bahan baku dan barang jadi yang terdaftar." /><Suspense fallback={null}><Inner /></Suspense></>);
}

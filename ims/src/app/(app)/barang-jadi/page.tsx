import { PageHeader } from "@/components/ui";
import { ProductCrud } from "@/components/product-crud";
export default function Page() {
  return (<><PageHeader title="Persediaan Barang Jadi" desc="Produk yang sudah selesai diproduksi dan siap dijual." /><ProductCrud type="barang_jadi" columns="finished" /></>);
}

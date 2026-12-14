export type ProductType = "bahan_baku" | "barang_jadi";
export interface Category { id: string; name: string }
export interface Product {
  id: string; code: string; name: string; categoryId: string; type: ProductType; unit: string;
  price: number;      // harga beli (bahan baku) / harga jual (barang jadi)
  cost: number;       // harga pokok produksi (barang jadi)
  stock: number; minStock: number; supplierId?: string; location?: string;
}
export interface Supplier { id: string; code: string; name: string; address: string; phone: string; email: string }
export type PayStatus = "Lunas" | "Belum Lunas";
export interface Purchase { id: string; no: string; date: string; supplierId: string; productId: string; qty: number; price: number; status: PayStatus }
export type SaleStatus = "Selesai" | "Diproses" | "Batal";
export interface Sale { id: string; no: string; date: string; customer: string; productId: string; qty: number; price: number; status: SaleStatus }
export type ProdStatus = "Proses" | "Selesai";
export interface ProductionOrder { id: string; code: string; productId: string; qty: number; startDate: string; estDate: string; status: ProdStatus }
export interface BomLine { productId: string; materialId: string; qty: number }
export type MoveType = "Masuk" | "Keluar";
export interface Movement { id: string; date: string; productId: string; type: MoveType; qty: number; ref: string; note: string }
export interface Activity { id: string; date: string; kind: "Pembelian" | "Penjualan" | "Produksi" | "Stok"; text: string }
export interface AppData {
  categories: Category[]; products: Product[]; suppliers: Supplier[]; purchases: Purchase[]; sales: Sale[];
  production: ProductionOrder[]; bom: BomLine[]; movements: Movement[]; activities: Activity[];
}

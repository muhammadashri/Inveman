import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function exportExcel(title: string, head: string[], rows: (string | number)[][]) {
  const ws = XLSX.utils.aoa_to_sheet([head, ...rows]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, title.slice(0, 31));
  XLSX.writeFile(wb, `${title.replace(/\s+/g, "_")}.xlsx`);
}
export function exportPdf(title: string, head: string[], rows: (string | number)[][]) {
  const doc = new jsPDF({ orientation: head.length > 6 ? "landscape" : "portrait" });
  doc.setFontSize(14); doc.text(title, 14, 16);
  doc.setFontSize(9); doc.text(`Dicetak: ${new Date().toLocaleDateString("id-ID")}`, 14, 22);
  autoTable(doc, { head: [head], body: rows.map((r) => r.map(String)), startY: 27, styles: { fontSize: 8 }, headStyles: { fillColor: [11, 37, 87] } });
  doc.save(`${title.replace(/\s+/g, "_")}.pdf`);
}

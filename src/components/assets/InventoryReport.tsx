import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Asset, CompanySettings } from "@/types/asset";
import { FileText } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface InventoryReportProps {
  assets: Asset[];
  companySettings?: CompanySettings;
}

export const InventoryReport = ({ assets, companySettings }: InventoryReportProps) => {
  const [loading, setLoading] = useState(false);

  const generateReport = (filterFn: (asset: Asset) => boolean, title: string) => {
    setLoading(true);
    const doc = new jsPDF();

    // Add company logo if available
    if (companySettings?.logo) {
      try {
        doc.addImage(companySettings.logo, 'PNG', 10, 10, 50, 20);
      } catch (e) {
        // Ignore logo errors
      }
    }

    doc.setFontSize(18);
    doc.text(companySettings?.companyName || "Company", 70, 20);
    doc.setFontSize(14);
    doc.text(title, 70, 30);

    const filteredAssets = assets.filter(filterFn);

    const tableData = filteredAssets.map(asset => [
      asset.name,
      asset.quantity.toString(),
      asset.unitOfMeasurement,
      asset.category,
      asset.type,
      asset.location || "",
      asset.description || ""
    ]);

    autoTable(doc, {
      startY: 40,
      head: [['Name', 'Quantity', 'Unit', 'Category', 'Type', 'Location', 'Description']],
      body: tableData,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [22, 160, 133] }
    });

    doc.save(`${title.replace(/\s+/g, '_').toLowerCase()}.pdf`);
    setLoading(false);
  };

  return (
    <div className="flex gap-2">
      <Button variant="outline" className="gap-2" onClick={() => generateReport(() => true, "All Assets")} disabled={loading}>
        <FileText className="h-4 w-4" />
        Export All Assets
      </Button>
      <Button variant="outline" className="gap-2" onClick={() => generateReport(asset => asset.quantity < 10, "Low Stock Assets")} disabled={loading}>
        <FileText className="h-4 w-4" />
        Export Low Stock
      </Button>
      {/* Additional buttons for damaged, missing can be added similarly */}
    </div>
  );
};

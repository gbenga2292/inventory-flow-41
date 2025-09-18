import { Button } from "@/components/ui/button";
import { Asset } from "@/types/asset";
import { FileText } from "lucide-react";

interface InventoryReportProps {
  assets: Asset[];
}

export const InventoryReport = ({ assets }: InventoryReportProps) => {
  return (
    <Button variant="outline" className="gap-2">
      <FileText className="h-4 w-4" />
      Export Report
    </Button>
  );
};
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";

interface BulkImportAssetsProps {
  onImport: (assets: any[]) => void;
}

export const BulkImportAssets = ({ onImport }: BulkImportAssetsProps) => {
  return (
    <Button variant="outline" className="gap-2">
      <Upload className="h-4 w-4" />
      Bulk Import
    </Button>
  );
};
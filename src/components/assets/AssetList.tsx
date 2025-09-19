// This component has been replaced by AssetTable.tsx
// Redirecting to AssetTable for better functionality

import { AssetTable } from "./AssetTable";
import { Asset } from "@/types/asset";

interface AssetListProps {
  assets: Asset[];
  onEdit: (asset: Asset) => void;
  onDelete: (asset: Asset) => void;
  onUpdateAsset?: (asset: Asset) => void;
}

export const AssetList = ({ assets, onEdit, onDelete, onUpdateAsset }: AssetListProps) => {
  return (
    <AssetTable 
      assets={assets} 
      onEdit={onEdit} 
      onDelete={onDelete} 
      onUpdateAsset={onUpdateAsset || onEdit}
    />
  );
};
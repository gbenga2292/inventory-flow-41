import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Asset } from "@/types/asset";
import { Search, Filter, Edit, Trash2, MoreHorizontal, Package, Save, X, ArrowUpDown } from "lucide-react";

interface AssetListProps {
  assets: Asset[];
  onEdit: (asset: Asset) => void;
  onDelete: (asset: Asset) => void;
}

export const AssetList = ({ assets, onEdit, onDelete }: AssetListProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState<'all' | 'dewatering' | 'waterproofing'>('all');
  const [filterType, setFilterType] = useState<'all' | 'consumable' | 'non-consumable' | 'tools' | 'equipment'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'quantity' | 'category' | 'type' | 'location' | 'updatedAt'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [editingAsset, setEditingAsset] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Asset>>({});

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         asset.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         asset.location?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = filterCategory === 'all' || asset.category === filterCategory;
    const matchesType = filterType === 'all' || asset.type === filterType;

    return matchesSearch && matchesCategory && matchesType;
  });

  const sortedAssets = [...filteredAssets].sort((a, b) => {
    let aValue: any = a[sortBy];
    let bValue: any = b[sortBy];

    if (sortBy === 'quantity') {
      aValue = a.quantity;
      bValue = b.quantity;
    } else if (sortBy === 'updatedAt') {
      aValue = a.updatedAt.getTime();
      bValue = b.updatedAt.getTime();
    } else {
      aValue = aValue?.toString().toLowerCase() || '';
      bValue = bValue?.toString().toLowerCase() || '';
    }

    if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const getStatusBadge = (quantity: number) => {
    if (quantity === 0) {
      return <Badge variant="destructive">Out of Stock</Badge>;
    } else if (quantity < 10) {
      return <Badge className="bg-gradient-warning text-warning-foreground">Low Stock</Badge>;
    } else {
      return <Badge className="bg-gradient-success">In Stock</Badge>;
    }
  };

  const getTypeBadge = (type: Asset['type']) => {
    const variants = {
      'equipment': 'default',
      'tools': 'secondary',
      'consumable': 'outline',
      'non-consumable': 'secondary'
    } as const;
    
    return <Badge variant={variants[type]}>{type}</Badge>;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Asset Inventory
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your equipment, tools, and consumables
          </p>
        </div>
        <div className="text-sm text-muted-foreground">
          {filteredAssets.length} of {assets.length} assets
        </div>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-soft">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search assets by name, description, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-0 bg-muted/50 focus:bg-background transition-all duration-300"
              />
            </div>
            
            {/* Category Filter */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Filter className="h-4 w-4" />
                  Category: {filterCategory}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setFilterCategory('all')}>
                  All Categories
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilterCategory('dewatering')}>
                  Dewatering
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilterCategory('waterproofing')}>
                  Waterproofing
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Type Filter */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Package className="h-4 w-4" />
                  Type: {filterType}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setFilterType('all')}>
                  All Types
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilterType('equipment')}>
                  Equipment
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilterType('tools')}>
                  Tools
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilterType('consumable')}>
                  Consumable
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilterType('non-consumable')}>
                  Non-Consumable
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardContent>
      </Card>

      {/* Asset Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAssets.map((asset, index) => (
          <Card 
            key={asset.id} 
            className="border-0 shadow-soft hover:shadow-medium transition-all duration-300 animate-slide-up"
            style={{animationDelay: `${index * 0.05}s`}}
          >
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <CardTitle className="text-lg font-semibold leading-tight">
                    {asset.name}
                  </CardTitle>
                  {asset.description && (
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {asset.description}
                    </p>
                  )}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(asset)}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => onDelete(asset)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {/* Quantity and Status */}
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-2xl font-bold text-primary">
                    {asset.quantity}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {asset.unitOfMeasurement}
                  </div>
                </div>
                {getStatusBadge(asset.quantity)}
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="text-xs">
                  {asset.category}
                </Badge>
                {getTypeBadge(asset.type)}
              </div>

              {/* Location */}
              {asset.location && (
                <div className="text-sm text-muted-foreground">
                  📍 {asset.location}
                </div>
              )}

              {/* Updated Date */}
              <div className="text-xs text-muted-foreground">
                Updated: {asset.updatedAt.toLocaleDateString()}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredAssets.length === 0 && (
        <Card className="border-0 shadow-soft">
          <CardContent className="text-center py-12">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No assets found</h3>
            <p className="text-muted-foreground">
              {searchTerm || filterCategory !== 'all' || filterType !== 'all'
                ? "Try adjusting your search or filters"
                : "Start by adding your first asset"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
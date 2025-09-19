import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Asset, Site } from "@/types/asset";
import { Package, Save, X } from "lucide-react";

interface AddAssetFormProps {
  onAddAsset?: (asset: Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>) => void;
  asset?: Asset;
  onSave?: (asset: Asset) => void;
  onCancel?: () => void;
  sites?: Site[];
}

export const AddAssetForm = ({ onAddAsset, asset, onSave, onCancel, sites }: AddAssetFormProps) => {
  const [formData, setFormData] = useState({
    name: asset?.name || '',
    description: asset?.description || '',
    quantity: asset?.quantity || 0,
    unitOfMeasurement: asset?.unitOfMeasurement || '',
    category: asset?.category || 'dewatering' as 'dewatering' | 'waterproofing',
    type: asset?.type || 'equipment' as 'consumable' | 'non-consumable' | 'tools' | 'equipment',
    location: asset?.location || ''
  });

  const [customLocation, setCustomLocation] = useState(asset?.location && !sites?.some(site => site.name === asset.location) ? asset.location : '');
  const [selectValue, setSelectValue] = useState(
    asset?.location === '' ? undefined :
    sites?.some(site => site.name === asset?.location) ? asset?.location : "custom"
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.unitOfMeasurement) {
      return;
    }

    if (asset && onSave) {
      onSave({
        ...asset,
        ...formData,
        updatedAt: new Date()
      });
    } else if (onAddAsset) {
      onAddAsset({
        ...formData,
        service: '',
        status: 'active',
        condition: 'good'
      });
      setFormData({
        name: '',
        description: '',
        quantity: 0,
        unitOfMeasurement: '',
        category: 'dewatering',
        type: 'equipment',
        location: ''
      });
      setSelectValue(undefined);
      setCustomLocation('');
    }
  };

  const isEditing = !!asset;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center">
        <div className="mx-auto w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center mb-4">
          <Package className="h-6 w-6 text-white" />
        </div>
        <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          {isEditing ? 'Edit Asset' : 'Add New Asset'}
        </h1>
        <p className="text-muted-foreground mt-2">
          {isEditing ? 'Update asset information' : 'Add a new item to your inventory'}
        </p>
      </div>

      <Card className="border-0 shadow-medium max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Asset Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Asset Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Enter asset name"
                  className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="unitOfMeasurement">Unit of Measurement *</Label>
                <Input
                  id="unitOfMeasurement"
                  value={formData.unitOfMeasurement}
                  onChange={(e) => setFormData({...formData, unitOfMeasurement: e.target.value})}
                  placeholder="e.g. pcs, kg, meters"
                  className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Enter asset description"
                className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="0"
                  value={formData.quantity}
                  onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                  className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select 
                  value={formData.category} 
                  onValueChange={(value: 'dewatering' | 'waterproofing') => 
                    setFormData({...formData, category: value})
                  }
                >
                  <SelectTrigger className="border-0 bg-muted/50 focus:bg-background transition-all duration-300">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dewatering">Dewatering</SelectItem>
                    <SelectItem value="waterproofing">Waterproofing</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <Select 
                  value={formData.type} 
                  onValueChange={(value: 'consumable' | 'non-consumable' | 'tools' | 'equipment') => 
                    setFormData({...formData, type: value})
                  }
                >
                  <SelectTrigger className="border-0 bg-muted/50 focus:bg-background transition-all duration-300">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="equipment">Equipment</SelectItem>
                    <SelectItem value="tools">Tools</SelectItem>
                    <SelectItem value="consumable">Consumable</SelectItem>
                    <SelectItem value="non-consumable">Non-Consumable</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Select
                value={selectValue}
                onValueChange={(value) => {
                  setSelectValue(value);
                  if (value === "custom") {
                    setFormData({...formData, location: customLocation});
                  } else {
                    setFormData({...formData, location: value});
                  }
                }}
              >
                <SelectTrigger className="border-0 bg-muted/50 focus:bg-background transition-all duration-300">
                  <SelectValue placeholder="Select a site or enter custom location" />
                </SelectTrigger>
                <SelectContent>
                  {sites?.map((site) => (
                    <SelectItem key={site.id} value={site.name}>
                      {site.name}
                    </SelectItem>
                  ))}
                  <SelectItem value="custom">Custom Location</SelectItem>
                </SelectContent>
              </Select>
              {selectValue === "custom" && (
                <Input
                  id="custom-location"
                  value={customLocation}
                  onChange={(e) => {
                    setCustomLocation(e.target.value);
                    setFormData({...formData, location: e.target.value});
                  }}
                  placeholder="Enter custom location"
                  className="border-0 bg-muted/50 focus:bg-background transition-all duration-300 mt-2"
                />
              )}
            </div>

            <div className="flex gap-3 pt-4">
              {onCancel && (
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={onCancel} 
                  className="flex-1 hover:bg-muted transition-all duration-300"
                >
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
              )}
              <Button 
                type="submit" 
                className="flex-1 bg-gradient-primary hover:scale-105 transition-all duration-300 shadow-medium"
              >
                <Save className="h-4 w-4 mr-2" />
                {isEditing ? 'Update Asset' : 'Add Asset'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
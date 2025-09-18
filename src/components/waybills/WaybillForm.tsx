import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Asset, Waybill, WaybillItem } from "@/types/asset";
import { FileText, Plus, Minus, X } from "lucide-react";

interface WaybillFormProps {
  assets: Asset[];
  onCreateWaybill: (waybill: Omit<Waybill, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

interface WaybillFormData {
  purpose: string;
  driverName: string;
  vehicle: string;
  expectedReturnDate: string;
  items: WaybillItem[];
}

export const WaybillForm = ({ assets, onCreateWaybill, onCancel }: WaybillFormProps) => {
  const [formData, setFormData] = useState<WaybillFormData>({
    purpose: '',
    driverName: '',
    vehicle: '',
    expectedReturnDate: '',
    items: []
  });

  const availableAssets = assets.filter(asset => asset.quantity > 0);

  const handleAddItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, {
        assetId: '',
        assetName: '',
        quantity: 1,
        returnedQuantity: 0,
        status: 'outstanding'
      }]
    }));
  };

  const handleRemoveItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const handleItemChange = (index: number, field: keyof WaybillItem, value: any) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => {
        if (i === index) {
          if (field === 'assetId') {
            const asset = assets.find(a => a.id === value);
            return {
              ...item,
              assetId: value,
              assetName: asset?.name || '',
              quantity: Math.min(item.quantity, asset?.quantity || 0)
            };
          }
          return { ...item, [field]: value };
        }
        return item;
      })
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.purpose || !formData.driverName || formData.items.length === 0) {
      return;
    }

    const waybillData: Omit<Waybill, 'id' | 'createdAt' | 'updatedAt'> = {
      ...formData,
      issueDate: new Date(),
      expectedReturnDate: formData.expectedReturnDate ? new Date(formData.expectedReturnDate) : undefined,
      status: 'outstanding'
    };

    onCreateWaybill(waybillData);
  };

  const getMaxQuantity = (assetId: string) => {
    const asset = assets.find(a => a.id === assetId);
    return asset?.quantity || 0;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center">
        <div className="mx-auto w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center mb-4">
          <FileText className="h-6 w-6 text-white" />
        </div>
        <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          Create Waybill
        </h1>
        <p className="text-muted-foreground mt-2">
          Issue assets for delivery to project sites
        </p>
      </div>

      <Card className="border-0 shadow-medium max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Waybill Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="purpose">Purpose *</Label>
                <Textarea
                  id="purpose"
                  value={formData.purpose}
                  onChange={(e) => setFormData({...formData, purpose: e.target.value})}
                  placeholder="Describe the purpose of this waybill"
                  className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
                  required
                />
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="driverName">Driver Name *</Label>
                  <Input
                    id="driverName"
                    value={formData.driverName}
                    onChange={(e) => setFormData({...formData, driverName: e.target.value})}
                    placeholder="Enter driver name"
                    className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vehicle">Vehicle</Label>
                  <Input
                    id="vehicle"
                    value={formData.vehicle}
                    onChange={(e) => setFormData({...formData, vehicle: e.target.value})}
                    placeholder="e.g. Toyota Hilux - ABC-123D"
                    className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expectedReturnDate">Expected Return Date</Label>
                  <Input
                    id="expectedReturnDate"
                    type="date"
                    value={formData.expectedReturnDate}
                    onChange={(e) => setFormData({...formData, expectedReturnDate: e.target.value})}
                    className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
                  />
                </div>
              </div>
            </div>

            {/* Items Section */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Items to Issue</h3>
                <Button
                  type="button"
                  onClick={handleAddItem}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Item
                </Button>
              </div>

              {formData.items.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="text-center py-8">
                    <p className="text-muted-foreground">No items added yet. Click "Add Item" to start.</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {formData.items.map((item, index) => (
                    <Card key={index} className="border-0 bg-muted/30">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                              <Label>Asset</Label>
                              <Select
                                value={item.assetId}
                                onValueChange={(value) => handleItemChange(index, 'assetId', value)}
                              >
                                <SelectTrigger className="border-0 bg-background">
                                  <SelectValue placeholder="Select asset" />
                                </SelectTrigger>
                                <SelectContent>
                                  {availableAssets.map((asset) => (
                                    <SelectItem key={asset.id} value={asset.id}>
                                      {asset.name} (Available: {asset.quantity} {asset.unitOfMeasurement})
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            <div className="space-y-2">
                              <Label>Quantity</Label>
                              <Input
                                type="number"
                                min="1"
                                max={getMaxQuantity(item.assetId)}
                                value={item.quantity}
                                onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 0)}
                                className="border-0 bg-background"
                              />
                            </div>

                            <div className="space-y-2">
                              <Label>Available Stock</Label>
                              <div className="h-10 flex items-center px-3 bg-background rounded-md border">
                                <Badge variant="outline">
                                  {getMaxQuantity(item.assetId)} units
                                </Badge>
                              </div>
                            </div>
                          </div>

                          <Button
                            type="button"
                            onClick={() => handleRemoveItem(index)}
                            variant="outline"
                            size="sm"
                            className="mt-6"
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Form Actions */}
            <div className="flex gap-3 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onCancel} 
                className="flex-1 hover:bg-muted transition-all duration-300"
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="flex-1 bg-gradient-primary hover:scale-105 transition-all duration-300 shadow-medium"
                disabled={formData.items.length === 0}
              >
                <FileText className="h-4 w-4 mr-2" />
                Create Waybill
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
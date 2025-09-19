import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Site, Asset, Employee, WaybillItem } from "@/types/asset";
import { MapPin, Package, User, Truck } from "lucide-react";

interface ReturnWaybillFormProps {
  site: Site;
  sites: Site[];
  assets: Asset[];
  employees: Employee[];
  vehicles: string[];
  onCreateReturnWaybill: (waybillData: {
    siteId: string;
    returnToSiteId?: string;
    items: WaybillItem[];
    driverName: string;
    vehicle: string;
    purpose: string;
    expectedReturnDate?: Date;
  }) => void;
  onCancel: () => void;
}

export const ReturnWaybillForm = ({
  site,
  sites,
  assets,
  employees,
  vehicles,
  onCreateReturnWaybill,
  onCancel
}: ReturnWaybillFormProps) => {
  const [selectedItems, setSelectedItems] = useState<{ assetId: string; quantity: number }[]>([]);
  const [driverName, setDriverName] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [purpose, setPurpose] = useState("Material Return");
  const [expectedReturnDate, setExpectedReturnDate] = useState("");
  const [returnToSiteId, setReturnToSiteId] = useState<string | "office">("office");

  // Get assets that are at this site and have quantity > 0
  const siteAssets = assets.filter(asset => asset.siteId === site.id && asset.quantity > 0);

  const handleAssetToggle = (assetId: string, checked: boolean) => {
    if (checked) {
      const asset = siteAssets.find(a => a.id === assetId);
      if (asset) {
        setSelectedItems(prev => [...prev, { assetId, quantity: 1 }]);
      }
    } else {
      setSelectedItems(prev => prev.filter(item => item.assetId !== assetId));
    }
  };

  // Sites options for return to dropdown (exclude current site)
  const returnToSites = sites.filter(s => s.id !== site.id);

  const handleQuantityChange = (assetId: string, quantity: number) => {
    setSelectedItems(prev => prev.map(item =>
      item.assetId === assetId ? { ...item, quantity: Math.max(0, quantity) } : item
    ));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedItems.length === 0) {
      alert("Please select at least one material to return.");
      return;
    }

    if (!driverName || !vehicle) {
      alert("Please select a driver and vehicle.");
      return;
    }

    // Validate quantities
    for (const item of selectedItems) {
      const asset = siteAssets.find(a => a.id === item.assetId);
      if (!asset || item.quantity > asset.quantity) {
        alert(`Invalid quantity for ${asset?.name || 'unknown asset'}`);
        return;
      }
    }

    const waybillItems: WaybillItem[] = selectedItems.map(item => {
      const asset = siteAssets.find(a => a.id === item.assetId)!;
      return {
        assetId: item.assetId,
        assetName: asset.name,
        quantity: item.quantity,
        returnedQuantity: 0,
        status: 'outstanding'
      };
    });

    onCreateReturnWaybill({
      siteId: site.id,
      items: waybillItems,
      driverName,
      vehicle,
      purpose,
      expectedReturnDate: expectedReturnDate ? new Date(expectedReturnDate) : undefined
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100] p-4">
      <Card className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Prepare Return Waybill - {site.name}
          </CardTitle>
          <p className="text-muted-foreground">{site.location}</p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Driver and Vehicle */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="driver">Driver *</Label>
                <select
                  id="driver"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  className="w-full border-0 bg-muted/50 focus:bg-background transition-all duration-300 rounded-md p-2"
                >
                  <option value="" disabled>
                    Select driver
                  </option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.name}>
                      {employee.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="vehicle">Vehicle *</Label>
                <select
                  id="vehicle"
                  value={vehicle}
                  onChange={(e) => setVehicle(e.target.value)}
                  className="w-full border-0 bg-muted/50 focus:bg-background transition-all duration-300 rounded-md p-2"
                >
                  <option value="" disabled>
                    Select vehicle
                  </option>
                  {vehicles.map((vehicleOption, index) => (
                    <option key={index} value={vehicleOption}>
                      {vehicleOption}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Purpose and Return Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="purpose">Purpose</Label>
                <Input
                  id="purpose"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="Purpose of return"
                  className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="returnDate">Expected Return Date</Label>
                <Input
                  id="returnDate"
                  type="date"
                  value={expectedReturnDate}
                  onChange={(e) => setExpectedReturnDate(e.target.value)}
                  className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
                />
              </div>
            </div>

            {/* Materials Selection */}
            <div className="space-y-4">
            <Label className="text-lg font-medium">Select Materials to Return</Label>

            {siteAssets.length === 0 ? (
              <div className="text-center py-8">
                <Package className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">No materials available at this site</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {siteAssets.map((asset) => {
                  const isSelected = selectedItems.some(item => item.assetId === asset.id);
                  const selectedQuantity = selectedItems.find(item => item.assetId === asset.id)?.quantity || 0;

                  return (
                    <div key={asset.id} className="flex items-center space-x-4 p-4 border rounded-lg bg-muted/30">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={(checked) => handleAssetToggle(asset.id, checked as boolean)}
                      />

                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-medium">{asset.name}</h4>
                            <p className="text-sm text-muted-foreground">
                              Available: {asset.quantity} {asset.unitOfMeasurement}
                            </p>
                          </div>
                          {isSelected && (
                            <div className="w-24">
                              <Input
                                type="number"
                                min="1"
                                max={asset.quantity}
                                value={selectedQuantity}
                                onChange={(e) => handleQuantityChange(asset.id, parseInt(e.target.value) || 0)}
                                className="border-0 bg-background focus:bg-background transition-all duration-300 text-center"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Return To Site Dropdown */}
            <div className="mt-6">
              <Label htmlFor="returnToSite">Return To</Label>
              <Select value={returnToSiteId} onValueChange={setReturnToSiteId}>
                <SelectTrigger id="returnToSite" className="border-0 bg-muted/50 focus:bg-background transition-all duration-300">
                  <SelectValue placeholder="Select return location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="office">Office</SelectItem>
                  {returnToSites.map(siteOption => (
                    <SelectItem key={siteOption.id} value={siteOption.id}>
                      {siteOption.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            </div>

            {/* Summary */}
            {selectedItems.length > 0 && (
              <div className="p-4 bg-primary/5 rounded-lg">
                <h4 className="font-medium mb-2">Return Summary</h4>
                <div className="space-y-2">
                  {selectedItems.map((item) => {
                    const asset = siteAssets.find(a => a.id === item.assetId);
                    return (
                      <div key={item.assetId} className="flex justify-between items-center text-sm">
                        <span>{asset?.name}</span>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min="1"
                            max={asset?.quantity}
                            value={item.quantity}
                            onChange={(e) => handleQuantityChange(item.assetId, parseInt(e.target.value) || 0)}
                            className="w-16 text-center border-0 bg-background focus:bg-background"
                          />
                          <span>{asset?.unitOfMeasurement}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between font-medium">
                    <span>Total Items:</span>
                    <span>{selectedItems.reduce((sum, item) => sum + item.quantity, 0)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-4 pt-4">
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-gradient-primary"
                disabled={selectedItems.length === 0}
              >
                Create Return Waybill
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Site, Asset, Employee, WaybillItem } from "@/types/asset";
import { MapPin, Package } from "lucide-react";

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
    service: string;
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
  const [service, setService] = useState("dewatering");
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
      returnToSiteId: returnToSiteId,
      items: waybillItems,
      driverName,
      vehicle,
      purpose,
      service,
      expectedReturnDate: expectedReturnDate ? new Date(expectedReturnDate) : undefined
    });
  };

  return (
    <Dialog open={true} onOpenChange={open => !open && onCancel()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Prepare Return Waybill - {site.name}
          </DialogTitle>
          <p className="text-muted-foreground">{site.location}</p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Driver and Vehicle */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="driver">Driver *</Label>
              <Select value={driverName} onValueChange={setDriverName}>
                <SelectTrigger>
                  <SelectValue placeholder="Select driver" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((employee) => (
                    <SelectItem key={employee.id} value={employee.name}>
                      {employee.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

              <div className="space-y-2">
                <Label htmlFor="vehicle">Vehicle *</Label>
                <Select value={vehicle} onValueChange={setVehicle}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select vehicle" />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicles && vehicles.length > 0 ? (
                      vehicles.map((vehicleOption, index) => (
                        <SelectItem key={index} value={vehicleOption}>
                          {vehicleOption}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="" disabled>No vehicles available</SelectItem>
                    )}
                  </SelectContent>
                </Select>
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
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="returnDate">Expected Return Date</Label>
              <Input
                id="returnDate"
                type="date"
                value={expectedReturnDate}
                onChange={(e) => setExpectedReturnDate(e.target.value)}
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
                                className="text-center"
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
            <div className="space-y-2">
              <Label htmlFor="returnToSite">Return To</Label>
              <Select value={returnToSiteId} onValueChange={setReturnToSiteId}>
                <SelectTrigger>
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
                          <input
                            type="number"
                            min="1"
                            max={asset?.quantity}
                            value={item.quantity}
                            onChange={(e) => {
                              const val = Math.min(Math.max(1, parseInt(e.target.value) || 1), asset?.quantity || 1);
                              handleQuantityChange(item.assetId, val);
                            }}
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
              disabled={selectedItems.length === 0}
            >
              Create Return
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

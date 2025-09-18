import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Waybill, ReturnBill, ReturnItem } from "@/types/asset";
import { RotateCcw, Save, X } from "lucide-react";

interface ReturnFormProps {
  waybill: Waybill;
  onSubmit: (returnData: Omit<ReturnBill, 'id'>) => void;
  onClose: () => void;
}

export const ReturnForm = ({ waybill, onSubmit, onClose }: ReturnFormProps) => {
  const [formData, setFormData] = useState({
    receivedBy: '',
    notes: '',
    items: waybill.items.map(item => ({
      assetId: item.assetId,
      assetName: item.assetName,
      quantity: item.quantity - item.returnedQuantity,
      condition: 'good' as 'good' | 'damaged' | 'missing'
    }))
  });

  const handleItemChange = (index: number, field: keyof ReturnItem, value: any) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.receivedBy) {
      return;
    }

    const returnData: Omit<ReturnBill, 'id'> = {
      waybillId: waybill.id,
      items: formData.items.filter(item => item.quantity > 0),
      returnDate: new Date(),
      receivedBy: formData.receivedBy,
      condition: 'good', // Overall condition can be calculated
      notes: formData.notes,
      status: 'completed'
    };

    onSubmit(returnData);
  };

  const getConditionBadge = (condition: 'good' | 'damaged' | 'missing') => {
    switch (condition) {
      case 'good':
        return <Badge className="bg-gradient-success">Good</Badge>;
      case 'damaged':
        return <Badge className="bg-gradient-warning text-warning-foreground">Damaged</Badge>;
      case 'missing':
        return <Badge variant="destructive">Missing</Badge>;
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto border-0 shadow-strong">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center">
              <RotateCcw className="h-5 w-5 text-white" />
            </div>
            <div>
              <DialogTitle className="text-2xl">Process Return</DialogTitle>
              <p className="text-muted-foreground">Waybill {waybill.id}</p>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Return Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="receivedBy">Received By *</Label>
              <Input
                id="receivedBy"
                value={formData.receivedBy}
                onChange={(e) => setFormData({...formData, receivedBy: e.target.value})}
                placeholder="Enter name of person receiving items"
                className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Return Date</Label>
              <div className="h-10 flex items-center px-3 bg-muted/50 rounded-md">
                <span className="text-sm">{new Date().toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Items to Return */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Items to Return</h3>
            <div className="space-y-4">
              {formData.items.map((item, index) => {
                const originalItem = waybill.items.find(wi => wi.assetId === item.assetId);
                const maxQuantity = originalItem ? originalItem.quantity - originalItem.returnedQuantity : 0;
                
                return (
                  <div key={index} className="border rounded-lg p-4 bg-muted/30">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                      <div>
                        <Label className="text-sm">Asset</Label>
                        <div className="font-medium">{item.assetName}</div>
                        <div className="text-xs text-muted-foreground">
                          Outstanding: {maxQuantity} units
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>Quantity Returning</Label>
                        <Input
                          type="number"
                          min="0"
                          max={maxQuantity}
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 0)}
                          className="border-0 bg-background"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Condition</Label>
                        <Select
                          value={item.condition}
                          onValueChange={(value: 'good' | 'damaged' | 'missing') => 
                            handleItemChange(index, 'condition', value)
                          }
                        >
                          <SelectTrigger className="border-0 bg-background">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="good">Good</SelectItem>
                            <SelectItem value="damaged">Damaged</SelectItem>
                            <SelectItem value="missing">Missing</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex items-center">
                        {getConditionBadge(item.condition)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              placeholder="Add any notes about the return..."
              className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
              rows={3}
            />
          </div>

          {/* Summary */}
          <div className="bg-muted/30 p-4 rounded-lg">
            <h4 className="font-medium mb-2">Return Summary</h4>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Total Items</p>
                <p className="font-medium">{formData.items.filter(item => item.quantity > 0).length}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Good Condition</p>
                <p className="font-medium text-success">
                  {formData.items.filter(item => item.condition === 'good' && item.quantity > 0).length}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Issues</p>
                <p className="font-medium text-warning">
                  {formData.items.filter(item => item.condition !== 'good' && item.quantity > 0).length}
                </p>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose} 
              className="flex-1 hover:bg-muted transition-all duration-300"
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="flex-1 bg-gradient-primary hover:scale-105 transition-all duration-300 shadow-medium"
            >
              <Save className="h-4 w-4 mr-2" />
              Process Return
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
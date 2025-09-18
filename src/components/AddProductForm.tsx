import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Product } from "./InventoryDashboard";
import { useState } from "react";
import { Package } from "lucide-react";

interface AddProductFormProps {
  onSubmit: (product: Omit<Product, 'id' | 'lastUpdated'>) => void;
  onClose: () => void;
}

const categories = [
  "Electronics",
  "Food & Beverage", 
  "Furniture",
  "Stationery",
  "Clothing",
  "Beauty & Health",
  "Sports & Recreation",
  "Automotive",
  "Home & Garden",
  "Books & Media"
];

const suppliers = [
  "TechCorp",
  "Bean Masters",
  "Furniture Plus",
  "Paper Co.",
  "Fashion Forward",
  "Beauty Supply Co.",
  "Sports World",
  "Auto Parts Inc.",
  "Garden Center",
  "Book Distributors"
];

export const AddProductForm = ({ onSubmit, onClose }: AddProductFormProps) => {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    stock: 0,
    price: 0,
    sku: '',
    supplier: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.category || !formData.sku || !formData.supplier) {
      return;
    }

    const status: Product['status'] = 
      formData.stock === 0 ? 'out-of-stock' : 
      formData.stock < 20 ? 'low-stock' : 
      'in-stock';

    onSubmit({
      ...formData,
      status
    });

    setFormData({
      name: '',
      category: '',
      stock: 0,
      price: 0,
      sku: '',
      supplier: ''
    });
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md border-0 shadow-strong animate-bounce-in">
        <DialogHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center mb-4">
            <Package className="h-6 w-6 text-white" />
          </div>
          <DialogTitle className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Add New Product
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">Product Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Enter product name"
                className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="sku" className="text-sm font-medium">SKU</Label>
              <Input
                id="sku"
                value={formData.sku}
                onChange={(e) => setFormData({...formData, sku: e.target.value})}
                placeholder="e.g. PRD-001"
                className="border-0 bg-muted/50 focus:bg-background transition-all duration-300 font-mono"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category" className="text-sm font-medium">Category</Label>
              <Select onValueChange={(value) => setFormData({...formData, category: value})}>
                <SelectTrigger className="border-0 bg-muted/50 focus:bg-background transition-all duration-300">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="supplier" className="text-sm font-medium">Supplier</Label>
              <Select onValueChange={(value) => setFormData({...formData, supplier: value})}>
                <SelectTrigger className="border-0 bg-muted/50 focus:bg-background transition-all duration-300">
                  <SelectValue placeholder="Select supplier" />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((supplier) => (
                    <SelectItem key={supplier} value={supplier}>
                      {supplier}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="stock" className="text-sm font-medium">Stock Quantity</Label>
              <Input
                id="stock"
                type="number"
                min="0"
                value={formData.stock}
                onChange={(e) => setFormData({...formData, stock: parseInt(e.target.value) || 0})}
                placeholder="0"
                className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price" className="text-sm font-medium">Price ($)</Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value) || 0})}
                placeholder="0.00"
                className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose} 
              className="flex-1 hover:bg-muted transition-all duration-300"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="flex-1 bg-gradient-primary hover:scale-105 transition-all duration-300 shadow-medium"
            >
              Add Product
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
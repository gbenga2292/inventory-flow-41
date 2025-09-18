import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Package, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";
import { useState } from "react";
import { ProductTable } from "./ProductTable";
import { AddProductForm } from "./AddProductForm";

export interface Product {
  id: string;
  name: string;
  category: string;
  stock: number;
  price: number;
  sku: string;
  supplier: string;
  lastUpdated: string;
  status: 'in-stock' | 'low-stock' | 'out-of-stock';
}

const initialProducts: Product[] = [
  {
    id: '1',
    name: 'Wireless Headphones',
    category: 'Electronics',
    stock: 45,
    price: 89.99,
    sku: 'WH-001',
    supplier: 'TechCorp',
    lastUpdated: '2024-01-15',
    status: 'in-stock'
  },
  {
    id: '2',
    name: 'Coffee Beans - Premium',
    category: 'Food & Beverage',
    stock: 12,
    price: 24.99,
    sku: 'CB-002',
    supplier: 'Bean Masters',
    lastUpdated: '2024-01-14',
    status: 'low-stock'
  },
  {
    id: '3',
    name: 'Office Chair',
    category: 'Furniture',
    stock: 0,
    price: 199.99,
    sku: 'OC-003',
    supplier: 'Furniture Plus',
    lastUpdated: '2024-01-13',
    status: 'out-of-stock'
  },
  {
    id: '4',
    name: 'Notebook Set',
    category: 'Stationery',
    stock: 78,
    price: 15.99,
    sku: 'NB-004',
    supplier: 'Paper Co.',
    lastUpdated: '2024-01-16',
    status: 'in-stock'
  }
];

export const InventoryDashboard = () => {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [showAddForm, setShowAddForm] = useState(false);

  const totalProducts = products.length;
  const totalValue = products.reduce((sum, product) => sum + (product.stock * product.price), 0);
  const lowStockItems = products.filter(p => p.status === 'low-stock' || p.status === 'out-of-stock').length;
  const inStockItems = products.filter(p => p.status === 'in-stock').length;

  const handleAddProduct = (newProduct: Omit<Product, 'id' | 'lastUpdated'>) => {
    const product: Product = {
      ...newProduct,
      id: Date.now().toString(),
      lastUpdated: new Date().toISOString().split('T')[0],
    };
    setProducts([...products, product]);
    setShowAddForm(false);
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    setProducts(products.map(p => p.id === updatedProduct.id ? updatedProduct : p));
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
  };

  return (
    <div className="min-h-screen bg-background p-6 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Inventory Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage your products and track inventory levels
          </p>
        </div>
        <Button 
          onClick={() => setShowAddForm(true)}
          className="bg-gradient-primary hover:scale-105 transition-all duration-300 shadow-medium"
          size="lg"
        >
          <Plus className="mr-2 h-5 w-5" />
          Add Product
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-0 shadow-soft hover:shadow-medium transition-all duration-300 animate-slide-up">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Package className="h-4 w-4" />
              Total Products
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{totalProducts}</div>
            <Badge variant="secondary" className="mt-2">Active items</Badge>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-soft hover:shadow-medium transition-all duration-300 animate-slide-up" style={{animationDelay: '0.1s'}}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Total Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">${totalValue.toLocaleString()}</div>
            <Badge variant="secondary" className="mt-2">Inventory worth</Badge>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-soft hover:shadow-medium transition-all duration-300 animate-slide-up" style={{animationDelay: '0.2s'}}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              In Stock
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">{inStockItems}</div>
            <Badge className="mt-2 bg-gradient-success">Available</Badge>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-soft hover:shadow-medium transition-all duration-300 animate-slide-up" style={{animationDelay: '0.3s'}}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Low Stock
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-warning">{lowStockItems}</div>
            <Badge className="mt-2 bg-gradient-warning text-warning-foreground">
              Needs attention
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Product Table */}
      <Card className="border-0 shadow-soft animate-slide-up" style={{animationDelay: '0.4s'}}>
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Product Inventory</CardTitle>
        </CardHeader>
        <CardContent>
          <ProductTable 
            products={products}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
          />
        </CardContent>
      </Card>

      {/* Add Product Form Modal */}
      {showAddForm && (
        <AddProductForm 
          onSubmit={handleAddProduct}
          onClose={() => setShowAddForm(false)}
        />
      )}
    </div>
  );
};
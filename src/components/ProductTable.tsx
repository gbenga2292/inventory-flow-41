import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Product } from "./InventoryDashboard";
import { Edit2, Trash2, Search } from "lucide-react";
import { useState } from "react";

interface ProductTableProps {
  products: Product[];
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
}

export const ProductTable = ({ products, onUpdateProduct, onDeleteProduct }: ProductTableProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Product>>({});

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: Product['status']) => {
    switch (status) {
      case 'in-stock':
        return <Badge className="bg-gradient-success">In Stock</Badge>;
      case 'low-stock':
        return <Badge className="bg-gradient-warning text-warning-foreground">Low Stock</Badge>;
      case 'out-of-stock':
        return <Badge variant="destructive">Out of Stock</Badge>;
    }
  };

  const handleEdit = (product: Product) => {
    setEditingId(product.id);
    setEditForm(product);
  };

  const handleSave = () => {
    if (editingId && editForm) {
      const updatedProduct = {
        ...editForm as Product,
        lastUpdated: new Date().toISOString().split('T')[0],
        status: (editForm.stock || 0) === 0 ? 'out-of-stock' as const : 
                (editForm.stock || 0) < 20 ? 'low-stock' as const : 
                'in-stock' as const
      };
      onUpdateProduct(updatedProduct);
      setEditingId(null);
      setEditForm({});
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditForm({});
  };

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Search products by name, category, or SKU..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 border-0 bg-muted/50 focus:bg-background transition-all duration-300"
        />
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border/50 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30">
              <TableHead className="font-semibold">Product Name</TableHead>
              <TableHead className="font-semibold">SKU</TableHead>
              <TableHead className="font-semibold">Category</TableHead>
              <TableHead className="font-semibold">Stock</TableHead>
              <TableHead className="font-semibold">Price</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold">Supplier</TableHead>
              <TableHead className="font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.map((product) => (
              <TableRow 
                key={product.id} 
                className="hover:bg-muted/20 transition-colors duration-200"
              >
                {editingId === product.id ? (
                  <>
                    <TableCell>
                      <Input
                        value={editForm.name || ''}
                        onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                        className="h-8"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        value={editForm.sku || ''}
                        onChange={(e) => setEditForm({...editForm, sku: e.target.value})}
                        className="h-8"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        value={editForm.category || ''}
                        onChange={(e) => setEditForm({...editForm, category: e.target.value})}
                        className="h-8"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        value={editForm.stock || 0}
                        onChange={(e) => setEditForm({...editForm, stock: parseInt(e.target.value) || 0})}
                        className="h-8"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.01"
                        value={editForm.price || 0}
                        onChange={(e) => setEditForm({...editForm, price: parseFloat(e.target.value) || 0})}
                        className="h-8"
                      />
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(
                        (editForm.stock || 0) === 0 ? 'out-of-stock' : 
                        (editForm.stock || 0) < 20 ? 'low-stock' : 
                        'in-stock'
                      )}
                    </TableCell>
                    <TableCell>
                      <Input
                        value={editForm.supplier || ''}
                        onChange={(e) => setEditForm({...editForm, supplier: e.target.value})}
                        className="h-8"
                      />
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button size="sm" onClick={handleSave} className="h-8">
                        Save
                      </Button>
                      <Button size="sm" variant="outline" onClick={handleCancel} className="h-8">
                        Cancel
                      </Button>
                    </TableCell>
                  </>
                ) : (
                  <>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell className="font-mono text-sm">{product.sku}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell className="font-semibold">{product.stock}</TableCell>
                    <TableCell>${product.price.toFixed(2)}</TableCell>
                    <TableCell>{getStatusBadge(product.status)}</TableCell>
                    <TableCell>{product.supplier}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(product)}
                          className="h-8 w-8 p-0 hover:bg-primary hover:text-primary-foreground transition-colors"
                        >
                          <Edit2 className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onDeleteProduct(product.id)}
                          className="h-8 w-8 p-0 hover:bg-destructive hover:text-destructive-foreground transition-colors"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">No products found matching your search.</p>
        </div>
      )}
    </div>
  );
};
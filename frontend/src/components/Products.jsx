import React, { useEffect, useState } from 'react';
import { productApi } from '../services/api';
import { Plus, Edit3, Trash2, Search, X, Package } from 'lucide-react';
import { useToast } from './Toast';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');

  const { showToast } = useToast();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await productApi.getAll();
      setProducts(response.data);
    } catch (err) {
      console.error(err);
      showToast('Failed to load products.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openAddModal = () => {
    setCurrentProduct(null);
    setName('');
    setSku('');
    setPrice('');
    setQuantity('');
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setCurrentProduct(product);
    setName(product.name);
    setSku(product.sku);
    setPrice(product.price.toString());
    setQuantity(product.quantity.toString());
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!name.trim()) return showToast('Product name is required', 'error');
    if (!sku.trim()) return showToast('SKU is required', 'error');
    if (parseFloat(price) < 0 || isNaN(parseFloat(price))) return showToast('Price must be non-negative', 'error');
    if (parseInt(quantity) < 0 || isNaN(parseInt(quantity))) return showToast('Quantity must be non-negative', 'error');

    const payload = {
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      price: parseFloat(price),
      quantity: parseInt(quantity)
    };

    try {
      if (currentProduct) {
        await productApi.update(currentProduct.id, payload);
        showToast('Product updated successfully!');
      } else {
        await productApi.create(payload);
        showToast('Product added successfully!');
      }
      setModalOpen(false);
      fetchProducts();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.detail || 'An error occurred while saving the product.';
      showToast(errMsg, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      const response = await productApi.delete(id);
      showToast(response.data.detail || 'Product deleted successfully.');
      fetchProducts();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.detail || 'Could not delete product.';
      showToast(errMsg, 'error');
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900">Products</h2>
          <p className="text-sm text-zinc-500">Create, view, edit, and delete products in your inventory.</p>
        </div>
        <Button onClick={openAddModal} className="w-fit gap-2 bg-zinc-900 text-zinc-100 hover:bg-zinc-800">
          <Plus size={16} />
          Add Product
        </Button>
      </div>

      <div className="relative flex items-center max-w-md">
        <Search className="absolute left-3 h-4 w-4 text-zinc-400" />
        <Input
          type="text"
          placeholder="Filter by Name or SKU..."
          className="pl-9 pr-8 bg-white border-zinc-200 text-zinc-900 focus-visible:ring-zinc-200 focus-visible:ring-offset-white"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-3 text-zinc-400 hover:text-zinc-650">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <Card className="bg-white border-zinc-200/80 shadow-sm">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-200 border-t-zinc-950 mb-2"></div>
              <p className="text-sm">Loading items catalog...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center text-zinc-500">
              <Package className="h-10 w-10 text-zinc-300 mb-3" />
              <p className="text-sm font-medium text-zinc-800">No products found</p>
              <p className="text-xs text-zinc-500 mt-1">
                {products.length === 0
                  ? "Get started by adding your first product to inventory."
                  : "No products match your search keyword."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-zinc-50/70 border-zinc-200">
                  <TableRow className="border-zinc-200">
                    <TableHead className="text-zinc-500 font-medium w-16">ID</TableHead>
                    <TableHead className="text-zinc-500 font-medium">Product</TableHead>
                    <TableHead className="text-zinc-500 font-medium">SKU</TableHead>
                    <TableHead className="text-zinc-500 font-medium text-right">Price</TableHead>
                    <TableHead className="text-zinc-500 font-medium text-right">Stock Level</TableHead>
                    <TableHead className="text-zinc-500 font-medium text-right w-24">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.map((product) => (
                    <TableRow key={product.id} className="border-zinc-200/60 hover:bg-zinc-50/50">
                      <TableCell className="text-zinc-500 font-mono text-xs">#{product.id}</TableCell>
                      <TableCell className="font-semibold text-zinc-900">{product.name}</TableCell>
                      <TableCell className="font-mono text-xs text-zinc-500"><code>{product.sku}</code></TableCell>
                      <TableCell className="text-right text-zinc-650">${product.price.toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                          product.quantity === 0
                            ? 'bg-red-500/10 text-red-700 ring-red-500/20'
                            : product.quantity <= 5
                              ? 'bg-amber-500/10 text-amber-700 ring-amber-500/20'
                              : 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/20'
                        }`}>
                          {product.quantity} units
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Edit Product"
                            className="h-8 w-8 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
                            onClick={() => openEditModal(product)}
                          >
                            <Edit3 size={14} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Delete Product"
                            className="h-8 w-8 text-zinc-500 hover:text-red-655 hover:bg-red-500/10"
                            onClick={() => handleDelete(product.id)}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="bg-white border-zinc-200 text-zinc-900 sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-zinc-900">
              {currentProduct ? 'Edit Product Catalog Details' : 'Add New Product to Inventory'}
            </DialogTitle>
            <DialogDescription className="text-zinc-550 text-xs">
              Complete catalog registration fields. SKU code must be globally unique.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4 py-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-600">Product Name</label>
              <Input
                type="text"
                className="bg-white border-zinc-200 text-zinc-900 focus-visible:ring-zinc-200"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Wireless Mouse"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-650">SKU / Code</label>
              <Input
                type="text"
                className="bg-white border-zinc-200 text-zinc-900 focus-visible:ring-zinc-200 font-mono"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="e.g. MOUSE-WRLS-01"
                required
                disabled={!!currentProduct}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-600">Unit Price ($)</label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  className="bg-white border-zinc-200 text-zinc-900 focus-visible:ring-zinc-200"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 29.99"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-600">Stock Qty</label>
                <Input
                  type="number"
                  min="0"
                  className="bg-white border-zinc-200 text-zinc-900 focus-visible:ring-zinc-200"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="e.g. 100"
                  required
                />
              </div>
            </div>

            <DialogFooter className="pt-4 border-t border-zinc-200 gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
                className="border-zinc-200 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900"
              >
                Cancel
              </Button>
              <Button type="submit" className="bg-zinc-900 text-zinc-100 hover:bg-zinc-800">
                {currentProduct ? 'Save Changes' : 'Create Product'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Products;

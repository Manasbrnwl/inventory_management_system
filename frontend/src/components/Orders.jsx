import React, { useEffect, useState } from 'react';
import { orderApi, customerApi, productApi } from '../services/api';
import { Plus, Trash2, Eye, ShoppingCart } from 'lucide-react';
import { useToast } from './Toast';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([{ product_id: '', quantity: 1 }]);

  const { showToast } = useToast();

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [ordersRes, customersRes, productsRes] = await Promise.all([
        orderApi.getAll(),
        customerApi.getAll(),
        productApi.getAll()
      ]);
      setOrders(ordersRes.data);
      setCustomers(customersRes.data);
      setProducts(productsRes.data);
    } catch (err) {
      console.error(err);
      showToast('Failed to load order system data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const openAddModal = () => {
    if (customers.length === 0) {
      return showToast('Please register at least one customer first.', 'error');
    }
    if (products.length === 0) {
      return showToast('Please add products to inventory first.', 'error');
    }
    setCustomerId(customers[0]?.id.toString() || '');
    setItems([{ product_id: products[0]?.id.toString() || '', quantity: 1 }]);
    setModalOpen(true);
  };

  const handleAddItemRow = () => {
    const defaultProduct = products[0]?.id.toString() || '';
    setItems([...items, { product_id: defaultProduct, quantity: 1 }]);
  };

  const handleRemoveItemRow = (index) => {
    if (items.length === 1) return showToast('Order must contain at least one product.', 'error');
    const newItems = [...items];
    newItems.splice(index, 1);
    setItems(newItems);
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    if (field === 'product_id') {
      newItems[index].product_id = value;
    } else if (field === 'quantity') {
      newItems[index].quantity = parseInt(value) || 0;
    }
    setItems(newItems);
  };

  const calculateFormTotal = () => {
    return items.reduce((sum, item) => {
      const prod = products.find(p => p.id.toString() === item.product_id.toString());
      if (prod) {
        return sum + (prod.price * item.quantity);
      }
      return sum;
    }, 0);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!customerId) return showToast('Please select a customer', 'error');

    for (let i = 0; i < items.length; i++) {
      if (!items[i].product_id) return showToast(`Please select a product for line ${i + 1}`, 'error');
      if (items[i].quantity <= 0) return showToast(`Quantity must be greater than zero for line ${i + 1}`, 'error');

      const prod = products.find(p => p.id.toString() === items[i].product_id.toString());
      if (prod && prod.quantity < items[i].quantity) {
        return showToast(`Insufficient stock for '${prod.name}'. Available: ${prod.quantity}.`, 'error');
      }
    }

    const payload = {
      customer_id: parseInt(customerId),
      items: items.map(item => ({
        product_id: parseInt(item.product_id),
        quantity: item.quantity
      }))
    };

    try {
      await orderApi.create(payload);
      showToast('Order created successfully!');
      setModalOpen(false);
      fetchInitialData();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.detail || 'Failed to place the order.';
      showToast(errMsg, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this order? This will delete the order record and restore items to product inventory.')) return;

    try {
      const response = await orderApi.delete(id);
      showToast(response.data.detail || 'Order cancelled successfully.');
      fetchInitialData();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.detail || 'Could not cancel order.';
      showToast(errMsg, 'error');
    }
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setDetailModalOpen(true);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900">Orders</h2>
          <p className="text-sm text-zinc-500">Generate customer receipts, track catalog sales, and cancel orders.</p>
        </div>
        <Button onClick={openAddModal} className="w-fit gap-2 bg-zinc-900 text-zinc-100 hover:bg-zinc-800">
          <Plus size={16} />
          Create Order
        </Button>
      </div>

      <Card className="bg-white border-zinc-200/80 shadow-sm">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-zinc-550">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-200 border-t-zinc-950 mb-2"></div>
              <p className="text-sm">Loading transactions list...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center text-zinc-500">
              <ShoppingCart className="h-10 w-10 text-zinc-300 mb-3" />
              <p className="text-sm font-medium text-zinc-800">No orders found</p>
              <p className="text-xs text-zinc-550 mt-1">
                Click 'Create Order' to record your first sale.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-zinc-50/70 border-zinc-200">
                  <TableRow className="border-zinc-200">
                    <TableHead className="text-zinc-500 font-medium w-24">Order ID</TableHead>
                    <TableHead className="text-zinc-500 font-medium">Customer</TableHead>
                    <TableHead className="text-zinc-500 font-medium">Total Items</TableHead>
                    <TableHead className="text-zinc-500 font-medium text-right">Total Amount</TableHead>
                    <TableHead className="text-zinc-500 font-medium">Order Date</TableHead>
                    <TableHead className="text-zinc-500 font-medium text-right w-24">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id} className="border-zinc-200/60 hover:bg-zinc-50/50">
                      <TableCell className="text-zinc-500 font-mono text-xs">#{order.id}</TableCell>
                      <TableCell className="font-semibold text-zinc-900">
                        {order.customer ? order.customer.name : `Customer ID ${order.customer_id}`}
                      </TableCell>
                      <TableCell className="text-zinc-650">
                        {order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0} items
                      </TableCell>
                      <TableCell className="text-right font-bold text-emerald-700">
                        ${order.total_amount.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-zinc-500 text-xs">
                        {new Date(order.created_at).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            title="View Receipt Details"
                            className="h-8 w-8 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
                            onClick={() => handleViewDetails(order)}
                          >
                            <Eye size={14} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Cancel Order"
                            className="h-8 w-8 text-zinc-500 hover:text-red-656 hover:bg-red-500/10"
                            onClick={() => handleDelete(order.id)}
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
        <DialogContent className="bg-white border-zinc-200 text-zinc-900 sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="text-zinc-900">Create Sales Invoice</DialogTitle>
            <DialogDescription className="text-zinc-550 text-xs">
              Select target customer profile and build item lists. Stocks will be deducted instantly.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-5 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-600">Customer Reference</label>
              <select
                className="flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-200"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                required
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id} className="bg-white text-zinc-900">
                    {c.name} ({c.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5">
              <label className="text-xs font-semibold text-zinc-600">Order Line Items</label>
              <div className="max-h-[220px] overflow-y-auto space-y-3 pr-1">
                {items.map((item, index) => {
                  return (
                    <div key={index} className="flex gap-3 items-end bg-zinc-50/50 p-3 rounded-lg border border-zinc-200">
                      <div className="flex-[3] space-y-1">
                        <span className="text-[10px] uppercase font-bold text-zinc-500">Product</span>
                        <select
                          className="flex h-9 w-full rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-xs text-zinc-900 focus-visible:outline-none"
                          value={item.product_id}
                          onChange={(e) => handleItemChange(index, 'product_id', e.target.value)}
                          required
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id} className="bg-white text-zinc-900 text-xs">
                              {p.name} — ${p.price.toFixed(2)} [Stock: {p.quantity}]
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex-[1] space-y-1">
                        <span className="text-[10px] uppercase font-bold text-zinc-500">Qty</span>
                        <Input
                          type="number"
                          min="1"
                          className="h-9 bg-white border-zinc-200 text-zinc-900"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                          required
                        />
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveItemRow(index)}
                        className="h-9 w-9 text-zinc-500 hover:text-red-656 hover:bg-red-500/10 border border-zinc-200 bg-white"
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  );
                })}
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={handleAddItemRow}
                className="w-full text-xs border-zinc-200 hover:bg-zinc-50 text-zinc-700 hover:text-zinc-900 border-dashed"
              >
                + Add Another Product Line
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-50/70 border border-zinc-200">
              <span className="text-sm font-semibold text-zinc-500">Total Invoice Amount:</span>
              <span className="text-xl font-bold text-emerald-700">
                ${calculateFormTotal().toFixed(2)}
              </span>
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
                Submit Order
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
        <DialogContent className="bg-white border-zinc-200 text-zinc-900 sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle className="text-zinc-900">Order Invoice Receipt</DialogTitle>
            <DialogDescription className="text-zinc-550 text-xs">
              Detailed breakdown of items purchased and client summary.
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-6 py-2">
              <div className="grid grid-cols-2 gap-6 bg-zinc-50/50 p-4 rounded-lg border border-zinc-200">
                <div className="space-y-1">
                  <h4 className="text-xs uppercase font-bold text-zinc-500">Bill To:</h4>
                  {selectedOrder.customer ? (
                    <div className="text-sm">
                      <p className="font-semibold text-zinc-900">{selectedOrder.customer.name}</p>
                      <p className="text-zinc-555 text-xs">{selectedOrder.customer.email}</p>
                      <p className="text-zinc-555 text-xs">{selectedOrder.customer.phone}</p>
                    </div>
                  ) : (
                    <p className="text-sm text-zinc-800">Customer ID: {selectedOrder.customer_id}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <h4 className="text-xs uppercase font-bold text-zinc-500">Invoice Info:</h4>
                  <div className="text-sm text-zinc-700">
                    <p>Order Reference: <span className="font-mono text-xs text-zinc-500">#{selectedOrder.id}</span></p>
                    <p>Date: <span className="text-xs text-zinc-555">{new Date(selectedOrder.created_at).toLocaleString()}</span></p>
                    <p className="mt-1">Total: <span className="font-bold text-emerald-700">${selectedOrder.total_amount.toFixed(2)}</span></p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs uppercase font-bold text-zinc-500">Purchased Items</h4>
                <div className="border border-zinc-200 rounded-md overflow-hidden">
                  <Table>
                    <TableHeader className="bg-zinc-50/70 border-zinc-200">
                      <TableRow className="border-zinc-200 hover:bg-transparent">
                        <TableHead className="text-zinc-500 font-medium">Product</TableHead>
                        <TableHead className="text-zinc-500 font-medium text-right w-24">Unit Price</TableHead>
                        <TableHead className="text-zinc-500 font-medium text-right w-16">Qty</TableHead>
                        <TableHead className="text-zinc-500 font-medium text-right w-24">Subtotal</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedOrder.items?.map((item) => (
                        <TableRow key={item.id} className="border-zinc-200/60 hover:bg-zinc-50/50">
                          <TableCell className="font-medium text-zinc-900">
                            {item.product_name || `Product ID ${item.product_id}`}
                          </TableCell>
                          <TableCell className="text-right text-zinc-650">${item.price.toFixed(2)}</TableCell>
                          <TableCell className="text-right text-zinc-800">{item.quantity}</TableCell>
                          <TableCell className="text-right font-semibold text-zinc-900">
                            ${(item.price * item.quantity).toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              <DialogFooter className="pt-4 border-t border-zinc-200">
                <Button
                  onClick={() => setDetailModalOpen(false)}
                  className="bg-zinc-900 text-zinc-100 hover:bg-zinc-800 w-full sm:w-auto"
                >
                  Close Invoice
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Orders;

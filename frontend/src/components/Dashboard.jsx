import React, { useEffect, useState } from 'react';
import { dashboardApi } from '../services/api';
import { Package, Users, ShoppingCart, AlertTriangle, RefreshCw, CheckCircle2 } from 'lucide-react';
import { useToast } from './Toast';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const fetchSummary = async () => {
    setLoading(true);
    try {
      const response = await dashboardApi.getSummary();
      setSummary(response.data);
    } catch (err) {
      console.error(err);
      showToast('Failed to fetch dashboard metrics.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-300 border-t-zinc-900"></div>
        <p className="mt-4 text-sm text-zinc-500">Loading dashboard statistics...</p>
      </div>
    );
  }

  const lowStockCount = summary?.low_stock_products?.length || 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900">Dashboard</h2>
          <p className="text-sm text-zinc-500">Overview of your business inventory and orders.</p>
        </div>
        <Button variant="outline" onClick={fetchSummary} className="w-fit gap-2 border-zinc-200 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900">
          <RefreshCw size={14} className="animate-spin-slow" />
          Refresh Metrics
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-white border-zinc-200/80 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Total Products</span>
            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-600">
              <Package size={18} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-zinc-900">{summary?.total_products || 0}</div>
            <p className="text-xs text-zinc-500 mt-1">Unique items in catalog</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-zinc-200/80 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Total Customers</span>
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-600">
              <Users size={18} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-zinc-900">{summary?.total_customers || 0}</div>
            <p className="text-xs text-zinc-500 mt-1">Registered buyer profiles</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-zinc-200/80 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Total Orders</span>
            <div className="p-2 bg-amber-500/10 rounded-lg text-amber-600">
              <ShoppingCart size={18} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-zinc-900">{summary?.total_orders || 0}</div>
            <p className="text-xs text-zinc-500 mt-1">Sales transaction history</p>
          </CardContent>
        </Card>

        <Card className={`bg-white border-zinc-200/80 shadow-sm ${lowStockCount > 0 ? 'border-red-500/30' : ''}`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Critical Stock Alerts</span>
            <div className={`p-2 rounded-lg ${lowStockCount > 0 ? 'bg-red-500/10 text-red-600' : 'bg-zinc-100 text-zinc-500'}`}>
              <AlertTriangle size={18} />
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${lowStockCount > 0 ? 'text-red-600' : 'text-zinc-900'}`}>
              {lowStockCount}
            </div>
            <p className="text-xs text-zinc-500 mt-1">&le; 5 units threshold</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-3 bg-white border-zinc-200/80 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-semibold text-zinc-900 flex items-center gap-2">
                <AlertTriangle size={16} className="text-amber-500" />
                Low Stock Alert List
              </CardTitle>
              <CardDescription className="text-zinc-500 text-xs">Verify items with low or depleted quantities.</CardDescription>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-700 border border-amber-500/20 font-medium">
              Limit: &le; 5 units
            </span>
          </CardHeader>
          <CardContent>
            {lowStockCount === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-zinc-500">
                <CheckCircle2 className="h-10 w-10 text-emerald-500 mb-3" />
                <p className="text-sm font-medium text-zinc-800">All systems stocked</p>
                <p className="text-xs text-zinc-500 mt-1">No items under the low-stock threshold.</p>
              </div>
            ) : (
              <div className="border border-zinc-200 rounded-md overflow-hidden">
                <Table>
                  <TableHeader className="bg-zinc-50/70 border-zinc-200">
                    <TableRow className="hover:bg-transparent border-zinc-200">
                      <TableHead className="text-zinc-500 font-medium">Product</TableHead>
                      <TableHead className="text-zinc-500 font-medium">SKU</TableHead>
                      <TableHead className="text-zinc-500 font-medium text-right">Price</TableHead>
                      <TableHead className="text-zinc-500 font-medium text-right">Qty Left</TableHead>
                      <TableHead className="text-zinc-500 font-medium text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summary.low_stock_products.map((product) => (
                      <TableRow key={product.id} className="border-zinc-200/60 hover:bg-zinc-50/50">
                        <TableCell className="font-medium text-zinc-900">{product.name}</TableCell>
                        <TableCell className="font-mono text-xs text-zinc-500">{product.sku}</TableCell>
                        <TableCell className="text-right text-zinc-600">${product.price.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-semibold text-zinc-900">{product.quantity}</TableCell>
                        <TableCell className="text-right">
                          <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                            product.quantity === 0
                              ? 'bg-red-500/10 text-red-700 ring-red-500/20'
                              : 'bg-amber-500/10 text-amber-700 ring-amber-500/20'
                          }`}>
                            {product.quantity === 0 ? 'Out of Stock' : 'Low Stock'}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;

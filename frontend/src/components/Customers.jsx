import React, { useEffect, useState } from 'react';
import { customerApi } from '../services/api';
import { Plus, Trash2, Search, X, Users } from 'lucide-react';
import { useToast } from './Toast';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const { showToast } = useToast();

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const response = await customerApi.getAll();
      setCustomers(response.data);
    } catch (err) {
      console.error(err);
      showToast('Failed to load customers.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const openAddModal = () => {
    setName('');
    setEmail('');
    setPhone('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!name.trim()) return showToast('Customer name is required', 'error');
    if (!email.trim()) return showToast('Email address is required', 'error');
    if (!phone.trim()) return showToast('Phone number is required', 'error');

    const payload = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim()
    };

    try {
      await customerApi.create(payload);
      showToast('Customer added successfully!');
      setModalOpen(false);
      fetchCustomers();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.detail || 'An error occurred while creating the customer.';
      showToast(errMsg, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Warning: Deleting a customer will delete all of their orders and restore items to inventory stock. Do you wish to proceed?')) return;

    try {
      const response = await customerApi.delete(id);
      showToast(response.data.detail || 'Customer deleted successfully.');
      fetchCustomers();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.detail || 'Could not delete customer.';
      showToast(errMsg, 'error');
    }
  };

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900">Customers</h2>
          <p className="text-sm text-zinc-500">Manage your business client contacts and their profiles.</p>
        </div>
        <Button onClick={openAddModal} className="w-fit gap-2 bg-zinc-900 text-zinc-100 hover:bg-zinc-800">
          <Plus size={16} />
          Add Customer
        </Button>
      </div>

      <div className="relative flex items-center max-w-md">
        <Search className="absolute left-3 h-4 w-4 text-zinc-400" />
        <Input
          type="text"
          placeholder="Filter by Name or Email..."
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
            <div className="flex flex-col items-center justify-center py-20 text-zinc-550">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-200 border-t-zinc-950 mb-2"></div>
              <p className="text-sm">Loading client directory...</p>
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center text-zinc-500">
              <Users className="h-10 w-10 text-zinc-300 mb-3" />
              <p className="text-sm font-medium text-zinc-800">No customers found</p>
              <p className="text-xs text-zinc-550 mt-1">
                {customers.length === 0
                  ? "Get started by adding your first customer registration profile."
                  : "No customers match your search keyword."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-zinc-50/70 border-zinc-200">
                  <TableRow className="border-zinc-200">
                    <TableHead className="text-zinc-500 font-medium w-16">ID</TableHead>
                    <TableHead className="text-zinc-500 font-medium">Full Name</TableHead>
                    <TableHead className="text-zinc-500 font-medium">Email Address</TableHead>
                    <TableHead className="text-zinc-500 font-medium">Phone Number</TableHead>
                    <TableHead className="text-zinc-500 font-medium">Registered On</TableHead>
                    <TableHead className="text-zinc-500 font-medium text-right w-24">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCustomers.map((customer) => (
                    <TableRow key={customer.id} className="border-zinc-200/60 hover:bg-zinc-50/50">
                      <TableCell className="text-zinc-500 font-mono text-xs">#{customer.id}</TableCell>
                      <TableCell className="font-semibold text-zinc-900">{customer.name}</TableCell>
                      <TableCell className="text-zinc-650">{customer.email}</TableCell>
                      <TableCell className="text-zinc-600 font-mono text-xs">{customer.phone}</TableCell>
                      <TableCell className="text-zinc-500 text-xs">
                        {new Date(customer.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Delete Customer"
                          className="h-8 w-8 text-zinc-500 hover:text-red-656 hover:bg-red-500/10"
                          onClick={() => handleDelete(customer.id)}
                        >
                          <Trash2 size={14} />
                        </Button>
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
            <DialogTitle className="text-zinc-900">Register New Customer Profile</DialogTitle>
            <DialogDescription className="text-zinc-550 text-xs">
              Complete customer details. Deleting customer will release database relation entries.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4 py-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-600">Full Name</label>
              <Input
                type="text"
                className="bg-white border-zinc-200 text-zinc-900 focus-visible:ring-zinc-200"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. John Doe"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-600">Email Address</label>
              <Input
                type="email"
                className="bg-white border-zinc-200 text-zinc-900 focus-visible:ring-zinc-200"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. john.doe@example.com"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-600">Phone Number</label>
              <Input
                type="text"
                className="bg-white border-zinc-200 text-zinc-900 focus-visible:ring-zinc-200"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +1 555-0199"
                required
              />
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
                Register Customer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Customers;

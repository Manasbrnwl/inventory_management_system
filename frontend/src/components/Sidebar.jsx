import React from 'react';
import { LayoutDashboard, Package, Users, ShoppingCart, X } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
  ];

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col w-64 border-r border-zinc-200 bg-white text-zinc-900 transition-transform duration-300 md:translate-x-0 md:static ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header/Logo section */}
        <div className="flex h-16 items-center px-6 border-b border-zinc-200 gap-3 justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-zinc-100 shadow">
              <ShoppingCart size={16} />
            </div>
            <span className="font-semibold text-lg tracking-tight text-zinc-800">IMS Admin</span>
          </div>
          {isOpen && (
            <button
              className="p-1 rounded-md hover:bg-zinc-100 text-zinc-500 hover:text-zinc-800 md:hidden"
              onClick={() => setIsOpen(false)}
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false);
                }}
                className={`flex w-full items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-zinc-100 text-zinc-900'
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-zinc-900' : 'text-zinc-500'} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Footer section */}
        <div className="p-4 border-t border-zinc-200 bg-zinc-50 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-200 border border-zinc-300 text-zinc-700 text-sm font-semibold select-none">
            AD
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-medium text-zinc-800 truncate">Admin User</span>
            <span className="text-xs text-zinc-500 truncate">Inventory Manager</span>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

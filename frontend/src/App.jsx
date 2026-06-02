import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Products from './components/Products';
import Customers from './components/Customers';
import Orders from './components/Orders';
import { ToastProvider } from './components/Toast';
import { Menu } from 'lucide-react';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'products':
        return <Products />;
      case 'customers':
        return <Customers />;
      case 'orders':
        return <Orders />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <ToastProvider>
      <div className="bg-zinc-50 text-zinc-900 min-h-screen flex flex-col md:flex-row">
        {/* Mobile Header Bar */}
        <header className="flex h-16 items-center justify-between px-6 border-b border-zinc-200 bg-white/80 backdrop-blur-md md:hidden sticky top-0 z-30">
          <button
            className="p-2 rounded-md border border-zinc-200 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} />
          </button>
          <span className="font-semibold text-sm tracking-tight text-zinc-800">IMS Admin</span>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 border border-zinc-200 text-zinc-700 text-xs font-semibold">
            AD
          </div>
        </header>

        {/* Sidebar Component */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isOpen={sidebarOpen}
          setIsOpen={setSidebarOpen}
        />

        {/* Main Workspace */}
        <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </ToastProvider>
  );
}

export default App;

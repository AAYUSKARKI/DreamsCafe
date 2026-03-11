import React, { useState } from 'react';
import Sidebar from '../components/common/Sidebar';
import DashboardOverview from '../components/admin/DashboardOverview';
import FoodDeliveryOrders from '../components/admin/FoodDeliveryOrders';
import MenuManagement from '../components/admin/MenuManagement';
import OrderHistory from '../components/admin/OrderHistory';
import ReportsAndAnalytics from '../components/admin/ReportsAndAnalytics';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const [activeItem, setActiveItem] = useState('Admin Dashboard');

  const adminMenuItems = [
    'Admin Dashboard',
    'Food Delivery Orders',
    'Menu Management',
    'Order History',
    'Reports'
  ];

  const renderContent = () => {
    switch (activeItem) {
      case 'Admin Dashboard':
        return <DashboardOverview />;
      case 'Food Delivery Orders':
        return <FoodDeliveryOrders />;
      case 'Menu Management':
        return <MenuManagement />;
      case 'Order History':
        return <OrderHistory />;
      case 'Reports':
        return <ReportsAndAnalytics />;
      default:
        return <DashboardOverview />;
    }
  };

  return (
    <div className="flex h-screen">
      <Sidebar items={adminMenuItems} activeItem={activeItem} onItemClick={setActiveItem} />
      <div className="flex-1 flex flex-col">
        <header className="bg-blue-600 text-white p-4">Admin Header</header>
        <main className="flex-1 p-4">{renderContent()}</main>
        <footer className="bg-gray-200 p-4">Admin Footer</footer>
      </div>
    </div>
  );
};

export default AdminLayout;
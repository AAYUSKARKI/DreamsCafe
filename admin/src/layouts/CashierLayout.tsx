import React, { useState } from 'react';
import Sidebar from '../components/common/Sidebar';
import POS from '../components/cashier/POS';
import Tea from '../components/cashier/Tea';
import Coffee from '../components/cashier/Coffee';
import ColdDrinks from '../components/cashier/ColdDrinks';
import Veg from '../components/cashier/Veg';
import NonVeg from '../components/cashier/NonVeg';
import OrderHistory from '../components/cashier/OrderHistory';

interface CashierLayoutProps {
  children: React.ReactNode;
}

const CashierLayout: React.FC<CashierLayoutProps> = ({ children }) => {
  const [activeItem, setActiveItem] = useState('Tea');

  const cashierMenuItems = [
    'Tea',
    'Coffee',
    'Cold Drinks',
    'Veg',
    'Non-Veg',
    'Order History'
  ];

  const renderContent = () => {
    switch (activeItem) {
      case 'Tea':
        return <Tea />;
      case 'Coffee':
        return <Coffee />;
      case 'Cold Drinks':
        return <ColdDrinks />;
      case 'Veg':
        return <Veg />;
      case 'Non-Veg':
        return <NonVeg />;
      case 'Order History':
        return <OrderHistory />;
      default:
        return <Tea />;
    }
  };

  return (
    <div className="flex h-screen">
      <Sidebar items={cashierMenuItems} activeItem={activeItem} onItemClick={setActiveItem} />
      <div className="flex-1 flex flex-col">
        <header className="bg-green-600 text-white p-4">Cashier Header</header>
        <main className="flex-1 p-4">{renderContent()}</main>
      </div>
    </div>
  );
};

export default CashierLayout;
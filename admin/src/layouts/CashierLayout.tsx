import React from 'react';

interface CashierLayoutProps {
  children: React.ReactNode;
}

const CashierLayout: React.FC<CashierLayoutProps> = ({ children }) => {
  return (
    <div>
      {/* Simplified layout for Cashier */}
      <header>Cashier Header</header>
      <main>{children}</main>
    </div>
  );
};

export default CashierLayout;
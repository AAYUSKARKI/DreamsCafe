import React, { useState } from "react";
import Sidebar from "../components/common/Sidebar";
import POS from "../components/cashier/posCart/POS";
import OrderHistory from "../components/cashier/OrderHistory";
import SearchBar from "../components/cashier/SeachBar";
import MenuGrid from "../components/cashier/menu/MenuGrid";
import menuData from "../utils/mock.json";
import type { MenuItem } from "../types";

// context for cart state
import { CartProvider } from "../contexts/CartContext";

const CashierLayout: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState("American");
  const [searchQuery, setSearchQuery] = useState("");

  const cashierMenuItems = [
    "American",
    "Asian",
    "Italian",
    "Pakistani",
    "Mexican",
    "Order History",
  ];

  const filteredItems: MenuItem[] = menuData
    .filter((item) => {
      // search overrides category
      if (searchQuery.trim() !== "") {
        return item.name
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      }
      return item.category.name === activeCategory;
    })
    .map((item) => ({ ...item, price: Number(item.price) } as MenuItem));

  const renderContent = () => {
    if (activeCategory === "Order History") {
      return <OrderHistory />;
    }

    return <MenuGrid items={filteredItems} />;
  };

  return (
    <CartProvider>
      <div className="flex h-screen">

      <Sidebar
        items={cashierMenuItems}
        activeItem={activeCategory}
        onItemClick={setActiveCategory}
      />

      <div className="flex-1 flex flex-col">

        <header className="  p-4">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
          />
        </header>

        <main className="flex-1 p-4">
          {renderContent()}
        </main>

      </div>

      <POS />

      </div>
    </CartProvider>
  );
};

export default CashierLayout;
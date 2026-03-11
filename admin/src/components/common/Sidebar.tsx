import { CoffeeIcon } from 'lucide-react';
import React from 'react';

interface SidebarProps {
  items: string[];
  activeItem: string;
  onItemClick: (item: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ items, activeItem, onItemClick }) => {
  return (
    <aside className="w-64 bg-white text-black p-4">
      <h2 className="text-lg font-bold mb-4"><span><CoffeeIcon /></span> Dreams Cafe</h2>
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index}>
            <button
              className={`w-full text-left p-2 rounded ${
                activeItem === item ? 'bg-[#4A3421] text-white' : 'hover:bg-orange-300'
              }`}
              onClick={() => onItemClick(item)}
            >
              {item}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
};

export default Sidebar;
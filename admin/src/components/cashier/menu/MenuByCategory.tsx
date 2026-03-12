import { useEffect, useState } from "react";
import mockdata from "../../../utils/mock.json";
import type { MenuItem as RawMenuItem } from "../../../types";
import type { MenuItem } from "../../../types";
import MenuItemCard from "./MenuitemCard";

export default function MenuByCategory({ category }: { category: string }) {
  const [items, setItems] = useState<MenuItem[]>([]);

  useEffect(() => {
    const filtered: RawMenuItem[] = mockdata.filter(
      (item) => item.category.name === category
    );

    // convert price strings to numbers
    const normalized: MenuItem[] = filtered.map((i) => ({
      ...i,
      price: Number(i.price),
    }));
    setItems(normalized);
  }, [category]);

  return (
    <div className="grid grid-cols-5 gap-4">
      {items.map((item) => (
        <MenuItemCard key={item.id} item={item} />
      ))}
    </div>
  );
}
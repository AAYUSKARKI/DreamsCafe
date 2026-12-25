import type { MenuItem } from "../../../types";
import MenuItemCard from "./MenuitemCard";

interface Props {
  items: MenuItem[];
}

export default function MenuGrid({ items }: Props) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
      {items
        .filter((item) => item.isActive)
        .map((item) => (
          <MenuItemCard key={item.id} item={item} />
        ))}
    </div>
  );
}
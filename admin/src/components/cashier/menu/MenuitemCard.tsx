import { memo, type MouseEvent, useState } from "react";
import type { MenuItem } from "../../../types";
import { Plus } from "lucide-react";
import { useCartActions } from "../../../contexts/CartContext";

interface Props {
  item: MenuItem;
}

function MenuItemCard({ item }: Props) {
  const { addItem } = useCartActions();
  const [imageError, setImageError] = useState(false);

  // Log image URL for debugging
  if (import.meta.env.MODE === "development" && !imageError) {
    console.log(`[MenuItemCard] ${item.name} - Image URL:`, item.image);
  }

  const handleAdd = (event?: MouseEvent<HTMLButtonElement>) => {
    event?.stopPropagation();
    if (!item.isAvailable) return;
    addItem({
      id: item.id,
      name: item.name,
      category: item.category.name,
      price: item.price,
    });
  };

  const placeholderImage = `https://via.placeholder.com/400x300?text=${encodeURIComponent(item.name)}`;
  const imageUrl = imageError || !item.image ? placeholderImage : item.image;

  return (
    <div
      onClick={() => handleAdd()}
      className="relative bg-white shadow rounded-lg p-4 cursor-pointer hover:shadow-lg transition-shadow"
    >
      <div className="relative w-full h-30 bg-gray-100 rounded overflow-hidden">
        <img
          src={imageUrl}
          alt={item.name}
          className="w-full h-full object-cover"
          onError={() => {
            console.warn(`[MenuItemCard] Failed to load image for ${item.name}:`, item.image);
            setImageError(true);
          }}
          loading="lazy"
        />
      </div>

      <button
        onClick={handleAdd}
        disabled={!item.isAvailable}
        className="absolute top-2 right-2 bg-amber-900 text-white rounded-full p-1 hover:bg-amber-800 focus:outline-none disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        aria-label="Add to cart"
      >
        <Plus className="h-4 w-4" />
      </button>

      <div className="mt-3">
        <h3 className="font-semibold text-xs line-clamp-2">{item.name}</h3>

        <div className="flex justify-between mt-2">
          <span className=" text-sm">NPR {item.price}</span>

          {item.isVeg ? (
            <span className="text-green-600 text-xs">Veg</span>
          ) : (
            <span className="text-red-600 text-xs">Non-Veg</span>
          )}
          {!item.isAvailable && (
            <span className="text-gray-500 text-xs italic">Sold out</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default memo(MenuItemCard);

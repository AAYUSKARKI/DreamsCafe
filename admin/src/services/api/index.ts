import { authApi } from "./auth";
import { categoriesApi } from "./categories";
import { menuItemsApi } from "./menuItems";
import { ordersApi } from "./orders";
import { usersApi } from "./users";
import { healthApi } from "./health";

/**
 * Centralized API service combining all domain-specific API modules.
 * Each module is organized by domain for better separation of concerns.
 */
export const api = {
  auth: authApi,
  categories: categoriesApi,
  menuItems: menuItemsApi,
  orders: ordersApi,
  users: usersApi,
  health: healthApi,
};

// Export individual APIs for direct imports if needed
export { authApi } from "./auth";
export { categoriesApi } from "./categories";
export { menuItemsApi } from "./menuItems";
export { ordersApi } from "./orders";
export { usersApi } from "./users";
export { healthApi } from "./health";

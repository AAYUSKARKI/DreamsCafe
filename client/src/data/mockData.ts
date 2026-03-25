
export interface Product {
  id: string;
  image: string;
  name: string;
  price: string;
  description: string;
  badge?: string;
  rating?: number;
  category?: string;
  veg?: boolean;
}

export const featuredProducts: Product[] = [
  {
    id: 'amber-roast',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDET63dW2_lacvg-uHPyRQCxTg883G2xRFf2zFZwf0COEVdexSB9hnZPaHc15x-AL2EsW1Ygx7cNm7d9WF1MTN7MQvzqBxbrpVziKGhT5Tq6ONHyiEJx8Z8AmvUMlxqHK0u4jWvqxH555T0AxX8MPghHB8YSWoftvmwxP7T349xUCyI0GDYvqOyxISW2GB9zSHZv9PnSeCMo3yYBpuIQixFJ2dueADN9ouBI1r1q4971iW6gB0yO76PTBkzfZXFMLC1E_WvC4vAIUZY',
    name: 'Amber Roast',
    price: '$18.00',
    description: 'Notes of honey and toasted almond with a silky mouthfeel.',
    badge: 'Light Roast',
    veg: true,
  },
  {
    id: 'charcoal-reserve',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDU9p6kuSF6iN_nGts8FTNwQl-Tsq3Hm8gwZrL_MLSlIWbn4EI8jMU9ZNUKYjuyvOtn0Fu6u05IhrxFWwCDYz2N9vc2EFJ4y6sbd7gOfr-CjAidRnOVxyv-VKyGy2vLedAdax32W4kxzgD-23NulSFjsCfv0vRUcmKVQzukdIcFT-Rt2oz-fDMZvSFjI0VYu2LfKGhwWQUBux2SxH2Ed-8I7uNsp4QjKR0TBT8YyFa7a-cLcq9jieTL4AHiDxsO2aOULiwfhFz8hbAU',
    name: 'Charcoal Reserve',
    price: '$22.00',
    description: 'Deep, smoky dark chocolate finish with hints of black cherry.',
    badge: 'Dark Roast',
    veg: true,
  },
  {
    id: 'aura-morning',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDhO7QhsFxth6He1X4K8QzD0tN4ITX3FWDhESDuzYLLoGK7001xffNj0dn2mDJbVzComYOc-aQGy0Etm6WZGpvsZcKh58iKdhrc96KIiDyPAqV8wzpA35MdfGuNHvcdB2DQ3yV-9Gx6xSzb7SEnRYD13MtSSVwSFg0ePWv2gRM8FjTkl50eLJvMiUTNNGG_0jcKxnyzCes9M1DRBJc4ApEt_ENfHueSluTNneCKUXYo3MUhYk8yPFczkwm00Jap-YOsfO5JR0u2sZoe',
    name: 'Aura Morning',
    price: '$16.00',
    description: 'Bright citrus and floral undertones. Perfect start to your day.',
    badge: 'Medium Roast',
    veg: true,
  },
];

// Features for Home page
export const features = [
  {
    icon: 'eco',
    title: 'Ethical Sourcing',
    description: 'We partner directly with family-owned farms to ensure fair trade and exceptional bean quality.',
  },
  {
    icon: 'local_fire_department',
    title: 'Artisanal Roasting',
    description: 'Our master roasters bring out the unique flavor profiles of every single-origin variety.',
  },
  {
    icon: 'groups',
    title: 'Community First',
    description: 'Creating a warm, inclusive space where ideas and conversations flow as freely as our espresso.',
  },
];

// Categories for Menu page
export const categories = [
  { icon: 'coffee', label: 'Coffee', active: true },
  { icon: 'emoji_food_beverage', label: 'Tea', active: false },
  { icon: 'bakery_dining', label: 'Pastries', active: false },
  { icon: 'breakfast_dining', label: 'Breakfast', active: false },
  { icon: 'icecream', label: 'Desserts', active: false },
];

// Products for Menu page
export const products: Product[] = [
  {
    id: 'caramel-macchiato',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAENzw4du-oJlSiwHVC2cJvptO_BdJ5oDRTOzGXFi-uX5M1ap4ERS8Ea_zGRKomW4UEzto8tST27y31DVYHbg3t65rLoWo5UO2uMbtZXhbbYlmPI3YTN9tLyjb7pl4X30vuuwOhe9s1Lg3k6AoYVcOl66AMxcn66XPpfx9QoLiXOSwtEdnw1dZj5rJK34YRxcLD0LT8j8LFzAJiWMRj_vPhGjGNuWZ12D4PkelohDO5k8kyeTsk7SUCN_VAkRXQK5VKdGm3hV9sTPcn',
    name: 'Caramel Macchiato',
    price: '$5.50',
    description: 'Handcrafted espresso with velvety steamed milk and sweet vanilla, topped with caramel drizzle.',
    rating: 4.9,
    veg: true,
  },
  {
    id: 'floral-earl-grey',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA6vQ2A2qJueQpVh0Fn3bt5z9lSMAhq4PmcxODLsrEAMeOSrtywj5hZQTbO2x3IP0pAkmFhdw-_eyEcTe83nS_odzgb1XA_mC36f7ulMAgGMG9KMhIqEI3FyybehigCSBpcat43y1pyC0JOTPQrloI5vErDPbyMxuTdDa8uNa-PpSueql41T81R0F0KxtBku-d5sJ6hII_VJv6MVNoirFq5mT8yODYiq_6liYjsb04wMpqKesvDTvJA7uw8Vy78gdKiVW9tPqKuz7iF',
    name: 'Floral Earl Grey',
    price: '$4.25',
    description: 'Premium black tea scented with oil of bergamot and dried lavender buds.',
    rating: 4.7,
    veg: true,
  },
  {
    id: 'butter-croissant',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAmetLjy87GI5FuNO5gSwOv9SHsN9pXPEM7uzipcXrCyQ2L_iJtbxXpoB7XMsLpMLYyRg0P7R_48bliV-Xd7kdcKGn0up-BOv9TlOSKPQQUFwiqKIyPgSCrr0xhk5ADeaSasKPz4DMGJ1axjT19d88yNAaWw-jNFLG8c8qrSWL-rwbG6SKwcl4ZqcQC2m0frRG_AFd8I4p7haZ5NjQZXpVuaQpvAcudfNRAOiSl3OOhqwY-SazOSozQ1x2Wuofwqt3t66qaZ_2oGuFq',
    name: 'Butter Croissant',
    price: '$3.95',
    description: 'Traditional French pastry made with premium cultured butter for ultimate flakiness.',
    rating: 5.0,
    veg: true,
  },
  {
    id: 'signature-avo-toast',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC0WRzXW0x9KV3K5EpRBZnp86EyhwAonwsDKvPek2a2lr39lTzk7z-Sk8a59I023rTdQlK8NWMj1ES_GqnccQBc44sgVy299CeRPfiglsG6QdF5R4BUjKfO4vC_W6JHAQQ7jQXEbuj2JQ3zQAGKwxOJg55oqEZHWllCSJp9TqzNKBDVma21tArRFC5NGSkV2098cIVbmPJ2YH6HNa1SiZNWhMGsml-9PwigOg0HL064BJFLJ4rQFUvykGdQh5dL-3rxjRNOfO0XncMt',
    name: 'Signature Avo Toast',
    price: '$12.50',
    description: 'Crushed avocado, chili flakes, and a perfectly poached egg on toasted sourdough bread.',
    rating: 4.8,
    veg: true,
  },
  {
    id: 'belgian-mocha',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAjBt81mS00YuzrA3ruU7nPn3XeY-D76WJkSn_AQIpeSdfy1uUkjE1hnvKYNwPjZUyjmaPFjLLE_6tPcV7eEi3iONZaTuADHsv_CVi5OGeXWJtMR4JkLbgJez_3G6vLgPwiUjdRqMX36w3dGLUrnzVj5aItrXZjwnoi0hAex9CJ_82-dpd6V4dnB5wMdJU7I5oXzUvHWJQBRSutvO_YNgCct70H9VvrB93N4Yk_Oq34mzMGsdfhl80WTvBrVqQfOG1iYMJuIXJmfyWW',
    name: 'Belgian Mocha',
    price: '$5.75',
    description: 'Rich dark chocolate melted into espresso, topped with whipped cream and cocoa shavings.',
    rating: 4.6,
    veg: true,
  },
  {
    id: 'berry-glaze-tart',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC3Gl2Wnc1k3wB8BFP7xjwws0NsCVaeObzoGBXRMvv-4ZZGPl5mtnIZoqp8zLIPuP3v7fbmtSJVEZmcDEaYjq5U7nUOsEhpm-UCEzB4qFZ2f7I9pZgltKV7NozpncJ56wZrSDNr1BI6eQzdh3QI-7NPCAg9DenEHikN5lLRaHAy6iM4eaM5ERSbRVGjbBFt20phqp-Lyra0jdybN7dkY318sGCtrBz97U7s4Ut3YQSBMt0nylYDEx5qqv-37-1RpGkoIYizjfPaeNbD',
    name: 'Berry Glaze Tart',
    price: '$6.25',
    description: 'Sweet shortcrust pastry filled with vanilla custard and topped with fresh seasonal berries.',
    rating: 4.9,
    veg: true,
  },
];

// Order items for Checkout page
export const orderItems = [
  {
    id: 'caramel-macchiato',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAENzw4du-oJlSiwHVC2cJvptO_BdJ5oDRTOzGXFi-uX5M1ap4ERS8Ea_zGRKomW4UEzto8tST27y31DVYHbg3t65rLoWo5UO2uMbtZXhbbYlmPI3YTN9tLyjb7pl4X30vuuwOhe9s1Lg3k6AoYVcOl66AMxcn66XPpfx9QoLiXOSwtEdnw1dZj5rJK34YRxcLD0LT8j8LFzAJiWMRj_vPhGjGNuWZ12D4PkelohDO5k8kyeTsk7SUCN_VAkRXQK5VKdGm3hV9sTPcn',
    name: 'Caramel Macchiato',
    options: 'Medium, Oat Milk, Extra Shot',
    price: '$6.50',
    quantity: 2,
  },
  {
    id: 'butter-croissant',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAmetLjy87GI5FuNO5gSwOv9SHsN9pXPEM7uzipcXrCyQ2L_iJtbxXpoB7XMsLpMLYyRg0P7R_48bliV-Xd7kdcKGn0up-BOv9TlOSKPQQUFwiqKIyPgSCrr0xhk5ADeaSasKPz4DMGJ1axjT19d88yNAaWw-jNFLG8c8qrSWL-rwbG6SKwcl4ZqcQC2m0frRG_AFd8I4p7haZ5NjQZXpVuaQpvAcudfNRAOiSl3OOhqwY-SazOSozQ1x2Wuofwqt3t66qaZ_2oGuFq',
    name: 'Butter Croissant',
    options: 'Warmed',
    price: '$3.95',
    quantity: 1,
  },
];

// Helper function to get all products as a single array
export const getAllProducts = (): Product[] => {
  return [...featuredProducts, ...products];
};

// Helper function to get product by ID
export const getProductById = (id: string): Product | undefined => {
  const allProducts = getAllProducts();
  return allProducts.find(product => product.id === id);
};

// Get related products (excluding current product)
export const getRelatedProducts = (productId: string, limit: number = 4): Product[] => {
  const allProducts = getAllProducts();
  return allProducts.filter(product => product.id !== productId).slice(0, limit);
};

// Order data for checkout and tracking
export interface OrderData {
  id: string;
  items: OrderItem[];
  status: OrderStatus;
  subtotal: string;
  tax: string;
  delivery: string;
  total: string;
  createdAt: string;
  estimatedDelivery: string;
  customerName: string;
  deliveryAddress: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'delivered' | 'cancelled';

export interface OrderItem {
  id: string;
  image: string;
  name: string;
  options?: string;
  price: string;
  quantity: number;
}

export const mockOrder: OrderData = {
  id: 'AC-8492',
  items: orderItems,
  status: 'preparing',
  subtotal: '$16.95',
  tax: '$1.70',
  delivery: '$2.00',
  total: '$20.65',
  createdAt: '2024-03-14T10:30:00Z',
  estimatedDelivery: '2024-03-14T11:15:00Z',
  customerName: 'John Doe',
  deliveryAddress: '123 Main Street, Apt 4B, Seattle, WA 98101',
};

// Get order by ID
export const getOrderById = (id: string): OrderData | undefined => {
  if (id === mockOrder.id) return mockOrder;
  return undefined;
};

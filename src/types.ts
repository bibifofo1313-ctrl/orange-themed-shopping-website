export type SortOption = "featured" | "price-low" | "price-high" | "speed" | "newest";

export type ProductType = "blade" | "rubber" | "table" | "shoes" | "bag" | "accessories";

export type ProductCondition = "חדש מהקופסה" | "משומש במצב מצוין" | "מצב טוב";

export interface UserSchema {
  userId: string;
  name: string;
  email: string;
  rating: number;
  activeListings: string[];
}

export interface ProductStats {
  speed: number;
  spin: number;
  control: number;
}

export interface ProductSchema {
  productId: string;
  title: string;
  brand: string;
  type: ProductType;
  price: number;
  originalPrice?: number;
  condition: ProductCondition;
  stats: ProductStats;
  description: string;
  images: string[];
  sellerId: string;
  sellerName?: string;
  sellerRating?: number;
  listedAt: string;
  isFeaturedDeal?: boolean;
  isNewArrival?: boolean;
}

export interface TransactionSchema {
  transactionId: string;
  productId: string;
  sellerId: string;
  buyerId: string;
  amount: number;
  status: "pending" | "in-review" | "completed";
  createdAt: string;
}

export interface MarketplaceState {
  users: UserSchema[];
  products: ProductSchema[];
  transactions: TransactionSchema[];
  currentUserId: string | null;
}

export interface CurrentProfile {
  profileId: string;
  name: string;
  email: string;
  rating: number;
  ratingCount: number;
}

export interface AuthState {
  isOpen: boolean;
  mode: "login" | "register";
  name: string;
  identifier: string;
  password: string;
}

export type Product = ProductSchema;

export interface CartItem extends ProductSchema {
  quantity: number;
}

export interface FilterState {
  brands: string[];
  conditions: ProductCondition[];
  priceRange: [number, number];
  query: string;
  sortBy: SortOption;
}

export interface SellFormState {
  brand: string;
  title: string;
  type: ProductType;
  condition: ProductCondition;
  price: string;
  description: string;
}

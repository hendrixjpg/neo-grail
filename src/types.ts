export interface ColorOption {
  name: string;
  value: string; // hex or Tailwind color class
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  avatar?: string;
}

export interface Vendor {
  id: string;
  name: string;
  logo: string;
  banner: string;
  bio: string;
  tagline: string;
  email: string;
  rating: number;
  joinedDate: string;
  balance?: number; // total earnings in virtual store wallet
  password?: string; // secure key for vendor portal authentication
  ownerEmail?: string; // email of the user account who registered this vendor
}

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  images: string[];
  category: string;
  description: string;
  sizes: string[];
  colors: ColorOption[];
  details: string[];
  tags: string[];
  inStock: boolean;
  isNew?: boolean;
  isBestSeller?: boolean;
  isTrending?: boolean;
  reviews?: Review[];
  vendorId?: string; // Links to Vendor.id. Defaults to "neo-grail"
  vendorName?: string; // Direct text label e.g. "NEO.GRAIL"
}

export interface CartItem {
  product: Product;
  selectedSize: string;
  selectedColor: ColorOption;
  quantity: number;
}

export interface WishlistItem {
  product: Product;
}

export interface ShippingDetails {
  fullName: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
}

export interface PaymentDetails {
  cardNumber: string;
  cardName: string;
  expiryDate: string;
  cvv: string;
}

export interface SavedPaymentMethod extends PaymentDetails {
  id: string;
  isDefault?: boolean;
}

export interface OrderItemFulfillment {
  productId: string;
  size: string;
  colorName: string;
  status: 'Pending' | 'Preparing' | 'Dispatched' | 'Delivered';
}

export interface Order {
  id: string;
  items: CartItem[];
  shipping: ShippingDetails;
  subtotal: number;
  shippingCost: number;
  total: number;
  date: string;
  fulfillmentStatuses?: OrderItemFulfillment[]; // Track status per item per vendor
}


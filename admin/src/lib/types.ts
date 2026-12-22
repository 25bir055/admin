export type UserRole = 'Super Admin' | 'Manager' | 'Staff' | 'Accountant' | 'Inventory Manager' | 'customer' | 'admin';

export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  status?: 'active' | 'blocked';
  twoFactorEnabled?: boolean;
  addresses?: any[];
  loginHistory?: { at: string; ip: string }[];
  totalOrders?: number;
  totalSpent?: number;
  lastOrderDate?: string;
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  subcategories?: string[];
  displayOrder?: number;
  visible?: boolean;
  productCount?: number;
}

export interface ProductImage {
  url: string;
  publicId?: string;
}

export interface ProductColour {
  name: string;
  hex: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  sku?: string;
  category: any;
  subcategory?: string;
  description?: string;
  materialFabric?: string;
  price: number;
  mrp: number;
  costPrice?: number;
  stock: number;
  weight?: string;
  sareeLength?: string;
  blouseIncluded?: boolean;
  washCare?: string;
  returnEligible?: boolean;
  sizes: string[];
  colours: ProductColour[];
  images: ProductImage[];
  videoUrl?: string;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  active: boolean;
  createdAt?: string;
}

export interface OrderItem {
  product: string;
  name: string;
  price: number;
  qty: number;
  size?: string;
  colour?: string;
}

export interface OrderAddress {
  name: string;
  phone: string;
  line: string;
  city: string;
  state: string;
  pin: string;
}

export interface OrderPayment {
  method: 'online' | 'cod';
  status: 'pending' | 'paid' | 'failed';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
}

export interface Order {
  _id: string;
  orderNo: string;
  user?: any;
  items: OrderItem[];
  address: OrderAddress;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: string;
  payment: OrderPayment;
  estimatedDelivery?: string;
  actualDelivery?: string;
  carrier?: string;
  trackingNo?: string;
  history: { status: string; at: string }[];
  adminNotes?: string;
  isGiftWrapped?: boolean;
  giftMessage?: string;
  createdAt: string;
}

export interface Expense {
  _id: string;
  category: string;
  amount: number;
  description: string;
  date: string;
}

export interface Supplier {
  _id: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  productsSupplied?: string[];
  notes?: string;
}

export interface ReturnRequest {
  _id: string;
  orderNo: string;
  orderId?: string;
  userName: string;
  userPhone: string;
  items: any[];
  reason: string;
  images?: string[];
  status: 'Pending' | 'Approved' | 'Rejected' | 'Completed';
  refundStatus: 'Pending' | 'Initiated' | 'Refunded';
  refundAmount?: number;
  adminNotes?: string;
  createdAt: string;
}

export interface Notification {
  _id: string;
  title: string;
  message: string;
  type: 'info' | 'order' | 'inventory' | 'payment' | 'review' | 'return';
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface WebsiteSetting {
  _id: string;
  logoUrl?: string;
  announcementBar?: { enabled: boolean; text: string };
  banners?: { title: string; subtitle: string; imageUrl: string; linkUrl: string; active: boolean }[];
  contact?: {
    shopAddress: string;
    phone: string;
    whatsapp: string;
    email: string;
    instagram: string;
    facebook: string;
  };
  policies?: {
    aboutUs: string;
    privacyPolicy: string;
    termsAndConditions: string;
    shippingPolicy: string;
    returnPolicy: string;
  };
  faqs?: { question: string; answer: string }[];
  maintenanceMode?: boolean;
}

export interface Coupon {
  _id: string;
  code: string;
  pct: number;
  flatDiscount?: number;
  minOrder: number;
  maxDiscount?: number;
  expiresAt?: string;
  usageLimit?: number;
  active: boolean;
}

export interface Review {
  _id: string;
  product: any;
  user: any;
  rating: number;
  text: string;
  approved: boolean;
  createdAt: string;
}

export interface ActivityLog {
  _id: string;
  userName: string;
  userEmail: string;
  action: string;
  target: string;
  ip: string;
  createdAt: string;
}

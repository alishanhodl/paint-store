// User types
export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'USER';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

// Brand types
export interface Brand {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface BrandCreate {
  name: string;
  description?: string;
}

export interface BrandUpdate {
  name?: string;
  description?: string;
}

// Bucket Size types
export interface BucketSize {
  id: number;
  size_label: string;
  size_in_grams: number;
  created_at: string;
  updated_at: string;
}

export interface BucketSizeCreate {
  size_label: string;
  size_in_grams: number;
}

export interface BucketSizeUpdate {
  size_label?: string;
  size_in_grams?: number;
}

// Paint Inventory types
export interface PaintInventory {
  id: number;
  brand_id: number;
  brand_name: string;
  bucket_size_id: number;
  size_label: string;
  price: string;
  quantity: number;
  low_stock_threshold: number;
  is_low_stock: boolean;
  created_at: string;
  updated_at: string;
}

export interface PaintInventoryCreate {
  brand_id: number;
  bucket_size_id: number;
  price: number;
  quantity: number;
  low_stock_threshold?: number;
}

export interface PaintInventoryUpdate {
  price?: number;
  quantity?: number;
  low_stock_threshold?: number;
}

// Accessory types
export interface Accessory {
  id: number;
  name: string;
  description: string | null;
  price: string;
  quantity: number;
  low_stock_threshold: number;
  is_low_stock: boolean;
  created_at: string;
  updated_at: string;
}

export interface AccessoryCreate {
  name: string;
  description?: string;
  price: number;
  quantity: number;
  low_stock_threshold?: number;
}

export interface AccessoryUpdate {
  name?: string;
  description?: string;
  price?: number;
  quantity?: number;
  low_stock_threshold?: number;
}

// Bill types
export type ItemType = 'PAINT' | 'ACCESSORY';

export interface BillItem {
  id: number;
  item_type: ItemType;
  reference_id: number;
  item_name: string;
  quantity: number;
  unit_price: string;
  total_price: string;
}

export interface BillItemCreate {
  item_type: ItemType;
  reference_id: number;
  quantity: number;
}

export interface Bill {
  id: number;
  bill_number: string;
  customer_name: string | null;
  customer_phone: string | null;
  total_amount: string;
  discount: string;
  final_amount: string;
  notes: string | null;
  created_by: number;
  created_at: string;
  items: BillItem[];
}

export interface BillSummary {
  id: number;
  bill_number: string;
  customer_name: string | null;
  final_amount: string;
  items_count: number;
  created_at: string;
}

export interface BillCreate {
  customer_name?: string | null;
  customer_phone?: string | null;
  discount?: number;
  notes?: string | null;
  items: BillItemCreate[];
}

// Dashboard types
export interface BrandStockSummary {
  brand_id: number;
  brand_name: string;
  total_buckets: number;
  total_value: string;
}

export interface BucketSizeStockSummary {
  bucket_size_id: number;
  size_label: string;
  total_quantity: number;
}

export interface LowStockItem {
  id: number;
  name: string;
  item_type: string;
  current_quantity: number;
  threshold: number;
}

export interface RecentBill {
  id: number;
  bill_number: string;
  customer_name: string | null;
  final_amount: string;
  created_at: string;
}

export interface DashboardSummary {
  total_brands: number;
  total_paint_items: number;
  total_accessories: number;
  total_bills: number;
  total_revenue: string;
  stock_by_brand: BrandStockSummary[];
  stock_by_bucket_size: BucketSizeStockSummary[];
  low_stock_paints: LowStockItem[];
  low_stock_accessories: LowStockItem[];
  recent_bills: RecentBill[];
}

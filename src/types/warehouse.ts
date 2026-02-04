// ============================================
// PhilEx Warehouse Management System - Types
// ============================================
// NOTE: These types mirror the database schema.
// See SQL_IMPLEMENTATION_GUIDE.md for database commands.

// ============================================
// ENUMS
// ============================================

export type UserRole = 'admin' | 'supervisor' | 'staff' | 'handler';

export type ClientType = 'online_seller' | 'company';

export type IncidentStage = 'warehouse' | 'inbound' | 'outbound';

export type IncidentStatus = 'pending_approval' | 'approved' | 'rejected';

export type OrderStatus = 'pending' | 'picking' | 'packed' | 'shipped' | 'delivered' | 'rts';

export type POStatus = 'pending' | 'partial' | 'received' | 'delayed' | 'cancelled';

export type RTSStatus = 'pending' | 'processing' | 'restocked' | 'damaged' | 'resolved';

export type RTSReason = 
  | 'wrong_item' 
  | 'damaged_delivery' 
  | 'customer_refused' 
  | 'incomplete_address' 
  | 'customer_not_available'
  | 'other';

// ============================================
// CORE ENTITIES
// ============================================

export interface Product {
  id: string;
  name: string;
  sku: string;
  description?: string;
  pieces_per_box: number;
  reorder_threshold: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Handler {
  id: string;
  user_id?: string; // Links to auth user if handler has login access
  name: string;
  email: string;
  phone?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  name: string;
  type: ClientType;
  handler_id: string;
  handler?: Handler;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ClientBranch {
  id: string;
  client_id: string;
  client?: Client;
  name: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ============================================
// INVENTORY & LOTS
// ============================================

export interface Lot {
  id: string;
  product_id: string;
  product?: Product;
  lot_number: string;
  manufacturing_date?: string;
  expiry_date?: string;
  quantity_received: number;
  quantity_remaining: number;
  created_at: string;
}

export interface BinLocation {
  id: string;
  code: string;
  zone: string;
  description?: string;
  is_quarantine: boolean;
  is_active: boolean;
}

export interface InventoryStock {
  id: string;
  product_id: string;
  product?: Product;
  lot_id?: string;
  lot?: Lot;
  bin_location_id?: string;
  bin_location?: BinLocation;
  quantity: number;
  updated_at: string;
}

// ============================================
// PURCHASE ORDERS (INBOUND)
// ============================================

export interface PurchaseOrder {
  id: string;
  po_number: string;
  supplier_id: string;
  supplier?: Supplier;
  expected_date: string;
  notes?: string;
  status: POStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface PurchaseOrderItem {
  id: string;
  po_id: string;
  product_id: string;
  product?: Product;
  quantity_ordered: number;
  quantity_received: number;
  lot_number?: string;
  expiry_date?: string;
}

export interface GoodsReceipt {
  id: string;
  po_id: string;
  po?: PurchaseOrder;
  received_by: string;
  received_at: string;
  notes?: string;
}

export interface GoodsReceiptItem {
  id: string;
  receipt_id: string;
  po_item_id: string;
  quantity_received: number;
  lot_number: string;
  expiry_date?: string;
  condition: 'good' | 'damaged';
  damage_notes?: string;
}

// ============================================
// SALES ORDERS (OUTBOUND)
// ============================================

export interface SalesOrder {
  id: string;
  order_number: string;
  client_id: string;
  client?: Client;
  branch_id?: string;
  branch?: ClientBranch;
  handler_id: string;
  handler?: Handler;
  channel: string;
  order_date: string;
  notes?: string;
  status: OrderStatus;
  shipped_at?: string;
  delivered_at?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface SalesOrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product?: Product;
  lot_id?: string;
  lot?: Lot;
  quantity_ordered: number;
  quantity_picked: number;
  quantity_shipped: number;
}

// ============================================
// RTS / RETURNS
// ============================================

export interface RTS {
  id: string;
  order_id: string;
  order?: SalesOrder;
  reason: RTSReason;
  reason_details?: string;
  quantity_returned: number;
  status: RTSStatus;
  handler_id: string;
  handler?: Handler;
  restocked_quantity?: number;
  damaged_quantity?: number;
  processed_by?: string;
  processed_at?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface RTSItem {
  id: string;
  rts_id: string;
  product_id: string;
  product?: Product;
  quantity: number;
  condition: 'good' | 'damaged';
  restocked: boolean;
}

// ============================================
// INCIDENTS (Damage/Loss)
// ============================================

export interface Incident {
  id: string;
  incident_number: string;
  stage: IncidentStage;
  incident_type: 'damage' | 'loss' | 'theft' | 'calamity';
  description: string;
  reported_by: string;
  reported_at: string;
  handler_id?: string;
  handler?: Handler;
  status: IncidentStatus;
  approved_by?: string;
  approved_at?: string;
  rejection_reason?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface IncidentItem {
  id: string;
  incident_id: string;
  product_id: string;
  product?: Product;
  lot_id?: string;
  lot?: Lot;
  quantity_affected: number;
  estimated_value?: number;
}

export interface IncidentEvidence {
  id: string;
  incident_id: string;
  file_url: string;
  file_type: 'image' | 'document';
  description?: string;
  uploaded_by: string;
  uploaded_at: string;
}

// ============================================
// AUDIT TRAIL
// ============================================

export interface AuditLog {
  id: string;
  table_name: string;
  record_id: string;
  action: 'INSERT' | 'UPDATE' | 'DELETE';
  old_values?: Record<string, unknown>;
  new_values?: Record<string, unknown>;
  user_id: string;
  user_email?: string;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

// ============================================
// FORM TYPES (for create/update operations)
// ============================================

export interface ProductFormData {
  name: string;
  sku: string;
  description?: string;
  pieces_per_box: number;
  reorder_threshold: number;
  is_active: boolean;
}

export interface ClientFormData {
  name: string;
  type: ClientType;
  handler_id: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  is_active: boolean;
}

export interface ClientBranchFormData {
  client_id: string;
  name: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  is_active: boolean;
}

export interface HandlerFormData {
  name: string;
  email: string;
  phone?: string;
  is_active: boolean;
}

export interface SupplierFormData {
  name: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  is_active: boolean;
}

export interface PurchaseOrderFormData {
  supplier_id: string;
  expected_date: string;
  notes?: string;
  items: {
    product_id: string;
    quantity_ordered: number;
  }[];
}

export interface SalesOrderFormData {
  client_id: string;
  branch_id?: string;
  handler_id: string;
  channel: string;
  notes?: string;
  items: {
    product_id: string;
    lot_id?: string;
    quantity_ordered: number;
  }[];
}

export interface RTSFormData {
  order_id: string;
  reason: RTSReason;
  reason_details?: string;
  handler_id: string;
  notes?: string;
  items: {
    product_id: string;
    quantity: number;
    condition: 'good' | 'damaged';
  }[];
}

export interface IncidentFormData {
  stage: IncidentStage;
  incident_type: 'damage' | 'loss' | 'theft' | 'calamity';
  description: string;
  handler_id?: string;
  notes?: string;
  items: {
    product_id: string;
    lot_id?: string;
    quantity_affected: number;
    estimated_value?: number;
  }[];
}

export interface GoodsReceiptFormData {
  po_id: string;
  notes?: string;
  items: {
    po_item_id: string;
    quantity_received: number;
    lot_number: string;
    expiry_date?: string;
    condition: 'good' | 'damaged';
    damage_notes?: string;
  }[];
}

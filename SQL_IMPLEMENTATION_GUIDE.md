# PhilEx Warehouse Management System - SQL Implementation Guide

This document contains all SQL commands needed to implement the database schema in Supabase/PostgreSQL.

## Table of Contents
1. [Enable Extensions](#1-enable-extensions)
2. [Create Enums](#2-create-enums)
3. [User Roles (Security)](#3-user-roles-security)
4. [Core Tables](#4-core-tables)
5. [Inventory Tables](#5-inventory-tables)
6. [Transaction Tables](#6-transaction-tables)
7. [RTS & Incidents](#7-rts--incidents)
8. [Audit Trail](#8-audit-trail)
9. [RLS Policies](#9-rls-policies)
10. [Helper Functions](#10-helper-functions)
11. [Triggers](#11-triggers)

---

## 1. Enable Extensions

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pgcrypto for additional cryptographic functions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
```

---

## 2. Create Enums

```sql
-- User roles enum
CREATE TYPE public.app_role AS ENUM ('admin', 'supervisor', 'staff', 'handler');

-- Client type enum
CREATE TYPE public.client_type AS ENUM ('online_seller', 'company');

-- Incident stage enum
CREATE TYPE public.incident_stage AS ENUM ('warehouse', 'inbound', 'outbound');

-- Incident status enum
CREATE TYPE public.incident_status AS ENUM ('pending_approval', 'approved', 'rejected');

-- Order status enum
CREATE TYPE public.order_status AS ENUM ('pending', 'picking', 'packed', 'shipped', 'delivered', 'rts');

-- Purchase order status enum
CREATE TYPE public.po_status AS ENUM ('pending', 'partial', 'received', 'delayed', 'cancelled');

-- RTS status enum
CREATE TYPE public.rts_status AS ENUM ('pending', 'processing', 'restocked', 'damaged', 'resolved');

-- RTS reason enum
CREATE TYPE public.rts_reason AS ENUM (
  'wrong_item',
  'damaged_delivery',
  'customer_refused',
  'incomplete_address',
  'customer_not_available',
  'other'
);

-- Incident type enum
CREATE TYPE public.incident_type AS ENUM ('damage', 'loss', 'theft', 'calamity');

-- Item condition enum
CREATE TYPE public.item_condition AS ENUM ('good', 'damaged');
```

---

## 3. User Roles (Security)

**CRITICAL: Roles MUST be stored in a separate table to prevent privilege escalation attacks.**

```sql
-- User roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'staff',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles (prevents infinite recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Function to check if user is admin or supervisor
CREATE OR REPLACE FUNCTION public.is_supervisor_or_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('admin', 'supervisor')
  )
$$;

-- User profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
```

---

## 4. Core Tables

### Products

```sql
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  sku TEXT NOT NULL UNIQUE,
  description TEXT,
  pieces_per_box INTEGER NOT NULL DEFAULT 1,
  reorder_threshold INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_products_sku ON public.products(sku);
CREATE INDEX idx_products_active ON public.products(is_active);
```

### Handlers (Account Managers)

```sql
CREATE TABLE public.handlers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.handlers ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_handlers_user_id ON public.handlers(user_id);
CREATE INDEX idx_handlers_active ON public.handlers(is_active);
```

### Suppliers

```sql
CREATE TABLE public.suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  contact_person TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
```

### Clients

```sql
CREATE TABLE public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type client_type NOT NULL,
  handler_id UUID REFERENCES public.handlers(id) ON DELETE SET NULL,
  contact_person TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_clients_handler ON public.clients(handler_id);
CREATE INDEX idx_clients_type ON public.clients(type);
CREATE INDEX idx_clients_active ON public.clients(is_active);
```

### Client Branches

```sql
CREATE TABLE public.client_branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES public.clients(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  contact_person TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.client_branches ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_client_branches_client ON public.client_branches(client_id);
```

---

## 5. Inventory Tables

### Lots (Batch Tracking)

```sql
CREATE TABLE public.lots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  lot_number TEXT NOT NULL,
  manufacturing_date DATE,
  expiry_date DATE,
  quantity_received INTEGER NOT NULL DEFAULT 0,
  quantity_remaining INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(product_id, lot_number)
);

ALTER TABLE public.lots ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_lots_product ON public.lots(product_id);
CREATE INDEX idx_lots_expiry ON public.lots(expiry_date);
```

### Bin Locations

```sql
CREATE TABLE public.bin_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  zone TEXT NOT NULL,
  description TEXT,
  is_quarantine BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE
);

ALTER TABLE public.bin_locations ENABLE ROW LEVEL SECURITY;
```

### Inventory Stock

```sql
CREATE TABLE public.inventory_stock (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  lot_id UUID REFERENCES public.lots(id) ON DELETE SET NULL,
  bin_location_id UUID REFERENCES public.bin_locations(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(product_id, lot_id, bin_location_id)
);

ALTER TABLE public.inventory_stock ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_inventory_product ON public.inventory_stock(product_id);
CREATE INDEX idx_inventory_lot ON public.inventory_stock(lot_id);
CREATE INDEX idx_inventory_bin ON public.inventory_stock(bin_location_id);
```

---

## 6. Transaction Tables

### Purchase Orders

```sql
CREATE TABLE public.purchase_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  po_number TEXT NOT NULL UNIQUE,
  supplier_id UUID REFERENCES public.suppliers(id) ON DELETE SET NULL,
  expected_date DATE,
  notes TEXT,
  status po_status DEFAULT 'pending',
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.purchase_orders ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_po_supplier ON public.purchase_orders(supplier_id);
CREATE INDEX idx_po_status ON public.purchase_orders(status);
CREATE INDEX idx_po_date ON public.purchase_orders(expected_date);
```

### Purchase Order Items

```sql
CREATE TABLE public.purchase_order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  po_id UUID REFERENCES public.purchase_orders(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  quantity_ordered INTEGER NOT NULL,
  quantity_received INTEGER DEFAULT 0,
  lot_number TEXT,
  expiry_date DATE
);

ALTER TABLE public.purchase_order_items ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_po_items_po ON public.purchase_order_items(po_id);
CREATE INDEX idx_po_items_product ON public.purchase_order_items(product_id);
```

### Goods Receipts

```sql
CREATE TABLE public.goods_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  po_id UUID REFERENCES public.purchase_orders(id) ON DELETE CASCADE NOT NULL,
  received_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  received_at TIMESTAMPTZ DEFAULT NOW(),
  notes TEXT
);

ALTER TABLE public.goods_receipts ENABLE ROW LEVEL SECURITY;
```

### Goods Receipt Items

```sql
CREATE TABLE public.goods_receipt_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_id UUID REFERENCES public.goods_receipts(id) ON DELETE CASCADE NOT NULL,
  po_item_id UUID REFERENCES public.purchase_order_items(id) ON DELETE CASCADE NOT NULL,
  quantity_received INTEGER NOT NULL,
  lot_number TEXT NOT NULL,
  expiry_date DATE,
  condition item_condition DEFAULT 'good',
  damage_notes TEXT
);

ALTER TABLE public.goods_receipt_items ENABLE ROW LEVEL SECURITY;
```

### Sales Orders

```sql
CREATE TABLE public.sales_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  branch_id UUID REFERENCES public.client_branches(id) ON DELETE SET NULL,
  handler_id UUID REFERENCES public.handlers(id) ON DELETE SET NULL,
  channel TEXT NOT NULL,
  order_date DATE DEFAULT CURRENT_DATE,
  notes TEXT,
  status order_status DEFAULT 'pending',
  shipped_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.sales_orders ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_so_client ON public.sales_orders(client_id);
CREATE INDEX idx_so_handler ON public.sales_orders(handler_id);
CREATE INDEX idx_so_status ON public.sales_orders(status);
CREATE INDEX idx_so_date ON public.sales_orders(order_date);
```

### Sales Order Items

```sql
CREATE TABLE public.sales_order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.sales_orders(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  lot_id UUID REFERENCES public.lots(id) ON DELETE SET NULL,
  quantity_ordered INTEGER NOT NULL,
  quantity_picked INTEGER DEFAULT 0,
  quantity_shipped INTEGER DEFAULT 0
);

ALTER TABLE public.sales_order_items ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_so_items_order ON public.sales_order_items(order_id);
CREATE INDEX idx_so_items_product ON public.sales_order_items(product_id);
```

---

## 7. RTS & Incidents

### RTS (Returns)

```sql
CREATE TABLE public.rts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.sales_orders(id) ON DELETE SET NULL,
  reason rts_reason NOT NULL,
  reason_details TEXT,
  quantity_returned INTEGER NOT NULL,
  status rts_status DEFAULT 'pending',
  handler_id UUID REFERENCES public.handlers(id) ON DELETE SET NULL,
  restocked_quantity INTEGER DEFAULT 0,
  damaged_quantity INTEGER DEFAULT 0,
  processed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  processed_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.rts ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_rts_order ON public.rts(order_id);
CREATE INDEX idx_rts_handler ON public.rts(handler_id);
CREATE INDEX idx_rts_status ON public.rts(status);
```

### RTS Items

```sql
CREATE TABLE public.rts_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rts_id UUID REFERENCES public.rts(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  quantity INTEGER NOT NULL,
  condition item_condition DEFAULT 'good',
  restocked BOOLEAN DEFAULT FALSE
);

ALTER TABLE public.rts_items ENABLE ROW LEVEL SECURITY;
```

### Incidents

```sql
CREATE TABLE public.incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_number TEXT NOT NULL UNIQUE,
  stage incident_stage NOT NULL,
  incident_type incident_type NOT NULL,
  description TEXT NOT NULL,
  reported_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reported_at TIMESTAMPTZ DEFAULT NOW(),
  handler_id UUID REFERENCES public.handlers(id) ON DELETE SET NULL,
  status incident_status DEFAULT 'pending_approval',
  approved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.incidents ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_incidents_stage ON public.incidents(stage);
CREATE INDEX idx_incidents_status ON public.incidents(status);
CREATE INDEX idx_incidents_handler ON public.incidents(handler_id);
CREATE INDEX idx_incidents_reported ON public.incidents(reported_at);
```

### Incident Items

```sql
CREATE TABLE public.incident_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id UUID REFERENCES public.incidents(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  lot_id UUID REFERENCES public.lots(id) ON DELETE SET NULL,
  quantity_affected INTEGER NOT NULL,
  estimated_value DECIMAL(12, 2)
);

ALTER TABLE public.incident_items ENABLE ROW LEVEL SECURITY;
```

### Incident Evidence (Photos/Documents)

```sql
CREATE TABLE public.incident_evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id UUID REFERENCES public.incidents(id) ON DELETE CASCADE NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('image', 'document')),
  description TEXT,
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.incident_evidence ENABLE ROW LEVEL SECURITY;
```

---

## 8. Audit Trail

```sql
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  old_values JSONB,
  new_values JSONB,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  user_email TEXT,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_audit_table ON public.audit_logs(table_name);
CREATE INDEX idx_audit_record ON public.audit_logs(record_id);
CREATE INDEX idx_audit_user ON public.audit_logs(user_id);
CREATE INDEX idx_audit_created ON public.audit_logs(created_at);
```

---

## 9. RLS Policies

### User Roles Policies

```sql
-- Admins can manage all roles
CREATE POLICY "Admins can manage roles"
  ON public.user_roles FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Users can view their own roles
CREATE POLICY "Users can view own roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());
```

### Profiles Policies

```sql
-- Users can view all profiles
CREATE POLICY "Profiles viewable by authenticated"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

-- Users can update own profile
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid());
```

### Products Policies

```sql
-- All authenticated users can view active products
CREATE POLICY "View active products"
  ON public.products FOR SELECT
  TO authenticated
  USING (is_active = true);

-- Supervisors and admins can manage products
CREATE POLICY "Manage products"
  ON public.products FOR ALL
  TO authenticated
  USING (public.is_supervisor_or_admin(auth.uid()))
  WITH CHECK (public.is_supervisor_or_admin(auth.uid()));
```

### Handlers Policies

```sql
-- All authenticated can view handlers
CREATE POLICY "View handlers"
  ON public.handlers FOR SELECT
  TO authenticated
  USING (true);

-- Admins can manage handlers
CREATE POLICY "Admins manage handlers"
  ON public.handlers FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
```

### Clients Policies

```sql
-- All authenticated can view clients
CREATE POLICY "View clients"
  ON public.clients FOR SELECT
  TO authenticated
  USING (true);

-- Supervisors and admins can manage clients
CREATE POLICY "Manage clients"
  ON public.clients FOR ALL
  TO authenticated
  USING (public.is_supervisor_or_admin(auth.uid()))
  WITH CHECK (public.is_supervisor_or_admin(auth.uid()));

-- Handlers can view their assigned clients
CREATE POLICY "Handlers view assigned clients"
  ON public.clients FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.handlers h
      WHERE h.id = clients.handler_id
        AND h.user_id = auth.uid()
    )
  );
```

### Incidents Policies

```sql
-- All authenticated can view incidents
CREATE POLICY "View incidents"
  ON public.incidents FOR SELECT
  TO authenticated
  USING (true);

-- Staff can create incidents
CREATE POLICY "Staff create incidents"
  ON public.incidents FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Only supervisors/admins can approve/reject
CREATE POLICY "Supervisors approve incidents"
  ON public.incidents FOR UPDATE
  TO authenticated
  USING (public.is_supervisor_or_admin(auth.uid()))
  WITH CHECK (public.is_supervisor_or_admin(auth.uid()));
```

### Audit Logs Policies

```sql
-- Only admins can view audit logs
CREATE POLICY "Admins view audit logs"
  ON public.audit_logs FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- System inserts audit logs (via trigger)
CREATE POLICY "System inserts audit logs"
  ON public.audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);
```

---

## 10. Helper Functions

### Generate PO Number

```sql
CREATE OR REPLACE FUNCTION public.generate_po_number()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  year_month TEXT;
  seq INTEGER;
  new_number TEXT;
BEGIN
  year_month := TO_CHAR(NOW(), 'YYYYMM');
  
  SELECT COALESCE(MAX(
    CAST(SUBSTRING(po_number FROM 'PO-' || year_month || '-(\d+)') AS INTEGER)
  ), 0) + 1
  INTO seq
  FROM public.purchase_orders
  WHERE po_number LIKE 'PO-' || year_month || '-%';
  
  new_number := 'PO-' || year_month || '-' || LPAD(seq::TEXT, 3, '0');
  RETURN new_number;
END;
$$;
```

### Generate SO Number

```sql
CREATE OR REPLACE FUNCTION public.generate_so_number()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  today TEXT;
  seq INTEGER;
  new_number TEXT;
BEGIN
  today := TO_CHAR(NOW(), 'YYYYMMDD');
  
  SELECT COALESCE(MAX(
    CAST(SUBSTRING(order_number FROM 'SO-' || today || '-(\d+)') AS INTEGER)
  ), 0) + 1
  INTO seq
  FROM public.sales_orders
  WHERE order_number LIKE 'SO-' || today || '-%';
  
  new_number := 'SO-' || today || '-' || LPAD(seq::TEXT, 3, '0');
  RETURN new_number;
END;
$$;
```

### Generate Incident Number

```sql
CREATE OR REPLACE FUNCTION public.generate_incident_number()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  year_month TEXT;
  seq INTEGER;
  new_number TEXT;
BEGIN
  year_month := TO_CHAR(NOW(), 'YYYYMM');
  
  SELECT COALESCE(MAX(
    CAST(SUBSTRING(incident_number FROM 'INC-' || year_month || '-(\d+)') AS INTEGER)
  ), 0) + 1
  INTO seq
  FROM public.incidents
  WHERE incident_number LIKE 'INC-' || year_month || '-%';
  
  new_number := 'INC-' || year_month || '-' || LPAD(seq::TEXT, 3, '0');
  RETURN new_number;
END;
$$;
```

---

## 11. Triggers

### Audit Trail Trigger

```sql
CREATE OR REPLACE FUNCTION public.audit_trigger_func()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.audit_logs (table_name, record_id, action, new_values, user_id)
    VALUES (TG_TABLE_NAME, NEW.id, 'INSERT', to_jsonb(NEW), auth.uid());
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO public.audit_logs (table_name, record_id, action, old_values, new_values, user_id)
    VALUES (TG_TABLE_NAME, NEW.id, 'UPDATE', to_jsonb(OLD), to_jsonb(NEW), auth.uid());
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.audit_logs (table_name, record_id, action, old_values, user_id)
    VALUES (TG_TABLE_NAME, OLD.id, 'DELETE', to_jsonb(OLD), auth.uid());
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- Apply audit trigger to important tables
CREATE TRIGGER audit_products
  AFTER INSERT OR UPDATE OR DELETE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_clients
  AFTER INSERT OR UPDATE OR DELETE ON public.clients
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_sales_orders
  AFTER INSERT OR UPDATE OR DELETE ON public.sales_orders
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_purchase_orders
  AFTER INSERT OR UPDATE OR DELETE ON public.purchase_orders
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_incidents
  AFTER INSERT OR UPDATE OR DELETE ON public.incidents
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_rts
  AFTER INSERT OR UPDATE OR DELETE ON public.rts
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_inventory_stock
  AFTER INSERT OR UPDATE OR DELETE ON public.inventory_stock
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();
```

### Updated At Trigger

```sql
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Apply to tables with updated_at column
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.clients
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.handlers
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.sales_orders
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.purchase_orders
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.incidents
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.rts
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
```

### Auto-generate Numbers Trigger

```sql
-- Auto-generate PO number
CREATE OR REPLACE FUNCTION public.set_po_number()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.po_number IS NULL OR NEW.po_number = '' THEN
    NEW.po_number := public.generate_po_number();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER auto_po_number
  BEFORE INSERT ON public.purchase_orders
  FOR EACH ROW EXECUTE FUNCTION public.set_po_number();

-- Auto-generate SO number
CREATE OR REPLACE FUNCTION public.set_so_number()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
    NEW.order_number := public.generate_so_number();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER auto_so_number
  BEFORE INSERT ON public.sales_orders
  FOR EACH ROW EXECUTE FUNCTION public.set_so_number();

-- Auto-generate Incident number
CREATE OR REPLACE FUNCTION public.set_incident_number()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.incident_number IS NULL OR NEW.incident_number = '' THEN
    NEW.incident_number := public.generate_incident_number();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER auto_incident_number
  BEFORE INSERT ON public.incidents
  FOR EACH ROW EXECUTE FUNCTION public.set_incident_number();
```

---

## Storage Bucket for Evidence

```sql
-- Create storage bucket for incident evidence
INSERT INTO storage.buckets (id, name, public)
VALUES ('incident-evidence', 'incident-evidence', false);

-- RLS policy for incident evidence bucket
CREATE POLICY "Authenticated users can upload evidence"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'incident-evidence');

CREATE POLICY "Authenticated users can view evidence"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'incident-evidence');

CREATE POLICY "Admins can delete evidence"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'incident-evidence'
    AND public.has_role(auth.uid(), 'admin')
  );
```

---

## Initial Data Setup

```sql
-- Insert default bin locations
INSERT INTO public.bin_locations (code, zone, description, is_quarantine) VALUES
  ('A-01-01', 'Zone A', 'Main storage - Row 1, Shelf 1', false),
  ('A-01-02', 'Zone A', 'Main storage - Row 1, Shelf 2', false),
  ('A-01-03', 'Zone A', 'Main storage - Row 1, Shelf 3', false),
  ('B-01-01', 'Zone B', 'Secondary storage', false),
  ('B-01-02', 'Zone B', 'Secondary storage', false),
  ('Q-ZONE-01', 'Quarantine', 'Quarantine area 1', true),
  ('Q-ZONE-02', 'Quarantine', 'Quarantine area 2', true);
```

---

## Quick Reference

| Table | Purpose |
|-------|---------|
| `user_roles` | Stores user roles (admin, supervisor, staff, handler) |
| `profiles` | User profile information |
| `products` | Product master data |
| `handlers` | Account handlers/managers |
| `clients` | Client master (online sellers & companies) |
| `client_branches` | Branch locations for company clients |
| `suppliers` | Supplier master data |
| `lots` | Batch/lot tracking with expiry |
| `bin_locations` | Warehouse storage locations |
| `inventory_stock` | Current stock levels by product/lot/location |
| `purchase_orders` | Inbound purchase orders |
| `purchase_order_items` | PO line items |
| `goods_receipts` | Goods receipt records |
| `goods_receipt_items` | GR line items |
| `sales_orders` | Outbound sales orders |
| `sales_order_items` | SO line items |
| `rts` | Return to sender records |
| `rts_items` | RTS line items |
| `incidents` | Damage/loss incident reports |
| `incident_items` | Affected products in incidents |
| `incident_evidence` | Evidence files (photos/documents) |
| `audit_logs` | Full audit trail of all changes |

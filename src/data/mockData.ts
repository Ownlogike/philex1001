// ============================================
// PhilEx Warehouse Management - Mock Data
// ============================================

import type {
  Product,
  Handler,
  Client,
  ClientBranch,
  Supplier,
  Lot,
  BinLocation,
  PurchaseOrder,
  PurchaseOrderItem,
  SalesOrder,
  SalesOrderItem,
  RTS,
  Incident,
  IncidentItem,
  AuditLog,
} from '@/types/warehouse';

// ============================================
// PRODUCTS
// ============================================
export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'BARLEY FUSION',
    sku: 'BF-001',
    description: 'Premium barley health drink powder',
    pieces_per_box: 80,
    reorder_threshold: 5000,
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'O-MEGA LIFE',
    sku: 'OML-002',
    description: 'Omega-3 fatty acid supplement',
    pieces_per_box: 80,
    reorder_threshold: 3000,
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '3',
    name: 'PAPER BAG',
    sku: 'PB-003',
    description: 'Branded paper bag for packaging',
    pieces_per_box: 100,
    reorder_threshold: 5000,
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '4',
    name: 'VITAMIN C PLUS',
    sku: 'VCP-004',
    description: 'High-dose Vitamin C with Zinc',
    pieces_per_box: 80,
    reorder_threshold: 4000,
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '5',
    name: 'COLLAGEN GOLD',
    sku: 'CG-005',
    description: 'Premium collagen supplement',
    pieces_per_box: 100,
    reorder_threshold: 2500,
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
];

// ============================================
// HANDLERS (Account Managers)
// ============================================
export const mockHandlers: Handler[] = [
  {
    id: '1',
    user_id: 'auth-user-1',
    name: 'Maria Santos',
    email: 'maria.santos@philex.com',
    phone: '+63 917 123 4567',
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '2',
    user_id: 'auth-user-2',
    name: 'Juan Dela Cruz',
    email: 'juan.delacruz@philex.com',
    phone: '+63 918 234 5678',
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '3',
    user_id: 'auth-user-3',
    name: 'Pedro Reyes',
    email: 'pedro.reyes@philex.com',
    phone: '+63 919 345 6789',
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '4',
    name: 'Ana Lopez',
    email: 'ana.lopez@philex.com',
    phone: '+63 920 456 7890',
    is_active: false,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
];

// ============================================
// CLIENTS
// ============================================
export const mockClients: Client[] = [
  {
    id: '1',
    name: '@healthhub_ph',
    type: 'online_seller',
    handler_id: '1',
    handler: mockHandlers[0],
    contact_person: 'John Smith',
    email: 'healthhub@gmail.com',
    phone: '+63 917 111 2222',
    address: 'Manila, Philippines',
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'PhilEx Corp - Head Office',
    type: 'company',
    handler_id: '2',
    handler: mockHandlers[1],
    contact_person: 'Admin Department',
    email: 'admin@philex.com',
    phone: '+63 2 8888 1234',
    address: 'Quezon City, Philippines',
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '3',
    name: '@livelife_ph',
    type: 'online_seller',
    handler_id: '1',
    handler: mockHandlers[0],
    contact_person: 'Lisa Reyes',
    email: 'livelife@gmail.com',
    phone: '+63 918 222 3333',
    address: 'Makati, Philippines',
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '4',
    name: 'Mercury Drug Corp',
    type: 'company',
    handler_id: '3',
    handler: mockHandlers[2],
    contact_person: 'Purchasing Dept',
    email: 'purchasing@mercurydrug.com',
    phone: '+63 2 8888 5678',
    address: 'Pasig City, Philippines',
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '5',
    name: '@wellness_manila',
    type: 'online_seller',
    handler_id: '1',
    handler: mockHandlers[0],
    contact_person: 'Mike Tan',
    email: 'wellness.manila@gmail.com',
    phone: '+63 919 333 4444',
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
];

// ============================================
// CLIENT BRANCHES
// ============================================
export const mockClientBranches: ClientBranch[] = [
  {
    id: '1',
    client_id: '2',
    name: 'HO Branch - Quezon City',
    contact_person: 'Branch Manager',
    email: 'qc.branch@philex.com',
    phone: '+63 2 8888 1235',
    address: '123 EDSA, Quezon City',
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '2',
    client_id: '2',
    name: 'Cebu Branch',
    contact_person: 'Cebu Manager',
    email: 'cebu.branch@philex.com',
    phone: '+63 32 123 4567',
    address: '456 Osmena Blvd, Cebu City',
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '3',
    client_id: '4',
    name: 'Mercury Drug - SM North',
    contact_person: 'Store Supervisor',
    email: 'smnorth@mercurydrug.com',
    phone: '+63 2 8888 9999',
    address: 'SM North EDSA, Quezon City',
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
];

// ============================================
// SUPPLIERS
// ============================================
export const mockSuppliers: Supplier[] = [
  {
    id: '1',
    name: 'Supplier Corp',
    contact_person: 'Sales Manager',
    email: 'sales@suppliercorp.com',
    phone: '+63 2 1234 5678',
    address: 'Makati City, Philippines',
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'Import Co.',
    contact_person: 'Import Manager',
    email: 'imports@importco.com',
    phone: '+63 2 2345 6789',
    address: 'Pasay City, Philippines',
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '3',
    name: 'Global Trade',
    contact_person: 'Account Executive',
    email: 'accounts@globaltrade.com',
    phone: '+63 2 3456 7890',
    address: 'Taguig City, Philippines',
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
];

// ============================================
// LOTS
// ============================================
export const mockLots: Lot[] = [
  {
    id: '1',
    product_id: '1',
    product: mockProducts[0],
    lot_number: 'LOT-BF789',
    manufacturing_date: '2025-12-01',
    expiry_date: '2026-03-05',
    quantity_received: 80000,
    quantity_remaining: 65000,
    created_at: '2025-12-01T00:00:00Z',
  },
  {
    id: '2',
    product_id: '2',
    product: mockProducts[1],
    lot_number: 'LOT-OM456',
    manufacturing_date: '2025-11-01',
    expiry_date: '2026-02-20',
    quantity_received: 15000,
    quantity_remaining: 1240,
    created_at: '2025-11-01T00:00:00Z',
  },
  {
    id: '3',
    product_id: '4',
    product: mockProducts[3],
    lot_number: 'LOT-VCP123',
    manufacturing_date: '2025-12-15',
    expiry_date: '2026-06-15',
    quantity_received: 50000,
    quantity_remaining: 45200,
    created_at: '2025-12-15T00:00:00Z',
  },
];

// ============================================
// BIN LOCATIONS
// ============================================
export const mockBinLocations: BinLocation[] = [
  { id: '1', code: 'A-01-01', zone: 'Zone A', description: 'Main storage', is_quarantine: false, is_active: true },
  { id: '2', code: 'A-01-02', zone: 'Zone A', description: 'Main storage', is_quarantine: false, is_active: true },
  { id: '3', code: 'A-01-03', zone: 'Zone A', description: 'Main storage', is_quarantine: false, is_active: true },
  { id: '4', code: 'B-02-01', zone: 'Zone B', description: 'Secondary storage', is_quarantine: false, is_active: true },
  { id: '5', code: 'Q-ZONE-01', zone: 'Quarantine', description: 'Quarantine area', is_quarantine: true, is_active: true },
  { id: '6', code: 'Q-ZONE-02', zone: 'Quarantine', description: 'Quarantine area', is_quarantine: true, is_active: true },
];

// ============================================
// PURCHASE ORDERS
// ============================================
export const mockPurchaseOrders: PurchaseOrder[] = [
  {
    id: '1',
    po_number: 'PO-202602-001',
    supplier_id: '1',
    supplier: mockSuppliers[0],
    expected_date: '2026-02-05',
    notes: 'Urgent order for restocking',
    status: 'pending',
    created_by: 'auth-user-1',
    created_at: '2026-01-28T00:00:00Z',
    updated_at: '2026-01-28T00:00:00Z',
  },
  {
    id: '2',
    po_number: 'PO-202602-002',
    supplier_id: '2',
    supplier: mockSuppliers[1],
    expected_date: '2026-02-08',
    status: 'partial',
    created_by: 'auth-user-1',
    created_at: '2026-01-25T00:00:00Z',
    updated_at: '2026-02-01T00:00:00Z',
  },
  {
    id: '3',
    po_number: 'PO-202601-015',
    supplier_id: '3',
    supplier: mockSuppliers[2],
    expected_date: '2026-01-30',
    status: 'delayed',
    created_by: 'auth-user-2',
    created_at: '2026-01-20T00:00:00Z',
    updated_at: '2026-01-30T00:00:00Z',
  },
  {
    id: '4',
    po_number: 'PO-202601-012',
    supplier_id: '1',
    supplier: mockSuppliers[0],
    expected_date: '2026-01-28',
    status: 'received',
    created_by: 'auth-user-1',
    created_at: '2026-01-15T00:00:00Z',
    updated_at: '2026-01-28T00:00:00Z',
  },
];

export const mockPurchaseOrderItems: PurchaseOrderItem[] = [
  { id: '1', po_id: '1', product_id: '1', product: mockProducts[0], quantity_ordered: 10000, quantity_received: 0 },
  { id: '2', po_id: '1', product_id: '2', product: mockProducts[1], quantity_ordered: 5000, quantity_received: 0 },
  { id: '3', po_id: '2', product_id: '1', product: mockProducts[0], quantity_ordered: 15000, quantity_received: 10000 },
  { id: '4', po_id: '2', product_id: '4', product: mockProducts[3], quantity_ordered: 10000, quantity_received: 10000 },
  { id: '5', po_id: '3', product_id: '3', product: mockProducts[2], quantity_ordered: 10000, quantity_received: 0 },
];

// ============================================
// SALES ORDERS
// ============================================
export const mockSalesOrders: SalesOrder[] = [
  {
    id: '1',
    order_number: 'SO-20260202-001',
    client_id: '3',
    client: mockClients[2],
    handler_id: '1',
    handler: mockHandlers[0],
    channel: 'Shopee',
    order_date: '2026-02-02',
    status: 'pending',
    created_by: 'auth-user-1',
    created_at: '2026-02-02T09:00:00Z',
    updated_at: '2026-02-02T09:00:00Z',
  },
  {
    id: '2',
    order_number: 'SO-20260202-002',
    client_id: '1',
    client: mockClients[0],
    handler_id: '1',
    handler: mockHandlers[0],
    channel: 'Shopee',
    order_date: '2026-02-02',
    status: 'picking',
    created_by: 'auth-user-1',
    created_at: '2026-02-02T10:00:00Z',
    updated_at: '2026-02-02T11:00:00Z',
  },
  {
    id: '3',
    order_number: 'SO-20260202-003',
    client_id: '2',
    client: mockClients[1],
    branch_id: '1',
    branch: mockClientBranches[0],
    handler_id: '2',
    handler: mockHandlers[1],
    channel: 'Internal',
    order_date: '2026-02-02',
    status: 'packed',
    created_by: 'auth-user-2',
    created_at: '2026-02-02T08:00:00Z',
    updated_at: '2026-02-02T14:00:00Z',
  },
  {
    id: '4',
    order_number: 'SO-20260201-015',
    client_id: '5',
    client: mockClients[4],
    handler_id: '1',
    handler: mockHandlers[0],
    channel: 'Lazada',
    order_date: '2026-02-01',
    status: 'shipped',
    shipped_at: '2026-02-01T16:00:00Z',
    created_by: 'auth-user-1',
    created_at: '2026-02-01T09:00:00Z',
    updated_at: '2026-02-01T16:00:00Z',
  },
];

export const mockSalesOrderItems: SalesOrderItem[] = [
  { id: '1', order_id: '1', product_id: '1', product: mockProducts[0], quantity_ordered: 80, quantity_picked: 0, quantity_shipped: 0 },
  { id: '2', order_id: '1', product_id: '2', product: mockProducts[1], quantity_ordered: 40, quantity_picked: 0, quantity_shipped: 0 },
  { id: '3', order_id: '2', product_id: '1', product: mockProducts[0], quantity_ordered: 200, quantity_picked: 100, quantity_shipped: 0 },
  { id: '4', order_id: '2', product_id: '4', product: mockProducts[3], quantity_ordered: 250, quantity_picked: 250, quantity_shipped: 0 },
  { id: '5', order_id: '3', product_id: '1', product: mockProducts[0], quantity_ordered: 1200, quantity_picked: 1200, quantity_shipped: 0 },
  { id: '6', order_id: '4', product_id: '2', product: mockProducts[1], quantity_ordered: 80, quantity_picked: 80, quantity_shipped: 80 },
];

// ============================================
// RTS (Returns)
// ============================================
export const mockRTS: RTS[] = [
  {
    id: '1',
    order_id: '4',
    order: mockSalesOrders[3],
    reason: 'wrong_item',
    reason_details: 'Customer ordered BARLEY FUSION but received O-MEGA LIFE',
    quantity_returned: 180,
    status: 'pending',
    handler_id: '1',
    handler: mockHandlers[0],
    notes: 'Awaiting courier return',
    created_at: '2026-02-01T00:00:00Z',
    updated_at: '2026-02-01T00:00:00Z',
  },
  {
    id: '2',
    order_id: '3',
    reason: 'damaged_delivery',
    reason_details: 'Package was wet during delivery',
    quantity_returned: 40,
    status: 'processing',
    handler_id: '2',
    handler: mockHandlers[1],
    restocked_quantity: 0,
    damaged_quantity: 40,
    notes: 'Inspecting damage extent',
    created_at: '2026-01-30T00:00:00Z',
    updated_at: '2026-02-01T00:00:00Z',
  },
  {
    id: '3',
    order_id: '2',
    reason: 'customer_refused',
    reason_details: 'Customer no longer wants the order',
    quantity_returned: 80,
    status: 'restocked',
    handler_id: '1',
    handler: mockHandlers[0],
    restocked_quantity: 80,
    damaged_quantity: 0,
    processed_by: 'auth-user-3',
    processed_at: '2026-01-29T00:00:00Z',
    created_at: '2026-01-28T00:00:00Z',
    updated_at: '2026-01-29T00:00:00Z',
  },
];

// ============================================
// INCIDENTS (Damage/Loss)
// ============================================
export const mockIncidents: Incident[] = [
  {
    id: '1',
    incident_number: 'INC-202602-001',
    stage: 'warehouse',
    incident_type: 'damage',
    description: 'Water leak damaged boxes in Zone A storage area',
    reported_by: 'auth-user-3',
    reported_at: '2026-02-01T14:30:00Z',
    handler_id: '1',
    handler: mockHandlers[0],
    status: 'pending_approval',
    notes: 'Immediate cleanup initiated. Products moved to quarantine.',
    created_at: '2026-02-01T14:30:00Z',
    updated_at: '2026-02-01T14:30:00Z',
  },
  {
    id: '2',
    incident_number: 'INC-202601-015',
    stage: 'inbound',
    incident_type: 'damage',
    description: 'Delivery truck accident - partial shipment damaged',
    reported_by: 'auth-user-2',
    reported_at: '2026-01-25T10:00:00Z',
    status: 'approved',
    approved_by: 'auth-user-1',
    approved_at: '2026-01-25T15:00:00Z',
    notes: 'Supplier notified. Replacement shipment arranged.',
    created_at: '2026-01-25T10:00:00Z',
    updated_at: '2026-01-25T15:00:00Z',
  },
  {
    id: '3',
    incident_number: 'INC-202601-012',
    stage: 'outbound',
    incident_type: 'loss',
    description: 'Package lost by courier during delivery',
    reported_by: 'auth-user-1',
    reported_at: '2026-01-20T16:00:00Z',
    handler_id: '3',
    handler: mockHandlers[2],
    status: 'approved',
    approved_by: 'auth-user-1',
    approved_at: '2026-01-21T09:00:00Z',
    notes: 'Courier investigation ongoing. Replacement sent to customer.',
    created_at: '2026-01-20T16:00:00Z',
    updated_at: '2026-01-21T09:00:00Z',
  },
  {
    id: '4',
    incident_number: 'INC-202601-008',
    stage: 'warehouse',
    incident_type: 'calamity',
    description: 'Flooding due to heavy rains affected ground floor storage',
    reported_by: 'auth-user-2',
    reported_at: '2026-01-15T08:00:00Z',
    status: 'approved',
    approved_by: 'auth-user-1',
    approved_at: '2026-01-15T12:00:00Z',
    notes: 'Insurance claim filed. Affected products disposed.',
    created_at: '2026-01-15T08:00:00Z',
    updated_at: '2026-01-16T09:00:00Z',
  },
];

export const mockIncidentItems: IncidentItem[] = [
  { id: '1', incident_id: '1', product_id: '1', product: mockProducts[0], quantity_affected: 180, estimated_value: 18000 },
  { id: '2', incident_id: '2', product_id: '2', product: mockProducts[1], quantity_affected: 500, estimated_value: 75000 },
  { id: '3', incident_id: '3', product_id: '4', product: mockProducts[3], quantity_affected: 80, estimated_value: 8000 },
  { id: '4', incident_id: '4', product_id: '1', product: mockProducts[0], quantity_affected: 2000, estimated_value: 200000 },
  { id: '5', incident_id: '4', product_id: '3', product: mockProducts[2], quantity_affected: 500, estimated_value: 5000 },
];

// ============================================
// AUDIT LOG (Sample)
// ============================================
export const mockAuditLogs: AuditLog[] = [
  {
    id: '1',
    table_name: 'sales_orders',
    record_id: '1',
    action: 'INSERT',
    new_values: { order_number: 'SO-20260202-001', client_id: '3', status: 'pending' },
    user_id: 'auth-user-1',
    user_email: 'maria.santos@philex.com',
    created_at: '2026-02-02T09:00:00Z',
  },
  {
    id: '2',
    table_name: 'sales_orders',
    record_id: '2',
    action: 'UPDATE',
    old_values: { status: 'pending' },
    new_values: { status: 'picking' },
    user_id: 'auth-user-1',
    user_email: 'maria.santos@philex.com',
    created_at: '2026-02-02T11:00:00Z',
  },
  {
    id: '3',
    table_name: 'incidents',
    record_id: '1',
    action: 'INSERT',
    new_values: { incident_number: 'INC-202602-001', stage: 'warehouse', incident_type: 'damage' },
    user_id: 'auth-user-3',
    user_email: 'pedro.reyes@philex.com',
    created_at: '2026-02-01T14:30:00Z',
  },
];

// ============================================
// HELPER FUNCTIONS
// ============================================
export const getProductById = (id: string) => mockProducts.find(p => p.id === id);
export const getClientById = (id: string) => mockClients.find(c => c.id === id);
export const getHandlerById = (id: string) => mockHandlers.find(h => h.id === id);
export const getSupplierById = (id: string) => mockSuppliers.find(s => s.id === id);
export const getClientBranches = (clientId: string) => mockClientBranches.filter(b => b.client_id === clientId);
export const getClientsByHandler = (handlerId: string) => mockClients.filter(c => c.handler_id === handlerId);
export const getOrdersByClient = (clientId: string) => mockSalesOrders.filter(o => o.client_id === clientId);
export const getIncidentsByHandler = (handlerId: string) => mockIncidents.filter(i => i.handler_id === handlerId);

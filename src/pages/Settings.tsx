import { useState } from "react";
import { useLocation } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Users,
  Package,
  MapPin,
  GitBranch,
  Settings2,
  Plus,
  Edit,
  Trash2,
  UserCheck,
  Search,
  Truck,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { mockProducts, mockHandlers, mockSuppliers, mockBinLocations, mockClientBranches } from "@/data/mockData";
import { ProductDialog, HandlerDialog, SupplierDialog, DeleteConfirmDialog } from "@/components/dialogs";
import type { Product, Handler, Supplier, ProductFormData, HandlerFormData, SupplierFormData } from "@/types/warehouse";
import { useToast } from "@/hooks/use-toast";

// Users & Roles Component
const UsersRoles = () => {
  const users = [
    { id: "1", name: "Juan Dela Cruz", email: "juan@philex.com", role: "Admin", status: "active", lastLogin: "Feb 02, 2026" },
    { id: "2", name: "Maria Santos", email: "maria@philex.com", role: "Supervisor", status: "active", lastLogin: "Feb 02, 2026" },
    { id: "3", name: "Pedro Reyes", email: "pedro@philex.com", role: "Staff", status: "active", lastLogin: "Feb 01, 2026" },
    { id: "4", name: "Ana Lopez", email: "ana@philex.com", role: "Handler", status: "inactive", lastLogin: "Jan 15, 2026" },
  ];

  const roleConfig = {
    Admin: { badge: "bg-destructive/10 text-destructive border-destructive/20" },
    Supervisor: { badge: "bg-warning/10 text-warning border-warning/20" },
    Staff: { badge: "bg-info/10 text-info border-info/20" },
    Handler: { badge: "bg-primary/10 text-primary border-primary/20" },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold">Users & Roles</h2>
        </div>
        <Button size="sm"><Plus className="mr-2 h-4 w-4" />Add User</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-primary">{users.length}</p><p className="text-sm text-muted-foreground">Total Users</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-success">{users.filter(u => u.status === "active").length}</p><p className="text-sm text-muted-foreground">Active</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-destructive">{users.filter(u => u.role === "Admin").length}</p><p className="text-sm text-muted-foreground">Admins</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-info">{users.filter(u => u.role === "Handler").length}</p><p className="text-sm text-muted-foreground">Handlers</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>System Users</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Last Login</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell className="text-muted-foreground">{user.email}</TableCell>
                  <TableCell><Badge variant="outline" className={roleConfig[user.role as keyof typeof roleConfig].badge}>{user.role}</Badge></TableCell>
                  <TableCell className="text-muted-foreground">{user.lastLogin}</TableCell>
                  <TableCell><Badge variant="outline" className={cn(user.status === "active" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground")}>{user.status === "active" ? "Active" : "Inactive"}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8"><Edit className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive"><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

// Products Component
const ProductsView = () => {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; id: string; name: string }>({ open: false, id: "", name: "" });

  const handleSaveProduct = (data: ProductFormData) => {
    if (editingProduct) {
      setProducts(products.map(p => p.id === editingProduct.id ? { ...p, ...data, updated_at: new Date().toISOString() } : p));
      toast({ title: "Product updated", description: `${data.name} has been updated.` });
    } else {
      const newProduct: Product = { id: Date.now().toString(), ...data, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
      setProducts([...products, newProduct]);
      toast({ title: "Product added", description: `${data.name} has been added.` });
    }
    setEditingProduct(null);
  };

  const handleDelete = () => {
    setProducts(products.filter(p => p.id !== deleteDialog.id));
    toast({ title: "Product deleted", description: `${deleteDialog.name} has been deleted.`, variant: "destructive" });
    setDeleteDialog({ open: false, id: "", name: "" });
  };

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Package className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold">Products Master</h2>
        </div>
        <Button size="sm" onClick={() => { setEditingProduct(null); setProductDialogOpen(true); }}><Plus className="mr-2 h-4 w-4" />Add Product</Button>
      </div>

      <Card><CardContent className="pt-6"><div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input placeholder="Search products..." className="pl-10" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div></CardContent></Card>

      <Card>
        <CardHeader><CardTitle>Product Catalog</CardTitle><CardDescription>Manage product catalog and configuration</CardDescription></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>SKU</TableHead><TableHead className="text-center">Pcs/Box</TableHead><TableHead className="text-center">Reorder At</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {filteredProducts.map((product) => (
                <TableRow key={product.id}>
                  <TableCell><div><p className="font-medium">{product.name}</p>{product.description && <p className="text-xs text-muted-foreground">{product.description}</p>}</div></TableCell>
                  <TableCell className="font-mono text-sm">{product.sku}</TableCell>
                  <TableCell className="text-center">{product.pieces_per_box}</TableCell>
                  <TableCell className="text-center">{product.reorder_threshold.toLocaleString()}</TableCell>
                  <TableCell><Badge variant="outline" className={cn(product.is_active ? "bg-success/10 text-success border-success/20" : "bg-muted text-muted-foreground")}>{product.is_active ? "Active" : "Inactive"}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditingProduct(product); setProductDialogOpen(true); }}><Edit className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeleteDialog({ open: true, id: product.id, name: product.name })}><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <ProductDialog open={productDialogOpen} onOpenChange={setProductDialogOpen} product={editingProduct} onSave={handleSaveProduct} />
      <DeleteConfirmDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })} title="Delete product?" description={`Are you sure you want to delete "${deleteDialog.name}"? This action cannot be undone.`} onConfirm={handleDelete} />
    </div>
  );
};

// Locations Component
const LocationsView = () => {
  const zones = [...new Set(mockBinLocations.map(b => b.zone))];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold">Warehouse Locations</h2>
        </div>
        <Button size="sm"><Plus className="mr-2 h-4 w-4" />Add Location</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-primary">{mockBinLocations.length}</p><p className="text-sm text-muted-foreground">Total Bins</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-success">{mockBinLocations.filter(b => !b.is_quarantine).length}</p><p className="text-sm text-muted-foreground">Active Bins</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-warning">{mockBinLocations.filter(b => b.is_quarantine).length}</p><p className="text-sm text-muted-foreground">Quarantine</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-info">{zones.length}</p><p className="text-sm text-muted-foreground">Zones</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Bin Locations</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Code</TableHead><TableHead>Zone</TableHead><TableHead>Description</TableHead><TableHead>Type</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {mockBinLocations.map((bin) => (
                <TableRow key={bin.id}>
                  <TableCell className="font-mono font-medium">{bin.code}</TableCell>
                  <TableCell>{bin.zone}</TableCell>
                  <TableCell className="text-muted-foreground">{bin.description}</TableCell>
                  <TableCell><Badge variant="outline" className={cn(bin.is_quarantine ? "bg-warning/10 text-warning" : "bg-info/10 text-info")}>{bin.is_quarantine ? "Quarantine" : "Storage"}</Badge></TableCell>
                  <TableCell><Badge variant="outline" className={cn(bin.is_active ? "bg-success/10 text-success" : "bg-muted text-muted-foreground")}>{bin.is_active ? "Active" : "Inactive"}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8"><Edit className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive"><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

// Branches Component
const BranchesView = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <GitBranch className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold">Branches / Pathways</h2>
        </div>
        <Button size="sm"><Plus className="mr-2 h-4 w-4" />Add Branch</Button>
      </div>

      <Card>
        <CardHeader><CardTitle>Client Branches</CardTitle><CardDescription>Distribution pathways for company clients</CardDescription></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Branch</TableHead><TableHead>Contact</TableHead><TableHead>Address</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {mockClientBranches.map((branch) => (
                <TableRow key={branch.id}>
                  <TableCell className="font-medium">{branch.name}</TableCell>
                  <TableCell><div><p>{branch.contact_person}</p><p className="text-xs text-muted-foreground">{branch.email}</p></div></TableCell>
                  <TableCell className="text-muted-foreground">{branch.address}</TableCell>
                  <TableCell><Badge variant="outline" className={cn(branch.is_active ? "bg-success/10 text-success" : "bg-muted text-muted-foreground")}>{branch.is_active ? "Active" : "Inactive"}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8"><Edit className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive"><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

// System Settings Component
const SystemSettings = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Settings2 className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">System Parameters</h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>General Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b"><span>Company Name</span><span className="font-medium">PhilEx Warehouse</span></div>
            <div className="flex justify-between items-center py-2 border-b"><span>Timezone</span><span className="font-medium">Asia/Manila (UTC+8)</span></div>
            <div className="flex justify-between items-center py-2 border-b"><span>Currency</span><span className="font-medium">PHP (₱)</span></div>
            <div className="flex justify-between items-center py-2"><span>Date Format</span><span className="font-medium">MMM DD, YYYY</span></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Inventory Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b"><span>Default Reorder Threshold</span><span className="font-medium">5,000 pcs</span></div>
            <div className="flex justify-between items-center py-2 border-b"><span>Expiry Warning Days</span><span className="font-medium">30 days</span></div>
            <div className="flex justify-between items-center py-2 border-b"><span>Auto-approve Adjustments</span><span className="font-medium">No</span></div>
            <div className="flex justify-between items-center py-2"><span>Require Supervisor for RTS</span><span className="font-medium">Yes</span></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Notification Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b"><span>Low Stock Alerts</span><Badge className="bg-success/10 text-success">Enabled</Badge></div>
            <div className="flex justify-between items-center py-2 border-b"><span>Expiry Alerts</span><Badge className="bg-success/10 text-success">Enabled</Badge></div>
            <div className="flex justify-between items-center py-2 border-b"><span>PO Delay Alerts</span><Badge className="bg-success/10 text-success">Enabled</Badge></div>
            <div className="flex justify-between items-center py-2"><span>Email Notifications</span><Badge className="bg-muted text-muted-foreground">Disabled</Badge></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Audit Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b"><span>Audit Trail</span><Badge className="bg-success/10 text-success">Enabled</Badge></div>
            <div className="flex justify-between items-center py-2 border-b"><span>Log Retention</span><span className="font-medium">365 days</span></div>
            <div className="flex justify-between items-center py-2"><span>Track User Actions</span><Badge className="bg-success/10 text-success">Enabled</Badge></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const Settings = () => {
  const location = useLocation();
  const path = location.pathname;

  const renderContent = () => {
    switch (path) {
      case "/settings/products":
        return <ProductsView />;
      case "/settings/locations":
        return <LocationsView />;
      case "/settings/branches":
        return <BranchesView />;
      case "/settings/system":
        return <SystemSettings />;
      default:
        return <UsersRoles />;
    }
  };

  return (
    <MainLayout>
      <div className="animate-fade-in">
        {renderContent()}
      </div>
    </MainLayout>
  );
};

export default Settings;

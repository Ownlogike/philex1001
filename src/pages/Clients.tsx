import { useState } from "react";
import { useLocation } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Plus, Users, Store, Building2, ChevronRight, Edit, Trash2, BookOpen, UserCheck, CreditCard } from "lucide-react";
import { mockClients, mockClientBranches, mockHandlers, mockSalesOrders, mockSalesOrderItems } from "@/data/mockData";
import { ClientDialog, ClientBranchDialog, DeleteConfirmDialog } from "@/components/dialogs";
import type { Client, ClientBranch, ClientFormData, ClientBranchFormData } from "@/types/warehouse";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const typeConfig = {
  online_seller: { icon: Store, badge: "bg-info/10 text-info border-info/20", label: "Online Seller" },
  company: { icon: Building2, badge: "bg-primary/10 text-primary border-primary/20", label: "Company" },
};

// Client List Component
const ClientList = () => {
  const { toast } = useToast();
  const [clients, setClients] = useState<Client[]>(mockClients);
  const [branches, setBranches] = useState<ClientBranch[]>(mockClientBranches);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [clientDialogOpen, setClientDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [branchDialogOpen, setBranchDialogOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<ClientBranch | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; type: "client" | "branch"; id: string; name: string }>({ open: false, type: "client", id: "", name: "" });

  const handleSaveClient = (data: ClientFormData) => {
    const handler = mockHandlers.find(h => h.id === data.handler_id);
    if (editingClient) {
      setClients(clients.map(c => c.id === editingClient.id ? { ...c, ...data, handler, updated_at: new Date().toISOString() } : c));
      toast({ title: "Client updated", description: `${data.name} has been updated.` });
    } else {
      const newClient: Client = { id: Date.now().toString(), ...data, handler, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
      setClients([...clients, newClient]);
      toast({ title: "Client added", description: `${data.name} has been added.` });
    }
    setEditingClient(null);
  };

  const handleSaveBranch = (data: ClientBranchFormData) => {
    if (editingBranch) {
      setBranches(branches.map(b => b.id === editingBranch.id ? { ...b, ...data, updated_at: new Date().toISOString() } : b));
      toast({ title: "Branch updated", description: `${data.name} has been updated.` });
    } else {
      const newBranch: ClientBranch = { id: Date.now().toString(), ...data, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
      setBranches([...branches, newBranch]);
      toast({ title: "Branch added", description: `${data.name} has been added.` });
    }
    setEditingBranch(null);
  };

  const handleDelete = () => {
    const { type, id, name } = deleteDialog;
    if (type === "client") {
      setClients(clients.filter(c => c.id !== id));
      setBranches(branches.filter(b => b.client_id !== id));
    } else {
      setBranches(branches.filter(b => b.id !== id));
    }
    toast({ title: `${type.charAt(0).toUpperCase() + type.slice(1)} deleted`, description: `${name} has been deleted.`, variant: "destructive" });
    setDeleteDialog({ open: false, type: "client", id: "", name: "" });
  };

  const filteredClients = clients.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.handler?.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const selectedClient = clients.find(c => c.id === selectedClientId);
  const clientBranches = branches.filter(b => b.client_id === selectedClientId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Clients</h1>
          <p className="text-muted-foreground">Manage client accounts, branches, and stock ledgers</p>
        </div>
        <Button size="sm" onClick={() => { setEditingClient(null); setClientDialogOpen(true); }}><Plus className="mr-2 h-4 w-4" />Add Client</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardContent className="pt-6"><div className="flex items-center gap-4"><div className="rounded-lg bg-primary/10 p-3"><Users className="h-6 w-6 text-primary" /></div><div><p className="text-2xl font-bold">{clients.filter(c => c.is_active).length}</p><p className="text-sm text-muted-foreground">Total Active Clients</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-4"><div className="rounded-lg bg-info/10 p-3"><Store className="h-6 w-6 text-info" /></div><div><p className="text-2xl font-bold">{clients.filter(c => c.type === "online_seller" && c.is_active).length}</p><p className="text-sm text-muted-foreground">Online Sellers</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-4"><div className="rounded-lg bg-success/10 p-3"><Building2 className="h-6 w-6 text-success" /></div><div><p className="text-2xl font-bold">{clients.filter(c => c.type === "company" && c.is_active).length}</p><p className="text-sm text-muted-foreground">Companies</p></div></div></CardContent></Card>
      </div>

      <Card><CardContent className="pt-6"><div className="relative max-w-md"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input placeholder="Search clients or handlers..." className="pl-10" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div></CardContent></Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Active Clients</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Client</TableHead><TableHead>Type</TableHead><TableHead>Handler</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {filteredClients.map((client) => {
                  const config = typeConfig[client.type];
                  const branchCount = branches.filter(b => b.client_id === client.id).length;
                  return (
                    <TableRow key={client.id} className={cn("cursor-pointer", selectedClientId === client.id && "bg-muted/50")} onClick={() => setSelectedClientId(selectedClientId === client.id ? null : client.id)}>
                      <TableCell><div className="flex items-center gap-2"><span className="font-medium">{client.name}</span>{branchCount > 0 && <Badge variant="secondary" className="text-xs">{branchCount} branch{branchCount > 1 ? "es" : ""}</Badge>}</div>{client.contact_person && <p className="text-xs text-muted-foreground">{client.contact_person}</p>}</TableCell>
                      <TableCell><Badge variant="outline" className={config.badge}>{config.label}</Badge></TableCell>
                      <TableCell>{client.handler?.name || "-"}</TableCell>
                      <TableCell><Badge variant="outline" className={cn(client.is_active ? "bg-success/10 text-success border-success/20" : "bg-muted text-muted-foreground")}>{client.is_active ? "Active" : "Inactive"}</Badge></TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); setEditingClient(client); setClientDialogOpen(true); }}><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={(e) => { e.stopPropagation(); setDeleteDialog({ open: true, type: "client", id: client.id, name: client.name }); }}><Trash2 className="h-4 w-4" /></Button>
                        <ChevronRight className={cn("h-4 w-4 inline-block ml-1 transition-transform", selectedClientId === client.id && "rotate-90")} />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">{selectedClient ? "Branches" : "Client Details"}</CardTitle>
            {selectedClient && selectedClient.type === "company" && <Button size="sm" variant="outline" onClick={() => { setEditingBranch(null); setBranchDialogOpen(true); }}><Plus className="mr-1 h-3 w-3" />Add Branch</Button>}
          </CardHeader>
          <CardContent>
            {!selectedClient ? (
              <div className="text-center py-8 text-muted-foreground"><Users className="h-12 w-12 mx-auto mb-4 opacity-30" /><p>Select a client to view details</p></div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2 pb-4 border-b">
                  <h3 className="font-semibold">{selectedClient.name}</h3>
                  <div className="text-sm space-y-1 text-muted-foreground">
                    {selectedClient.email && <p>📧 {selectedClient.email}</p>}
                    {selectedClient.phone && <p>📞 {selectedClient.phone}</p>}
                    {selectedClient.address && <p>📍 {selectedClient.address}</p>}
                    <p>👤 Handler: {selectedClient.handler?.name || "Unassigned"}</p>
                  </div>
                </div>
                {selectedClient.type === "company" && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Branches ({clientBranches.length})</h4>
                    {clientBranches.length === 0 ? <p className="text-sm text-muted-foreground">No branches yet.</p> : (
                      <div className="space-y-2">
                        {clientBranches.map((branch) => (
                          <div key={branch.id} className="p-3 rounded-lg border bg-muted/30 flex justify-between items-start">
                            <div><p className="font-medium text-sm">{branch.name}</p>{branch.address && <p className="text-xs text-muted-foreground">{branch.address}</p>}</div>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { setEditingBranch(branch); setBranchDialogOpen(true); }}><Edit className="h-3 w-3" /></Button>
                              <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive hover:text-destructive" onClick={() => setDeleteDialog({ open: true, type: "branch", id: branch.id, name: branch.name })}><Trash2 className="h-3 w-3" /></Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {selectedClient.type === "online_seller" && <div className="text-sm text-muted-foreground"><p>Online sellers don't have branches.</p></div>}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <ClientDialog open={clientDialogOpen} onOpenChange={setClientDialogOpen} client={editingClient} onSave={handleSaveClient} />
      {selectedClient && <ClientBranchDialog open={branchDialogOpen} onOpenChange={setBranchDialogOpen} branch={editingBranch} clientId={selectedClient.id} clientName={selectedClient.name} onSave={handleSaveBranch} />}
      <DeleteConfirmDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })} title={`Delete ${deleteDialog.type}?`} description={`Are you sure you want to delete "${deleteDialog.name}"? This action cannot be undone.`} onConfirm={handleDelete} />
    </div>
  );
};

// Stock Ledger Component
const StockLedger = () => {
  const ledgerData = mockClients.map(client => {
    const orders = mockSalesOrders.filter(o => o.client_id === client.id);
    const totalQty = orders.reduce((sum, o) => {
      const items = mockSalesOrderItems.filter(i => i.order_id === o.id);
      return sum + items.reduce((s, i) => s + i.quantity_shipped, 0);
    }, 0);
    return { ...client, ordersCount: orders.length, totalQty, lastOrder: orders[0]?.order_date || "-" };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <BookOpen className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">Stock Ledger</h2>
      </div>

      <Card>
        <CardHeader><CardTitle>Client Movement Summary</CardTitle><CardDescription>Per-client movement history and current balance</CardDescription></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Client</TableHead><TableHead>Type</TableHead><TableHead>Handler</TableHead><TableHead className="text-center">Orders</TableHead><TableHead className="text-right">Total Dispatched</TableHead><TableHead>Last Order</TableHead></TableRow></TableHeader>
            <TableBody>
              {ledgerData.map((client) => (
                <TableRow key={client.id}>
                  <TableCell className="font-medium">{client.name}</TableCell>
                  <TableCell><Badge variant="outline" className={typeConfig[client.type].badge}>{typeConfig[client.type].label}</Badge></TableCell>
                  <TableCell className="text-muted-foreground">{client.handler?.name || "-"}</TableCell>
                  <TableCell className="text-center">{client.ordersCount}</TableCell>
                  <TableCell className="text-right font-semibold">{client.totalQty.toLocaleString()} pcs</TableCell>
                  <TableCell className="text-muted-foreground">{client.lastOrder}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

// Handlers Component
const HandlersView = () => {
  const handlersWithStats = mockHandlers.map(handler => {
    const clients = mockClients.filter(c => c.handler_id === handler.id);
    const orders = mockSalesOrders.filter(o => o.handler_id === handler.id);
    return { ...handler, clientCount: clients.length, orderCount: orders.length };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <UserCheck className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">Account Handlers</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-primary">{mockHandlers.filter(h => h.is_active).length}</p><p className="text-sm text-muted-foreground">Active Handlers</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-info">{mockHandlers.filter(h => h.user_id).length}</p><p className="text-sm text-muted-foreground">With Login Access</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-success">{mockClients.length}</p><p className="text-sm text-muted-foreground">Total Clients</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-warning">{mockSalesOrders.length}</p><p className="text-sm text-muted-foreground">Total Orders</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Handler Performance</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Handler</TableHead><TableHead>Email</TableHead><TableHead>Phone</TableHead><TableHead className="text-center">Clients</TableHead><TableHead className="text-center">Orders</TableHead><TableHead className="text-center">Login</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {handlersWithStats.map((handler) => (
                <TableRow key={handler.id}>
                  <TableCell className="font-medium">{handler.name}</TableCell>
                  <TableCell className="text-muted-foreground">{handler.email}</TableCell>
                  <TableCell className="text-muted-foreground">{handler.phone || "-"}</TableCell>
                  <TableCell className="text-center">{handler.clientCount}</TableCell>
                  <TableCell className="text-center">{handler.orderCount}</TableCell>
                  <TableCell className="text-center"><Badge variant="outline" className={cn(handler.user_id ? "bg-info/10 text-info border-info/20" : "bg-muted text-muted-foreground")}>{handler.user_id ? "Yes" : "No"}</Badge></TableCell>
                  <TableCell><Badge variant="outline" className={cn(handler.is_active ? "bg-success/10 text-success border-success/20" : "bg-muted text-muted-foreground")}>{handler.is_active ? "Active" : "Inactive"}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

// Credit Terms Component
const CreditTerms = () => {
  const clientsWithCredit = mockClients.map(client => ({
    ...client,
    creditLimit: client.type === "company" ? 500000 : 50000,
    creditUsed: Math.floor(Math.random() * 100000),
    paymentTerms: client.type === "company" ? "Net 30" : "COD",
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <CreditCard className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">Credit Terms</h2>
      </div>

      <Card>
        <CardHeader><CardTitle>Client Credit Overview</CardTitle><CardDescription>Credit limits and payment terms by client</CardDescription></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Client</TableHead><TableHead>Type</TableHead><TableHead>Payment Terms</TableHead><TableHead className="text-right">Credit Limit</TableHead><TableHead className="text-right">Credit Used</TableHead><TableHead className="text-right">Available</TableHead></TableRow></TableHeader>
            <TableBody>
              {clientsWithCredit.map((client) => {
                const available = client.creditLimit - client.creditUsed;
                const usagePercent = (client.creditUsed / client.creditLimit) * 100;
                return (
                  <TableRow key={client.id}>
                    <TableCell className="font-medium">{client.name}</TableCell>
                    <TableCell><Badge variant="outline" className={typeConfig[client.type].badge}>{typeConfig[client.type].label}</Badge></TableCell>
                    <TableCell>{client.paymentTerms}</TableCell>
                    <TableCell className="text-right">₱{client.creditLimit.toLocaleString()}</TableCell>
                    <TableCell className="text-right">₱{client.creditUsed.toLocaleString()}</TableCell>
                    <TableCell className={cn("text-right font-semibold", usagePercent > 80 ? "text-destructive" : usagePercent > 50 ? "text-warning" : "text-success")}>₱{available.toLocaleString()}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

const Clients = () => {
  const location = useLocation();
  const path = location.pathname;

  const renderContent = () => {
    switch (path) {
      case "/clients/ledger":
        return <StockLedger />;
      case "/clients/handlers":
        return <HandlersView />;
      case "/clients/credit":
        return <CreditTerms />;
      default:
        return <ClientList />;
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

export default Clients;

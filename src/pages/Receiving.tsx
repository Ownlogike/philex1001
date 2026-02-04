import { useState } from "react";
import { useLocation } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Truck, Package, CheckCircle, Edit, Eye, ClipboardCheck, MapPin, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { mockPurchaseOrders, mockPurchaseOrderItems, mockProducts, mockBinLocations } from "@/data/mockData";
import { PurchaseOrderDialog, ReceiveGoodsDialog } from "@/components/dialogs";
import type { PurchaseOrder, PurchaseOrderFormData, GoodsReceiptFormData } from "@/types/warehouse";
import { useToast } from "@/hooks/use-toast";

const statusConfig = {
  pending: { badge: "bg-info/10 text-info border-info/20", label: "Awaiting Arrival" },
  partial: { badge: "bg-success/10 text-success border-success/20", label: "Partial Received" },
  received: { badge: "bg-muted text-muted-foreground border-muted", label: "Completed" },
  delayed: { badge: "bg-destructive/10 text-destructive border-destructive/20", label: "Delayed" },
  cancelled: { badge: "bg-muted text-muted-foreground border-muted", label: "Cancelled" },
};

// Purchase Orders Component
const PurchaseOrdersView = () => {
  const { toast } = useToast();
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(mockPurchaseOrders);
  const [poDialogOpen, setPoDialogOpen] = useState(false);
  const [receiveDialogOpen, setReceiveDialogOpen] = useState(false);
  const [selectedPOId, setSelectedPOId] = useState<string | undefined>();

  const handleCreatePO = (data: PurchaseOrderFormData) => {
    const newPO: PurchaseOrder = {
      id: Date.now().toString(),
      po_number: `PO-${new Date().toISOString().slice(0, 7).replace('-', '')}-${String(purchaseOrders.length + 1).padStart(3, '0')}`,
      supplier_id: data.supplier_id,
      expected_date: data.expected_date,
      notes: data.notes,
      status: "pending",
      created_by: "current-user",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setPurchaseOrders([newPO, ...purchaseOrders]);
    toast({ title: "Purchase Order created", description: `${newPO.po_number} has been created.` });
  };

  const handleReceiveGoods = (data: GoodsReceiptFormData) => {
    setPurchaseOrders(purchaseOrders.map(po => 
      po.id === data.po_id 
        ? { ...po, status: "partial" as const, updated_at: new Date().toISOString() }
        : po
    ));
    toast({ title: "Goods received", description: `Receipt recorded for ${data.items.length} item(s).` });
  };

  const pendingCount = purchaseOrders.filter(po => po.status === "pending").length;
  const delayedCount = purchaseOrders.filter(po => po.status === "delayed").length;
  const partialCount = purchaseOrders.filter(po => po.status === "partial").length;

  const next7Days = new Date();
  next7Days.setDate(next7Days.getDate() + 7);
  const expectedQty = mockPurchaseOrderItems
    .filter(item => {
      const po = purchaseOrders.find(p => p.id === item.po_id);
      return po && (po.status === "pending" || po.status === "partial") && new Date(po.expected_date) <= next7Days;
    })
    .reduce((sum, item) => sum + (item.quantity_ordered - item.quantity_received), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Receiving</h1>
          <p className="text-muted-foreground">Manage purchase orders and incoming shipments</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { setSelectedPOId(undefined); setReceiveDialogOpen(true); }}>
            <Package className="mr-2 h-4 w-4" />Receive Goods
          </Button>
          <Button size="sm" onClick={() => setPoDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />New PO
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-info/10 p-3"><Truck className="h-6 w-6 text-info" /></div>
              <div>
                <p className="text-2xl font-bold">{pendingCount}</p>
                <p className="text-sm text-muted-foreground">Pending POs</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-success/10 p-3"><Package className="h-6 w-6 text-success" /></div>
              <div>
                <p className="text-2xl font-bold">{expectedQty.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Expected (7 days)</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-warning/10 p-3"><CheckCircle className="h-6 w-6 text-warning" /></div>
              <div>
                <p className="text-2xl font-bold">{partialCount}</p>
                <p className="text-sm text-muted-foreground">Awaiting Put-away</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-destructive/10 p-3"><Truck className="h-6 w-6 text-destructive" /></div>
              <div>
                <p className="text-2xl font-bold">{delayedCount}</p>
                <p className="text-sm text-muted-foreground">Delayed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Purchase Orders</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>PO Number</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Expected Date</TableHead>
                <TableHead className="text-center">Items</TableHead>
                <TableHead className="text-right">Total Qty</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {purchaseOrders.map((po) => {
                const config = statusConfig[po.status];
                const poItems = mockPurchaseOrderItems.filter(i => i.po_id === po.id);
                const totalQty = poItems.reduce((sum, i) => sum + i.quantity_ordered, 0);
                return (
                  <TableRow key={po.id}>
                    <TableCell className="font-medium">{po.po_number}</TableCell>
                    <TableCell>{po.supplier?.name || "Unknown"}</TableCell>
                    <TableCell>{new Date(po.expected_date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}</TableCell>
                    <TableCell className="text-center">{poItems.length}</TableCell>
                    <TableCell className="text-right">{totalQty.toLocaleString()} pcs</TableCell>
                    <TableCell className="text-center"><Badge variant="outline" className={cn("text-xs", config.badge)}>{config.label}</Badge></TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8"><Eye className="h-4 w-4" /></Button>
                      {(po.status === "pending" || po.status === "partial") && (
                        <Button variant="ghost" size="sm" onClick={() => { setSelectedPOId(po.id); setReceiveDialogOpen(true); }}>Receive</Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <PurchaseOrderDialog open={poDialogOpen} onOpenChange={setPoDialogOpen} onSave={handleCreatePO} />
      <ReceiveGoodsDialog open={receiveDialogOpen} onOpenChange={setReceiveDialogOpen} poId={selectedPOId} onSave={handleReceiveGoods} />
    </div>
  );
};

// Receive Goods Component
const ReceiveGoodsView = () => {
  const pendingPOs = mockPurchaseOrders.filter(po => po.status === "pending" || po.status === "partial");

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <ClipboardCheck className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">Receive Goods</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Goods Receipt Form</CardTitle>
          <CardDescription>Record incoming shipments against purchase orders</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Select Purchase Order</label>
                <select className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2">
                  <option value="">Choose a PO...</option>
                  {pendingPOs.map(po => (
                    <option key={po.id} value={po.id}>{po.po_number} - {po.supplier?.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Receipt Date</label>
                <input type="date" className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2" defaultValue={new Date().toISOString().slice(0, 10)} />
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Received By</label>
                <input type="text" className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2" placeholder="Warehouse staff name" />
              </div>
              <div>
                <label className="text-sm font-medium">Notes</label>
                <textarea className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2" rows={2} placeholder="Any notes about the shipment..." />
              </div>
            </div>
          </div>

          <div className="border rounded-lg p-4 bg-muted/30">
            <p className="text-sm text-muted-foreground mb-4">Select a PO above to see items to receive</p>
            <div className="text-center py-8">
              <Package className="h-12 w-12 mx-auto text-muted-foreground/30 mb-2" />
              <p className="text-muted-foreground">No items to display</p>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline">Cancel</Button>
            <Button disabled>Record Receipt</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Put-away Component
const PutawayView = () => {
  const awaitingPutaway = [
    { receipt: "GR-202602-001", po: "PO-202602-002", product: "BARLEY FUSION", qty: 10000, receivedDate: "Feb 01, 2026" },
    { receipt: "GR-202602-002", po: "PO-202602-002", product: "VITAMIN C PLUS", qty: 10000, receivedDate: "Feb 01, 2026" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <MapPin className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">Put-away</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-warning">{awaitingPutaway.length}</p>
            <p className="text-sm text-muted-foreground">Awaiting Put-away</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-success">20,000</p>
            <p className="text-sm text-muted-foreground">Pieces to Assign</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-info">{mockBinLocations.filter(b => !b.is_quarantine).length}</p>
            <p className="text-sm text-muted-foreground">Available Bins</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Items Awaiting Put-away</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Receipt #</TableHead>
                <TableHead>PO #</TableHead>
                <TableHead>Product</TableHead>
                <TableHead className="text-right">Quantity</TableHead>
                <TableHead>Received Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {awaitingPutaway.map((item, i) => (
                <TableRow key={i}>
                  <TableCell className="font-mono">{item.receipt}</TableCell>
                  <TableCell className="text-muted-foreground">{item.po}</TableCell>
                  <TableCell className="font-medium">{item.product}</TableCell>
                  <TableCell className="text-right font-semibold">{item.qty.toLocaleString()} pcs</TableCell>
                  <TableCell className="text-muted-foreground">{item.receivedDate}</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm">
                      Assign Bin <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Available Bin Locations</CardTitle></CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-4 lg:grid-cols-6">
            {mockBinLocations.filter(b => !b.is_quarantine).map(bin => (
              <div key={bin.id} className="p-4 rounded-lg border bg-muted/30 text-center hover:border-primary cursor-pointer transition-colors">
                <p className="text-lg font-bold text-primary">{bin.code}</p>
                <p className="text-xs text-muted-foreground">{bin.zone}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const Receiving = () => {
  const location = useLocation();
  const path = location.pathname;

  const renderContent = () => {
    switch (path) {
      case "/receiving/goods":
        return <ReceiveGoodsView />;
      case "/receiving/putaway":
        return <PutawayView />;
      default:
        return <PurchaseOrdersView />;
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

export default Receiving;

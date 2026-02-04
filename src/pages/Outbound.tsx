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
import { Plus, PackageCheck, Truck, AlertTriangle, Eye, RotateCcw, ClipboardList, CheckCircle, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { mockSalesOrders, mockSalesOrderItems, mockRTS, mockClients, mockHandlers } from "@/data/mockData";
import { SalesOrderDialog, RTSDialog } from "@/components/dialogs";
import type { SalesOrder, RTS, SalesOrderFormData, RTSFormData } from "@/types/warehouse";
import { useToast } from "@/hooks/use-toast";

const orderStatusConfig = {
  pending: { badge: "bg-info/10 text-info border-info/20", label: "Ready to Pick" },
  picking: { badge: "bg-warning/10 text-warning border-warning/20", label: "Picking" },
  packed: { badge: "bg-success/10 text-success border-success/20", label: "Packed" },
  shipped: { badge: "bg-muted text-muted-foreground border-muted", label: "Shipped" },
  delivered: { badge: "bg-success/10 text-success border-success/20", label: "Delivered" },
  rts: { badge: "bg-destructive/10 text-destructive border-destructive/20", label: "RTS" },
};

const rtsStatusConfig = {
  pending: { badge: "bg-warning/10 text-warning border-warning/20", label: "Pending" },
  processing: { badge: "bg-info/10 text-info border-info/20", label: "Processing" },
  restocked: { badge: "bg-success/10 text-success border-success/20", label: "Restocked" },
  damaged: { badge: "bg-destructive/10 text-destructive border-destructive/20", label: "Damaged" },
  resolved: { badge: "bg-muted text-muted-foreground", label: "Resolved" },
};

const RTS_REASON_LABELS: Record<string, string> = {
  wrong_item: "Wrong Item",
  damaged_delivery: "Damaged",
  customer_refused: "Refused",
  incomplete_address: "Bad Address",
  customer_not_available: "Not Available",
  other: "Other",
};

// Sales Orders Component
const SalesOrdersView = () => {
  const { toast } = useToast();
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>(mockSalesOrders);
  const [rtsRecords, setRtsRecords] = useState<RTS[]>(mockRTS);
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);
  const [rtsDialogOpen, setRtsDialogOpen] = useState(false);

  const handleCreateOrder = (data: SalesOrderFormData) => {
    const newOrder: SalesOrder = {
      id: Date.now().toString(),
      order_number: `SO-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(salesOrders.length + 1).padStart(3, '0')}`,
      client_id: data.client_id,
      branch_id: data.branch_id,
      handler_id: data.handler_id,
      channel: data.channel,
      order_date: new Date().toISOString().slice(0, 10),
      notes: data.notes,
      status: "pending",
      created_by: "current-user",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setSalesOrders([newOrder, ...salesOrders]);
    toast({ title: "Sales Order created", description: `${newOrder.order_number} has been created.` });
  };

  const handleCreateRTS = (data: RTSFormData) => {
    const newRTS: RTS = {
      id: Date.now().toString(),
      order_id: data.order_id,
      reason: data.reason,
      reason_details: data.reason_details,
      quantity_returned: data.items.reduce((sum, i) => sum + i.quantity, 0),
      status: "pending",
      handler_id: data.handler_id,
      notes: data.notes,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setRtsRecords([newRTS, ...rtsRecords]);
    setSalesOrders(salesOrders.map(o => o.id === data.order_id ? { ...o, status: "rts" as const, updated_at: new Date().toISOString() } : o));
    toast({ title: "RTS Created", description: `Return recorded for order. Awaiting processing.`, variant: "destructive" });
  };

  const readyToPick = salesOrders.filter(o => o.status === "pending").length;
  const inProgress = salesOrders.filter(o => o.status === "picking").length;
  const readyToShip = salesOrders.filter(o => o.status === "packed").length;
  const rtsPending = rtsRecords.filter(r => r.status === "pending" || r.status === "processing").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Outbound</h1>
          <p className="text-muted-foreground">Manage sales orders, picking, and dispatch</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setRtsDialogOpen(true)}>
            <RotateCcw className="mr-2 h-4 w-4" />Record RTS
          </Button>
          <Button size="sm" onClick={() => setOrderDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />New Order
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardContent className="pt-6"><div className="flex items-center gap-4"><div className="rounded-lg bg-info/10 p-3"><PackageCheck className="h-6 w-6 text-info" /></div><div><p className="text-2xl font-bold">{readyToPick}</p><p className="text-sm text-muted-foreground">Ready to Pick</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-4"><div className="rounded-lg bg-warning/10 p-3"><PackageCheck className="h-6 w-6 text-warning" /></div><div><p className="text-2xl font-bold">{inProgress}</p><p className="text-sm text-muted-foreground">In Progress</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-4"><div className="rounded-lg bg-success/10 p-3"><Truck className="h-6 w-6 text-success" /></div><div><p className="text-2xl font-bold">{readyToShip}</p><p className="text-sm text-muted-foreground">Ready to Ship</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-4"><div className="rounded-lg bg-destructive/10 p-3"><AlertTriangle className="h-6 w-6 text-destructive" /></div><div><p className="text-2xl font-bold">{rtsPending}</p><p className="text-sm text-muted-foreground">RTS Pending</p></div></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Sales Orders</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order #</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>Handler</TableHead>
                <TableHead className="text-center">Items</TableHead>
                <TableHead className="text-right">Total Qty</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {salesOrders.map((order) => {
                const config = orderStatusConfig[order.status];
                const orderItems = mockSalesOrderItems.filter(i => i.order_id === order.id);
                const totalQty = orderItems.reduce((sum, i) => sum + i.quantity_ordered, 0);
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order.order_number}</TableCell>
                    <TableCell><div><span>{order.client?.name || "Unknown"}</span>{order.branch && <span className="text-xs text-muted-foreground block">{order.branch.name}</span>}</div></TableCell>
                    <TableCell><Badge variant="outline" className="text-xs">{order.channel}</Badge></TableCell>
                    <TableCell className="text-muted-foreground">{order.handler?.name || "-"}</TableCell>
                    <TableCell className="text-center">{orderItems.length}</TableCell>
                    <TableCell className="text-right">{totalQty.toLocaleString()} pcs</TableCell>
                    <TableCell className="text-center"><Badge variant="outline" className={cn("text-xs", config.badge)}>{config.label}</Badge></TableCell>
                    <TableCell className="text-right"><Button variant="ghost" size="icon" className="h-8 w-8"><Eye className="h-4 w-4" /></Button></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <SalesOrderDialog open={orderDialogOpen} onOpenChange={setOrderDialogOpen} onSave={handleCreateOrder} />
      <RTSDialog open={rtsDialogOpen} onOpenChange={setRtsDialogOpen} onSave={handleCreateRTS} />
    </div>
  );
};

// Pick & Pack Component
const PickPackView = () => {
  const pickingOrders = mockSalesOrders.filter(o => o.status === "pending" || o.status === "picking");

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <ClipboardList className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">Pick & Pack</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-info">{pickingOrders.filter(o => o.status === "pending").length}</p><p className="text-sm text-muted-foreground">Ready to Pick</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-warning">{pickingOrders.filter(o => o.status === "picking").length}</p><p className="text-sm text-muted-foreground">Currently Picking</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-success">{mockSalesOrders.filter(o => o.status === "packed").length}</p><p className="text-sm text-muted-foreground">Packed Today</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Orders to Pick</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order #</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead className="text-center">Items</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pickingOrders.map((order) => {
                const orderItems = mockSalesOrderItems.filter(i => i.order_id === order.id);
                const totalQty = orderItems.reduce((sum, i) => sum + i.quantity_ordered, 0);
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order.order_number}</TableCell>
                    <TableCell>{order.client?.name || "Unknown"}</TableCell>
                    <TableCell><Badge variant="outline" className="text-xs">{order.channel}</Badge></TableCell>
                    <TableCell className="text-center">{orderItems.length}</TableCell>
                    <TableCell className="text-right">{totalQty.toLocaleString()} pcs</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className={cn("text-xs", order.status === "pending" ? "bg-info/10 text-info" : "bg-warning/10 text-warning")}>
                        {order.status === "pending" ? "Ready" : "Picking"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm">{order.status === "pending" ? "Start Pick" : "Complete"}</Button>
                    </TableCell>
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

// Dispatch Component
const DispatchView = () => {
  const readyToShip = mockSalesOrders.filter(o => o.status === "packed");
  const shipped = mockSalesOrders.filter(o => o.status === "shipped");

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Truck className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">Dispatch / Ship</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-success">{readyToShip.length}</p><p className="text-sm text-muted-foreground">Ready to Ship</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-info">{shipped.length}</p><p className="text-sm text-muted-foreground">Shipped Today</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-muted-foreground">{mockSalesOrders.filter(o => o.status === "delivered").length}</p><p className="text-sm text-muted-foreground">Delivered</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Ready for Dispatch</CardTitle></CardHeader>
        <CardContent>
          {readyToShip.length === 0 ? (
            <div className="text-center py-8"><Package className="h-12 w-12 mx-auto text-muted-foreground/30 mb-2" /><p className="text-muted-foreground">No orders ready for dispatch</p></div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Channel</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {readyToShip.map((order) => {
                  const totalQty = mockSalesOrderItems.filter(i => i.order_id === order.id).reduce((sum, i) => sum + i.quantity_ordered, 0);
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.order_number}</TableCell>
                      <TableCell>{order.client?.name || "Unknown"}</TableCell>
                      <TableCell><Badge variant="outline" className="text-xs">{order.channel}</Badge></TableCell>
                      <TableCell className="text-right">{totalQty.toLocaleString()} pcs</TableCell>
                      <TableCell className="text-right"><Button size="sm"><Truck className="mr-2 h-4 w-4" />Ship</Button></TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// RTS / Returns Component
const RTSView = () => {
  const { toast } = useToast();
  const [rtsDialogOpen, setRtsDialogOpen] = useState(false);
  const [rtsRecords, setRtsRecords] = useState<RTS[]>(mockRTS);

  const handleCreateRTS = (data: RTSFormData) => {
    const newRTS: RTS = {
      id: Date.now().toString(),
      order_id: data.order_id,
      reason: data.reason,
      reason_details: data.reason_details,
      quantity_returned: data.items.reduce((sum, i) => sum + i.quantity, 0),
      status: "pending",
      handler_id: data.handler_id,
      notes: data.notes,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setRtsRecords([newRTS, ...rtsRecords]);
    toast({ title: "RTS Created", description: `Return recorded. Awaiting processing.`, variant: "destructive" });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <RotateCcw className="h-5 w-5 text-destructive" />
          <h2 className="text-xl font-bold">RTS / Returns</h2>
        </div>
        <Button size="sm" onClick={() => setRtsDialogOpen(true)}><Plus className="mr-2 h-4 w-4" />Record RTS</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-warning/30 bg-warning/5"><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-warning">{rtsRecords.filter(r => r.status === "pending").length}</p><p className="text-sm text-muted-foreground">Pending</p></CardContent></Card>
        <Card className="border-info/30 bg-info/5"><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-info">{rtsRecords.filter(r => r.status === "processing").length}</p><p className="text-sm text-muted-foreground">Processing</p></CardContent></Card>
        <Card className="border-success/30 bg-success/5"><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-success">{rtsRecords.filter(r => r.status === "restocked").length}</p><p className="text-sm text-muted-foreground">Restocked</p></CardContent></Card>
        <Card className="border-destructive/30 bg-destructive/5"><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-destructive">{rtsRecords.filter(r => r.status === "damaged").length}</p><p className="text-sm text-muted-foreground">Damaged</p></CardContent></Card>
      </div>

      <Card className="border-destructive/30">
        <CardHeader><CardTitle className="flex items-center gap-2 text-destructive"><AlertTriangle className="h-5 w-5" />RTS Queue</CardTitle></CardHeader>
        <CardContent>
          {rtsRecords.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No pending returns.</p>
          ) : (
            <div className="space-y-4">
              {rtsRecords.map((rts) => {
                const order = mockSalesOrders.find(o => o.id === rts.order_id) || rts.order;
                const statusCfg = rtsStatusConfig[rts.status];
                return (
                  <div key={rts.id} className="rounded-lg border border-destructive/20 bg-card p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{order?.order_number || "Unknown"} • {order?.client?.name || "Unknown"}</p>
                          <Badge variant="outline" className={cn("text-xs", statusCfg.badge)}>{statusCfg.label}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{rts.quantity_returned} pcs – Reason: {RTS_REASON_LABELS[rts.reason] || rts.reason}</p>
                        {rts.reason_details && <p className="text-xs text-muted-foreground">{rts.reason_details}</p>}
                        <p className="text-xs text-muted-foreground">Handler: {rts.handler?.name || "Unassigned"}</p>
                      </div>
                      <Button variant="outline" size="sm">Process</Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <RTSDialog open={rtsDialogOpen} onOpenChange={setRtsDialogOpen} onSave={handleCreateRTS} />
    </div>
  );
};

const Outbound = () => {
  const location = useLocation();
  const path = location.pathname;

  const renderContent = () => {
    switch (path) {
      case "/outbound/pickpack":
        return <PickPackView />;
      case "/outbound/dispatch":
        return <DispatchView />;
      case "/outbound/rts":
        return <RTSView />;
      default:
        return <SalesOrdersView />;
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

export default Outbound;

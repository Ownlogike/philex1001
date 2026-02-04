import { useLocation } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download, Calendar, FileText, TrendingDown, AlertTriangle, Clock, History, Package, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { mockLots, mockProducts } from "@/data/mockData";

// Stock Aging Component (Default)
const StockAging = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground">Analytics and insights for warehouse operations</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><Calendar className="mr-2 h-4 w-4" />Date Range</Button>
          <Button size="sm"><Download className="mr-2 h-4 w-4" />Export All</Button>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Clock className="h-5 w-5 text-primary" />Stock Aging Summary</CardTitle></CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-lg border bg-success/5 p-6 text-center">
              <p className="text-3xl font-bold text-success">68%</p>
              <p className="mt-1 text-sm font-medium">0–30 days</p>
              <p className="text-xs text-muted-foreground">849,268 pcs</p>
              <Progress value={68} className="mt-4 h-2" />
            </div>
            <div className="rounded-lg border bg-warning/5 p-6 text-center">
              <p className="text-3xl font-bold text-warning">24%</p>
              <p className="mt-1 text-sm font-medium">31–90 days</p>
              <p className="text-xs text-muted-foreground">299,741 pcs</p>
              <Progress value={24} className="mt-4 h-2" />
            </div>
            <div className="rounded-lg border bg-destructive/5 p-6 text-center">
              <p className="text-3xl font-bold text-destructive">8%</p>
              <p className="mt-1 text-sm font-medium">90+ days</p>
              <p className="text-xs text-muted-foreground">99,914 pcs</p>
              <Progress value={8} className="mt-4 h-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[
          { title: "Movement History", desc: "Complete transaction log with filters", icon: FileText, color: "primary" },
          { title: "Expiry Alerts", desc: "Products expiring in 30/60/90 days", icon: AlertTriangle, color: "warning" },
          { title: "Low Stock & Reorder", desc: "Items below reorder threshold", icon: TrendingDown, color: "destructive" },
          { title: "Damage / Loss Report", desc: "Damaged and lost inventory summary", icon: Trash2, color: "info" },
          { title: "Dispatch Summary", desc: "Outbound transactions by client/channel", icon: Package, color: "success" },
          { title: "Custom Report", desc: "Build custom queries and exports", icon: FileText, color: "muted" },
        ].map((item, i) => (
          <Card key={i} className="card-hover cursor-pointer">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className={`rounded-lg bg-${item.color}/10 p-3`}><item.icon className={`h-6 w-6 text-${item.color}`} /></div>
                <div className="flex-1">
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{item.desc}</p>
                  <Button variant="link" className="mt-2 h-auto p-0 text-primary">View Report →</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

// Movement History Component
const MovementHistory = () => {
  const movements = [
    { date: "Feb 02, 2026", time: "14:30", type: "dispatch", product: "BARLEY FUSION", qty: -1200, reference: "SO-20260202-003", user: "Juan Dela Cruz" },
    { date: "Feb 02, 2026", time: "11:00", type: "picking", product: "VITAMIN C PLUS", qty: -250, reference: "SO-20260202-002", user: "Maria Santos" },
    { date: "Feb 01, 2026", time: "16:00", type: "dispatch", product: "O-MEGA LIFE", qty: -80, reference: "SO-20260201-015", user: "Maria Santos" },
    { date: "Feb 01, 2026", time: "10:00", type: "receipt", product: "BARLEY FUSION", qty: 10000, reference: "PO-202602-002", user: "Pedro Reyes" },
    { date: "Feb 01, 2026", time: "10:00", type: "receipt", product: "VITAMIN C PLUS", qty: 10000, reference: "PO-202602-002", user: "Pedro Reyes" },
    { date: "Jan 30, 2026", time: "09:00", type: "adjustment", product: "PAPER BAG", qty: -50, reference: "ADJ-001", user: "Admin" },
  ];

  const typeConfig = {
    dispatch: { badge: "bg-info/10 text-info border-info/20", label: "Dispatch" },
    receipt: { badge: "bg-success/10 text-success border-success/20", label: "Receipt" },
    picking: { badge: "bg-warning/10 text-warning border-warning/20", label: "Picking" },
    adjustment: { badge: "bg-muted text-muted-foreground", label: "Adjustment" },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <History className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">Movement History</h2>
      </div>

      <Card>
        <CardHeader><CardTitle>Transaction Log</CardTitle><CardDescription>Complete history of all inventory movements</CardDescription></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Date/Time</TableHead><TableHead>Type</TableHead><TableHead>Product</TableHead><TableHead className="text-right">Quantity</TableHead><TableHead>Reference</TableHead><TableHead>User</TableHead></TableRow></TableHeader>
            <TableBody>
              {movements.map((m, i) => {
                const config = typeConfig[m.type as keyof typeof typeConfig];
                return (
                  <TableRow key={i}>
                    <TableCell><div><p className="font-medium">{m.date}</p><p className="text-xs text-muted-foreground">{m.time}</p></div></TableCell>
                    <TableCell><Badge variant="outline" className={config.badge}>{config.label}</Badge></TableCell>
                    <TableCell className="font-medium">{m.product}</TableCell>
                    <TableCell className={cn("text-right font-semibold", m.qty > 0 ? "text-success" : "text-destructive")}>{m.qty > 0 ? `+${m.qty.toLocaleString()}` : m.qty.toLocaleString()}</TableCell>
                    <TableCell className="font-mono text-sm">{m.reference}</TableCell>
                    <TableCell className="text-muted-foreground">{m.user}</TableCell>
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

// Expiry Alerts Component
const ExpiryAlerts = () => {
  const today = new Date();
  const lotsWithExpiry = mockLots.map(lot => {
    const expiry = new Date(lot.expiry_date);
    const daysUntil = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return { ...lot, daysUntil };
  }).sort((a, b) => a.daysUntil - b.daysUntil);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-5 w-5 text-warning" />
        <h2 className="text-xl font-bold">Expiry Alerts</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-destructive/30 bg-destructive/5"><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-destructive">{lotsWithExpiry.filter(l => l.daysUntil <= 30).length}</p><p className="text-sm text-muted-foreground">Expiring in 30 days</p></CardContent></Card>
        <Card className="border-warning/30 bg-warning/5"><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-warning">{lotsWithExpiry.filter(l => l.daysUntil > 30 && l.daysUntil <= 60).length}</p><p className="text-sm text-muted-foreground">Expiring in 60 days</p></CardContent></Card>
        <Card className="border-info/30 bg-info/5"><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-info">{lotsWithExpiry.filter(l => l.daysUntil > 60 && l.daysUntil <= 90).length}</p><p className="text-sm text-muted-foreground">Expiring in 90 days</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Lots Nearing Expiry</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Lot</TableHead><TableHead>Product</TableHead><TableHead>Expiry Date</TableHead><TableHead className="text-right">Remaining</TableHead><TableHead className="text-center">Days Left</TableHead></TableRow></TableHeader>
            <TableBody>
              {lotsWithExpiry.map((lot) => (
                <TableRow key={lot.id}>
                  <TableCell className="font-mono font-medium">{lot.lot_number}</TableCell>
                  <TableCell>{lot.product?.name || "Unknown"}</TableCell>
                  <TableCell className={cn(lot.daysUntil <= 30 ? "text-destructive" : lot.daysUntil <= 60 ? "text-warning" : "")}>{new Date(lot.expiry_date).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right font-semibold">{lot.quantity_remaining.toLocaleString()} pcs</TableCell>
                  <TableCell className="text-center"><Badge variant="outline" className={cn(lot.daysUntil <= 30 ? "bg-destructive/10 text-destructive" : lot.daysUntil <= 60 ? "bg-warning/10 text-warning" : "bg-success/10 text-success")}>{lot.daysUntil} days</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

// Low Stock Component
const LowStock = () => {
  const stockData = [
    { product: mockProducts[2], current: 2800, reorder: 5000, status: "critical" },
    { product: mockProducts[1], current: 12340, reorder: 15000, status: "low" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <TrendingDown className="h-5 w-5 text-destructive" />
        <h2 className="text-xl font-bold">Low Stock & Reorder</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-destructive/30 bg-destructive/5"><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-destructive">{stockData.filter(s => s.status === "critical").length}</p><p className="text-sm text-muted-foreground">Critical (Below 60%)</p></CardContent></Card>
        <Card className="border-warning/30 bg-warning/5"><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-warning">{stockData.filter(s => s.status === "low").length}</p><p className="text-sm text-muted-foreground">Low Stock (Below 90%)</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Items Below Reorder Threshold</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>SKU</TableHead><TableHead className="text-right">Current Stock</TableHead><TableHead className="text-right">Reorder At</TableHead><TableHead className="text-right">Shortage</TableHead><TableHead className="text-center">Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {stockData.map((item, i) => {
                const shortage = item.reorder - item.current;
                return (
                  <TableRow key={i}>
                    <TableCell className="font-medium">{item.product.name}</TableCell>
                    <TableCell className="font-mono text-sm">{item.product.sku}</TableCell>
                    <TableCell className="text-right">{item.current.toLocaleString()} pcs</TableCell>
                    <TableCell className="text-right">{item.reorder.toLocaleString()} pcs</TableCell>
                    <TableCell className="text-right text-destructive font-semibold">-{shortage.toLocaleString()} pcs</TableCell>
                    <TableCell className="text-center"><Badge variant="outline" className={cn(item.status === "critical" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning")}>{item.status === "critical" ? "Critical" : "Low"}</Badge></TableCell>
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

// Damage Report Component
const DamageReport = () => {
  const incidents = [
    { date: "Feb 01, 2026", product: "BARLEY FUSION", qty: 180, type: "Water damage", location: "warehouse", status: "approved", value: 9000 },
    { date: "Jan 28, 2026", product: "PAPER BAG", qty: 50, type: "Missing", location: "warehouse", status: "pending", value: 250 },
    { date: "Jan 25, 2026", product: "O-MEGA LIFE", qty: 40, type: "Damaged in transit", location: "outbound", status: "approved", value: 4000 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Trash2 className="h-5 w-5 text-destructive" />
        <h2 className="text-xl font-bold">Damage / Loss Report</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-destructive">{incidents.length}</p><p className="text-sm text-muted-foreground">Total Incidents</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-warning">{incidents.reduce((sum, i) => sum + i.qty, 0)}</p><p className="text-sm text-muted-foreground">Pieces Affected</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-destructive">₱{incidents.reduce((sum, i) => sum + i.value, 0).toLocaleString()}</p><p className="text-sm text-muted-foreground">Total Value Lost</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><p className="text-3xl font-bold text-info">{incidents.filter(i => i.status === "pending").length}</p><p className="text-sm text-muted-foreground">Pending Approval</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Incident Log</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Product</TableHead><TableHead>Type</TableHead><TableHead>Location</TableHead><TableHead className="text-right">Qty</TableHead><TableHead className="text-right">Value</TableHead><TableHead className="text-center">Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {incidents.map((inc, i) => (
                <TableRow key={i}>
                  <TableCell className="text-muted-foreground">{inc.date}</TableCell>
                  <TableCell className="font-medium">{inc.product}</TableCell>
                  <TableCell>{inc.type}</TableCell>
                  <TableCell className="capitalize">{inc.location}</TableCell>
                  <TableCell className="text-right text-destructive">-{inc.qty}</TableCell>
                  <TableCell className="text-right">₱{inc.value.toLocaleString()}</TableCell>
                  <TableCell className="text-center"><Badge variant="outline" className={cn(inc.status === "approved" ? "bg-success/10 text-success" : "bg-warning/10 text-warning")}>{inc.status === "approved" ? "Approved" : "Pending"}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

const Reports = () => {
  const location = useLocation();
  const path = location.pathname;

  const renderContent = () => {
    switch (path) {
      case "/reports/movement":
        return <MovementHistory />;
      case "/reports/expiry":
        return <ExpiryAlerts />;
      case "/reports/lowstock":
        return <LowStock />;
      case "/reports/damage":
        return <DamageReport />;
      default:
        return <StockAging />;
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

export default Reports;

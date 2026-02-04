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
import { Search, Plus, Download, Filter, Package, Calendar, MapPin, AlertTriangle, ClipboardList } from "lucide-react";
import { cn } from "@/lib/utils";
import { mockProducts, mockLots, mockBinLocations } from "@/data/mockData";

// Stock Summary Component
const StockSummary = () => {
  interface StockItem {
    id: string;
    name: string;
    sku: string;
    currentStock: number;
    fullBoxes: number;
    loosePieces: number;
    piecesPerBox: number;
    inbound: number;
    inboundEta: string;
    status: "healthy" | "low" | "critical";
  }

  const stockData: StockItem[] = [
    { id: "1", name: "BARLEY FUSION", sku: "BF-001", currentStock: 79980, fullBoxes: 999, loosePieces: 60, piecesPerBox: 80, inbound: 10000, inboundEta: "Feb 05", status: "healthy" },
    { id: "2", name: "O-MEGA LIFE", sku: "OML-002", currentStock: 12340, fullBoxes: 154, loosePieces: 20, piecesPerBox: 80, inbound: 25000, inboundEta: "Feb 08", status: "low" },
    { id: "3", name: "PAPER BAG", sku: "PB-003", currentStock: 2800, fullBoxes: 28, loosePieces: 0, piecesPerBox: 100, inbound: 0, inboundEta: "-", status: "critical" },
    { id: "4", name: "VITAMIN C PLUS", sku: "VCP-004", currentStock: 45200, fullBoxes: 565, loosePieces: 0, piecesPerBox: 80, inbound: 15000, inboundEta: "Feb 10", status: "healthy" },
    { id: "5", name: "COLLAGEN GOLD", sku: "CG-005", currentStock: 28500, fullBoxes: 285, loosePieces: 0, piecesPerBox: 100, inbound: 0, inboundEta: "-", status: "healthy" },
  ];

  const statusConfig = {
    healthy: { badge: "bg-success/10 text-success border-success/20", label: "Healthy" },
    low: { badge: "bg-warning/10 text-warning border-warning/20", label: "Low Stock" },
    critical: { badge: "bg-destructive/10 text-destructive border-destructive/20", label: "Critical" },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inventory</h1>
          <p className="text-muted-foreground">Manage stock levels, lots, and bin locations</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />Export
          </Button>
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" />Add Product
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search products, SKUs..." className="pl-10" />
            </div>
            <Button variant="outline"><Filter className="mr-2 h-4 w-4" />Filters</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Current Stock Summary</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead className="text-right">Current Stock</TableHead>
                <TableHead className="text-right">Full Boxes</TableHead>
                <TableHead className="text-right">Loose Pcs</TableHead>
                <TableHead className="text-right">Inbound</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stockData.map((item) => {
                const config = statusConfig[item.status];
                return (
                  <TableRow key={item.id} className="cursor-pointer hover:bg-muted/50">
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell className="text-muted-foreground">{item.sku}</TableCell>
                    <TableCell className="text-right font-semibold">{item.currentStock.toLocaleString()} pcs</TableCell>
                    <TableCell className="text-right">{item.fullBoxes.toLocaleString()}</TableCell>
                    <TableCell className="text-right">
                      <span className={cn(item.loosePieces > 0 && "text-warning font-medium")}>{item.loosePieces}</span>
                    </TableCell>
                    <TableCell className="text-right">
                      {item.inbound > 0 ? (
                        <span className="text-info">+{item.inbound.toLocaleString()}<span className="ml-1 text-xs text-muted-foreground">({item.inboundEta})</span></span>
                      ) : (<span className="text-muted-foreground">-</span>)}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className={cn("text-xs", config.badge)}>{config.label}</Badge>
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

// Lots & Expiry Component
const LotsExpiry = () => {
  const today = new Date();
  
  const getExpiryStatus = (expiryDate: string) => {
    const expiry = new Date(expiryDate);
    const daysUntil = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (daysUntil <= 30) return { status: "critical", label: `${daysUntil} days`, color: "text-destructive" };
    if (daysUntil <= 60) return { status: "warning", label: `${daysUntil} days`, color: "text-warning" };
    return { status: "healthy", label: `${daysUntil} days`, color: "text-success" };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Calendar className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">Lots & Expiry Tracking</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-destructive" />
            <p className="text-2xl font-bold text-destructive">1</p>
            <p className="text-sm text-muted-foreground">Expiring in 30 days</p>
          </CardContent>
        </Card>
        <Card className="border-warning/30 bg-warning/5">
          <CardContent className="pt-6 text-center">
            <Calendar className="h-8 w-8 mx-auto mb-2 text-warning" />
            <p className="text-2xl font-bold text-warning">1</p>
            <p className="text-sm text-muted-foreground">Expiring in 60 days</p>
          </CardContent>
        </Card>
        <Card className="border-success/30 bg-success/5">
          <CardContent className="pt-6 text-center">
            <Package className="h-8 w-8 mx-auto mb-2 text-success" />
            <p className="text-2xl font-bold text-success">1</p>
            <p className="text-sm text-muted-foreground">Healthy (60+ days)</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Active Lots</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lot Number</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Mfg Date</TableHead>
                <TableHead>Expiry Date</TableHead>
                <TableHead className="text-right">Remaining</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockLots.map((lot) => {
                const expiryInfo = getExpiryStatus(lot.expiry_date);
                return (
                  <TableRow key={lot.id}>
                    <TableCell className="font-mono font-medium">{lot.lot_number}</TableCell>
                    <TableCell>{lot.product?.name || "Unknown"}</TableCell>
                    <TableCell className="text-muted-foreground">{new Date(lot.manufacturing_date).toLocaleDateString()}</TableCell>
                    <TableCell className={expiryInfo.color}>{new Date(lot.expiry_date).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right font-semibold">{lot.quantity_remaining.toLocaleString()} pcs</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className={cn(
                        expiryInfo.status === "critical" && "bg-destructive/10 text-destructive border-destructive/20",
                        expiryInfo.status === "warning" && "bg-warning/10 text-warning border-warning/20",
                        expiryInfo.status === "healthy" && "bg-success/10 text-success border-success/20"
                      )}>{expiryInfo.label}</Badge>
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

// Bin Locations Component
const BinLocations = () => {
  const zones = [...new Set(mockBinLocations.map(b => b.zone))];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <MapPin className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">Bin / Location View</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-primary">{mockBinLocations.length}</p>
            <p className="text-sm text-muted-foreground">Total Locations</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-success">{mockBinLocations.filter(b => !b.is_quarantine).length}</p>
            <p className="text-sm text-muted-foreground">Active Bins</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-warning">{mockBinLocations.filter(b => b.is_quarantine).length}</p>
            <p className="text-sm text-muted-foreground">Quarantine</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-info">{zones.length}</p>
            <p className="text-sm text-muted-foreground">Zones</p>
          </CardContent>
        </Card>
      </div>

      {zones.map(zone => (
        <Card key={zone}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              {zone}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-4">
              {mockBinLocations.filter(b => b.zone === zone).map(bin => (
                <div key={bin.id} className={cn(
                  "p-4 rounded-lg border text-center",
                  bin.is_quarantine ? "bg-warning/10 border-warning/30" : "bg-muted/50"
                )}>
                  <p className="text-lg font-bold text-primary">{bin.code}</p>
                  <p className="text-xs text-muted-foreground">{bin.description}</p>
                  {bin.is_quarantine && <Badge variant="outline" className="mt-2 bg-warning/10 text-warning">Quarantine</Badge>}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

// Adjustments Component
const Adjustments = () => {
  const adjustments = [
    { date: "Feb 01, 2026", type: "damage", product: "BARLEY FUSION", qty: -180, reason: "Water damage", lot: "LOT-BF789", status: "approved" },
    { date: "Jan 28, 2026", type: "loss", product: "PAPER BAG", qty: -50, reason: "Missing during count", lot: "LOT-PB002", status: "pending" },
    { date: "Jan 25, 2026", type: "adjustment", product: "O-MEGA LIFE", qty: +20, reason: "Count correction", lot: "LOT-OM456", status: "approved" },
  ];

  const typeConfig = {
    damage: { badge: "bg-destructive/10 text-destructive border-destructive/20", label: "Damage" },
    loss: { badge: "bg-warning/10 text-warning border-warning/20", label: "Loss" },
    adjustment: { badge: "bg-info/10 text-info border-info/20", label: "Adjustment" },
  };

  const statusConfig = {
    approved: { badge: "bg-success/10 text-success border-success/20", label: "Approved" },
    pending: { badge: "bg-warning/10 text-warning border-warning/20", label: "Pending" },
    rejected: { badge: "bg-destructive/10 text-destructive border-destructive/20", label: "Rejected" },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold">Adjustments & Damages</h2>
        </div>
        <Button size="sm"><Plus className="mr-2 h-4 w-4" />Report Adjustment</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Lot</TableHead>
                <TableHead className="text-right">Qty Change</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {adjustments.map((adj, i) => {
                const type = typeConfig[adj.type as keyof typeof typeConfig];
                const status = statusConfig[adj.status as keyof typeof statusConfig];
                return (
                  <TableRow key={i}>
                    <TableCell className="text-muted-foreground">{adj.date}</TableCell>
                    <TableCell><Badge variant="outline" className={type.badge}>{type.label}</Badge></TableCell>
                    <TableCell className="font-medium">{adj.product}</TableCell>
                    <TableCell className="font-mono text-sm">{adj.lot}</TableCell>
                    <TableCell className={cn("text-right font-semibold", adj.qty > 0 ? "text-success" : "text-destructive")}>
                      {adj.qty > 0 ? `+${adj.qty}` : adj.qty}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{adj.reason}</TableCell>
                    <TableCell className="text-center"><Badge variant="outline" className={status.badge}>{status.label}</Badge></TableCell>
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

// Cycle Count Component
const CycleCount = () => {
  const counts = [
    { zone: "Zone A", bins: 3, items: 3, lastCount: "Jan 28, 2026", variance: 0.2, status: "completed" },
    { zone: "Zone B", bins: 1, items: 2, lastCount: "Jan 25, 2026", variance: 0, status: "completed" },
    { zone: "Quarantine", bins: 2, items: 1, lastCount: "Jan 30, 2026", variance: 1.5, status: "in_progress" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold">Cycle Count</h2>
        </div>
        <Button size="sm"><Plus className="mr-2 h-4 w-4" />New Cycle Count</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-primary">98.5%</p>
            <p className="text-sm text-muted-foreground">Overall Accuracy</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-success">2</p>
            <p className="text-sm text-muted-foreground">Completed This Month</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-warning">1</p>
            <p className="text-sm text-muted-foreground">In Progress</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Recent Cycle Counts</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Zone</TableHead>
                <TableHead className="text-center">Bins</TableHead>
                <TableHead className="text-center">Items</TableHead>
                <TableHead>Last Count</TableHead>
                <TableHead className="text-right">Variance %</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {counts.map((c, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium">{c.zone}</TableCell>
                  <TableCell className="text-center">{c.bins}</TableCell>
                  <TableCell className="text-center">{c.items}</TableCell>
                  <TableCell className="text-muted-foreground">{c.lastCount}</TableCell>
                  <TableCell className={cn("text-right font-semibold", c.variance > 1 ? "text-warning" : "text-success")}>
                    {c.variance}%
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="outline" className={cn(
                      c.status === "completed" && "bg-success/10 text-success border-success/20",
                      c.status === "in_progress" && "bg-info/10 text-info border-info/20"
                    )}>{c.status === "completed" ? "Completed" : "In Progress"}</Badge>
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

const Inventory = () => {
  const location = useLocation();
  const path = location.pathname;

  const renderContent = () => {
    switch (path) {
      case "/inventory/lots":
        return <LotsExpiry />;
      case "/inventory/locations":
        return <BinLocations />;
      case "/inventory/adjustments":
        return <Adjustments />;
      case "/inventory/cycle":
        return <CycleCount />;
      default:
        return <StockSummary />;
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

export default Inventory;

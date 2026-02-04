import { useLocation } from "react-router-dom";
import {
  Package,
  ArrowDownToLine,
  AlertTriangle,
  PackageX,
  TrendingUp,
  Percent,
  Clock,
  Bell,
  Activity,
} from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { AlertsPanel } from "@/components/dashboard/AlertsPanel";
import { StockSummary } from "@/components/dashboard/StockSummary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Today's Movements Component
const TodaysMovements = () => {
  const movements = [
    { time: "09:15 AM", type: "arrival", product: "BARLEY FUSION", qty: "+500 boxes", lot: "LOT-BF789" },
    { time: "10:30 AM", type: "dispatch", product: "O-MEGA LIFE", qty: "-120 pcs", lot: "LOT-OM456" },
    { time: "11:45 AM", type: "arrival", product: "VITAMIN C PLUS", qty: "+200 boxes", lot: "LOT-VCP123" },
    { time: "12:20 PM", type: "transfer", product: "COLLAGEN GOLD", qty: "300 pcs", lot: "LOT-CG001" },
    { time: "02:00 PM", type: "dispatch", product: "BARLEY FUSION", qty: "-1,200 pcs", lot: "LOT-BF789" },
    { time: "03:15 PM", type: "adjustment", product: "PAPER BAG", qty: "-50 pcs", lot: "LOT-PB002" },
  ];

  const typeConfig = {
    arrival: { badge: "bg-success/10 text-success border-success/20", label: "Arrival" },
    dispatch: { badge: "bg-info/10 text-info border-info/20", label: "Dispatch" },
    transfer: { badge: "bg-warning/10 text-warning border-warning/20", label: "Transfer" },
    adjustment: { badge: "bg-muted text-muted-foreground", label: "Adjustment" },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Activity className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">Today's Movements Log</h2>
        <Badge variant="secondary" className="ml-2">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</Badge>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Lot</TableHead>
                <TableHead className="text-right">Quantity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {movements.map((m, i) => {
                const config = typeConfig[m.type as keyof typeof typeConfig];
                return (
                  <TableRow key={i}>
                    <TableCell className="font-mono text-sm">{m.time}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={config.badge}>
                        {config.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{m.product}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{m.lot}</TableCell>
                    <TableCell className="text-right font-semibold">
                      <span className={m.qty.startsWith('+') ? 'text-success' : m.qty.startsWith('-') ? 'text-destructive' : ''}>
                        {m.qty}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Movement Summary */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-success">+700</p>
            <p className="text-sm text-muted-foreground">Boxes Received</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-info">-1,320</p>
            <p className="text-sm text-muted-foreground">Pieces Dispatched</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-warning">300</p>
            <p className="text-sm text-muted-foreground">Pieces Transferred</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-muted-foreground">-50</p>
            <p className="text-sm text-muted-foreground">Adjustments</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Alerts & Notifications Component
const AlertsNotifications = () => {
  const alerts = [
    { type: "critical", title: "Low Stock: PAPER BAG", message: "Only 2,800 pcs left (reorder at 5,000)", time: "5 min ago" },
    { type: "warning", title: "Near Expiry: O-MEGA LIFE LOT-OM456", message: "Expires in 18 days – 1,240 pcs at risk", time: "1 hour ago" },
    { type: "warning", title: "PO Delayed: PO-202601-015", message: "Expected Jan 30, still pending", time: "2 hours ago" },
    { type: "info", title: "New RTS Received", message: "180 pcs BARLEY FUSION from @livelife_ph", time: "3 hours ago" },
    { type: "info", title: "PO-202602-001 Arriving", message: "Expected Feb 05 - 15,000 pcs", time: "4 hours ago" },
  ];

  const typeConfig = {
    critical: { icon: PackageX, color: "text-destructive", bg: "bg-destructive/10 border-destructive/20" },
    warning: { icon: AlertTriangle, color: "text-warning", bg: "bg-warning/10 border-warning/20" },
    info: { icon: Bell, color: "text-info", bg: "bg-info/10 border-info/20" },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Bell className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">Alerts & Notifications</h2>
        <Badge variant="destructive" className="ml-2">{alerts.filter(a => a.type === 'critical').length} Critical</Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-destructive">1</p>
            <p className="text-sm text-muted-foreground">Critical Alerts</p>
          </CardContent>
        </Card>
        <Card className="border-warning/30 bg-warning/5">
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-warning">2</p>
            <p className="text-sm text-muted-foreground">Warnings</p>
          </CardContent>
        </Card>
        <Card className="border-info/30 bg-info/5">
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-info">2</p>
            <p className="text-sm text-muted-foreground">Informational</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3">
        {alerts.map((alert, i) => {
          const config = typeConfig[alert.type as keyof typeof typeConfig];
          const Icon = config.icon;
          return (
            <Card key={i} className={`border ${config.bg}`}>
              <CardContent className="pt-4 pb-4">
                <div className="flex items-start gap-4">
                  <div className={`rounded-lg p-2 ${config.bg}`}>
                    <Icon className={`h-5 w-5 ${config.color}`} />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">{alert.title}</p>
                    <p className="text-sm text-muted-foreground">{alert.message}</p>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">{alert.time}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

// Quick Stats Component
const QuickStats = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <TrendingUp className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">Quick Stats</h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Performance Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="rounded-lg bg-muted/50 p-4">
                <div className="flex items-center justify-center gap-2">
                  <Percent className="h-5 w-5 text-primary" />
                  <span className="text-3xl font-bold text-primary">92%</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">On-time Delivery</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-4">
                <div className="flex items-center justify-center gap-2">
                  <TrendingUp className="h-5 w-5 text-success" />
                  <span className="text-3xl font-bold text-success">₱8.4M</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">Stock Value</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Warehouse Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="rounded-lg bg-muted/50 p-4">
                <span className="text-3xl font-bold text-primary">78%</span>
                <p className="mt-1 text-sm text-muted-foreground">Utilization</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-4">
                <span className="text-3xl font-bold text-info">4</span>
                <p className="mt-1 text-sm text-muted-foreground">Pending POs</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Today's Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="rounded-lg bg-muted/50 p-4">
                <span className="text-3xl font-bold text-success">12</span>
                <p className="mt-1 text-sm text-muted-foreground">Orders Shipped</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-4">
                <span className="text-3xl font-bold text-warning">3</span>
                <p className="mt-1 text-sm text-muted-foreground">RTS Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Client Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm">Active Clients</span>
              <span className="font-bold">24</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Online Sellers</span>
              <span className="font-bold">18</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Companies</span>
              <span className="font-bold">6</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Inventory Health</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm">Total SKUs</span>
              <span className="font-bold">5</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-warning">Low Stock Items</span>
              <span className="font-bold text-warning">1</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-destructive">Near Expiry</span>
              <span className="font-bold text-destructive">2</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Handler Performance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm">Maria Santos</span>
              <span className="font-bold text-success">95%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Juan Dela Cruz</span>
              <span className="font-bold text-success">92%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Pedro Reyes</span>
              <span className="font-bold text-warning">88%</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Overview Component (Main Dashboard)
const DashboardOverview = () => {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Here's what's happening at PhilEx Warehouse today.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Stock"
          value="1,248,920"
          subtitle="pieces across all locations"
          icon={Package}
          trend={{ value: "2.5% from last week", positive: true }}
        />
        <StatCard
          title="Inbound (Next 7 Days)"
          value="+96,000"
          subtitle="from 4 purchase orders"
          icon={ArrowDownToLine}
          variant="info"
        />
        <StatCard
          title="Near Expiry"
          value="2,840"
          subtitle="within 30 days"
          icon={AlertTriangle}
          variant="warning"
        />
        <StatCard
          title="RTS / Damaged"
          value="620"
          subtitle="pending resolution"
          icon={PackageX}
          variant="destructive"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Activity Feed - 2 columns */}
        <div className="lg:col-span-2">
          <RecentActivity />
        </div>

        {/* Alerts Panel - 1 column */}
        <div>
          <AlertsPanel />
        </div>
      </div>

      {/* Stock Summary and Quick Stats */}
      <div className="grid gap-6 lg:grid-cols-2">
        <StockSummary />

        {/* Quick Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              Quick Stats
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-muted/50 p-4 text-center">
                <div className="flex items-center justify-center gap-2">
                  <Percent className="h-5 w-5 text-primary" />
                  <span className="text-3xl font-bold text-primary">92%</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  On-time Delivery
                </p>
              </div>
              <div className="rounded-lg bg-muted/50 p-4 text-center">
                <div className="flex items-center justify-center gap-2">
                  <TrendingUp className="h-5 w-5 text-success" />
                  <span className="text-3xl font-bold text-success">₱8.4M</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  Stock Value
                </p>
              </div>
              <div className="rounded-lg bg-muted/50 p-4 text-center">
                <span className="text-3xl font-bold text-primary">78%</span>
                <p className="mt-1 text-sm text-muted-foreground">
                  Warehouse Utilization
                </p>
              </div>
              <div className="rounded-lg bg-muted/50 p-4 text-center">
                <span className="text-3xl font-bold text-info">4</span>
                <p className="mt-1 text-sm text-muted-foreground">
                  Pending POs
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const location = useLocation();
  const path = location.pathname;

  const renderContent = () => {
    switch (path) {
      case "/dashboard/movements":
        return <TodaysMovements />;
      case "/dashboard/alerts":
        return <AlertsNotifications />;
      case "/dashboard/stats":
        return <QuickStats />;
      default:
        return <DashboardOverview />;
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

export default Dashboard;

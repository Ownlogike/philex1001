import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Clock, PackageX, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface Alert {
  id: string;
  type: "expiry" | "lowstock" | "rts" | "overdue";
  title: string;
  description: string;
  severity: "warning" | "critical";
}

const alerts: Alert[] = [
  {
    id: "1",
    type: "expiry",
    title: "Near Expiry: O-MEGA LIFE LOT-OM456",
    description: "Expires in 18 days – 1,240 pcs at risk",
    severity: "warning",
  },
  {
    id: "2",
    type: "lowstock",
    title: "Low Stock: PAPER BAG",
    description: "Only 2,800 pcs left (reorder at 5,000)",
    severity: "critical",
  },
  {
    id: "3",
    type: "rts",
    title: "RTS Pending: SO-20260130-012",
    description: "180 pcs BARLEY FUSION – awaiting inspection",
    severity: "warning",
  },
];

const typeConfig = {
  expiry: {
    icon: Clock,
    color: "text-warning",
    bg: "bg-warning/10",
    border: "border-warning/30",
  },
  lowstock: {
    icon: TrendingDown,
    color: "text-destructive",
    bg: "bg-destructive/10",
    border: "border-destructive/30",
  },
  rts: {
    icon: PackageX,
    color: "text-warning",
    bg: "bg-warning/10",
    border: "border-warning/30",
  },
  overdue: {
    icon: AlertTriangle,
    color: "text-destructive",
    bg: "bg-destructive/10",
    border: "border-destructive/30",
  },
};

export function AlertsPanel() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-semibold">
          <AlertTriangle className="h-5 w-5 text-warning" />
          Active Alerts
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {alerts.map((alert) => {
            const config = typeConfig[alert.type];
            const Icon = config.icon;

            return (
              <div
                key={alert.id}
                className={cn(
                  "flex items-start gap-3 rounded-lg border p-4",
                  config.border,
                  config.bg
                )}
              >
                <Icon className={cn("h-5 w-5 mt-0.5", config.color)} />
                <div className="flex-1">
                  <p className={cn("font-medium", config.color)}>
                    {alert.title}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {alert.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

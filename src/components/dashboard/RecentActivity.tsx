import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowDownToLine, ArrowUpFromLine, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface Activity {
  id: string;
  time: string;
  type: "arrival" | "dispatch" | "rts" | "adjustment";
  product: string;
  quantity: string;
  destination?: string;
}

const activities: Activity[] = [
  {
    id: "1",
    time: "09:15 AM",
    type: "arrival",
    product: "BARLEY FUSION",
    quantity: "+500 boxes",
  },
  {
    id: "2",
    time: "10:30 AM",
    type: "dispatch",
    product: "O-MEGA LIFE",
    quantity: "-120 pcs",
    destination: "Shopee - @livelife_ph",
  },
  {
    id: "3",
    time: "11:45 AM",
    type: "dispatch",
    product: "BARLEY FUSION",
    quantity: "-50 boxes",
    destination: "HO Branch",
  },
  {
    id: "4",
    time: "02:00 PM",
    type: "rts",
    product: "PAPER BAG",
    quantity: "+180 pcs",
    destination: "Wrong item delivered",
  },
  {
    id: "5",
    time: "03:30 PM",
    type: "arrival",
    product: "O-MEGA LIFE",
    quantity: "+1,000 boxes",
  },
];

const typeConfig = {
  arrival: {
    icon: ArrowDownToLine,
    badge: "bg-success/10 text-success border-success/20",
    label: "Arrival",
  },
  dispatch: {
    icon: ArrowUpFromLine,
    badge: "bg-info/10 text-info border-info/20",
    label: "Dispatch",
  },
  rts: {
    icon: AlertTriangle,
    badge: "bg-destructive/10 text-destructive border-destructive/20",
    label: "RTS",
  },
  adjustment: {
    icon: AlertTriangle,
    badge: "bg-warning/10 text-warning border-warning/20",
    label: "Adjustment",
  },
};

export function RecentActivity() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Today's Movements</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => {
            const config = typeConfig[activity.type];
            const Icon = config.icon;

            return (
              <div
                key={activity.id}
                className="flex items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50"
              >
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-lg",
                    activity.type === "arrival"
                      ? "bg-success/10"
                      : activity.type === "dispatch"
                      ? "bg-info/10"
                      : "bg-destructive/10"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-5 w-5",
                      activity.type === "arrival"
                        ? "text-success"
                        : activity.type === "dispatch"
                        ? "text-info"
                        : "text-destructive"
                    )}
                  />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{activity.product}</span>
                    <Badge
                      variant="outline"
                      className={cn("text-xs", config.badge)}
                    >
                      {config.label}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {activity.destination || "Warehouse received"}
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className={cn(
                      "font-semibold",
                      activity.quantity.startsWith("+")
                        ? "text-success"
                        : "text-foreground"
                    )}
                  >
                    {activity.quantity}
                  </p>
                  <p className="text-sm text-muted-foreground">{activity.time}</p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

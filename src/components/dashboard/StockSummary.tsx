import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StockItem {
  id: string;
  name: string;
  currentStock: number;
  capacity: number;
  unit: string;
  status: "healthy" | "low" | "critical";
  inbound?: number;
  inboundDate?: string;
}

const stockItems: StockItem[] = [
  {
    id: "1",
    name: "BARLEY FUSION",
    currentStock: 79980,
    capacity: 100000,
    unit: "pcs",
    status: "healthy",
    inbound: 10000,
    inboundDate: "Feb 05",
  },
  {
    id: "2",
    name: "O-MEGA LIFE",
    currentStock: 12340,
    capacity: 50000,
    unit: "pcs",
    status: "low",
    inbound: 25000,
    inboundDate: "Feb 08",
  },
  {
    id: "3",
    name: "PAPER BAG",
    currentStock: 2800,
    capacity: 20000,
    unit: "pcs",
    status: "critical",
  },
  {
    id: "4",
    name: "VITAMIN C PLUS",
    currentStock: 45200,
    capacity: 60000,
    unit: "pcs",
    status: "healthy",
  },
];

const statusConfig = {
  healthy: {
    badge: "bg-success/10 text-success border-success/20",
    progress: "bg-success",
  },
  low: {
    badge: "bg-warning/10 text-warning border-warning/20",
    progress: "bg-warning",
  },
  critical: {
    badge: "bg-destructive/10 text-destructive border-destructive/20",
    progress: "bg-destructive",
  },
};

export function StockSummary() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Stock Summary</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {stockItems.map((item) => {
            const config = statusConfig[item.status];
            const percentage = Math.round((item.currentStock / item.capacity) * 100);

            return (
              <div key={item.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{item.name}</span>
                    <Badge
                      variant="outline"
                      className={cn("text-xs capitalize", config.badge)}
                    >
                      {item.status}
                    </Badge>
                  </div>
                  <span className="text-sm font-medium">
                    {item.currentStock.toLocaleString()} {item.unit}
                  </span>
                </div>
                <Progress
                  value={percentage}
                  className="h-2"
                />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{percentage}% capacity</span>
                  {item.inbound && (
                    <span className="text-info">
                      +{item.inbound.toLocaleString()} arriving {item.inboundDate}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

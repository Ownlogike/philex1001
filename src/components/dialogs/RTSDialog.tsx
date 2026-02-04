import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { RotateCcw, Plus, Trash2 } from "lucide-react";
import type { RTSFormData, RTSReason, SalesOrder, Handler, Product } from "@/types/warehouse";
import { mockSalesOrders, mockHandlers, mockProducts } from "@/data/mockData";

interface RTSDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orderId?: string;
  onSave: (data: RTSFormData) => void;
}

const RTS_REASONS: { value: RTSReason; label: string }[] = [
  { value: "wrong_item", label: "Wrong Item Delivered" },
  { value: "damaged_delivery", label: "Damaged During Delivery" },
  { value: "customer_refused", label: "Customer Refused" },
  { value: "incomplete_address", label: "Incomplete Address" },
  { value: "customer_not_available", label: "Customer Not Available" },
  { value: "other", label: "Other" },
];

export function RTSDialog({
  open,
  onOpenChange,
  orderId,
  onSave,
}: RTSDialogProps) {
  const [formData, setFormData] = useState<RTSFormData>({
    order_id: orderId || "",
    reason: "wrong_item",
    reason_details: "",
    handler_id: "",
    notes: "",
    items: [{ product_id: "", quantity: 0, condition: "good" }],
  });

  // TODO: Replace with actual data fetch when backend is connected
  const shippedOrders: SalesOrder[] = mockSalesOrders.filter(
    (o) => o.status === "shipped" || o.status === "delivered"
  );
  const handlers: Handler[] = mockHandlers.filter((h) => h.is_active);
  const products: Product[] = mockProducts.filter((p) => p.is_active);

  const selectedOrder = mockSalesOrders.find((o) => o.id === formData.order_id);

  useEffect(() => {
    if (open) {
      setFormData({
        order_id: orderId || "",
        reason: "wrong_item",
        reason_details: "",
        handler_id: selectedOrder?.handler_id || handlers[0]?.id || "",
        notes: "",
        items: [{ product_id: "", quantity: 0, condition: "good" }],
      });
    }
  }, [open, orderId]);

  useEffect(() => {
    if (selectedOrder?.handler_id) {
      setFormData((prev) => ({ ...prev, handler_id: selectedOrder.handler_id }));
    }
  }, [selectedOrder]);

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { product_id: "", quantity: 0, condition: "good" }],
    });
  };

  const removeItem = (index: number) => {
    if (formData.items.length > 1) {
      setFormData({
        ...formData,
        items: formData.items.filter((_, i) => i !== index),
      });
    }
  };

  const updateItem = (
    index: number,
    field: string,
    value: string | number
  ) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = formData.items.filter(
      (item) => item.product_id && item.quantity > 0
    );
    if (validItems.length === 0) {
      alert("Please add at least one item to the RTS.");
      return;
    }
    onSave({ ...formData, items: validItems });
    onOpenChange(false);
  };

  const getTotalQty = () => {
    return formData.items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  };

  const getDamagedQty = () => {
    return formData.items
      .filter((item) => item.condition === "damaged")
      .reduce((sum, item) => sum + (item.quantity || 0), 0);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RotateCcw className="h-5 w-5 text-destructive" />
              Create RTS / Return
            </DialogTitle>
            <DialogDescription>
              Record a return to sender for a shipped order.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="order_id">Sales Order *</Label>
                <Select
                  value={formData.order_id}
                  onValueChange={(value) =>
                    setFormData({ ...formData, order_id: value })
                  }
                >
                  <SelectTrigger id="order_id">
                    <SelectValue placeholder="Select order..." />
                  </SelectTrigger>
                  <SelectContent>
                    {shippedOrders.map((order) => (
                      <SelectItem key={order.id} value={order.id}>
                        {order.order_number} - {order.client?.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="handler_id">Account Handler *</Label>
                <Select
                  value={formData.handler_id}
                  onValueChange={(value) =>
                    setFormData({ ...formData, handler_id: value })
                  }
                >
                  <SelectTrigger id="handler_id">
                    <SelectValue placeholder="Select handler..." />
                  </SelectTrigger>
                  <SelectContent>
                    {handlers.map((handler) => (
                      <SelectItem key={handler.id} value={handler.id}>
                        {handler.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="reason">Reason *</Label>
                <Select
                  value={formData.reason}
                  onValueChange={(value: RTSReason) =>
                    setFormData({ ...formData, reason: value })
                  }
                >
                  <SelectTrigger id="reason">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RTS_REASONS.map((reason) => (
                      <SelectItem key={reason.value} value={reason.value}>
                        {reason.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="reason_details">Reason Details</Label>
                <Input
                  id="reason_details"
                  value={formData.reason_details}
                  onChange={(e) =>
                    setFormData({ ...formData, reason_details: e.target.value })
                  }
                  placeholder="Additional details..."
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                placeholder="Internal notes about this return..."
                rows={2}
              />
            </div>

            {/* Return Items */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Return Items *</Label>
                <Button type="button" variant="outline" size="sm" onClick={addItem}>
                  <Plus className="mr-1 h-4 w-4" />
                  Add Item
                </Button>
              </div>

              <div className="space-y-2">
                {formData.items.map((item, index) => (
                  <div key={index} className="flex gap-2 items-end">
                    <div className="flex-1">
                      {index === 0 && (
                        <Label className="text-xs text-muted-foreground mb-1 block">
                          Product
                        </Label>
                      )}
                      <Select
                        value={item.product_id}
                        onValueChange={(value) =>
                          updateItem(index, "product_id", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select product..." />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((product) => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-24">
                      {index === 0 && (
                        <Label className="text-xs text-muted-foreground mb-1 block">
                          Qty
                        </Label>
                      )}
                      <Input
                        type="number"
                        min="0"
                        value={item.quantity || ""}
                        onChange={(e) =>
                          updateItem(index, "quantity", parseInt(e.target.value) || 0)
                        }
                      />
                    </div>
                    <div className="w-28">
                      {index === 0 && (
                        <Label className="text-xs text-muted-foreground mb-1 block">
                          Condition
                        </Label>
                      )}
                      <Select
                        value={item.condition}
                        onValueChange={(value: "good" | "damaged") =>
                          updateItem(index, "condition", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="good">Good</SelectItem>
                          <SelectItem value="damaged">Damaged</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeItem(index)}
                      disabled={formData.items.length === 1}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-4 text-sm pt-2 border-t">
                <span className="text-muted-foreground">
                  Total: {getTotalQty().toLocaleString()} pcs
                </span>
                {getDamagedQty() > 0 && (
                  <Badge variant="destructive">
                    {getDamagedQty()} pcs damaged
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive">
              Create RTS
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

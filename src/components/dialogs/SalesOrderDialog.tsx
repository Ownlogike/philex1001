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
import { Plus, Trash2 } from "lucide-react";
import type { SalesOrderFormData, Client, Handler, Product, ClientBranch } from "@/types/warehouse";
import { mockClients, mockHandlers, mockProducts, mockClientBranches } from "@/data/mockData";

interface SalesOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: SalesOrderFormData) => void;
}

const CHANNELS = [
  "Shopee",
  "Lazada",
  "TikTok Shop",
  "Facebook",
  "Internal",
  "Direct",
  "Other",
];

export function SalesOrderDialog({
  open,
  onOpenChange,
  onSave,
}: SalesOrderDialogProps) {
  const [formData, setFormData] = useState<SalesOrderFormData>({
    client_id: "",
    branch_id: "",
    handler_id: "",
    channel: "Shopee",
    notes: "",
    items: [{ product_id: "", quantity_ordered: 0 }],
  });

  // TODO: Replace with actual data fetch when backend is connected
  const clients: Client[] = mockClients.filter((c) => c.is_active);
  const handlers: Handler[] = mockHandlers.filter((h) => h.is_active);
  const products: Product[] = mockProducts.filter((p) => p.is_active);

  const selectedClient = clients.find((c) => c.id === formData.client_id);
  const clientBranches: ClientBranch[] = mockClientBranches.filter(
    (b) => b.client_id === formData.client_id && b.is_active
  );

  useEffect(() => {
    if (open) {
      setFormData({
        client_id: "",
        branch_id: "",
        handler_id: handlers[0]?.id || "",
        channel: "Shopee",
        notes: "",
        items: [{ product_id: "", quantity_ordered: 0 }],
      });
    }
  }, [open]);

  // Auto-set handler when client is selected
  useEffect(() => {
    if (selectedClient?.handler_id) {
      setFormData((prev) => ({ ...prev, handler_id: selectedClient.handler_id }));
    }
  }, [selectedClient]);

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { product_id: "", quantity_ordered: 0 }],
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

  const updateItem = (index: number, field: string, value: string | number) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = formData.items.filter(
      (item) => item.product_id && item.quantity_ordered > 0
    );
    if (validItems.length === 0) {
      alert("Please add at least one item to the order.");
      return;
    }
    onSave({ ...formData, items: validItems });
    onOpenChange(false);
  };

  const getTotalItems = () => {
    return formData.items.filter((item) => item.product_id && item.quantity_ordered > 0)
      .length;
  };

  const getTotalQty = () => {
    return formData.items.reduce((sum, item) => sum + (item.quantity_ordered || 0), 0);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create Sales Order</DialogTitle>
            <DialogDescription>
              Enter the details for the new sales order.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="client_id">Client *</Label>
                <Select
                  value={formData.client_id}
                  onValueChange={(value) =>
                    setFormData({ ...formData, client_id: value, branch_id: "" })
                  }
                >
                  <SelectTrigger id="client_id">
                    <SelectValue placeholder="Select client..." />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name}{" "}
                        <span className="text-muted-foreground">
                          ({client.type === "online_seller" ? "Online" : "Company"})
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {clientBranches.length > 0 && (
                <div className="space-y-2">
                  <Label htmlFor="branch_id">Branch</Label>
                  <Select
                    value={formData.branch_id || ""}
                    onValueChange={(value) =>
                      setFormData({ ...formData, branch_id: value })
                    }
                  >
                    <SelectTrigger id="branch_id">
                      <SelectValue placeholder="Select branch (optional)..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">No specific branch</SelectItem>
                      {clientBranches.map((branch) => (
                        <SelectItem key={branch.id} value={branch.id}>
                          {branch.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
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
              <div className="space-y-2">
                <Label htmlFor="channel">Channel *</Label>
                <Select
                  value={formData.channel}
                  onValueChange={(value) =>
                    setFormData({ ...formData, channel: value })
                  }
                >
                  <SelectTrigger id="channel">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CHANNELS.map((channel) => (
                      <SelectItem key={channel} value={channel}>
                        {channel}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                placeholder="Order notes, special instructions..."
                rows={2}
              />
            </div>

            {/* Order Items */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Order Items *</Label>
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
                              {product.name} ({product.sku})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-32">
                      {index === 0 && (
                        <Label className="text-xs text-muted-foreground mb-1 block">
                          Quantity
                        </Label>
                      )}
                      <Input
                        type="number"
                        min="0"
                        value={item.quantity_ordered || ""}
                        onChange={(e) =>
                          updateItem(
                            index,
                            "quantity_ordered",
                            parseInt(e.target.value) || 0
                          )
                        }
                        placeholder="Qty"
                      />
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

              <div className="flex justify-end gap-4 text-sm text-muted-foreground pt-2 border-t">
                <span>Items: {getTotalItems()}</span>
                <span>Total Qty: {getTotalQty().toLocaleString()} pcs</span>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Order</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

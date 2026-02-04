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
import type { PurchaseOrderFormData, Supplier, Product } from "@/types/warehouse";
import { mockSuppliers, mockProducts } from "@/data/mockData";

interface PurchaseOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: PurchaseOrderFormData) => void;
}

export function PurchaseOrderDialog({
  open,
  onOpenChange,
  onSave,
}: PurchaseOrderDialogProps) {
  const [formData, setFormData] = useState<PurchaseOrderFormData>({
    supplier_id: "",
    expected_date: "",
    notes: "",
    items: [{ product_id: "", quantity_ordered: 0 }],
  });

  // TODO: Replace with actual data fetch when backend is connected
  const suppliers: Supplier[] = mockSuppliers.filter((s) => s.is_active);
  const products: Product[] = mockProducts.filter((p) => p.is_active);

  useEffect(() => {
    if (open) {
      // Reset form when dialog opens
      const today = new Date();
      const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
      setFormData({
        supplier_id: suppliers[0]?.id || "",
        expected_date: nextWeek.toISOString().split("T")[0],
        notes: "",
        items: [{ product_id: "", quantity_ordered: 0 }],
      });
    }
  }, [open]);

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
    // Filter out empty items
    const validItems = formData.items.filter(
      (item) => item.product_id && item.quantity_ordered > 0
    );
    if (validItems.length === 0) {
      alert("Please add at least one item to the purchase order.");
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
            <DialogTitle>Create Purchase Order</DialogTitle>
            <DialogDescription>
              Enter the details for the new purchase order.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="supplier_id">Supplier *</Label>
                <Select
                  value={formData.supplier_id}
                  onValueChange={(value) =>
                    setFormData({ ...formData, supplier_id: value })
                  }
                >
                  <SelectTrigger id="supplier_id">
                    <SelectValue placeholder="Select supplier..." />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map((supplier) => (
                      <SelectItem key={supplier.id} value={supplier.id}>
                        {supplier.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="expected_date">Expected Date *</Label>
                <Input
                  id="expected_date"
                  type="date"
                  value={formData.expected_date}
                  onChange={(e) =>
                    setFormData({ ...formData, expected_date: e.target.value })
                  }
                  required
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
                placeholder="Additional notes..."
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
            <Button type="submit">Create PO</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

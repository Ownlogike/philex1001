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
import { AlertTriangle, Plus, Trash2 } from "lucide-react";
import type { IncidentFormData, IncidentStage, Handler, Product, Lot } from "@/types/warehouse";
import { mockHandlers, mockProducts, mockLots } from "@/data/mockData";

interface IncidentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: IncidentFormData) => void;
}

const INCIDENT_STAGES: { value: IncidentStage; label: string; description: string }[] = [
  { value: "warehouse", label: "Warehouse", description: "Occurred within warehouse storage" },
  { value: "inbound", label: "Inbound", description: "Occurred during delivery to warehouse" },
  { value: "outbound", label: "Outbound", description: "Occurred during delivery to client" },
];

const INCIDENT_TYPES: { value: 'damage' | 'loss' | 'theft' | 'calamity'; label: string }[] = [
  { value: "damage", label: "Damage" },
  { value: "loss", label: "Loss" },
  { value: "theft", label: "Theft" },
  { value: "calamity", label: "Calamity/Natural Disaster" },
];

export function IncidentDialog({
  open,
  onOpenChange,
  onSave,
}: IncidentDialogProps) {
  const [formData, setFormData] = useState<IncidentFormData>({
    stage: "warehouse",
    incident_type: "damage",
    description: "",
    handler_id: "",
    notes: "",
    items: [{ product_id: "", quantity_affected: 0 }],
  });

  // TODO: Replace with actual data fetch when backend is connected
  const handlers: Handler[] = mockHandlers.filter((h) => h.is_active);
  const products: Product[] = mockProducts.filter((p) => p.is_active);
  const lots: Lot[] = mockLots;

  useEffect(() => {
    if (open) {
      setFormData({
        stage: "warehouse",
        incident_type: "damage",
        description: "",
        handler_id: "",
        notes: "",
        items: [{ product_id: "", quantity_affected: 0 }],
      });
    }
  }, [open]);

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { product_id: "", quantity_affected: 0 }],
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
    value: string | number | undefined
  ) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  const getProductLots = (productId: string) => {
    return lots.filter((lot) => lot.product_id === productId);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = formData.items.filter(
      (item) => item.product_id && item.quantity_affected > 0
    );
    if (validItems.length === 0) {
      alert("Please add at least one affected item.");
      return;
    }
    if (!formData.description.trim()) {
      alert("Please provide a description of the incident.");
      return;
    }
    onSave({ ...formData, items: validItems });
    onOpenChange(false);
  };

  const getTotalAffected = () => {
    return formData.items.reduce((sum, item) => sum + (item.quantity_affected || 0), 0);
  };

  const getTotalValue = () => {
    return formData.items.reduce((sum, item) => sum + (item.estimated_value || 0), 0);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[750px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              Report Incident
            </DialogTitle>
            <DialogDescription>
              Report damage, loss, or other incidents affecting inventory.
              <br />
              <span className="text-warning font-medium">
                Note: This incident will require supervisor approval before stock adjustments are applied.
              </span>
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="stage">Stage *</Label>
                <Select
                  value={formData.stage}
                  onValueChange={(value: IncidentStage) =>
                    setFormData({ ...formData, stage: value })
                  }
                >
                  <SelectTrigger id="stage">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INCIDENT_STAGES.map((stage) => (
                      <SelectItem key={stage.value} value={stage.value}>
                        <div>
                          <div>{stage.label}</div>
                          <div className="text-xs text-muted-foreground">
                            {stage.description}
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="incident_type">Type *</Label>
                <Select
                  value={formData.incident_type}
                  onValueChange={(value: 'damage' | 'loss' | 'theft' | 'calamity') =>
                    setFormData({ ...formData, incident_type: value })
                  }
                >
                  <SelectTrigger id="incident_type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INCIDENT_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="handler_id">Responsible Handler</Label>
                <Select
                  value={formData.handler_id || ""}
                  onValueChange={(value) =>
                    setFormData({ ...formData, handler_id: value || undefined })
                  }
                >
                  <SelectTrigger id="handler_id">
                    <SelectValue placeholder="Select if applicable..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Not applicable</SelectItem>
                    {handlers.map((handler) => (
                      <SelectItem key={handler.id} value={handler.id}>
                        {handler.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Describe what happened in detail..."
                rows={3}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Internal Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                placeholder="Additional notes for internal review..."
                rows={2}
              />
            </div>

            {/* Affected Items */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Affected Items *</Label>
                <Button type="button" variant="outline" size="sm" onClick={addItem}>
                  <Plus className="mr-1 h-4 w-4" />
                  Add Item
                </Button>
              </div>

              <div className="space-y-2">
                {formData.items.map((item, index) => {
                  const productLots = getProductLots(item.product_id);
                  return (
                    <div key={index} className="flex gap-2 items-end">
                      <div className="flex-1">
                        {index === 0 && (
                          <Label className="text-xs text-muted-foreground mb-1 block">
                            Product
                          </Label>
                        )}
                        <Select
                          value={item.product_id}
                          onValueChange={(value) => {
                            updateItem(index, "product_id", value);
                            updateItem(index, "lot_id", undefined);
                          }}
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
                      {productLots.length > 0 && (
                        <div className="w-32">
                          {index === 0 && (
                            <Label className="text-xs text-muted-foreground mb-1 block">
                              Lot
                            </Label>
                          )}
                          <Select
                            value={item.lot_id || ""}
                            onValueChange={(value) =>
                              updateItem(index, "lot_id", value || undefined)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select lot..." />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="">Any lot</SelectItem>
                              {productLots.map((lot) => (
                                <SelectItem key={lot.id} value={lot.id}>
                                  {lot.lot_number}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                      <div className="w-24">
                        {index === 0 && (
                          <Label className="text-xs text-muted-foreground mb-1 block">
                            Qty
                          </Label>
                        )}
                        <Input
                          type="number"
                          min="0"
                          value={item.quantity_affected || ""}
                          onChange={(e) =>
                            updateItem(
                              index,
                              "quantity_affected",
                              parseInt(e.target.value) || 0
                            )
                          }
                        />
                      </div>
                      <div className="w-28">
                        {index === 0 && (
                          <Label className="text-xs text-muted-foreground mb-1 block">
                            Est. Value (₱)
                          </Label>
                        )}
                        <Input
                          type="number"
                          min="0"
                          value={item.estimated_value || ""}
                          onChange={(e) =>
                            updateItem(
                              index,
                              "estimated_value",
                              parseFloat(e.target.value) || undefined
                            )
                          }
                          placeholder="0.00"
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
                  );
                })}
              </div>

              <div className="flex justify-end gap-4 text-sm pt-2 border-t">
                <span className="text-muted-foreground">
                  Total Affected: {getTotalAffected().toLocaleString()} pcs
                </span>
                {getTotalValue() > 0 && (
                  <Badge variant="outline" className="bg-destructive/10 text-destructive">
                    Est. Loss: ₱{getTotalValue().toLocaleString()}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-warning text-warning-foreground hover:bg-warning/90">
              Submit for Approval
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

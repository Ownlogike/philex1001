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
import { AlertTriangle, Package } from "lucide-react";
import type { PurchaseOrder, PurchaseOrderItem, GoodsReceiptFormData } from "@/types/warehouse";
import { mockPurchaseOrders, mockPurchaseOrderItems } from "@/data/mockData";

interface ReceiveGoodsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  poId?: string;
  onSave: (data: GoodsReceiptFormData) => void;
}

export function ReceiveGoodsDialog({
  open,
  onOpenChange,
  poId,
  onSave,
}: ReceiveGoodsDialogProps) {
  const [selectedPOId, setSelectedPOId] = useState(poId || "");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<
    {
      po_item_id: string;
      product_name: string;
      quantity_ordered: number;
      quantity_already_received: number;
      quantity_received: number;
      lot_number: string;
      expiry_date: string;
      condition: "good" | "damaged";
      damage_notes: string;
    }[]
  >([]);

  // TODO: Replace with actual data fetch when backend is connected
  const pendingPOs: PurchaseOrder[] = mockPurchaseOrders.filter(
    (po) => po.status === "pending" || po.status === "partial"
  );

  const selectedPO = mockPurchaseOrders.find((po) => po.id === selectedPOId);
  const poItems: PurchaseOrderItem[] = mockPurchaseOrderItems.filter(
    (item) => item.po_id === selectedPOId
  );

  useEffect(() => {
    if (poId) {
      setSelectedPOId(poId);
    }
  }, [poId]);

  useEffect(() => {
    if (selectedPOId && poItems.length > 0) {
      setItems(
        poItems.map((item) => ({
          po_item_id: item.id,
          product_name: item.product?.name || "Unknown",
          quantity_ordered: item.quantity_ordered,
          quantity_already_received: item.quantity_received,
          quantity_received: 0,
          lot_number: item.lot_number || "",
          expiry_date: item.expiry_date || "",
          condition: "good" as const,
          damage_notes: "",
        }))
      );
    } else {
      setItems([]);
    }
  }, [selectedPOId]);

  const updateItem = (index: number, field: string, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = items.filter((item) => item.quantity_received > 0);
    if (validItems.length === 0) {
      alert("Please enter quantities for at least one item.");
      return;
    }

    const formData: GoodsReceiptFormData = {
      po_id: selectedPOId,
      notes,
      items: validItems.map((item) => ({
        po_item_id: item.po_item_id,
        quantity_received: item.quantity_received,
        lot_number: item.lot_number,
        expiry_date: item.expiry_date || undefined,
        condition: item.condition,
        damage_notes: item.damage_notes || undefined,
      })),
    };

    onSave(formData);
    onOpenChange(false);
  };

  const getTotalReceiving = () => {
    return items.reduce((sum, item) => sum + (item.quantity_received || 0), 0);
  };

  const getDamagedCount = () => {
    return items.filter((item) => item.condition === "damaged" && item.quantity_received > 0)
      .length;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Receive Goods
            </DialogTitle>
            <DialogDescription>
              Record goods received for a purchase order.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="po">Purchase Order *</Label>
                <Select
                  value={selectedPOId}
                  onValueChange={setSelectedPOId}
                >
                  <SelectTrigger id="po">
                    <SelectValue placeholder="Select PO..." />
                  </SelectTrigger>
                  <SelectContent>
                    {pendingPOs.map((po) => (
                      <SelectItem key={po.id} value={po.id}>
                        {po.po_number} - {po.supplier?.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {selectedPO && (
                <div className="space-y-2">
                  <Label>Expected Date</Label>
                  <Input value={selectedPO.expected_date} disabled />
                </div>
              )}
            </div>

            {selectedPO && items.length > 0 && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="notes">Receiving Notes</Label>
                  <Textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Notes about this receipt..."
                    rows={2}
                  />
                </div>

                {/* Items to receive */}
                <div className="space-y-3">
                  <Label>Items to Receive</Label>
                  <div className="space-y-4">
                    {items.map((item, index) => (
                      <div
                        key={item.po_item_id}
                        className="rounded-lg border p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{item.product_name}</span>
                          <div className="text-sm text-muted-foreground">
                            Ordered: {item.quantity_ordered.toLocaleString()} |{" "}
                            Already received: {item.quantity_already_received.toLocaleString()}
                          </div>
                        </div>

                        <div className="grid grid-cols-4 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs">Qty Receiving</Label>
                            <Input
                              type="number"
                              min="0"
                              max={item.quantity_ordered - item.quantity_already_received}
                              value={item.quantity_received || ""}
                              onChange={(e) =>
                                updateItem(
                                  index,
                                  "quantity_received",
                                  parseInt(e.target.value) || 0
                                )
                              }
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Lot Number *</Label>
                            <Input
                              value={item.lot_number}
                              onChange={(e) =>
                                updateItem(index, "lot_number", e.target.value)
                              }
                              placeholder="LOT-XXXXX"
                              required={item.quantity_received > 0}
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Expiry Date</Label>
                            <Input
                              type="date"
                              value={item.expiry_date}
                              onChange={(e) =>
                                updateItem(index, "expiry_date", e.target.value)
                              }
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Condition</Label>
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
                        </div>

                        {item.condition === "damaged" && (
                          <div className="space-y-1">
                            <Label className="text-xs flex items-center gap-1">
                              <AlertTriangle className="h-3 w-3 text-destructive" />
                              Damage Notes
                            </Label>
                            <Input
                              value={item.damage_notes}
                              onChange={(e) =>
                                updateItem(index, "damage_notes", e.target.value)
                              }
                              placeholder="Describe the damage..."
                              required={item.condition === "damaged"}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end gap-4 text-sm pt-2 border-t">
                    <span className="text-muted-foreground">
                      Total Receiving: {getTotalReceiving().toLocaleString()} pcs
                    </span>
                    {getDamagedCount() > 0 && (
                      <Badge variant="destructive">
                        {getDamagedCount()} item(s) damaged
                      </Badge>
                    )}
                  </div>
                </div>
              </>
            )}

            {!selectedPOId && (
              <div className="text-center py-8 text-muted-foreground">
                Select a purchase order to receive goods
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!selectedPOId || items.length === 0}>
              Confirm Receipt
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

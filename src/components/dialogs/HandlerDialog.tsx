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
import { Switch } from "@/components/ui/switch";
import type { Handler, HandlerFormData } from "@/types/warehouse";

interface HandlerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  handler?: Handler | null;
  onSave: (data: HandlerFormData) => void;
}

export function HandlerDialog({
  open,
  onOpenChange,
  handler,
  onSave,
}: HandlerDialogProps) {
  const [formData, setFormData] = useState<HandlerFormData>({
    name: "",
    email: "",
    phone: "",
    is_active: true,
  });

  useEffect(() => {
    if (handler) {
      setFormData({
        name: handler.name,
        email: handler.email,
        phone: handler.phone || "",
        is_active: handler.is_active,
      });
    } else {
      setFormData({
        name: "",
        email: "",
        phone: "",
        is_active: true,
      });
    }
  }, [handler, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {handler ? "Edit Account Handler" : "Add New Account Handler"}
            </DialogTitle>
            <DialogDescription>
              {handler
                ? "Update handler details below."
                : "Enter the details for the new account handler."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g., Maria Santos"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder="email@philex.com"
                required
              />
              <p className="text-xs text-muted-foreground">
                This email will be used for login access
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                placeholder="+63 XXX XXX XXXX"
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="space-y-0.5">
                <Label htmlFor="is_active">Active Status</Label>
                <p className="text-sm text-muted-foreground">
                  Inactive handlers cannot be assigned to clients
                </p>
              </div>
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, is_active: checked })
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {handler ? "Save Changes" : "Add Handler"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

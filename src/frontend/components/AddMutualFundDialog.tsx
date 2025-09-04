import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import backend from "~backend/client";

interface AddMutualFundDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function AddMutualFundDialog({ open, onOpenChange, onSuccess }: AddMutualFundDialogProps) {
  const [ticker, setTicker] = useState("");
  const [link, setLink] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!ticker.trim() || !link.trim()) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await backend.mutualfund.create({
        ticker: ticker.trim(),
        link: link.trim(),
      });
      
      toast({
        title: "Success",
        description: "Mutual fund added successfully",
      });
      
      setTicker("");
      setLink("");
      onOpenChange(false);
      onSuccess();
    } catch (error: any) {
      console.error("Failed to add mutual fund:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to add mutual fund",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Mutual Fund</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ticker">Ticker Symbol</Label>
            <Input
              id="ticker"
              value={ticker}
              onChange={(e) => setTicker(e.target.value)}
              placeholder="e.g., NMFBS, NICGF"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="link">Source Link</Label>
            <Input
              id="link"
              type="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://..."
              required
            />
          </div>
          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? "Adding..." : "Add Fund"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

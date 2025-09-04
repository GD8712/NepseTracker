import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Plus, RefreshCw, TrendingUp } from "lucide-react";
import backend from "~backend/client";
import type { MutualFundWithLatestPrice } from "~backend/mutualfund/types";
import { AddMutualFundDialog } from "../components/AddMutualFundDialog";
import { MutualFundCard } from "../components/MutualFundCard";

export function HomePage() {
  const [mutualFunds, setMutualFunds] = useState<MutualFundWithLatestPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [scraping, setScraping] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const { toast } = useToast();

  const loadMutualFunds = async () => {
    try {
      const response = await backend.mutualfund.list();
      setMutualFunds(response.mutualFunds);
    } catch (error) {
      console.error("Failed to load mutual funds:", error);
      toast({
        title: "Error",
        description: "Failed to load mutual funds",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleScrapeAll = async () => {
    setScraping(true);
    try {
      const response = await backend.scraper.scrapeAll();
      const successCount = response.results.filter(r => r.success).length;
      
      toast({
        title: "Scraping Complete",
        description: `Successfully updated ${successCount} out of ${response.results.length} mutual funds`,
      });
      
      // Reload the data
      await loadMutualFunds();
    } catch (error) {
      console.error("Failed to scrape all:", error);
      toast({
        title: "Error",
        description: "Failed to scrape price data",
        variant: "destructive",
      });
    } finally {
      setScraping(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await backend.mutualfund.deleteMutualFund({ id });
      toast({
        title: "Success",
        description: "Mutual fund deleted successfully",
      });
      await loadMutualFunds();
    } catch (error) {
      console.error("Failed to delete mutual fund:", error);
      toast({
        title: "Error",
        description: "Failed to delete mutual fund",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    loadMutualFunds();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex justify-center items-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">NEPSE Mutual Fund Tracker</h1>
          <p className="text-muted-foreground mt-2">Track and monitor your mutual fund investments</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleScrapeAll}
            disabled={scraping}
            variant="outline"
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${scraping ? 'animate-spin' : ''}`} />
            {scraping ? 'Scraping...' : 'Update All Prices'}
          </Button>
          <Button
            onClick={() => setShowAddDialog(true)}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Mutual Fund
          </Button>
        </div>
      </div>

      {mutualFunds.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No mutual funds added yet</h3>
            <p className="text-muted-foreground mb-4">
              Get started by adding your first mutual fund to track
            </p>
            <Button onClick={() => setShowAddDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Mutual Fund
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {mutualFunds.map((fund) => (
            <MutualFundCard
              key={fund.id}
              fund={fund}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <AddMutualFundDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        onSuccess={loadMutualFunds}
      />
    </div>
  );
}

import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { ArrowLeft, RefreshCw, ExternalLink, Plus } from "lucide-react";
import backend from "~backend/client";
import type { MutualFund, PriceHistory } from "~backend/mutualfund/types";
import { PriceChart } from "../components/PriceChart";
import { PriceTable } from "../components/PriceTable";
import { AddPriceDialog } from "../components/AddPriceDialog";

export function MutualFundDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [fund, setFund] = useState<MutualFund | null>(null);
  const [priceHistory, setPriceHistory] = useState<PriceHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [scraping, setScraping] = useState(false);
  const [showAddPriceDialog, setShowAddPriceDialog] = useState(false);
  const { toast } = useToast();

  const loadData = async () => {
    if (!id) return;
    
    try {
      const [fundResponse, priceResponse] = await Promise.all([
        backend.mutualfund.get({ id: parseInt(id) }),
        backend.mutualfund.getPriceHistory({ id: parseInt(id) })
      ]);
      
      setFund(fundResponse);
      setPriceHistory(priceResponse.priceHistory);
    } catch (error) {
      console.error("Failed to load data:", error);
      toast({
        title: "Error",
        description: "Failed to load mutual fund data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleScrape = async () => {
    if (!id) return;
    
    setScraping(true);
    try {
      const response = await backend.scraper.scrapePrice({ mutualFundId: parseInt(id) });
      
      if (response.success) {
        toast({
          title: "Success",
          description: `Price updated: ${response.price} (${response.date})`,
        });
      } else {
        toast({
          title: "Info",
          description: `Price already exists for today: ${response.price}`,
        });
      }
      
      // Reload the data
      await loadData();
    } catch (error) {
      console.error("Failed to scrape:", error);
      toast({
        title: "Error",
        description: "Failed to scrape price data",
        variant: "destructive",
      });
    } finally {
      setScraping(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex justify-center items-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin" />
        </div>
      </div>
    );
  }

  if (!fund) {
    return (
      <div className="container mx-auto py-8">
        <Card className="text-center py-12">
          <CardContent>
            <h3 className="text-lg font-semibold mb-2">Mutual fund not found</h3>
            <Link to="/">
              <Button>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const latestPrice = priceHistory[0];
  const previousPrice = priceHistory[1];
  const priceChange = latestPrice && previousPrice ? latestPrice.price - previousPrice.price : null;
  const priceChangePercent = priceChange && previousPrice ? (priceChange / previousPrice.price) * 100 : null;

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center gap-4 mb-6">
        <Link to="/">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
        <h1 className="text-3xl font-bold text-foreground">{fund.ticker}</h1>
      </div>

      <div className="grid gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl">Fund Overview</CardTitle>
            <div className="flex gap-2">
              <Button
                onClick={handleScrape}
                disabled={scraping}
                variant="outline"
                size="sm"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${scraping ? 'animate-spin' : ''}`} />
                {scraping ? 'Updating...' : 'Update Price'}
              </Button>
              <Button
                onClick={() => setShowAddPriceDialog(true)}
                size="sm"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Price
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground">Ticker</p>
                <p className="font-semibold">{fund.ticker}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Latest Price</p>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-lg">
                    {latestPrice ? `Rs. ${latestPrice.price.toFixed(2)}` : 'N/A'}
                  </p>
                  {priceChange !== null && (
                    <Badge variant={priceChange >= 0 ? "default" : "destructive"}>
                      {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}
                      {priceChangePercent !== null && ` (${priceChangePercent.toFixed(2)}%)`}
                    </Badge>
                  )}
                </div>
                {latestPrice && (
                  <p className="text-xs text-muted-foreground">
                    As of {new Date(latestPrice.date).toLocaleDateString()}
                  </p>
                )}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Source Link</p>
                <a
                  href={fund.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline flex items-center gap-1 text-sm"
                >
                  View Source
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </CardContent>
        </Card>

        {priceHistory.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Price Chart</CardTitle>
            </CardHeader>
            <CardContent>
              <PriceChart data={priceHistory} />
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Price History (Last 100 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <PriceTable data={priceHistory} />
          </CardContent>
        </Card>
      </div>

      <AddPriceDialog
        open={showAddPriceDialog}
        onOpenChange={setShowAddPriceDialog}
        mutualFundId={fund.id}
        onSuccess={loadData}
      />
    </div>
  );
}

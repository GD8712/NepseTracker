import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Trash2, TrendingUp, TrendingDown } from "lucide-react";
import type { MutualFundWithLatestPrice } from "~backend/mutualfund/types";

interface MutualFundCardProps {
  fund: MutualFundWithLatestPrice;
  onDelete: (id: number) => void;
}

export function MutualFundCard({ fund, onDelete }: MutualFundCardProps) {
  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm(`Are you sure you want to delete ${fund.ticker}?`)) {
      onDelete(fund.id);
    }
  };

  return (
    <Link to={`/mutualfund/${fund.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-lg font-semibold">{fund.ticker}</CardTitle>
          <div className="flex items-center gap-2">
            <a
              href={fund.link}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              className="text-muted-foreground hover:text-destructive h-8 w-8 p-0"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {fund.latestPrice ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Latest Price</span>
                  <span className="font-semibold">Rs. {fund.latestPrice.toFixed(2)}</span>
                </div>
                {fund.latestDate && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Date</span>
                    <span className="text-sm">{new Date(fund.latestDate).toLocaleDateString()}</span>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-4">
                <Badge variant="secondary">No price data</Badge>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

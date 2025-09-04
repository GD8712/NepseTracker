import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@/components/ui/table";
  import { Badge } from "@/components/ui/badge";
  import type { PriceHistory } from "~backend/mutualfund/types";
  
  interface PriceTableProps {
    data: PriceHistory[];
  }
  
  export function PriceTable({ data }: PriceTableProps) {
    if (data.length === 0) {
      return (
        <div className="text-center py-8 text-muted-foreground">
          No price data available
        </div>
      );
    }
  
    return (
      <div className="rounded-md border max-h-96 overflow-y-auto">
        <Table>
          <TableHeader className="sticky top-0 bg-background">
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Price (Rs.)</TableHead>
              <TableHead className="text-right">Change</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item, index) => {
              const previousPrice = index < data.length - 1 ? data[index + 1].price : null;
              const change = previousPrice ? item.price - previousPrice : null;
              const changePercent = change && previousPrice ? (change / previousPrice) * 100 : null;
  
              return (
                <TableRow key={`${item.date}-${item.price}`}>
                  <TableCell>
                    {new Date(item.date).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {item.price.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">
                    {change !== null ? (
                      <Badge
                        variant={change >= 0 ? "default" : "destructive"}
                        className="text-xs"
                      >
                        {change >= 0 ? '+' : ''}{change.toFixed(2)}
                        {changePercent !== null && ` (${changePercent.toFixed(2)}%)`}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground text-xs">-</span>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    );
  }
  
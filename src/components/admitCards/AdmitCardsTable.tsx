import React from 'react';
import { Trash2 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { LoadingState, EmptyState } from '../ui/loading';

interface AdmitCard {
  id: number;
  order_id: string;
  profile_id: number;
}

interface AdmitCardsTableProps {
  admitCards: AdmitCard[] | undefined;
  isLoading: boolean;
  onDelete: (id: number) => void;
}

export const AdmitCardsTable: React.FC<AdmitCardsTableProps> = ({
  admitCards,
  isLoading,
  onDelete,
}) => {
  if (isLoading) {
    return <LoadingState message="Loading admit cards..." />;
  }

  if (!admitCards?.length) {
    return (
      <EmptyState
        title="No admit cards issued"
        description="Create admit cards by selecting a profile and championship."
      />
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Roll No.</TableHead>
            <TableHead>Order ID</TableHead>
            <TableHead>Profile ID</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {admitCards.map((card) => (
            <TableRow key={card.id}>
              <TableCell className="font-mono font-medium">#{card.id}</TableCell>
              <TableCell className="text-sm text-slate-600">{card.order_id}</TableCell>
              <TableCell>
                <Badge variant="secondary">Profile #{card.profile_id}</Badge>
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onDelete(card.id)}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

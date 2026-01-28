import React from 'react';
import { format } from 'date-fns';
import { Pencil, Trash2, Calendar, DollarSign, Trophy, FileText } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { LoadingState, EmptyState } from '../ui/loading';

interface Championship {
  id: number;
  name: string;
  reg_start_dt: string;
  reg_end_dt: string;
  primary_price: number;
  secondary_price: number;
  active: boolean;
  max_exams: number;
}

interface ChampionshipsTableProps {
  championships: Championship[] | undefined;
  isLoading: boolean;
  onEdit: (championship: Championship) => void;
  onDelete: (id: number) => void;
}

export const ChampionshipsTable: React.FC<ChampionshipsTableProps> = ({
  championships,
  isLoading,
  onEdit,
  onDelete,
}) => {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <LoadingState message="Loading championships..." />
        </CardContent>
      </Card>
    );
  }

  if (!championships?.length) {
    return (
      <Card>
        <CardContent className="pt-6">
          <EmptyState
            title="No championships found"
            description="Get started by creating your first championship."
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {championships.map((championship) => (
        <Card key={championship.id} className="relative overflow-hidden">
          {/* Status Badge */}
          <div className="absolute right-3 top-3">
            <Badge variant={championship.active ? 'success' : 'secondary'}>
              {championship.active ? 'Active' : 'Inactive'}
            </Badge>
          </div>

          <CardContent className="p-4 pt-10 space-y-4">
            {/* Title Section */}
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Trophy className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-slate-900 truncate">
                  {championship.name}
                </h3>
                <p className="text-sm text-slate-500">ID: #{championship.id}</p>
              </div>
            </div>

            {/* Registration Period */}
            <div className="flex items-start gap-2 text-sm">
              <Calendar className="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />
              <div className="text-slate-600">
                <span className="font-medium">Registration:</span>
                <div className="text-slate-500">
                  {format(new Date(championship.reg_start_dt), 'MMM dd, yyyy')} - {format(new Date(championship.reg_end_dt), 'MMM dd, yyyy')}
                </div>
              </div>
            </div>

            {/* Prices */}
            <div className="flex items-start gap-2 text-sm">
              <DollarSign className="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <div>
                  <span className="text-slate-500">Primary:</span>{' '}
                  <span className="font-medium text-slate-900">₹{championship.primary_price}</span>
                </div>
                <div>
                  <span className="text-slate-500">Secondary:</span>{' '}
                  <span className="font-medium text-slate-900">₹{championship.secondary_price}</span>
                </div>
              </div>
            </div>

            {/* Max Exams */}
            <div className="flex items-center gap-2 text-sm">
              <FileText className="h-4 w-4 text-slate-400 flex-shrink-0" />
              <div>
                <span className="text-slate-500">Max Exams:</span>{' '}
                <span className="font-medium text-slate-900">{championship.max_exams}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => onEdit(championship)}
              >
                <Pencil className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(championship.id)}
                className="text-red-500 hover:text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

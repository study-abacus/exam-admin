import React from 'react';
import { format } from 'date-fns';
import { Pencil, Trash2, Calendar, Clock } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { LoadingState, EmptyState } from '../ui/loading';
import { cn } from '../../utils/cn';

export interface Examination {
  id: number;
  name: string;
  code: string;
  description: string;
  exam_start_dt: string;
  exam_end_dt: string;
}

interface ExaminationsListProps {
  examinations: Examination[] | undefined;
  isLoading: boolean;
  selectedExamId?: number;
  onSelect: (exam: Examination) => void;
  onEdit: (exam: Examination) => void;
  onDelete: (id: number) => void;
}

export const ExaminationsList: React.FC<ExaminationsListProps> = ({
  examinations,
  isLoading,
  selectedExamId,
  onSelect,
  onEdit,
  onDelete,
}) => {
  if (isLoading) {
    return <LoadingState message="Loading examinations..." />;
  }

  if (!examinations?.length) {
    return (
      <EmptyState
        title="No examinations found"
        description="Add an exam to this championship to get started."
      />
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-1">
      {examinations.map((exam) => (
        <div
          key={exam.id}
          className={cn(
            'group rounded-xl border bg-white p-4 cursor-pointer transition-all shadow-sm hover:shadow-md',
            selectedExamId === exam.id
              ? 'border-slate-900 ring-2 ring-slate-900/10'
              : 'border-slate-200 hover:border-slate-300'
          )}
          onClick={() => onSelect(exam)}
        >
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <h4 className="font-semibold text-slate-900">{exam.name}</h4>
                <Badge variant="secondary" className="font-mono text-xs">
                  {exam.code}
                </Badge>
              </div>
              {exam.description && (
                <p className="text-sm text-slate-500 line-clamp-2 mb-3">{exam.description}</p>
              )}
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{format(new Date(exam.exam_start_dt), 'MMM dd, yyyy')}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  <span>
                    {format(new Date(exam.exam_start_dt), 'HH:mm')} - {format(new Date(exam.exam_end_dt), 'HH:mm')}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
              <Button
                variant="outline"
                size="sm"
                className="h-8"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(exam);
                }}
              >
                <Pencil className="h-3.5 w-3.5 mr-1.5" />
                Edit
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(exam.id);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

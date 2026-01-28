import React from 'react';
import { User, Hash, Check, Clock } from 'lucide-react';
import { Badge } from '../ui/badge';
import { LoadingState, EmptyState } from '../ui/loading';
import { cn } from '../../utils/cn';

export interface StudentCard {
  id: number;
  order_id: string;
  is_submitted?: boolean;
}

interface StudentsListProps {
  students: StudentCard[] | undefined;
  isLoading: boolean;
  selectedStudentId?: number;
  onSelect: (student: StudentCard) => void;
}

export const StudentsList: React.FC<StudentsListProps> = ({
  students,
  isLoading,
  selectedStudentId,
  onSelect,
}) => {
  if (isLoading) {
    return <LoadingState message="Loading students..." />;
  }

  if (!students?.length) {
    return (
      <EmptyState
        icon={<User className="h-12 w-12" />}
        title="No students registered"
        description="No students have registered for this examination yet."
      />
    );
  }

  return (
    <div className="space-y-2 max-h-[500px] overflow-y-auto">
      {students.map((student) => (
        <div
          key={student.id}
          className={cn(
            'rounded-lg border p-3 cursor-pointer transition-all',
            selectedStudentId === student.id
              ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
              : 'border-slate-200 bg-white hover:border-slate-300'
          )}
          onClick={() => onSelect(student)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 font-mono font-bold">
                {student.id}
              </div>
              <div>
                <div className="font-medium">Roll No: {student.id}</div>
                <div className="text-xs text-slate-500">{student.order_id}</div>
              </div>
            </div>
            <Badge variant={student.is_submitted ? 'success' : 'warning'}>
              {student.is_submitted ? (
                <>
                  <Check className="h-3 w-3 mr-1" />
                  Submitted
                </>
              ) : (
                <>
                  <Clock className="h-3 w-3 mr-1" />
                  In Progress
                </>
              )}
            </Badge>
          </div>
        </div>
      ))}
    </div>
  );
};

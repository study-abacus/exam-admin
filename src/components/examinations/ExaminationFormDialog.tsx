import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import type { ExaminationCreate } from '../../api/endpoints/examinations';

// Helper function to format datetime for datetime-local input
const formatDateTimeLocal = (dateString: string | undefined | null): string => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    // Format as YYYY-MM-DDTHH:mm (required by datetime-local input)
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  } catch {
    return '';
  }
};

interface Examination extends ExaminationCreate {
  id?: number;
}

interface ExaminationFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  examination?: Examination | null;
  isLoading: boolean;
  onSubmit: (data: ExaminationCreate) => void;
}

export const ExaminationFormDialog: React.FC<ExaminationFormDialogProps> = ({
  open,
  onOpenChange,
  examination,
  isLoading,
  onSubmit,
}) => {
  const [formData, setFormData] = React.useState<ExaminationCreate>({
    name: '',
    code: '',
    description: '',
    exam_start_dt: '',
    exam_end_dt: '',
  });

  React.useEffect(() => {
    if (examination) {
      setFormData({
        name: examination.name || '',
        code: examination.code || '',
        description: examination.description || '',
        exam_start_dt: formatDateTimeLocal(examination.exam_start_dt),
        exam_end_dt: formatDateTimeLocal(examination.exam_end_dt),
      });
    } else {
      setFormData({
        name: '',
        code: '',
        description: '',
        exam_start_dt: '',
        exam_end_dt: '',
      });
    }
  }, [examination, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const isEdit = !!examination?.id;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Examination' : 'Create Examination'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the examination details below.'
              : 'Fill in the details to create a new examination.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Examination Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter name"
              required
            />
            <Input
              label="Code"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              placeholder="e.g. EXAM-001"
              required
            />
          </div>

          <Textarea
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Enter a description for this examination"
            rows={3}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start Date & Time"
              type="datetime-local"
              value={formData.exam_start_dt}
              onChange={(e) => setFormData({ ...formData, exam_start_dt: e.target.value })}
              required
            />
            <Input
              label="End Date & Time"
              type="datetime-local"
              value={formData.exam_end_dt}
              onChange={(e) => setFormData({ ...formData, exam_end_dt: e.target.value })}
              required
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isLoading}>
              {isEdit ? 'Update Examination' : 'Create Examination'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

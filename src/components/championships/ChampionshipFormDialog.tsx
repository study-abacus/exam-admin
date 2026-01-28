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
import { Checkbox } from '../ui/checkbox';
import type { ChampionshipCreate } from '../../api/endpoints/championships';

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

interface Championship extends ChampionshipCreate {
  id?: number;
}

interface ChampionshipFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  championship?: Championship | null;
  isLoading: boolean;
  onSubmit: (data: ChampionshipCreate) => void;
}

export const ChampionshipFormDialog: React.FC<ChampionshipFormDialogProps> = ({
  open,
  onOpenChange,
  championship,
  isLoading,
  onSubmit,
}) => {
  const [formData, setFormData] = React.useState<ChampionshipCreate>({
    name: '',
    reg_start_dt: '',
    reg_end_dt: '',
    primary_price: 100,
    secondary_price: 50,
    active: true,
    max_exams: 1,
  });

  React.useEffect(() => {
    if (championship) {
      setFormData({
        name: championship.name || '',
        reg_start_dt: formatDateTimeLocal(championship.reg_start_dt),
        reg_end_dt: formatDateTimeLocal(championship.reg_end_dt),
        primary_price: championship.primary_price ?? 100,
        secondary_price: championship.secondary_price ?? 50,
        active: championship.active ?? true,
        max_exams: championship.max_exams ?? 1,
      });
    } else {
      setFormData({
        name: '',
        reg_start_dt: '',
        reg_end_dt: '',
        primary_price: 100,
        secondary_price: 50,
        active: true,
        max_exams: 1,
      });
    }
  }, [championship, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const isEdit = !!championship?.id;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Championship' : 'Create Championship'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the championship details below.'
              : 'Fill in the details to create a new championship.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Championship Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter championship name"
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Max Exams"
              type="number"
              value={formData.max_exams}
              onChange={(e) => setFormData({ ...formData, max_exams: parseInt(e.target.value) })}
              min={1}
              required
            />
            <div className="flex items-end pb-2">
              <Checkbox
                label="Active"
                checked={formData.active}
                onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Registration Start"
              type="datetime-local"
              value={formData.reg_start_dt}
              onChange={(e) => setFormData({ ...formData, reg_start_dt: e.target.value })}
              required
            />
            <Input
              label="Registration End"
              type="datetime-local"
              value={formData.reg_end_dt}
              onChange={(e) => setFormData({ ...formData, reg_end_dt: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Primary Price (₹)"
              type="number"
              step="0.01"
              value={formData.primary_price}
              onChange={(e) => setFormData({ ...formData, primary_price: parseFloat(e.target.value) })}
              required
            />
            <Input
              label="Secondary Price (₹)"
              type="number"
              step="0.01"
              value={formData.secondary_price}
              onChange={(e) => setFormData({ ...formData, secondary_price: parseFloat(e.target.value) })}
              required
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isLoading}>
              {isEdit ? 'Update Championship' : 'Create Championship'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

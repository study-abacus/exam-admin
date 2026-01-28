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

interface ChoiceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isLoading: boolean;
  onSubmit: (data: { label: string; value: string }) => void;
}

export const ChoiceFormDialog: React.FC<ChoiceFormDialogProps> = ({
  open,
  onOpenChange,
  isLoading,
  onSubmit,
}) => {
  const [label, setLabel] = React.useState('');
  const [value, setValue] = React.useState('');

  React.useEffect(() => {
    if (open) {
      setLabel('');
      setValue('');
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ label, value });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Add Choice</DialogTitle>
          <DialogDescription>
            Add a new choice option for this MCQ question.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Choice Label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g., Option A"
            required
          />

          <Input
            label="Choice Value"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g., A or the actual answer text"
            required
          />

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isLoading}>
              Add Choice
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

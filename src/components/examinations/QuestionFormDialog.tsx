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
import { Select } from '../ui/select';
import type { QuestionCreate } from '../../api/endpoints/questions';

interface Question extends QuestionCreate {
  id?: number;
}

interface QuestionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  question?: Question | null;
  isLoading: boolean;
  onSubmit: (data: QuestionCreate) => void;
}

export const QuestionFormDialog: React.FC<QuestionFormDialogProps> = ({
  open,
  onOpenChange,
  question,
  isLoading,
  onSubmit,
}) => {
  const [formData, setFormData] = React.useState<QuestionCreate>({
    questype: 'text',
    title: '',
    description: '',
  });

  React.useEffect(() => {
    if (question) {
      setFormData({
        questype: question.questype,
        title: question.title,
        description: question.description,
      });
    } else {
      setFormData({
        questype: 'text',
        title: '',
        description: '',
      });
    }
  }, [question, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const isEdit = !!question?.id;

  const questionTypes = [
    { value: 'text', label: 'Text' },
    { value: 'number', label: 'Number' },
    { value: 'mcq', label: 'Multiple Choice' },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Question' : 'Add Question'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the question details below.'
              : 'Fill in the details to add a new question.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Question Type"
            value={formData.questype}
            onChange={(e) => setFormData({ ...formData, questype: e.target.value })}
            options={questionTypes}
          />

          <Input
            label="Question Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Enter the question"
            required
          />

          <Textarea
            label="Description (Optional)"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Additional details or instructions"
            rows={3}
          />

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isLoading}>
              {isEdit ? 'Update Question' : 'Add Question'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// Answer Form Dialog
interface AnswerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isLoading: boolean;
  onSubmit: (value: string) => void;
}

export const AnswerFormDialog: React.FC<AnswerFormDialogProps> = ({
  open,
  onOpenChange,
  isLoading,
  onSubmit,
}) => {
  const [value, setValue] = React.useState('');

  React.useEffect(() => {
    if (open) {
      setValue('');
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(value);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Add Correct Answer</DialogTitle>
          <DialogDescription>
            Enter the correct answer value for this question.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Answer Value"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Enter the correct answer"
            required
          />

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isLoading}>
              Add Answer
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// Choice Form Dialog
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
  const [formData, setFormData] = React.useState({ label: '', value: '' });

  React.useEffect(() => {
    if (open) {
      setFormData({ label: '', value: '' });
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Add Choice</DialogTitle>
          <DialogDescription>
            Add a new answer choice for this multiple choice question.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Label"
            value={formData.label}
            onChange={(e) => setFormData({ ...formData, label: e.target.value })}
            placeholder="e.g. A, B, C, D"
            required
          />
          <Input
            label="Value"
            value={formData.value}
            onChange={(e) => setFormData({ ...formData, value: e.target.value })}
            placeholder="The choice text"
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

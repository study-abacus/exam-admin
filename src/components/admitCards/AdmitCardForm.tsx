import React from 'react';
import { Ticket, Copy, Check } from 'lucide-react';
import { Button } from '../ui/button';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

interface AdmitCardSuccessProps {
  admitCard: {
    id: number;
    order_id: string;
    password: string;
  };
  onDismiss: () => void;
}

export const AdmitCardSuccess: React.FC<AdmitCardSuccessProps> = ({
  admitCard,
  onDismiss,
}) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(`Roll: ${admitCard.id} | Password: ${admitCard.password}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Alert variant="success" className="mb-6">
      <div className="flex items-start justify-between">
        <div>
          <AlertTitle className="flex items-center gap-2">
            <Ticket className="h-4 w-4" />
            Admit Card Created Successfully!
          </AlertTitle>
          <AlertDescription className="mt-2">
            <div className="grid grid-cols-2 gap-4 mt-3">
              <div>
                <span className="text-xs text-emerald-600">Roll Number</span>
                <div className="font-mono font-bold text-lg">{admitCard.id}</div>
              </div>
              <div>
                <span className="text-xs text-emerald-600">Password</span>
                <div className="font-mono font-bold text-lg bg-amber-100 px-2 py-0.5 rounded inline-block">
                  {admitCard.password}
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={handleCopy}>
                {copied ? (
                  <>
                    <Check className="h-3 w-3 mr-1" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 mr-1" />
                    Copy Credentials
                  </>
                )}
              </Button>
              <Button size="sm" variant="ghost" onClick={onDismiss}>
                Dismiss
              </Button>
            </div>
          </AlertDescription>
        </div>
      </div>
    </Alert>
  );
};

interface AdmitCardFormProps {
  selectedProfile: { id: number; name: string; email: string } | null;
  championships: { id: number; name: string }[];
  examinations: { id: number; name: string; code: string }[];
  selectedChampionshipId?: number;
  selectedExamIds: number[];
  generatedPassword: string;
  isLoading: boolean;
  onChampionshipChange: (id: number | undefined) => void;
  onExamToggle: (id: number) => void;
  onRegeneratePassword: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const AdmitCardForm: React.FC<AdmitCardFormProps> = ({
  selectedProfile,
  championships,
  examinations,
  selectedChampionshipId,
  selectedExamIds,
  generatedPassword,
  isLoading,
  onChampionshipChange,
  onExamToggle,
  onRegeneratePassword,
  onSubmit,
}) => {
  if (!selectedProfile) {
    return (
      <div className="text-center py-8 text-slate-500">
        Select a profile from the list to create an admit card.
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {/* Selected Profile Display */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
        <div className="text-xs text-slate-500 mb-1">Selected Student</div>
        <div className="font-medium">{selectedProfile.name}</div>
        <div className="text-sm text-slate-600">{selectedProfile.email}</div>
      </div>

      {/* Championship Selection */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Championship</label>
        <select
          className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950"
          value={selectedChampionshipId || ''}
          onChange={(e) => onChampionshipChange(e.target.value ? parseInt(e.target.value) : undefined)}
          required
        >
          <option value="">-- Select Championship --</option>
          {championships.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Examination Selection */}
      {selectedChampionshipId && (
        <div className="space-y-2">
          <label className="text-sm font-medium">Select Examinations</label>
          <div className="rounded-lg border border-slate-200 divide-y max-h-48 overflow-y-auto">
            {examinations.length > 0 ? (
              examinations.map((exam) => (
                <label
                  key={exam.id}
                  className="flex items-center gap-3 p-3 cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedExamIds.includes(exam.id)}
                    onChange={() => onExamToggle(exam.id)}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  <div>
                    <div className="font-medium text-sm">{exam.name}</div>
                    <div className="text-xs text-slate-500">{exam.code}</div>
                  </div>
                </label>
              ))
            ) : (
              <div className="p-4 text-sm text-slate-500 text-center">
                No examinations found for this championship.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Password */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Generated Password</label>
        <div className="flex gap-2">
          <div className="flex-1 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm">
            {generatedPassword}
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onRegeneratePassword}>
            Regenerate
          </Button>
        </div>
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={!selectedChampionshipId || selectedExamIds.length === 0}
        isLoading={isLoading}
      >
        <Ticket className="h-4 w-4 mr-2" />
        Create Admit Card
      </Button>
    </form>
  );
};

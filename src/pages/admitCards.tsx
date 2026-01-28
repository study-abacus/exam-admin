import React, { useState, useMemo } from 'react';
import { Plus } from 'lucide-react';
import { listChampionships } from '../api/endpoints/championships';
import { listExaminations } from '../api/endpoints/examinations';
import { listProfiles, createProfile } from '../api/endpoints/admitCards';
import type { ProfileCreate } from '../api/endpoints/admitCards';
import { createAdmitCard, listAdmitCards, deleteAdmitCard } from '../api/endpoints/admitCards';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { ProfilesList, ProfileFormDialog, AdmitCardForm, AdmitCardSuccess, AdmitCardsTable, type Profile } from '../components/admitCards';

// Generate a random password
const generatePassword = (length: number = 8): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

const AdmitCardsPage: React.FC = () => {
  const [profileFormOpen, setProfileFormOpen] = useState(false);
  const [selectedProfileId, setSelectedProfileId] = useState<number | undefined>();
  const [selectedChampionshipId, setSelectedChampionshipId] = useState<number | undefined>();
  const [selectedExamIds, setSelectedExamIds] = useState<number[]>([]);
  const [generatedPassword, setGeneratedPassword] = useState(generatePassword());
  const [createdAdmitCard, setCreatedAdmitCard] = useState<any>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [admitCardToDelete, setAdmitCardToDelete] = useState<number | null>(null);

  const { data: championships } = listChampionships();
  const { data: examinations } = listExaminations(selectedChampionshipId);
  const { data: profiles, isLoading: isLoadingProfiles } = listProfiles();
  const { data: admitCards, isLoading: isLoadingAdmitCards } = listAdmitCards();

  const { mutate: createProfileMutate, isLoading: isCreatingProfile } = createProfile();
  const { mutate: createAdmitCardMutate, isLoading: isCreatingAdmitCard } = createAdmitCard();
  const { mutate: deleteAdmitCardMutate } = deleteAdmitCard();

  const handleCreateProfile = (data: ProfileCreate) => {
    createProfileMutate(data, {
      onSuccess: (response) => {
        setProfileFormOpen(false);
        setSelectedProfileId(response.id);
      },
    });
  };

  const handleCreateAdmitCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProfileId || !selectedChampionshipId || selectedExamIds.length === 0) return;

    createAdmitCardMutate({
      profileId: selectedProfileId,
      data: {
        order_id: `MANUAL-${Date.now()}`,
        password: generatedPassword,
        championship_id: selectedChampionshipId,
        examination_ids: selectedExamIds,
      },
    }, {
      onSuccess: (data) => {
        setCreatedAdmitCard({ ...data, password: generatedPassword });
        setGeneratedPassword(generatePassword());
        setSelectedExamIds([]);
        setSelectedChampionshipId(undefined);
      },
    });
  };

  const toggleExamSelection = (examId: number) => {
    setSelectedExamIds(prev =>
      prev.includes(examId) ? prev.filter(id => id !== examId) : [...prev, examId]
    );
  };

  const handleDeleteConfirm = (id: number) => {
    setAdmitCardToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (admitCardToDelete) {
      deleteAdmitCardMutate(admitCardToDelete);
      setDeleteConfirmOpen(false);
      setAdmitCardToDelete(null);
    }
  };

  const selectedProfile = useMemo(() => {
    return profiles?.find((p: Profile) => p.id === selectedProfileId);
  }, [profiles, selectedProfileId]);

  const championshipsList = championships?.map((c: any) => ({ id: c.id, name: c.name })) || [];
  const examinationsList = examinations?.map((e: any) => ({ id: e.id, name: e.name, code: e.code })) || [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Admit Cards</h2>
        <p className="text-slate-500">
          Create and manage admit cards for students.
        </p>
      </div>

      {/* Success Alert */}
      {createdAdmitCard && (
        <AdmitCardSuccess
          admitCard={createdAdmitCard}
          onDismiss={() => setCreatedAdmitCard(null)}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profiles Panel */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle>Student Profiles</CardTitle>
            <Button size="sm" onClick={() => setProfileFormOpen(true)}>
              <Plus className="h-4 w-4 mr-1" />
              Add Profile
            </Button>
          </CardHeader>
          <CardContent>
            <ProfilesList
              profiles={profiles}
              isLoading={isLoadingProfiles}
              selectedProfileId={selectedProfileId}
              onSelect={(profile) => setSelectedProfileId(profile.id)}
            />
          </CardContent>
        </Card>

        {/* Create Admit Card Panel */}
        <Card>
          <CardHeader>
            <CardTitle>Create Admit Card</CardTitle>
          </CardHeader>
          <CardContent>
            <AdmitCardForm
              selectedProfile={selectedProfile || null}
              championships={championshipsList}
              examinations={examinationsList}
              selectedChampionshipId={selectedChampionshipId}
              selectedExamIds={selectedExamIds}
              generatedPassword={generatedPassword}
              isLoading={isCreatingAdmitCard}
              onChampionshipChange={(id) => {
                setSelectedChampionshipId(id);
                setSelectedExamIds([]);
              }}
              onExamToggle={toggleExamSelection}
              onRegeneratePassword={() => setGeneratedPassword(generatePassword())}
              onSubmit={handleCreateAdmitCard}
            />
          </CardContent>
        </Card>
      </div>

      {/* Admit Cards Table */}
      <Card>
        <CardHeader>
          <CardTitle>Issued Admit Cards</CardTitle>
        </CardHeader>
        <CardContent>
          <AdmitCardsTable
            admitCards={admitCards}
            isLoading={isLoadingAdmitCards}
            onDelete={handleDeleteConfirm}
          />
        </CardContent>
      </Card>

      {/* Profile Form Dialog */}
      <ProfileFormDialog
        open={profileFormOpen}
        onOpenChange={setProfileFormOpen}
        isLoading={isCreatingProfile}
        onSubmit={handleCreateProfile}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Admit Card</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this admit card? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdmitCardsPage;

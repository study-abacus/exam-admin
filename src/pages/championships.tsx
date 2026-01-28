import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import {
  listChampionships,
  createChampionship,
  updateChampionship,
  deleteChampionship,
} from '../api/endpoints/championships';
import type { ChampionshipCreate } from '../api/endpoints/championships';
import { Button } from '../components/ui/button';
import { ChampionshipsTable, ChampionshipFormDialog } from '../components/championships';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';

interface Championship extends ChampionshipCreate {
  id: number;
}

const ChampionshipsPage: React.FC = () => {
  const { data: championships, isLoading } = listChampionships();
  const { mutate: createMutate, isLoading: isCreating } = createChampionship();
  const { mutate: updateMutate, isLoading: isUpdating } = updateChampionship();
  const { mutate: deleteMutate } = deleteChampionship();

  const [formOpen, setFormOpen] = useState(false);
  const [editingChampionship, setEditingChampionship] = useState<Championship | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [championshipToDelete, setChampionshipToDelete] = useState<number | null>(null);

  const handleCreate = () => {
    setEditingChampionship(null);
    setFormOpen(true);
  };

  const handleEdit = (championship: Championship) => {
    setEditingChampionship(championship);
    setFormOpen(true);
  };

  const handleDelete = (id: number) => {
    setChampionshipToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (championshipToDelete) {
      deleteMutate(championshipToDelete);
      setDeleteConfirmOpen(false);
      setChampionshipToDelete(null);
    }
  };

  const handleSubmit = (data: ChampionshipCreate) => {
    if (editingChampionship) {
      updateMutate(
        { id: editingChampionship.id, data },
        {
          onSuccess: () => {
            setFormOpen(false);
            setEditingChampionship(null);
          },
        }
      );
    } else {
      createMutate(data, {
        onSuccess: () => {
          setFormOpen(false);
        },
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Championships</h2>
          <p className="text-slate-500">
            Manage your championships, registration periods, and pricing.
          </p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Create Championship
        </Button>
      </div>

      {/* Championships Table */}
      <ChampionshipsTable
        championships={championships}
        isLoading={isLoading}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Create/Edit Dialog */}
      <ChampionshipFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        championship={editingChampionship}
        isLoading={isCreating || isUpdating}
        onSubmit={handleSubmit}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Championship</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this championship? This action cannot be undone.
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

export default ChampionshipsPage;

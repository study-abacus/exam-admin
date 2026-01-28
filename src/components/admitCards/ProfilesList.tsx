import React from 'react';
import { User, Mail, Phone, UserCircle, Pencil } from 'lucide-react';
import { Button } from '../ui/button';
import { LoadingState, EmptyState } from '../ui/loading';
import { cn } from '../../utils/cn';

export interface Profile {
  id: number;
  name: string;
  email: string;
  phone?: string;
  guardian_name?: string;
}

interface ProfilesListProps {
  profiles: Profile[] | undefined;
  isLoading: boolean;
  selectedProfileId?: number;
  onSelect: (profile: Profile) => void;
  onEdit?: (profile: Profile) => void;
}

export const ProfilesList: React.FC<ProfilesListProps> = ({
  profiles,
  isLoading,
  selectedProfileId,
  onSelect,
  onEdit,
}) => {
  if (isLoading) {
    return <LoadingState message="Loading profiles..." />;
  }

  if (!profiles?.length) {
    return (
      <EmptyState
        icon={<UserCircle className="h-8 w-8" />}
        title="No profiles found"
        description="Create a new profile to get started."
      />
    );
  }

  return (
    <div className="space-y-2 max-h-[400px] overflow-y-auto">
      {profiles.map((profile) => (
        <div
          key={profile.id}
          className={cn(
            'group rounded-lg border p-3 cursor-pointer transition-all',
            selectedProfileId === profile.id
              ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
              : 'border-slate-200 bg-white hover:border-slate-300'
          )}
          onClick={() => onSelect(profile)}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                <User className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-medium text-slate-900">{profile.name}</h4>
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <Mail className="h-3 w-3" />
                  {profile.email}
                </div>
                {profile.phone && (
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Phone className="h-3 w-3" />
                    {profile.phone}
                  </div>
                )}
              </div>
            </div>
            {onEdit && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(profile);
                }}
              >
                <Pencil className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

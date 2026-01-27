import React, { useState, useMemo } from 'react';
import { listChampionships } from '../api/endpoints/championships';
import { listExaminations } from '../api/endpoints/examinations';
import { listProfiles, createProfile } from '../api/endpoints/admitCards';
import type { ProfileCreate } from '../api/endpoints/admitCards';
import { createAdmitCard, listAdmitCards, deleteAdmitCard } from '../api/endpoints/admitCards';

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
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [selectedProfileId, setSelectedProfileId] = useState<number | undefined>();
  const [selectedChampionshipId, setSelectedChampionshipId] = useState<number | undefined>();
  const [selectedExamIds, setSelectedExamIds] = useState<number[]>([]);
  const [generatedPassword, setGeneratedPassword] = useState(generatePassword());
  const [createdAdmitCard, setCreatedAdmitCard] = useState<any>(null);

  const { data: championships } = listChampionships();
  const { data: examinations } = listExaminations(selectedChampionshipId);
  const { data: profiles, isLoading: isLoadingProfiles } = listProfiles();
  const { data: admitCards, isLoading: isLoadingAdmitCards } = listAdmitCards();

  const { mutate: createProfileMutate, isLoading: isCreatingProfile } = createProfile();
  const { mutate: createAdmitCardMutate, isLoading: isCreatingAdmitCard } = createAdmitCard();
  const { mutate: deleteAdmitCardMutate } = deleteAdmitCard();

  const [profileForm, setProfileForm] = useState<ProfileCreate>({
    name: '',
    email: '',
    phone: '',
    guardian_name: '',
  });

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    createProfileMutate(profileForm, {
      onSuccess: (data) => {
        setShowProfileForm(false);
        setSelectedProfileId(data.id);
        setProfileForm({ name: '', email: '', phone: '', guardian_name: '' });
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
      },
    });
  };

  const toggleExamSelection = (examId: number) => {
    setSelectedExamIds(prev =>
      prev.includes(examId) ? prev.filter(id => id !== examId) : [...prev, examId]
    );
  };

  const selectedProfile = useMemo(() => {
    return profiles?.find((p: any) => p.id === selectedProfileId);
  }, [profiles, selectedProfileId]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Admit Cards</h1>

      {/* Success Card Display */}
      {createdAdmitCard && (
        <div className="bg-green-100 border border-green-500 rounded-lg p-4 mb-6">
          <h3 className="font-bold text-green-800 mb-2">✅ Admit Card Created Successfully!</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div><strong>Roll Number:</strong> {createdAdmitCard.id}</div>
            <div><strong>Password:</strong> <span className="font-mono bg-yellow-200 px-2 py-1 rounded">{createdAdmitCard.password}</span></div>
            <div><strong>Order ID:</strong> {createdAdmitCard.order_id}</div>
          </div>
          <button
            onClick={() => setCreatedAdmitCard(null)}
            className="mt-3 text-sm text-green-700 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profiles Section */}
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Profiles</h2>
            <button
              onClick={() => setShowProfileForm(!showProfileForm)}
              className="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 text-sm"
            >
              {showProfileForm ? 'Cancel' : 'Add Profile'}
            </button>
          </div>

          {showProfileForm && (
            <form onSubmit={handleCreateProfile} className="border rounded-lg p-4 mb-4 bg-gray-50">
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block mb-1 text-sm font-medium">Name *</label>
                  <input
                    type="text"
                    className="w-full border rounded px-3 py-2"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block mb-1 text-sm font-medium">Email *</label>
                  <input
                    type="email"
                    className="w-full border rounded px-3 py-2"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block mb-1 text-sm font-medium">Phone</label>
                  <input
                    type="tel"
                    className="w-full border rounded px-3 py-2"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block mb-1 text-sm font-medium">Guardian Name</label>
                  <input
                    type="text"
                    className="w-full border rounded px-3 py-2"
                    value={profileForm.guardian_name}
                    onChange={(e) => setProfileForm({ ...profileForm, guardian_name: e.target.value })}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={isCreatingProfile}
                className="mt-3 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
              >
                {isCreatingProfile ? 'Creating...' : 'Create Profile'}
              </button>
            </form>
          )}

          {isLoadingProfiles ? (
            <div className="text-center py-4">Loading...</div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {profiles?.map((profile: any) => (
                <div
                  key={profile.id}
                  className={`border rounded-lg p-3 cursor-pointer ${selectedProfileId === profile.id ? 'border-blue-500 bg-blue-50' : 'hover:bg-gray-50'}`}
                  onClick={() => setSelectedProfileId(profile.id)}
                >
                  <div className="font-medium">{profile.name}</div>
                  <div className="text-sm text-gray-500">{profile.email}</div>
                </div>
              ))}
              {!profiles?.length && <div className="text-gray-500 text-center py-4">No profiles found</div>}
            </div>
          )}
        </div>

        {/* Create Admit Card Section */}
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Create Admit Card</h2>
          </div>

          {selectedProfile ? (
            <form onSubmit={handleCreateAdmitCard} className="space-y-4">
              <div className="bg-blue-50 p-3 rounded-lg">
                <div className="font-medium">Selected: {selectedProfile.name}</div>
                <div className="text-sm text-gray-600">{selectedProfile.email}</div>
              </div>

              <div>
                <label className="block mb-1 font-medium">Championship</label>
                <select
                  className="w-full border rounded-lg px-3 py-2"
                  value={selectedChampionshipId || ''}
                  onChange={(e) => {
                    setSelectedChampionshipId(e.target.value ? parseInt(e.target.value) : undefined);
                    setSelectedExamIds([]);
                  }}
                  required
                >
                  <option value="">-- Select Championship --</option>
                  {championships?.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {selectedChampionshipId && examinations && (
                <div>
                  <label className="block mb-1 font-medium">Examinations</label>
                  <div className="border rounded-lg p-3 space-y-2 max-h-48 overflow-y-auto">
                    {examinations.map((exam: any) => (
                      <label key={exam.id} className="flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="mr-2"
                          checked={selectedExamIds.includes(exam.id)}
                          onChange={() => toggleExamSelection(exam.id)}
                        />
                        <span>{exam.name} ({exam.code})</span>
                      </label>
                    ))}
                    {!examinations.length && <div className="text-gray-500">No exams available</div>}
                  </div>
                </div>
              )}

              <div>
                <label className="block mb-1 font-medium">Auto-Generated Password</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    className="flex-1 border rounded-lg px-3 py-2 font-mono bg-gray-100"
                    value={generatedPassword}
                    readOnly
                  />
                  <button
                    type="button"
                    onClick={() => setGeneratedPassword(generatePassword())}
                    className="bg-gray-200 px-3 py-2 rounded-lg hover:bg-gray-300"
                  >
                    🔄
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isCreatingAdmitCard || !selectedChampionshipId || selectedExamIds.length === 0}
                className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {isCreatingAdmitCard ? 'Creating...' : 'Create Admit Card'}
              </button>
            </form>
          ) : (
            <div className="text-gray-500 text-center py-8">
              Select a profile from the left to create an admit card
            </div>
          )}
        </div>
      </div>

      {/* Admit Cards List */}
      <div className="bg-white rounded-lg shadow-md p-4 mt-6">
        <h2 className="text-xl font-semibold mb-4">All Admit Cards</h2>
        {isLoadingAdmitCards ? (
          <div className="text-center py-4">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left">Roll No</th>
                  <th className="px-4 py-3 text-left">Order ID</th>
                  <th className="px-4 py-3 text-left">Championship</th>
                  <th className="px-4 py-3 text-left">Exams</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {admitCards?.map((card: any) => (
                  <tr key={card.id} className="border-t">
                    <td className="px-4 py-3 font-mono">{card.id}</td>
                    <td className="px-4 py-3">{card.order_id}</td>
                    <td className="px-4 py-3">{card.championship_id}</td>
                    <td className="px-4 py-3">{card.examination_ids?.join(', ')}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => deleteAdmitCardMutate(card.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!admitCards?.length && (
              <div className="text-center py-8 text-gray-500">No admit cards found</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdmitCardsPage;

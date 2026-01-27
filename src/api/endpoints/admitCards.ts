import { useMutation, useQuery, useQueryClient } from 'react-query';
import { client } from '../client';

// Profiles
export type ProfileCreate = {
  name: string;
  email: string;
  phone?: string;
  guardian_name?: string;
  ci?: string;
  sa_class?: number;
  city?: string;
  country?: string;
  age?: number;
};

export const listProfiles = () =>
  useQuery('profiles', async () => {
    const response = await client.get('/api/admin/profile/');
    return response.data;
  });

export const getProfile = (id: number) =>
  useQuery(['profile', id], async () => {
    const response = await client.get(`/api/admin/profile/${id}`);
    return response.data;
  }, { enabled: !!id });

export const createProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ProfileCreate) => {
      const response = await client.post('/api/admin/profile/', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries('profiles');
    },
  });
};

// Admit Cards
export type AdmitCardCreate = {
  order_id: string;
  password?: string;
  examination_ids: number[];
  championship_id: number;
};

export const listAdmitCards = () =>
  useQuery('admitCards', async () => {
    const response = await client.get('/api/admin/admit_card/');
    return response.data;
  });

export const getAdmitCard = (id: number) =>
  useQuery(['admitCard', id], async () => {
    const response = await client.get(`/api/admin/admit_card/${id}`);
    return response.data;
  }, { enabled: !!id });

export const createAdmitCard = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ profileId, data }: { profileId: number; data: AdmitCardCreate }) => {
      const response = await client.post(`/api/admin/admit_card/${profileId}`, data, {
        params: {
          championship_id: data.championship_id,
          examination_ids: data.examination_ids.join(','),
        },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries('admitCards');
    },
  });
};

export const deleteAdmitCard = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await client.delete(`/api/admin/admit_card/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries('admitCards');
    },
  });
};

// Get admit cards by championship
export const listChampionshipAdmitCards = (championshipId?: number) =>
  useQuery(['admitCards', 'championship', championshipId], async () => {
    const response = await client.get(`/api/admin/admit_card/championships/${championshipId}/admit_cards`);
    return response.data;
  }, { enabled: !!championshipId });

// Get admit cards by examination
export const listExaminationAdmitCards = (examinationId?: number) =>
  useQuery(['admitCards', 'examination', examinationId], async () => {
    const response = await client.get(`/api/admin/admit_card/examinations/${examinationId}/admit_cards`);
    return response.data;
  }, { enabled: !!examinationId });

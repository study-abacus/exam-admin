import { useMutation, useQuery, useQueryClient } from 'react-query';
import { client } from '../client';

// Championships
export type ChampionshipCreate = {
  name: string;
  reg_start_dt: string;
  reg_end_dt: string;
  primary_price: number;
  secondary_price: number;
  active: boolean;
  max_exams: number;
};

export const listChampionships = () =>
  useQuery('championships', async () => {
    const response = await client.get('/api/admin/championships/');
    return response.data;
  });

export const createChampionship = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ChampionshipCreate) => {
      const response = await client.post('/api/admin/championships/', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries('championships');
    },
  });
};

export const updateChampionship = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: ChampionshipCreate }) => {
      const response = await client.put(`/api/admin/championships/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries('championships');
    },
  });
};

export const deleteChampionship = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await client.delete(`/api/admin/championships/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries('championships');
    },
  });
};

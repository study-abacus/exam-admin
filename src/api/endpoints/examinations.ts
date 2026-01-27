import { useMutation, useQuery, useQueryClient } from 'react-query';
import { client } from '../client';

// Examinations
export type ExaminationCreate = {
  name: string;
  code: string;
  description: string;
  exam_start_dt: string;
  exam_end_dt: string;
};

export const listExaminations = (championshipId?: number) =>
  useQuery(['examinations', championshipId], async () => {
    const response = await client.get('/api/v1/examination/', {
      params: { championship_id: championshipId },
    });
    return response.data;
  }, { enabled: !!championshipId });

export const getExamination = (id: number) =>
  useQuery(['examination', id], async () => {
    const response = await client.get(`/api/admin/examination/${id}`);
    return response.data;
  }, { enabled: !!id });

export const createExamination = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ championshipId, data }: { championshipId: number; data: ExaminationCreate }) => {
      const response = await client.post(`/api/admin/examination/${championshipId}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries('examinations');
    },
  });
};

export const updateExamination = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: ExaminationCreate }) => {
      const response = await client.put(`/api/admin/examination/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries('examinations');
    },
  });
};

export const deleteExamination = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await client.delete(`/api/admin/examination/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries('examinations');
    },
  });
};

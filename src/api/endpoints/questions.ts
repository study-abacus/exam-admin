import { useMutation, useQuery, useQueryClient } from 'react-query';
import { client } from '../client';

// Questions
export type QuestionCreate = {
  questype: string;
  title: string;
  description: string;
};

export const listQuestions = (examinationId?: number) =>
  useQuery(['questions', examinationId], async () => {
    const response = await client.get(`/api/admin/question/examination/${examinationId}`);
    return response.data;
  }, { enabled: !!examinationId });

export const getQuestion = (id: number) =>
  useQuery(['question', id], async () => {
    const response = await client.get(`/api/admin/question/${id}`);
    return response.data;
  }, { enabled: !!id });

export const createQuestion = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ examinationId, data }: { examinationId: number; data: QuestionCreate }) => {
      const response = await client.post(`/api/admin/question/${examinationId}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries('questions');
    },
  });
};

export const updateQuestion = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: QuestionCreate }) => {
      const response = await client.put(`/api/admin/question/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries('questions');
    },
  });
};

export const deleteQuestion = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await client.delete(`/api/admin/question/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries('questions');
    },
  });
};

// Answers
export type AnswerCreate = {
  value: string;
};

export const listAnswers = (questionId?: number) =>
  useQuery(['answers', questionId], async () => {
    const response = await client.get(`/api/admin/answer/question/${questionId}`);
    return response.data;
  }, { enabled: !!questionId });

export const createAnswer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ questionId, data }: { questionId: number; data: AnswerCreate }) => {
      const response = await client.post(`/api/admin/answer/${questionId}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries('answers');
    },
  });
};

export const deleteAnswer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await client.delete(`/api/admin/answer/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries('answers');
    },
  });
};

// QuesChoices (for MCQ options)
export type QuesChoiceCreate = {
  label: string;
  value: string;
};

export const listQuesChoices = (questionId?: number) =>
  useQuery(['queschoices', questionId], async () => {
    const response = await client.get(`/api/admin/queschoice/question/${questionId}`);
    return response.data;
  }, { enabled: !!questionId });

export const createQuesChoice = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ questionId, data }: { questionId: number; data: QuesChoiceCreate }) => {
      const response = await client.post(`/api/admin/queschoice/question/${questionId}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries('queschoices');
    },
  });
};

export const deleteQuesChoice = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await client.delete(`/api/admin/queschoice/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries('queschoices');
    },
  });
};

import { useQuery } from 'react-query';
import { client } from '../client';

// Exam Attempts - need to add these endpoints to the admin API
export const listExamAttempts = (examinationId?: number) =>
  useQuery(['examAttempts', examinationId], async () => {
    // This endpoint may need to be added to the admin API
    const response = await client.get('/api/admin/exam_attempts/', {
      params: examinationId ? { examination_id: examinationId } : {},
    });
    return response.data;
  }, { enabled: true });

// Get question attempts for a specific admit card and examination
export const listQuestionAttempts = (admitCardId?: number, examinationId?: number) =>
  useQuery(['questionAttempts', admitCardId, examinationId], async () => {
    const response = await client.get('/api/admin/question_attempts/', {
      params: { admit_card_id: admitCardId, examination_id: examinationId },
    });
    return response.data;
  }, { enabled: !!admitCardId && !!examinationId });

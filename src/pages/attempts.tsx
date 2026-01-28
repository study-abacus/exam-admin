import React, { useState, useMemo } from 'react';
import { useQuery } from 'react-query';
import { listChampionships } from '../api/endpoints/championships';
import { listExaminations } from '../api/endpoints/examinations';
import { listQuestions } from '../api/endpoints/questions';
import { listExaminationAdmitCards } from '../api/endpoints/admitCards';
import { client } from '../api/client';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Select } from '../components/ui/select';
import { StudentsList, AnswerSheet, type StudentCard } from '../components/attempts';

// Custom hook to fetch question attempts for a student
const useQuestionAttempts = (admitCardId?: number, examinationId?: number) =>
  useQuery(['questionAttempts', admitCardId, examinationId], async () => {
    const response = await client.get(`/api/admin/question_attempts/`, {
      params: { admit_card_id: admitCardId, examination_id: examinationId },
    });
    return response.data;
  }, { enabled: !!admitCardId && !!examinationId });

const AttemptsPage: React.FC = () => {
  const [selectedChampionshipId, setSelectedChampionshipId] = useState<number | undefined>();
  const [selectedExamId, setSelectedExamId] = useState<number | undefined>();
  const [selectedStudent, setSelectedStudent] = useState<StudentCard | null>(null);

  const { data: championships } = listChampionships();
  const { data: examinations } = listExaminations(selectedChampionshipId);
  const { data: admitCards, isLoading: isLoadingAdmitCards } = listExaminationAdmitCards(selectedExamId);
  const { data: questions, isLoading: isLoadingQuestions } = listQuestions(selectedExamId);
  const { data: questionAttempts, isLoading: isLoadingAttempts } = useQuestionAttempts(
    selectedStudent?.id,
    selectedExamId
  );

  // Create a map of question attempts for easy lookup
  const attemptsByQuestionId = useMemo(() => {
    if (!questionAttempts) return {};
    return questionAttempts.reduce((acc: any, attempt: any) => {
      acc[attempt.question_id] = attempt;
      return acc;
    }, {});
  }, [questionAttempts]);

  const handleChampionshipChange = (id: number | undefined) => {
    setSelectedChampionshipId(id);
    setSelectedExamId(undefined);
    setSelectedStudent(null);
  };

  const handleExamChange = (id: number | undefined) => {
    setSelectedExamId(id);
    setSelectedStudent(null);
  };

  const handleSelectStudent = (student: StudentCard) => {
    setSelectedStudent(student);
  };

  const championshipOptions = championships?.map((c: any) => ({
    value: c.id,
    label: c.name,
  })) || [];

  const examinationOptions = examinations?.map((e: any) => ({
    value: e.id,
    label: `${e.name} (${e.code})`,
  })) || [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Student Attempts</h2>
        <p className="text-slate-500">
          View student registrations and their exam answers.
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filter by Examination</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Championship"
              value={selectedChampionshipId?.toString() || ''}
              onChange={(e) => handleChampionshipChange(e.target.value ? parseInt(e.target.value) : undefined)}
              options={championshipOptions}
              placeholder="-- Select Championship --"
            />
            <Select
              label="Examination"
              value={selectedExamId?.toString() || ''}
              onChange={(e) => handleExamChange(e.target.value ? parseInt(e.target.value) : undefined)}
              options={examinationOptions}
              placeholder="-- Select Examination --"
              disabled={!selectedChampionshipId}
            />
          </div>
        </CardContent>
      </Card>

      {selectedExamId && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Students List Panel */}
          <Card>
            <CardHeader>
              <CardTitle>Registered Students</CardTitle>
            </CardHeader>
            <CardContent>
              <StudentsList
                students={admitCards}
                isLoading={isLoadingAdmitCards}
                selectedStudentId={selectedStudent?.id}
                onSelect={handleSelectStudent}
              />
            </CardContent>
          </Card>

          {/* Answer Sheet Panel */}
          <Card>
            <CardHeader>
              <CardTitle>Answer Sheet</CardTitle>
            </CardHeader>
            <CardContent>
              <AnswerSheet
                student={selectedStudent}
                questions={questions}
                attempts={attemptsByQuestionId}
                isLoading={isLoadingAttempts || isLoadingQuestions}
              />
            </CardContent>
          </Card>
        </div>
      )}

      {!selectedExamId && (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-slate-500">
              <p className="font-medium">Select a Championship and Examination</p>
              <p className="text-sm">Choose an examination above to view registered students and their attempts.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AttemptsPage;

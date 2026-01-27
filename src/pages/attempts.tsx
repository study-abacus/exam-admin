import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { listChampionships } from '../api/endpoints/championships';
import { listExaminations } from '../api/endpoints/examinations';
import { listQuestions } from '../api/endpoints/questions';
import { listExaminationAdmitCards } from '../api/endpoints/admitCards';
import { client } from '../api/client';
import { format } from 'date-fns';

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
  const [selectedAttempt, setSelectedAttempt] = useState<any>(null);

  const { data: championships } = listChampionships();
  const { data: examinations } = listExaminations(selectedChampionshipId);
  const { data: admitCards, isLoading: isLoadingAdmitCards } = listExaminationAdmitCards(selectedExamId);
  const { data: questions } = listQuestions(selectedExamId);
  const { data: questionAttempts, isLoading: isLoadingAnswers } = useQuestionAttempts(
    selectedAttempt?.admit_card_id,
    selectedExamId
  );

  // Create a map of question attempts for easy lookup
  const attemptsByQuestionId = React.useMemo(() => {
    if (!questionAttempts) return {};
    return questionAttempts.reduce((acc: any, attempt: any) => {
      acc[attempt.question_id] = attempt;
      return acc;
    }, {});
  }, [questionAttempts]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Student Attempts</h1>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 font-medium">Championship</label>
            <select
              className="w-full border rounded-lg px-3 py-2"
              value={selectedChampionshipId || ''}
              onChange={(e) => {
                setSelectedChampionshipId(e.target.value ? parseInt(e.target.value) : undefined);
                setSelectedExamId(undefined);
                setSelectedAttempt(null);
              }}
            >
              <option value="">-- Select Championship --</option>
              {championships?.map((c: any) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block mb-1 font-medium">Examination</label>
            <select
              className="w-full border rounded-lg px-3 py-2"
              value={selectedExamId || ''}
              onChange={(e) => {
                setSelectedExamId(e.target.value ? parseInt(e.target.value) : undefined);
                setSelectedAttempt(null);
              }}
              disabled={!selectedChampionshipId}
            >
              <option value="">-- Select Examination --</option>
              {examinations?.map((e: any) => (
                <option key={e.id} value={e.id}>{e.name} ({e.code})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Students List */}
        <div className="bg-white rounded-lg shadow-md p-4">
          <h2 className="text-xl font-semibold mb-4">Registered Students</h2>
          
          {!selectedExamId ? (
            <div className="text-gray-500 text-center py-8">
              Select a championship and examination to view students
            </div>
          ) : isLoadingAdmitCards ? (
            <div className="text-center py-4">Loading...</div>
          ) : (
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {admitCards?.map((card: any) => (
                <div
                  key={card.id}
                  className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                    selectedAttempt?.id === card.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => setSelectedAttempt({ ...card, admit_card_id: card.id })}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-medium">Roll No: {card.id}</div>
                      <div className="text-sm text-gray-500">Order: {card.order_id}</div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          card.is_submitted
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {card.is_submitted ? 'Submitted' : 'In Progress'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {!admitCards?.length && (
                <div className="text-gray-500 text-center py-4">No students registered</div>
              )}
            </div>
          )}
        </div>

        {/* Answer Sheet */}
        <div className="bg-white rounded-lg shadow-md p-4">
          <h2 className="text-xl font-semibold mb-4">Answer Sheet</h2>
          
          {!selectedAttempt ? (
            <div className="text-gray-500 text-center py-8">
              Click on a student to view their answer sheet
            </div>
          ) : isLoadingAnswers ? (
            <div className="text-center py-4">Loading answers...</div>
          ) : (
            <div className="space-y-4">
              <div className="bg-blue-50 rounded-lg p-3 mb-4">
                <div className="font-medium">Roll Number: {selectedAttempt.id}</div>
                <div className="text-sm text-gray-600">Order ID: {selectedAttempt.order_id}</div>
              </div>

              <div className="space-y-4 max-h-[500px] overflow-y-auto">
                {questions?.map((question: any, index: number) => {
                  const attempt = attemptsByQuestionId[question.id];
                  return (
                    <div key={question.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-medium text-gray-700">
                          Q{index + 1}: {question.title}
                        </div>
                        <span
                          className={`px-2 py-1 rounded text-xs ${
                            attempt?.answer
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {attempt?.answer ? 'Answered' : 'Not Answered'}
                        </span>
                      </div>
                      {question.description && (
                        <div className="text-sm text-gray-500 mb-2">{question.description}</div>
                      )}
                      <div className="mt-2">
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          Student's Answer:
                        </label>
                        <div
                          className={`p-3 rounded-lg ${
                            attempt?.answer
                              ? 'bg-gray-100 border'
                              : 'bg-gray-50 border border-dashed text-gray-400'
                          }`}
                        >
                          {attempt?.answer || 'No answer provided'}
                        </div>
                      </div>
                      {attempt?.UPS_DT && (
                        <div className="text-xs text-gray-400 mt-2">
                          Last updated: {format(new Date(attempt.UPS_DT), 'MMM dd, yyyy HH:mm:ss')}
                        </div>
                      )}
                    </div>
                  );
                })}
                {!questions?.length && (
                  <div className="text-gray-500 text-center py-4">No questions found</div>
                )}
              </div>

              {/* Summary */}
              {questions && questionAttempts && (
                <div className="bg-gray-100 rounded-lg p-4 mt-4">
                  <div className="font-medium mb-2">Summary</div>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-blue-600">{questions.length}</div>
                      <div className="text-sm text-gray-500">Total Questions</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-green-600">
                        {questionAttempts.filter((a: any) => a.answer).length}
                      </div>
                      <div className="text-sm text-gray-500">Answered</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-gray-600">
                        {questions.length - questionAttempts.filter((a: any) => a.answer).length}
                      </div>
                      <div className="text-sm text-gray-500">Unanswered</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttemptsPage;

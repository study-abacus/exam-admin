import React, { useState } from 'react';
import { listChampionships } from '../api/endpoints/championships';
import { listExaminations, createExamination, deleteExamination } from '../api/endpoints/examinations';
import type { ExaminationCreate } from '../api/endpoints/examinations';
import { listQuestions, createQuestion, deleteQuestion, createAnswer, listAnswers, deleteAnswer, listQuesChoices, createQuesChoice, deleteQuesChoice } from '../api/endpoints/questions';
import type { QuestionCreate, AnswerCreate, QuesChoiceCreate } from '../api/endpoints/questions';
import { format } from 'date-fns';

const ExamsPage: React.FC = () => {
  const [selectedChampionshipId, setSelectedChampionshipId] = useState<number | undefined>();
  const [selectedExamId, setSelectedExamId] = useState<number | undefined>();
  const [selectedQuestionId, setSelectedQuestionId] = useState<number | undefined>();
  const [selectedQuestionType, setSelectedQuestionType] = useState<string | undefined>();
  const [showExamForm, setShowExamForm] = useState(false);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [showAnswerForm, setShowAnswerForm] = useState(false);
  const [showChoiceForm, setShowChoiceForm] = useState(false);

  const { data: championships } = listChampionships();
  const { data: examinations, isLoading: isLoadingExams } = listExaminations(selectedChampionshipId);
  const { data: questions, isLoading: isLoadingQuestions } = listQuestions(selectedExamId);
  const { data: answers, isLoading: isLoadingAnswers } = listAnswers(selectedQuestionId);
  const { data: choices, isLoading: isLoadingChoices } = listQuesChoices(selectedQuestionType === 'mcq' ? selectedQuestionId : undefined);

  const { mutate: createExamMutate, isLoading: isCreatingExam } = createExamination();
  const { mutate: deleteExamMutate } = deleteExamination();
  const { mutate: createQuestionMutate, isLoading: isCreatingQuestion } = createQuestion();
  const { mutate: deleteQuestionMutate } = deleteQuestion();
  const { mutate: createAnswerMutate, isLoading: isCreatingAnswer } = createAnswer();
  const { mutate: deleteAnswerMutate } = deleteAnswer();
  const { mutate: createChoiceMutate, isLoading: isCreatingChoice } = createQuesChoice();
  const { mutate: deleteChoiceMutate } = deleteQuesChoice();

  const [examForm, setExamForm] = useState<ExaminationCreate>({
    name: '',
    code: '',
    description: '',
    exam_start_dt: '',
    exam_end_dt: '',
  });

  const [questionForm, setQuestionForm] = useState<QuestionCreate>({
    questype: 'text',
    title: '',
    description: '',
  });

  const [answerForm, setAnswerForm] = useState<AnswerCreate>({
    value: '',
  });

  const [choiceForm, setChoiceForm] = useState<QuesChoiceCreate>({
    label: '',
    value: '',
  });

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChampionshipId) return;
    createExamMutate({ championshipId: selectedChampionshipId, data: examForm }, {
      onSuccess: () => {
        setShowExamForm(false);
        setExamForm({ name: '', code: '', description: '', exam_start_dt: '', exam_end_dt: '' });
      },
    });
  };

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExamId) return;
    createQuestionMutate({ examinationId: selectedExamId, data: questionForm }, {
      onSuccess: () => {
        setShowQuestionForm(false);
        setQuestionForm({ questype: 'text', title: '', description: '' });
      },
    });
  };

  const handleCreateAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuestionId) return;
    createAnswerMutate({ questionId: selectedQuestionId, data: answerForm }, {
      onSuccess: () => {
        setShowAnswerForm(false);
        setAnswerForm({ value: '' });
      },
    });
  };

  const handleCreateChoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuestionId) return;
    createChoiceMutate({ questionId: selectedQuestionId, data: choiceForm }, {
      onSuccess: () => {
        setShowChoiceForm(false);
        setChoiceForm({ label: '', value: '' });
      },
    });
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Examinations Management</h1>

      {/* Championship Selection */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <label className="block mb-2 font-medium">Select Championship</label>
        <select
          className="w-full border rounded-lg px-3 py-2"
          value={selectedChampionshipId || ''}
          onChange={(e) => {
            setSelectedChampionshipId(e.target.value ? parseInt(e.target.value) : undefined);
            setSelectedExamId(undefined);
            setSelectedQuestionId(undefined);
          }}
        >
          <option value="">-- Select Championship --</option>
          {championships?.map((c: any) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {selectedChampionshipId && (
        <>
          {/* Examinations */}
          <div className="bg-white rounded-lg shadow-md p-4 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Examinations</h2>
              <button
                onClick={() => setShowExamForm(!showExamForm)}
                className="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 text-sm"
              >
                {showExamForm ? 'Cancel' : 'Add Exam'}
              </button>
            </div>

            {showExamForm && (
              <form onSubmit={handleCreateExam} className="border rounded-lg p-4 mb-4 bg-gray-50">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-1 text-sm font-medium">Name</label>
                    <input
                      type="text"
                      className="w-full border rounded px-3 py-2"
                      value={examForm.name}
                      onChange={(e) => setExamForm({ ...examForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-sm font-medium">Code</label>
                    <input
                      type="text"
                      className="w-full border rounded px-3 py-2"
                      value={examForm.code}
                      onChange={(e) => setExamForm({ ...examForm, code: e.target.value })}
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block mb-1 text-sm font-medium">Description</label>
                    <textarea
                      className="w-full border rounded px-3 py-2"
                      value={examForm.description}
                      onChange={(e) => setExamForm({ ...examForm, description: e.target.value })}
                      rows={2}
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-sm font-medium">Start Date</label>
                    <input
                      type="datetime-local"
                      className="w-full border rounded px-3 py-2"
                      value={examForm.exam_start_dt}
                      onChange={(e) => setExamForm({ ...examForm, exam_start_dt: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-sm font-medium">End Date</label>
                    <input
                      type="datetime-local"
                      className="w-full border rounded px-3 py-2"
                      value={examForm.exam_end_dt}
                      onChange={(e) => setExamForm({ ...examForm, exam_end_dt: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isCreatingExam}
                  className="mt-3 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                >
                  {isCreatingExam ? 'Creating...' : 'Create Exam'}
                </button>
              </form>
            )}

            {isLoadingExams ? (
              <div className="text-center py-4">Loading...</div>
            ) : (
              <div className="space-y-2">
                {examinations?.map((exam: any) => (
                  <div
                    key={exam.id}
                    className={`border rounded-lg p-3 cursor-pointer ${selectedExamId === exam.id ? 'border-blue-500 bg-blue-50' : 'hover:bg-gray-50'}`}
                    onClick={() => { setSelectedExamId(exam.id); setSelectedQuestionId(undefined); }}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="font-medium">{exam.name}</span>
                        <span className="text-gray-500 text-sm ml-2">({exam.code})</span>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteExamMutate(exam.id); }}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                    <div className="text-sm text-gray-500">
                      {format(new Date(exam.exam_start_dt), 'MMM dd, yyyy HH:mm')} - {format(new Date(exam.exam_end_dt), 'MMM dd, yyyy HH:mm')}
                    </div>
                  </div>
                ))}
                {!examinations?.length && <div className="text-gray-500 text-center py-4">No examinations found</div>}
              </div>
            )}
          </div>
        </>
      )}

      {selectedExamId && (
        <>
          {/* Questions */}
          <div className="bg-white rounded-lg shadow-md p-4 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Questions</h2>
              <button
                onClick={() => setShowQuestionForm(!showQuestionForm)}
                className="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 text-sm"
              >
                {showQuestionForm ? 'Cancel' : 'Add Question'}
              </button>
            </div>

            {showQuestionForm && (
              <form onSubmit={handleCreateQuestion} className="border rounded-lg p-4 mb-4 bg-gray-50">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block mb-1 text-sm font-medium">Question Type</label>
                    <select
                      className="w-full border rounded px-3 py-2"
                      value={questionForm.questype}
                      onChange={(e) => setQuestionForm({ ...questionForm, questype: e.target.value })}
                    >
                      <option value="text">Text</option>
                      <option value="number">Number</option>
                      <option value="mcq">Multiple Choice</option>
                    </select>
                  </div>
                  <div>
                    <label className="block mb-1 text-sm font-medium">Title</label>
                    <input
                      type="text"
                      className="w-full border rounded px-3 py-2"
                      value={questionForm.title}
                      onChange={(e) => setQuestionForm({ ...questionForm, title: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-sm font-medium">Description</label>
                    <textarea
                      className="w-full border rounded px-3 py-2"
                      value={questionForm.description}
                      onChange={(e) => setQuestionForm({ ...questionForm, description: e.target.value })}
                      rows={3}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isCreatingQuestion}
                  className="mt-3 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                >
                  {isCreatingQuestion ? 'Creating...' : 'Create Question'}
                </button>
              </form>
            )}

            {isLoadingQuestions ? (
              <div className="text-center py-4">Loading...</div>
            ) : (
              <div className="space-y-2">
                {questions?.map((question: any, index: number) => (
                  <div
                    key={question.id}
                    className={`border rounded-lg p-3 cursor-pointer ${selectedQuestionId === question.id ? 'border-blue-500 bg-blue-50' : 'hover:bg-gray-50'}`}
                    onClick={() => { setSelectedQuestionId(question.id); setSelectedQuestionType(question.questype); }}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="font-medium">Q{index + 1}: {question.title}</span>
                        <span className="text-gray-500 text-sm ml-2">({question.questype})</span>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteQuestionMutate(question.id); }}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
                {!questions?.length && <div className="text-gray-500 text-center py-4">No questions found</div>}
              </div>
            )}
          </div>
        </>
      )}

      {selectedQuestionId && (
        <>
          {/* Answers */}
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Correct Answer(s)</h2>
              <button
                onClick={() => setShowAnswerForm(!showAnswerForm)}
                className="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 text-sm"
              >
                {showAnswerForm ? 'Cancel' : 'Add Answer'}
              </button>
            </div>

            {showAnswerForm && (
              <form onSubmit={handleCreateAnswer} className="border rounded-lg p-4 mb-4 bg-gray-50">
                <div>
                  <label className="block mb-1 text-sm font-medium">Answer Value</label>
                  <input
                    type="text"
                    className="w-full border rounded px-3 py-2"
                    value={answerForm.value}
                    onChange={(e) => setAnswerForm({ value: e.target.value })}
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={isCreatingAnswer}
                  className="mt-3 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                >
                  {isCreatingAnswer ? 'Creating...' : 'Add Answer'}
                </button>
              </form>
            )}

            {isLoadingAnswers ? (
              <div className="text-center py-4">Loading...</div>
            ) : (
              <div className="space-y-2">
                {answers?.map((answer: any) => (
                  <div key={answer.id} className="border rounded-lg p-3 flex justify-between items-center bg-green-50">
                    <span className="font-medium">{answer.value}</span>
                    <button
                      onClick={() => deleteAnswerMutate(answer.id)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                ))}
                {!answers?.length && <div className="text-gray-500 text-center py-4">No answers set</div>}
              </div>
            )}
          </div>

          {/* Choices */}
          {selectedQuestionType === 'mcq' && (
            <div className="bg-white rounded-lg shadow-md p-4 mt-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Choices</h2>
                <button
                  onClick={() => setShowChoiceForm(!showChoiceForm)}
                  className="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 text-sm"
                >
                  {showChoiceForm ? 'Cancel' : 'Add Choice'}
                </button>
              </div>

              {showChoiceForm && (
                <form onSubmit={handleCreateChoice} className="border rounded-lg p-4 mb-4 bg-gray-50">
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block mb-1 text-sm font-medium">Choice Label</label>
                      <input
                        type="text"
                        className="w-full border rounded px-3 py-2"
                        value={choiceForm.label}
                        onChange={(e) => setChoiceForm({ ...choiceForm, label: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-sm font-medium">Choice Value</label>
                      <input
                        type="text"
                        className="w-full border rounded px-3 py-2"
                        value={choiceForm.value}
                        onChange={(e) => setChoiceForm({ ...choiceForm, value: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={isCreatingChoice}
                    className="mt-3 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                  >
                    {isCreatingChoice ? 'Creating...' : 'Add Choice'}
                  </button>
                </form>
              )}

              {isLoadingChoices ? (
                <div className="text-center py-4">Loading...</div>
              ) : (
                <div className="space-y-2">
                  {choices?.map((choice: any) => (
                    <div key={choice.id} className="border rounded-lg p-3 flex justify-between items-center bg-green-50">
                      <span className="font-medium">{choice.label} ({choice.value})</span>
                      <button
                        onClick={() => deleteChoiceMutate(choice.id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                  {!choices?.length && <div className="text-gray-500 text-center py-4">No choices set</div>}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ExamsPage;

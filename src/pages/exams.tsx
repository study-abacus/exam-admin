import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { listChampionships } from '../api/endpoints/championships';
import { listExaminations, createExamination, updateExamination, deleteExamination } from '../api/endpoints/examinations';
import type { ExaminationCreate } from '../api/endpoints/examinations';
import { listQuestions, createQuestion, updateQuestion, deleteQuestion, createAnswer, listAnswers, deleteAnswer, listQuesChoices, createQuesChoice, deleteQuesChoice } from '../api/endpoints/questions';
import type { QuestionCreate } from '../api/endpoints/questions';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Select } from '../components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { ExaminationsList, ExaminationFormDialog, QuestionsAccordion, QuestionFormDialog, AnswerFormDialog, ChoiceFormDialog, type Examination, type Question } from '../components/examinations';

const ExamsPage: React.FC = () => {
  const [selectedChampionshipId, setSelectedChampionshipId] = useState<number | undefined>();
  const [selectedExamId, setSelectedExamId] = useState<number | undefined>();
  const [selectedQuestionId, setSelectedQuestionId] = useState<number | undefined>();
  const [selectedQuestionType, setSelectedQuestionType] = useState<string | undefined>();

  // Dialog states
  const [examFormOpen, setExamFormOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Examination | null>(null);
  const [questionFormOpen, setQuestionFormOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [answerFormOpen, setAnswerFormOpen] = useState(false);
  const [choiceFormOpen, setChoiceFormOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: string; id: number } | null>(null);

  // Data fetching
  const { data: championships } = listChampionships();
  const { data: examinations, isLoading: isLoadingExams } = listExaminations(selectedChampionshipId);
  const { data: questions, isLoading: isLoadingQuestions } = listQuestions(selectedExamId);
  const { data: answers, isLoading: isLoadingAnswers } = listAnswers(selectedQuestionId);
  const { data: choices, isLoading: isLoadingChoices } = listQuesChoices(selectedQuestionType === 'mcq' ? selectedQuestionId : undefined);

  // Mutations
  const { mutate: createExamMutate, isLoading: isCreatingExam } = createExamination();
  const { mutate: updateExamMutate, isLoading: isUpdatingExam } = updateExamination();
  const { mutate: deleteExamMutate } = deleteExamination();
  const { mutate: createQuestionMutate, isLoading: isCreatingQuestion } = createQuestion();
  const { mutate: updateQuestionMutate, isLoading: isUpdatingQuestion } = updateQuestion();
  const { mutate: deleteQuestionMutate } = deleteQuestion();
  const { mutate: createAnswerMutate, isLoading: isCreatingAnswer } = createAnswer();
  const { mutate: deleteAnswerMutate } = deleteAnswer();
  const { mutate: createChoiceMutate, isLoading: isCreatingChoice } = createQuesChoice();
  const { mutate: deleteChoiceMutate } = deleteQuesChoice();

  // Handlers
  const handleChampionshipChange = (championshipId: number | undefined) => {
    setSelectedChampionshipId(championshipId);
    setSelectedExamId(undefined);
    setSelectedQuestionId(undefined);
    setSelectedQuestionType(undefined);
  };

  const handleSelectExam = (exam: Examination) => {
    setSelectedExamId(exam.id);
    setSelectedQuestionId(undefined);
    setSelectedQuestionType(undefined);
  };

  const handleSelectQuestion = (question: Question) => {
    setSelectedQuestionId(question.id);
    setSelectedQuestionType(question.questype);
  };

  const handleCreateExam = () => {
    setEditingExam(null);
    setExamFormOpen(true);
  };

  const handleEditExam = (exam: Examination) => {
    setEditingExam(exam);
    setExamFormOpen(true);
  };

  const handleSubmitExam = (data: ExaminationCreate) => {
    if (!selectedChampionshipId) return;
    
    if (editingExam) {
      updateExamMutate({ id: editingExam.id, data }, {
        onSuccess: () => {
          setExamFormOpen(false);
          setEditingExam(null);
        },
      });
    } else {
      createExamMutate({ championshipId: selectedChampionshipId, data }, {
        onSuccess: () => {
          setExamFormOpen(false);
        },
      });
    }
  };

  const handleCreateQuestion = () => {
    setEditingQuestion(null);
    setQuestionFormOpen(true);
  };

  const handleEditQuestion = (question: Question) => {
    setEditingQuestion(question);
    setQuestionFormOpen(true);
  };

  const handleSubmitQuestion = (data: QuestionCreate) => {
    if (!selectedExamId) return;
    
    if (editingQuestion) {
      updateQuestionMutate({ id: editingQuestion.id, data }, {
        onSuccess: () => {
          setQuestionFormOpen(false);
          setEditingQuestion(null);
        },
      });
    } else {
      createQuestionMutate({ examinationId: selectedExamId, data }, {
        onSuccess: () => {
          setQuestionFormOpen(false);
        },
      });
    }
  };

  const handleSubmitAnswer = (value: string) => {
    if (!selectedQuestionId) return;
    createAnswerMutate({ questionId: selectedQuestionId, data: { value } }, {
      onSuccess: () => setAnswerFormOpen(false),
    });
  };

  const handleSubmitChoice = (data: { label: string; value: string }) => {
    if (!selectedQuestionId) return;
    createChoiceMutate({ questionId: selectedQuestionId, data }, {
      onSuccess: () => setChoiceFormOpen(false),
    });
  };

  const handleDeleteConfirm = (type: string, id: number) => {
    setDeleteTarget({ type, id });
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    
    switch (deleteTarget.type) {
      case 'exam':
        deleteExamMutate(deleteTarget.id);
        if (selectedExamId === deleteTarget.id) {
          setSelectedExamId(undefined);
          setSelectedQuestionId(undefined);
        }
        break;
      case 'question':
        deleteQuestionMutate(deleteTarget.id);
        if (selectedQuestionId === deleteTarget.id) {
          setSelectedQuestionId(undefined);
        }
        break;
      case 'answer':
        deleteAnswerMutate(deleteTarget.id);
        break;
      case 'choice':
        deleteChoiceMutate(deleteTarget.id);
        break;
    }
    
    setDeleteConfirmOpen(false);
    setDeleteTarget(null);
  };

  const championshipOptions = championships?.map((c: any) => ({
    value: c.id,
    label: c.name,
  })) || [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Examinations Management</h2>
        <p className="text-slate-500">
          Manage exams, questions, answers, and choices for your championships.
        </p>
      </div>

      {/* Championship Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Select Championship</CardTitle>
        </CardHeader>
        <CardContent>
          <Select
            value={selectedChampionshipId?.toString() || ''}
            onChange={(e) => handleChampionshipChange(e.target.value ? parseInt(e.target.value) : undefined)}
            options={championshipOptions}
            placeholder="-- Select a Championship --"
            className="max-w-md"
          />
        </CardContent>
      </Card>

      {selectedChampionshipId && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Examinations Panel */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle>Examinations</CardTitle>
              <Button size="sm" onClick={handleCreateExam}>
                <Plus className="h-4 w-4 mr-1" />
                Add Exam
              </Button>
            </CardHeader>
            <CardContent>
              <ExaminationsList
                examinations={examinations}
                isLoading={isLoadingExams}
                selectedExamId={selectedExamId}
                onSelect={handleSelectExam}
                onEdit={handleEditExam}
                onDelete={(id) => handleDeleteConfirm('exam', id)}
              />
            </CardContent>
          </Card>

          {/* Questions Panel */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle>Questions</CardTitle>
              {selectedExamId && (
                <Button size="sm" onClick={handleCreateQuestion}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add Question
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {selectedExamId ? (
                <QuestionsAccordion
                  questions={questions}
                  answers={answers}
                  choices={choices}
                  isLoading={isLoadingQuestions}
                  isLoadingAnswers={isLoadingAnswers}
                  isLoadingChoices={isLoadingChoices}
                  selectedQuestionId={selectedQuestionId}
                  selectedQuestionType={selectedQuestionType}
                  onSelectQuestion={handleSelectQuestion}
                  onEditQuestion={handleEditQuestion}
                  onDeleteQuestion={(id) => handleDeleteConfirm('question', id)}
                  onAddAnswer={() => setAnswerFormOpen(true)}
                  onDeleteAnswer={(id) => handleDeleteConfirm('answer', id)}
                  onAddChoice={() => setChoiceFormOpen(true)}
                  onDeleteChoice={(id) => handleDeleteConfirm('choice', id)}
                />
              ) : (
                <div className="text-center py-8 text-slate-500">
                  Select an examination to view and manage questions.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Dialogs */}
      <ExaminationFormDialog
        open={examFormOpen}
        onOpenChange={setExamFormOpen}
        examination={editingExam}
        isLoading={isCreatingExam || isUpdatingExam}
        onSubmit={handleSubmitExam}
      />

      <QuestionFormDialog
        open={questionFormOpen}
        onOpenChange={setQuestionFormOpen}
        question={editingQuestion}
        isLoading={isCreatingQuestion || isUpdatingQuestion}
        onSubmit={handleSubmitQuestion}
      />

      <AnswerFormDialog
        open={answerFormOpen}
        onOpenChange={setAnswerFormOpen}
        isLoading={isCreatingAnswer}
        onSubmit={handleSubmitAnswer}
      />

      <ChoiceFormDialog
        open={choiceFormOpen}
        onOpenChange={setChoiceFormOpen}
        isLoading={isCreatingChoice}
        onSubmit={handleSubmitChoice}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this {deleteTarget?.type}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ExamsPage;

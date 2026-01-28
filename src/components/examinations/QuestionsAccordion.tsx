import React from 'react';
import { Pencil, Trash2, Plus, Check, X } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { LoadingState, EmptyState } from '../ui/loading';
import { cn } from '../../utils/cn';

export interface Question {
  id: number;
  questype: string;
  title: string;
  description: string;
}

interface Answer {
  id: number;
  value: string;
}

interface Choice {
  id: number;
  label: string;
  value: string;
}

interface QuestionsAccordionProps {
  questions: Question[] | undefined;
  answers: Answer[] | undefined;
  choices: Choice[] | undefined;
  isLoading: boolean;
  isLoadingAnswers: boolean;
  isLoadingChoices: boolean;
  selectedQuestionId?: number;
  selectedQuestionType?: string;
  onSelectQuestion: (question: Question) => void;
  onEditQuestion: (question: Question) => void;
  onDeleteQuestion: (id: number) => void;
  onAddAnswer: () => void;
  onDeleteAnswer: (id: number) => void;
  onAddChoice: () => void;
  onDeleteChoice: (id: number) => void;
}

export const QuestionsAccordion: React.FC<QuestionsAccordionProps> = ({
  questions,
  answers,
  choices,
  isLoading,
  isLoadingAnswers,
  isLoadingChoices,
  selectedQuestionId,
  selectedQuestionType,
  onSelectQuestion,
  onEditQuestion,
  onDeleteQuestion,
  onAddAnswer,
  onDeleteAnswer,
  onAddChoice,
  onDeleteChoice,
}) => {
  if (isLoading) {
    return <LoadingState message="Loading questions..." />;
  }

  if (!questions?.length) {
    return (
      <EmptyState
        title="No questions yet"
        description="Add questions to this examination."
      />
    );
  }

  const getQuestionTypeBadge = (type: string) => {
    const variants: Record<string, 'info' | 'success' | 'warning'> = {
      text: 'info',
      number: 'success',
      mcq: 'warning',
    };
    return variants[type] || 'secondary';
  };

  return (
    <Accordion type="single" className="space-y-3">
      {questions.map((question, index) => (
        <AccordionItem
          key={question.id}
          value={`question-${question.id}`}
          className={cn(
            'bg-white border rounded-lg transition-all shadow-sm',
            selectedQuestionId === question.id ? 'ring-2 ring-slate-200' : ''
          )}
        >
          <AccordionTrigger
            className="hover:bg-slate-50 rounded-t-lg"
            onClick={() => onSelectQuestion(question)}
          >
            <div className="flex items-center gap-3 text-left flex-1 pr-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold flex-shrink-0">
                {index + 1}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-slate-900 line-clamp-1">{question.title}</span>
                  <Badge variant={getQuestionTypeBadge(question.questype)} className="flex-shrink-0">
                    {question.questype.toUpperCase()}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditQuestion(question);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteQuestion(question.id);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-4 pt-2 border-t border-slate-100">
              {question.description && (
                <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">{question.description}</p>
              )}

              {/* Correct Answers Section */}
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h5 className="font-medium text-sm flex items-center gap-2 text-emerald-800">
                    <Check className="h-4 w-4" />
                    Correct Answer(s)
                  </h5>
                  <Button size="sm" variant="outline" onClick={onAddAnswer} className="h-7 text-xs">
                    <Plus className="h-3 w-3 mr-1" />
                    Add
                  </Button>
                </div>
                {selectedQuestionId === question.id ? (
                  isLoadingAnswers ? (
                    <div className="text-sm text-slate-500">Loading answers...</div>
                  ) : answers?.length ? (
                    <div className="flex flex-wrap gap-2">
                      {answers.map((answer) => (
                        <div
                          key={answer.id}
                          className="inline-flex items-center gap-2 rounded-md bg-emerald-100 text-emerald-800 px-3 py-1.5 text-sm font-medium"
                        >
                          {answer.value}
                          <button
                            onClick={() => onDeleteAnswer(answer.id)}
                            className="hover:text-red-600 transition-colors"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-emerald-700/70">No correct answers defined.</p>
                  )
                ) : (
                  <p className="text-sm text-emerald-700/70">Expand to view answers.</p>
                )}
              </div>

              {/* Choices Section (for MCQ) */}
              {question.questype === 'mcq' && selectedQuestionId === question.id && (
                <div className="rounded-lg border border-slate-200 bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h5 className="font-medium text-sm text-slate-700">Answer Choices</h5>
                    <Button size="sm" variant="outline" onClick={onAddChoice} className="h-7 text-xs">
                      <Plus className="h-3 w-3 mr-1" />
                      Add Choice
                    </Button>
                  </div>
                  {isLoadingChoices ? (
                    <div className="text-sm text-slate-500">Loading choices...</div>
                  ) : choices?.length ? (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {choices.map((choice) => (
                        <div
                          key={choice.id}
                          className="flex items-center justify-between rounded-lg border bg-slate-50 px-3 py-2"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold flex-shrink-0">
                              {choice.label}
                            </span>
                            <span className="text-sm truncate">{choice.value}</span>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 flex-shrink-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => onDeleteChoice(choice.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">No choices defined. Add options for students to select from.</p>
                  )}
                </div>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
};

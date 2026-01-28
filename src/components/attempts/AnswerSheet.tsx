import React from 'react';
import { format } from 'date-fns';
import { Check, X, Clock, FileText } from 'lucide-react';
import { Badge } from '../ui/badge';
import { LoadingState, EmptyState } from '../ui/loading';
import { Card, CardContent } from '../ui/card';

interface Question {
  id: number;
  title: string;
  description?: string;
  questype: string;
}

interface QuestionAttempt {
  question_id: number;
  answer: string;
  UPS_DT?: string;
}

interface AnswerSheetProps {
  student: { id: number; order_id: string } | null;
  questions: Question[] | undefined;
  attempts: Record<number, QuestionAttempt>;
  isLoading: boolean;
}

export const AnswerSheet: React.FC<AnswerSheetProps> = ({
  student,
  questions,
  attempts,
  isLoading,
}) => {
  if (!student) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500">
        <FileText className="h-12 w-12 mb-4 text-slate-300" />
        <p className="font-medium">No Student Selected</p>
        <p className="text-sm">Click on a student to view their answer sheet.</p>
      </div>
    );
  }

  if (isLoading) {
    return <LoadingState message="Loading answer sheet..." />;
  }

  if (!questions?.length) {
    return (
      <EmptyState
        title="No questions found"
        description="This examination has no questions."
      />
    );
  }

  const answeredCount = Object.values(attempts).filter(a => a?.answer).length;
  const totalQuestions = questions.length;

  return (
    <div className="space-y-4">
      {/* Student Info Header */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-slate-500">Roll Number</div>
            <div className="font-mono font-bold text-lg">{student.id}</div>
          </div>
          <div className="text-right">
            <div className="text-sm text-slate-500">Progress</div>
            <div className="font-medium">
              {answeredCount} / {totalQuestions}
              <span className="text-sm text-slate-500 ml-1">answered</span>
            </div>
          </div>
        </div>
        <div className="mt-3 h-2 rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${(answeredCount / totalQuestions) * 100}%` }}
          />
        </div>
      </div>

      {/* Questions & Answers */}
      <div className="space-y-3 max-h-[450px] overflow-y-auto pr-2">
        {questions.map((question, index) => {
          const attempt = attempts[question.id];
          const hasAnswer = !!attempt?.answer;

          return (
            <div
              key={question.id}
              className="rounded-lg border border-slate-200 p-4 bg-white"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-start gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-medium shrink-0">
                    {index + 1}
                  </span>
                  <div>
                    <h4 className="font-medium text-slate-900">{question.title}</h4>
                    {question.description && (
                      <p className="text-sm text-slate-500 mt-1">{question.description}</p>
                    )}
                  </div>
                </div>
                <Badge variant={hasAnswer ? 'success' : 'secondary'}>
                  {hasAnswer ? 'Answered' : 'Skipped'}
                </Badge>
              </div>

              <div className="mt-3 ml-9">
                <div className="text-xs font-medium text-slate-500 mb-1">Student's Answer:</div>
                <div
                  className={`rounded-md p-3 text-sm ${
                    hasAnswer
                      ? 'bg-slate-100 border border-slate-200 font-medium'
                      : 'bg-slate-50 border border-dashed border-slate-200 text-slate-400 italic'
                  }`}
                >
                  {attempt?.answer || 'No answer provided'}
                </div>
                {attempt?.UPS_DT && (
                  <div className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Last updated: {format(new Date(attempt.UPS_DT), 'MMM dd, yyyy HH:mm:ss')}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, Play, Plus, Trash2 } from 'lucide-react';
import { QuizQuestion } from '../../types';

export function createBlankQuizQuestion(index = 1): QuizQuestion {
  return {
    id: `qq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    prompt: index === 1 ? 'Which rubric strategy gives students clear, actionable formative feedback?' : '',
    options: [
      index === 1 ? 'Single-point rubric aligned to measurable outcomes' : 'Option A',
      index === 1 ? 'Unweighted score without comments' : 'Option B',
      index === 1 ? 'Once-a-semester summative rank only' : 'Option C',
      index === 1 ? 'Peer grading without criteria' : 'Option D',
    ],
    correctOptionIndex: 0,
    explanation:
      index === 1
        ? 'Single-point rubrics highlight strengths and next steps aligned with learning objectives.'
        : '',
  };
}

interface QuizBuilderPanelProps {
  questions: QuizQuestion[];
  passingScorePercent?: number;
  onChangeQuestions: (questions: QuizQuestion[]) => void;
  onChangePassingScore?: (score: number) => void;
}

export const QuizBuilderPanel: React.FC<QuizBuilderPanelProps> = ({
  questions,
  passingScorePercent = 70,
  onChangeQuestions,
  onChangePassingScore,
}) => {
  const [viewMode, setViewMode] = useState<'build' | 'test'>('build');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState(false);

  const handleAddQuestion = () => {
    const next = [...questions, createBlankQuizQuestion(questions.length + 1)];
    onChangeQuestions(next);
    setViewMode('build');
  };

  const handleRemoveQuestion = (qId: string) => {
    onChangeQuestions(questions.filter((q) => q.id !== qId));
  };

  const handleUpdateQuestion = (qId: string, patch: Partial<QuizQuestion>) => {
    onChangeQuestions(questions.map((q) => (q.id === qId ? { ...q, ...patch } : q)));
  };

  const handleUpdateOption = (q: QuizQuestion, optIndex: number, text: string) => {
    const nextOptions = [...q.options];
    nextOptions[optIndex] = text;
    handleUpdateQuestion(q.id, { options: nextOptions });
  };

  const correctCount = questions.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctOptionIndex ? 1 : 0),
    0
  );
  const scorePercent =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  return (
    <div className="rounded-md border border-light-surface-container bg-light-surface p-4 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-light-primary shrink-0" aria-hidden="true" />
          <h3 className="font-title text-title-sm text-light-on-surface">
            Quiz Questions ({questions.length})
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onChangePassingScore && (
            <label className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant">
              <span>Pass %</span>
              <input
                type="number"
                min={10}
                max={100}
                step={5}
                value={passingScorePercent}
                onChange={(e) =>
                  onChangePassingScore(Math.min(100, Math.max(10, Number(e.target.value) || 70)))
                }
                className="w-16 rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1 font-mono text-mono-md text-light-on-surface"
              />
            </label>
          )}

          <div className="inline-flex rounded border border-light-outline-variant bg-light-surface-container-lowest p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('build')}
              className={`rounded px-2.5 py-1 font-label text-label-sm transition-colors ${
                viewMode === 'build'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Build Questions
            </button>
            <button
              type="button"
              disabled={questions.length === 0}
              onClick={() => {
                setViewMode('test');
                setChecked(false);
              }}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 font-label text-label-sm transition-colors disabled:opacity-40 ${
                viewMode === 'test'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <Play className="h-3 w-3" />
              <span>Test Quiz</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleAddQuestion}
            className="inline-flex items-center gap-1 rounded bg-light-primary px-3 py-1.5 font-label text-label-sm text-light-on-primary hover:bg-primary-800"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Question</span>
          </button>
        </div>
      </div>

      {questions.length === 0 ? (
        <div className="rounded border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-4 text-center">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            No questions added yet. Click <strong>Add Question</strong> to build this quiz.
          </p>
        </div>
      ) : viewMode === 'build' ? (
        <div className="flex flex-col gap-3">
          {questions.map((q, qIdx) => (
            <div
              key={q.id}
              className="rounded border border-light-surface-container bg-light-surface-container-lowest p-3.5 flex flex-col gap-2.5"
            >
              <div className="flex items-start gap-2">
                <span className="mt-2 font-mono text-mono-md text-light-primary font-semibold shrink-0">
                  Q{qIdx + 1}.
                </span>
                <input
                  type="text"
                  value={q.prompt}
                  onChange={(e) => handleUpdateQuestion(q.id, { prompt: e.target.value })}
                  placeholder="Enter quiz question prompt..."
                  className="flex-1 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveQuestion(q.id)}
                  aria-label={`Remove question ${qIdx + 1}`}
                  className="mt-1.5 text-light-outline hover:text-light-error shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-0 sm:pl-6">
                {q.options.map((opt, optIdx) => {
                  const isCorrect = q.correctOptionIndex === optIdx;
                  return (
                    <div
                      key={optIdx}
                      className={`flex items-center gap-2 rounded border px-2.5 py-1.5 ${
                        isCorrect
                          ? 'border-success bg-success-container/25'
                          : 'border-light-surface-container bg-light-surface'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`correct-${q.id}`}
                        checked={isCorrect}
                        onChange={() => handleUpdateQuestion(q.id, { correctOptionIndex: optIdx })}
                        aria-label={`Mark option ${optIdx + 1} as correct`}
                        className="text-success focus:ring-success cursor-pointer"
                      />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => handleUpdateOption(q, optIdx, e.target.value)}
                        placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                        className="flex-1 min-w-0 border-0 bg-transparent p-0 font-body text-body-sm text-light-on-surface focus:ring-0"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="pl-0 sm:pl-6">
                <input
                  type="text"
                  value={q.explanation || ''}
                  onChange={(e) => handleUpdateQuestion(q.id, { explanation: e.target.value })}
                  placeholder="Optional answer explanation shown after submission..."
                  className="w-full rounded border border-light-surface-container bg-light-surface px-3 py-1.5 font-body text-body-sm text-light-on-surface-variant focus:border-light-primary focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {questions.map((q, qIdx) => (
            <div
              key={q.id}
              className="rounded border border-light-surface-container bg-light-surface-container-lowest p-3.5 flex flex-col gap-2"
            >
              <p className="font-label text-label-md text-light-on-surface">
                Q{qIdx + 1}. {q.prompt || 'Untitled Question'}
              </p>
              <div className="flex flex-col gap-1.5">
                {q.options.map((opt, optIdx) => {
                  const chosen = answers[q.id] === optIdx;
                  const isCorrect = q.correctOptionIndex === optIdx;
                  return (
                    <label
                      key={optIdx}
                      className={`flex items-center gap-2 rounded border px-3 py-1.5 cursor-pointer font-body text-body-sm ${
                        checked && isCorrect
                          ? 'border-success bg-success-container/30 text-light-on-surface'
                          : checked && chosen && !isCorrect
                          ? 'border-light-error bg-light-error-container/30 text-light-on-surface'
                          : chosen
                          ? 'border-light-primary bg-light-primary-container/30'
                          : 'border-light-surface-container bg-light-surface'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`test-${q.id}`}
                        checked={chosen}
                        onChange={() => {
                          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                          setChecked(false);
                        }}
                        className="text-light-primary focus:ring-light-primary"
                      />
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>
              {checked && q.explanation && (
                <p className="font-body text-body-sm text-light-on-surface-variant bg-light-surface px-2.5 py-1.5 rounded">
                  {q.explanation}
                </p>
              )}
            </div>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setChecked(true)}
              className="rounded bg-light-primary px-4 py-1.5 font-label text-label-md text-light-on-primary hover:bg-primary-800"
            >
              Submit Preview Quiz
            </button>
            {checked && (
              <span
                className={`inline-flex items-center gap-1.5 font-label text-label-md ${
                  scorePercent >= passingScorePercent ? 'text-success' : 'text-warning'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                Score: {correctCount}/{questions.length} ({scorePercent}%) —{' '}
                {scorePercent >= passingScorePercent ? 'Passed' : `Needs ${passingScorePercent}%`}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
